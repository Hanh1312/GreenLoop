#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
GREENLOOP Production Web Server (Flask + PostgreSQL/SQLite + Cloud Storage + Email OTP + RBAC + PWA)
Works seamlessly on:
  - Vercel Serverless (via api/index.py + vercel.json)
  - Render / Railway (via gunicorn app:app)
  - Local Development (python app.py)
"""

from __future__ import annotations

import base64
import datetime
import json
import math
import os
import re
import secrets
import smtplib
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from email.message import EmailMessage
from functools import wraps
from pathlib import Path
from typing import Any

from flask import (
    Flask,
    Response,
    g,
    jsonify,
    make_response,
    request,
    send_from_directory,
)

import database as db_mod
from database import (
    BASE_DIR,
    DB_ENV_KEY,
    DB_PATH,
    IS_POSTGRES,
    IS_VERCEL,
    UPLOADS_DIR,
    ensure_db_initialized,
    get_db,
    hash_otp,
    hash_password,
    init_database,
    now_iso,
    sanitize_db_error,
    verify_password,
)
from seed_data import GREEN_ACTIONS_SEED, TRAILS_SEED

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 12 * 1024 * 1024  # 12 MB upload limit


@app.before_request
def _ensure_db_before_api():
    if request.path.startswith("/api/") and request.path not in ("/api/health", "/api/config"):
        if not ensure_db_initialized():
            return jsonify({
                "error": "Không thể kết nối cơ sở dữ liệu đám mây. Vui lòng kiểm tra DATABASE_URL trên Vercel.",
                "details": db_mod.DB_INIT_ERROR,
            }), 503

COOKIE_NAME = "gl_session_token"
ALLOWED_IMAGE_EXTS = {"jpg", "jpeg", "png", "webp"}
QR_TOKEN_REGEX = re.compile(r"^GL-(WEB|IN|OUT|ACT)-[A-Z0-9-]+$")

GP_REWARDS_CATALOG = {
    "cafe-voucher": {"id": "cafe-voucher", "cost": 30, "code": "GL-CAFE-30NT"},
    "handicraft-gift": {"id": "handicraft-gift", "cost": 50, "code": "GL-CRAFT-50TS"},
    "next-tour-discount": {"id": "next-tour-discount", "cost": 80, "code": "GL-TOUR-80OFF"},
}
GP_ACTIONS_MAP = {a["id"]: a for a in GREEN_ACTIONS_SEED}
TRAILS_I18N_MAP = {t["slug"]: t for t in TRAILS_SEED}


# ==============================================================================
# CLOUD STORAGE (SUPABASE STORAGE / SERVERLESS DB FALLBACK / LOCAL UPLOADS)
# ==============================================================================

def save_uploaded_photo(raw_bytes: bytes, content_type: str, filename_prefix: str, ext: str = "jpg") -> str:
    """
    Uploads compressed proof image to:
      1. Supabase Storage (when SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set) -> Permanent HTTPS URL
      2. Inline Data URL (when running on Vercel without Supabase Storage configured) -> Persists in Cloud DB
      3. Local uploads/ folder (during local development) -> /uploads/<filename>
    """
    ext = ext if ext in ALLOWED_IMAGE_EXTS else "jpg"
    filename = f"{filename_prefix}_{secrets.token_hex(6)}.{ext}"
    mime = content_type if content_type.startswith("image/") else f"image/{'jpeg' if ext == 'jpg' else ext}"

    supa_url = (os.environ.get("SUPABASE_URL") or "").rstrip("/")
    supa_key = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
    supa_bucket = (os.environ.get("SUPABASE_BUCKET") or "greenloop-uploads").strip()

    if supa_url and supa_key:
        upload_endpoint = f"{supa_url}/storage/v1/object/{supa_bucket}/{filename}"
        req = urllib.request.Request(
            upload_endpoint,
            data=raw_bytes,
            method="POST",
            headers={
                "Authorization": f"Bearer {supa_key}",
                "apikey": supa_key,
                "Content-Type": mime,
                "x-upsert": "true",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if resp.status in (200, 201):
                    return f"{supa_url}/storage/v1/object/public/{supa_bucket}/{filename}"
        except Exception as exc:
            app.logger.warning("Supabase Storage upload failed, falling back: %s", exc)

    # On Vercel read-only filesystem, embed compressed JPEG as Data URL in Cloud DB
    if os.environ.get("VERCEL") or IS_POSTGRES:
        b64 = base64.b64encode(raw_bytes).decode("ascii")
        return f"data:{mime};base64,{b64}"

    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    (UPLOADS_DIR / filename).write_bytes(raw_bytes)
    return f"/uploads/{filename}"


def extract_photo_from_request(filename_prefix: str) -> tuple[str | None, float | None, float | None, str | None]:
    """Reads multipart or base64 JSON photo upload + optional GPS coordinates."""
    gps_lat = None
    gps_lng = None

    if request.content_type and "multipart/form-data" in request.content_type:
        file = request.files.get("photo")
        if not file or not file.filename:
            return None, None, None, "Vui lòng chụp hoặc chọn ảnh minh chứng."
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "jpg"
        raw_bytes = file.read()
        if not raw_bytes:
            return None, None, None, "Tệp ảnh rỗng."
        photo_url = save_uploaded_photo(raw_bytes, file.mimetype or "image/jpeg", filename_prefix, ext)
        try:
            gps_lat = float(request.form.get("gps_lat")) if request.form.get("gps_lat") else None
            gps_lng = float(request.form.get("gps_lng")) if request.form.get("gps_lng") else None
        except ValueError:
            gps_lat, gps_lng = None, None
        return photo_url, gps_lat, gps_lng, None

    body = request.get_json(silent=True) or {}
    data_url = body.get("photo_data_url") or ""
    if not data_url.startswith("data:image/"):
        return None, None, None, "Vui lòng cung cấp ảnh minh chứng hợp lệ."
    try:
        header, b64_data = data_url.split(",", 1)
        ext = "png" if "png" in header else "webp" if "webp" in header else "jpg"
        mime = header.split(";")[0].replace("data:", "")
        raw_bytes = base64.b64decode(b64_data)
        photo_url = save_uploaded_photo(raw_bytes, mime, filename_prefix, ext)
        return photo_url, body.get("gps_lat"), body.get("gps_lng"), None
    except Exception:
        return None, None, None, "Không thể xử lý dữ liệu ảnh tải lên."


# ==============================================================================
# REAL EMAIL OTP SENDER (RESEND API OR GMAIL SMTP)
# ==============================================================================

def send_otp_email(to_email: str, full_name: str, otp_code: str) -> tuple[bool, str]:
    """
    Sends a real 6-digit password reset OTP email via Resend API or SMTP (Gmail App Password).
    Returns (sent_ok, mode_or_error_message).
    """
    subject = "GREENLOOP — Mã xác nhận đặt lại mật khẩu (OTP)"
    html_body = f"""
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #dce6df;border-radius:16px;background:#f8faf9;">
      <div style="text-align:center;margin-bottom:16px;">
        <h2 style="color:#123123;margin:0;">🌿 GREENLOOP</h2>
        <p style="color:#395144;font-size:14px;margin:4px 0 0;">Explore Green. Live Local.</p>
      </div>
      <p style="color:#132a1e;">Xin chào <strong>{full_name}</strong>,</p>
      <p style="color:#395144;">Bạn đã yêu cầu đặt lại mật khẩu tài khoản GREENLOOP. Mã xác nhận (OTP) của bạn là:</p>
      <div style="text-align:center;margin:20px 0;">
        <span style="display:inline-block;padding:14px 28px;font-size:28px;font-weight:800;letter-spacing:8px;color:#ffffff;background:#123123;border-radius:12px;">
          {otp_code}
        </span>
      </div>
      <p style="color:#647d6e;font-size:13px;">Mã có hiệu lực trong <strong>10 phút</strong>. Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email này.</p>
    </div>
    """

    # Option 1: Resend API (recommended for Vercel)
    resend_key = (os.environ.get("RESEND_API_KEY") or "").strip()
    email_from = (os.environ.get("EMAIL_FROM") or "GREENLOOP <onboarding@resend.dev>").strip()
    if resend_key:
        payload = json.dumps({
            "from": email_from,
            "to": [to_email],
            "subject": subject,
            "html": html_body,
        }).encode("utf-8")
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=payload,
            method="POST",
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                if resp.status in (200, 201):
                    return True, "resend"
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="ignore")
            return False, f"Resend API lỗi ({exc.code}): {err_body}"
        except Exception as exc:
            return False, f"Lỗi kết nối Resend: {exc}"

    # Option 2: Gmail / Standard SMTP
    smtp_host = (os.environ.get("SMTP_HOST") or "").strip()
    smtp_port = int(os.environ.get("SMTP_PORT") or "587")
    smtp_user = (os.environ.get("SMTP_USER") or "").strip()
    smtp_pass = (os.environ.get("SMTP_PASS") or "").strip()
    if smtp_host and smtp_user and smtp_pass:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = email_from if "@" in email_from else smtp_user
        msg["To"] = to_email
        msg.set_content(f"Mã OTP đặt lại mật khẩu GREENLOOP của bạn là: {otp_code} (hết hạn sau 10 phút).")
        msg.add_alternative(html_body, subtype="html")
        try:
            if smtp_port == 465:
                with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=12) as server:
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            else:
                with smtplib.SMTP(smtp_host, smtp_port, timeout=12) as server:
                    server.starttls()
                    server.login(smtp_user, smtp_pass)
                    server.send_message(msg)
            return True, "smtp"
        except Exception as exc:
            return False, f"Lỗi gửi Gmail SMTP: {exc}"

    return False, "not_configured"


# ==============================================================================
# AUTHENTICATION & RBAC HELPERS
# ==============================================================================

def get_current_user() -> dict[str, Any] | None:
    if hasattr(g, "_current_user"):
        return g._current_user

    token = None
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:].strip()
    if not token:
        token = request.cookies.get(COOKIE_NAME)

    if not token:
        g._current_user = None
        return None

    db = get_db()
    row = db.fetchone(
        """
        SELECT u.id, u.email, u.phone, u.full_name, u.avatar_url, u.role, u.passport_id, u.created_at, s.expires_at
        FROM auth_sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
        """,
        (token,),
    )
    db.close()

    if not row or row["expires_at"] < now_iso():
        g._current_user = None
        return None

    user = {
        "id": row["id"],
        "email": row["email"],
        "phone": row.get("phone") or "",
        "full_name": row["full_name"],
        "avatar_url": row["avatar_url"],
        "role": row["role"],
        "passport_id": row["passport_id"],
        "created_at": row["created_at"],
    }
    g._current_user = user
    return user


def create_session_token(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    expires = (datetime.datetime.now() + datetime.timedelta(days=30)).strftime("%Y-%m-%d %H:%M:%S")
    db = get_db()
    db.execute(
        "INSERT INTO auth_sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
        (token, user_id, expires, now_iso()),
    )
    db.commit()
    db.close()
    return token


def set_session_cookie(resp, token: str):
    is_https = bool(os.environ.get("VERCEL") or request.is_secure)
    resp.set_cookie(
        COOKIE_NAME,
        token,
        httponly=True,
        samesite="Lax",
        secure=is_https,
        max_age=30 * 86400,
    )
    return resp


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not get_current_user():
            return jsonify({"error": "Vui lòng đăng nhập để thực hiện thao tác này."}), 401
        return fn(*args, **kwargs)
    return wrapper


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Vui lòng đăng nhập bằng tài khoản Quản lý (Admin).", "error_en": "Please sign in with an Admin account."}), 401
        if user["role"] != "admin":
            return jsonify({"error": "Truy cập bị từ chối. Chỉ Quản lý (Admin) mới có quyền này.", "error_en": "Access denied. Admin role required."}), 403
        return fn(*args, **kwargs)
    return wrapper


def require_participant(fn):
    """Strictly enforces that only User (participant) accounts perform check-ins, photo submissions, and reward redemptions."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({"error": "Vui lòng đăng nhập bằng tài khoản Người dùng (Users).", "error_en": "Please sign in with a User account."}), 401
        if user["role"] != "participant":
            return jsonify({
                "error": "Tài khoản Admin chỉ dùng để quản lý và duyệt minh chứng, không thực hiện check-in hay nộp ảnh thay người dùng.",
                "error_en": "Admin accounts are for management and verification only, not participant check-ins or photo submissions."
            }), 403
        return fn(*args, **kwargs)
    return wrapper


# ==============================================================================
# REAL GPX TRACKLOG LOADER (public/tracklog/*.gpx) & SERIALIZATION
# ==============================================================================

TRACKLOG_DIR = BASE_DIR / "public" / "tracklog"
TRAIL_GPX_FILES = {
    "nui-co-tien": "Co_Tien.gpx",
    "nui-chin-khuc": "Nui_Chin_Khuc.gpx",
    "nui-hoang-nguu-son": "Hoang_Nguu_Son.gpx",
    "cuc-dong-mui-doi": "Cuc_Dong.gpx",
    "nui-san": "Nui_San.gpx",
    "hon-ba": "Hon_Ba.gpx",
}
_TRACKLOG_CACHE: dict[str, dict[str, Any]] = {}


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2.0 * r * math.asin(math.sqrt(min(1.0, a)))


def get_tracklog_file_for_slug(slug: str) -> Path | None:
    fname = TRAIL_GPX_FILES.get(slug)
    if not fname:
        return None
    fpath = TRACKLOG_DIR / fname
    return fpath if fpath.is_file() else None


def load_real_tracklog_for_slug(slug: str, seed_checkpoints: list[dict[str, Any]]) -> dict[str, Any] | None:
    """
    Parses the real GPX file in public/tracklog/ (cached in memory):
    - Returns a smooth ~300-point polyline for fast, exact Leaflet rendering
    - Snaps the named Vertical Stepper checkpoints onto actual coordinates along the GPX ascent leg
    - Computes real GPX distance, min/max elevation, and elevation gain
    """
    fpath = get_tracklog_file_for_slug(slug)
    if not fpath:
        return None

    mtime = fpath.stat().st_mtime
    cached = _TRACKLOG_CACHE.get(slug)
    if cached and cached.get("mtime") == mtime:
        return cached

    try:
        root = ET.parse(str(fpath)).getroot()
    except Exception as exc:
        app.logger.warning("Failed to parse GPX %s: %s", fpath, exc)
        return None

    raw_pts: list[tuple[float, float, float]] = []
    for elem in root.iter():
        tag = elem.tag.split("}")[-1]
        if tag in ("trkpt", "rtept"):
            lat_s, lon_s = elem.attrib.get("lat"), elem.attrib.get("lon")
            if lat_s is None or lon_s is None:
                continue
            ele_v = 0.0
            for child in elem:
                if child.tag.split("}")[-1] == "ele" and child.text:
                    try:
                        ele_v = float(child.text)
                    except ValueError:
                        ele_v = 0.0
                    break
            raw_pts.append((round(float(lat_s), 6), round(float(lon_s), 6), round(ele_v, 1)))

    if len(raw_pts) < 2:
        return None

    # Compute real stats from full raw GPX track
    total_dist = 0.0
    elev_gain = 0.0
    min_ele = raw_pts[0][2]
    max_ele = raw_pts[0][2]
    max_ele_idx = 0

    for i in range(len(raw_pts)):
        e = raw_pts[i][2]
        if e < min_ele:
            min_ele = e
        if e > max_ele:
            max_ele = e
            max_ele_idx = i
        if i > 0:
            total_dist += _haversine_km(raw_pts[i - 1][0], raw_pts[i - 1][1], raw_pts[i][0], raw_pts[i][1])
            diff_e = e - raw_pts[i - 1][2]
            if diff_e > 0:
                elev_gain += diff_e

    # Downsample smoothly to <= 320 points for fast Leaflet rendering while preserving exact start, peak, end
    max_polyline_pts = 320
    if len(raw_pts) <= max_polyline_pts:
        sampled = raw_pts
    else:
        step = (len(raw_pts) - 1) / (max_polyline_pts - 1)
        indices = sorted({int(round(i * step)) for i in range(max_polyline_pts)} | {0, max_ele_idx, len(raw_pts) - 1})
        sampled = [raw_pts[i] for i in indices]

    polyline = [[p[0], p[1], int(round(p[2]))] for p in sampled]

    # Determine destination/summit index for stepper milestones:
    # Out-and-back tracks end right where they started (< 0.25 km apart), so summit is max_ele_idx;
    # Point-to-point tracks (like Cực Đông) end at the final destination point!
    start_end_gap = _haversine_km(raw_pts[0][0], raw_pts[0][1], raw_pts[-1][0], raw_pts[-1][1])
    dest_idx = max_ele_idx if (start_end_gap < 0.35 and max_ele_idx > 10) else (len(raw_pts) - 1)

    num_cp = max(2, len(seed_checkpoints))
    snapped_checkpoints = []
    for i in range(num_cp):
        frac = i / (num_cp - 1)
        pt_idx = min(len(raw_pts) - 1, int(round(dest_idx * frac)))
        lat, lng, ele = raw_pts[pt_idx]
        template = seed_checkpoints[i] if i < len(seed_checkpoints) else {}
        cp_type = template.get("type") or ("start" if i == 0 else "summit" if i == num_cp - 1 else "checkpoint")
        snapped_checkpoints.append({
            "lat": lat,
            "lng": lng,
            "ele": int(round(ele)),
            "name": template.get("name") or f"Điểm dừng {i + 1}",
            "name_en": template.get("name_en") or template.get("name") or f"Checkpoint {i + 1}",
            "type": cp_type,
        })

    result = {
        "mtime": mtime,
        "filename": fpath.name,
        "public_url": f"/public/tracklog/{fpath.name}",
        "polyline": polyline,
        "checkpoints": snapped_checkpoints,
        "stats": {
            "is_real_gpx": True,
            "filename": fpath.name,
            "raw_points": len(raw_pts),
            "distance_km": round(total_dist, 2),
            "ele_min": int(round(min_ele)),
            "ele_max": int(round(max_ele)),
            "elevation_gain_m": int(round(elev_gain)),
        },
    }
    _TRACKLOG_CACHE[slug] = result
    return result


def serialize_trail(row: dict[str, Any], include_details: bool = True) -> dict[str, Any]:
    i18n = TRAILS_I18N_MAP.get(row["slug"], {})
    seed_coords = i18n.get("tracklog_coordinates", [])
    real_gpx = load_real_tracklog_for_slug(row["slug"], seed_coords)

    data = {
        "id": row["id"],
        "slug": row["slug"],
        "name": row["name"],
        "tagline": row["tagline"],
        "tagline_en": i18n.get("tagline_en", row["tagline"]),
        "location": row["location"],
        "location_en": i18n.get("location_en", row["location"]),
        "difficulty": row["difficulty"],
        "distance_km": real_gpx["stats"]["distance_km"] if real_gpx else row["distance_km"],
        "duration_text": row["duration_text"],
        "duration_text_en": i18n.get("duration_text_en", row["duration_text"]),
        "duration_category": row["duration_category"],
        "elevation_gain_m": real_gpx["stats"]["elevation_gain_m"] if real_gpx else row["elevation_gain_m"],
        "rating": row["rating"],
        "trail_types": json.loads(row["trail_types"] or "[]"),
        "cover_image_url": row["cover_image_url"],
        "gpx_file_url": f"/api/trails/{row['slug']}/gpx",
        "has_real_gpx": bool(real_gpx),
        "created_at": row["created_at"],
    }
    if include_details:
        if real_gpx:
            coords = real_gpx["checkpoints"]
            polyline = real_gpx["polyline"]
            tracklog_stats = real_gpx["stats"]
        else:
            coords = json.loads(row["tracklog_coordinates"] or "[]")
            for idx, pt in enumerate(coords):
                if "name_en" not in pt and idx < len(seed_coords):
                    pt["name_en"] = seed_coords[idx].get("name_en", pt.get("name", ""))
            polyline = [[pt["lat"], pt["lng"], pt.get("ele", 0)] for pt in coords]
            tracklog_stats = {
                "is_real_gpx": False,
                "filename": f"greenloop-{row['slug']}.gpx",
                "raw_points": len(coords),
                "distance_km": row["distance_km"],
                "ele_min": min((pt.get("ele", 0) for pt in coords), default=0),
                "ele_max": max((pt.get("ele", 0) for pt in coords), default=0),
                "elevation_gain_m": row["elevation_gain_m"],
            }

        data.update(
            {
                "description": row["description"],
                "description_en": i18n.get("description_en", row["description"]),
                "experiences": json.loads(row["experiences"] or "[]"),
                "experiences_en": i18n.get("experiences_en", json.loads(row["experiences"] or "[]")),
                "directions_guide": row["directions_guide"],
                "directions_guide_en": i18n.get("directions_guide_en", row["directions_guide"]),
                "tracklog_coordinates": coords,
                "tracklog_polyline": polyline,
                "tracklog_stats": tracklog_stats,
                "highlights": json.loads(row["highlights"] or "[]"),
                "before_you_go": json.loads(row["before_you_go"] or "[]"),
                "before_you_go_en": i18n.get("before_you_go_en", json.loads(row["before_you_go"] or "[]")),
            }
        )
    return data


def slugify(text: str) -> str:
    s = text.lower().strip()
    replacements = {
        "àáạảãâầấậẩẫăằắặẳẵ": "a",
        "èéẹẻẽêềếệểễ": "e",
        "ìíịỉĩ": "i",
        "òóọỏõôồốộổỗơờớợởỡ": "o",
        "ùúụủũưừứựửữ": "u",
        "ỳýỵỷỹ": "y",
        "đ": "d",
    }
    for chars, rep in replacements.items():
        for ch in chars:
            s = s.replace(ch, rep)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or f"location-{secrets.token_hex(3)}"


def build_gpx_xml(trail: dict[str, Any]) -> str:
    coords = trail.get("tracklog_coordinates") or []
    wpts = []
    trkpts = []
    for pt in coords:
        lat, lng, ele = pt.get("lat"), pt.get("lng"), pt.get("ele", 0)
        name = (pt.get("name") or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        if lat is None or lng is None:
            continue
        if name:
            wpts.append(f'  <wpt lat="{lat}" lon="{lng}"><ele>{ele}</ele><name>{name}</name></wpt>')
        trkpts.append(f'      <trkpt lat="{lat}" lon="{lng}"><ele>{ele}</ele></trkpt>')
    trail_name = trail["name"].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    trail_desc = trail["tagline"].replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<gpx version="1.1" creator="GREENLOOP" xmlns="http://www.topografix.com/GPX/1/1">\n'
        f"  <metadata>\n    <name>{trail_name}</name>\n    <desc>{trail_desc}</desc>\n  </metadata>\n"
        + "\n".join(wpts)
        + "\n  <trk>\n"
        + f"    <name>{trail_name}</name>\n    <trkseg>\n"
        + "\n".join(trkpts)
        + "\n    </trkseg>\n  </trk>\n</gpx>\n"
    )


def parse_gpx_xml(xml_text: str) -> list[dict[str, Any]]:
    root = ET.fromstring(xml_text)
    points: list[dict[str, Any]] = []
    for elem in root.iter():
        tag = elem.tag.split("}")[-1]
        if tag in ("trkpt", "rtept", "wpt"):
            lat, lon = elem.attrib.get("lat"), elem.attrib.get("lon")
            if lat is not None and lon is not None:
                ele, name = 0, ""
                for child in elem:
                    ctag = child.tag.split("}")[-1]
                    if ctag == "ele" and child.text:
                        try:
                            ele = int(float(child.text))
                        except ValueError:
                            ele = 0
                    elif ctag == "name" and child.text:
                        name = child.text.strip()
                points.append({
                    "lat": round(float(lat), 6),
                    "lng": round(float(lon), 6),
                    "ele": ele,
                    "name": name or f"Point {len(points) + 1}",
                    "type": "checkpoint",
                })
    if points:
        points[0]["type"] = "start"
        points[-1]["type"] = "summit"
    return points


def find_trail_row(db, id_or_slug: str):
    if str(id_or_slug).isdigit():
        return db.fetchone("SELECT * FROM trails WHERE id = ?", (int(id_or_slug),))
    return db.fetchone("SELECT * FROM trails WHERE slug = ?", (id_or_slug,))


def build_user_passport_data(db, user: dict[str, Any]) -> dict[str, Any]:
    uid = user["id"]

    sessions = db.fetchall(
        """
        SELECT s.*, t.name AS trail_name, t.slug AS trail_slug, t.location, t.distance_km, t.difficulty, t.cover_image_url
        FROM user_trail_sessions s
        JOIN trails t ON t.id = s.trail_id
        WHERE s.user_id = ?
        ORDER BY s.checkin_time DESC
        """,
        (uid,),
    )

    trail_subs = db.fetchall(
        """
        SELECT sub.*, t.name AS trail_name, t.slug AS trail_slug, a.title AS activity_title
        FROM activity_submissions sub
        JOIN trails t ON t.id = sub.trail_id
        JOIN trail_activities a ON a.id = sub.activity_id
        WHERE sub.user_id = ?
        ORDER BY sub.captured_at DESC
        """,
        (uid,),
    )

    action_subs = db.fetchall(
        """
        SELECT * FROM green_action_submissions
        WHERE user_id = ?
        ORDER BY captured_at DESC
        """,
        (uid,),
    )

    redeemed_rows = db.fetchall(
        "SELECT reward_id, redeemed_at FROM gp_redeemed_rewards WHERE user_id = ? ORDER BY redeemed_at DESC",
        (uid,),
    )
    redeemed_ids = [r["reward_id"] for r in redeemed_rows]

    # Compute Green Points from ALL Admin-verified actions & trail activities
    approved_action_ids = set()
    action_gp = 0
    waste_kg = 0.0
    businesses = 0
    crafts = 0
    action_subs_map: dict[str, Any] = {}

    for s in action_subs:
        s["admin_verified"] = bool(s["admin_verified"])
        aid = s["action_id"]
        if aid not in action_subs_map:
            action_subs_map[aid] = s
        if s["verification_status"] == "approved" and aid not in approved_action_ids:
            approved_action_ids.add(aid)
            meta = GP_ACTIONS_MAP.get(aid)
            if meta:
                action_gp += meta["points"]
                waste_kg += meta["waste_kg"]
                businesses += meta["businesses_supported"]
                crafts += meta["craft_count"]

    approved_trail_acts = sum(1 for s in trail_subs if s["verification_status"] == "approved")
    completed_trails = sum(1 for s in sessions if s["status"] == "completed")
    trail_gp = approved_trail_acts * 15 + completed_trails * 20

    total_earned_gp = action_gp + trail_gp
    spent_gp = sum(GP_REWARDS_CATALOG[rid]["cost"] for rid in redeemed_ids if rid in GP_REWARDS_CATALOG)
    available_gp = max(0, total_earned_gp - spent_gp)

    if total_earned_gp >= 80:
        level_name, level_num, next_level_gp = "Green Guardian", 2, 150
    elif total_earned_gp >= 30:
        level_name, level_num, next_level_gp = "Green Explorer", 1, 80
    else:
        level_name, level_num, next_level_gp = "Green Starter", 0, 30

    # Unified Check-in Photo Gallery for My Passport (Green Trails + Green Actions)
    checkin_photos = []
    for s in trail_subs:
        checkin_photos.append({
            "id": f"trail-{s['id']}",
            "source": "trail",
            "title": s["activity_title"],
            "location_name": s["trail_name"],
            "trail_slug": s["trail_slug"],
            "photo_url": s["photo_url"],
            "captured_at": s["captured_at"],
            "gps_lat": s["gps_lat"],
            "gps_lng": s["gps_lng"],
            "admin_verified": bool(s["admin_verified"]),
            "verification_status": s["verification_status"],
            "admin_note": s["admin_note"],
            "points": 15,
        })
    for s in action_subs:
        meta = GP_ACTIONS_MAP.get(s["action_id"], {})
        checkin_photos.append({
            "id": f"action-{s['id']}",
            "source": "action",
            "action_id": s["action_id"],
            "title": meta.get("title_vi", s["action_id"]),
            "title_en": meta.get("title_en", s["action_id"]),
            "location_name": "Green Actions — Nha Trang",
            "photo_url": s["photo_url"],
            "captured_at": s["captured_at"],
            "gps_lat": s["gps_lat"],
            "gps_lng": s["gps_lng"],
            "admin_verified": bool(s["admin_verified"]),
            "verification_status": s["verification_status"],
            "admin_note": s["admin_note"],
            "points": meta.get("points", 5),
        })
    checkin_photos.sort(key=lambda x: x["captured_at"] or "", reverse=True)

    return {
        "passport_id": user["passport_id"],
        "total_earned_gp": total_earned_gp,
        "spent_gp": spent_gp,
        "available_gp": available_gp,
        "level_name": level_name,
        "level_num": level_num,
        "next_level_gp": next_level_gp,
        "completed_trails": completed_trails,
        "in_progress_trails": sum(1 for s in sessions if s["status"] == "in_progress"),
        "approved_activities": len(approved_action_ids) + approved_trail_acts,
        "approved_action_ids": list(approved_action_ids),
        "pending_activities": sum(1 for p in checkin_photos if p["verification_status"] == "pending"),
        "impact": {
            "activities_completed": len(approved_action_ids) + approved_trail_acts,
            "waste_kg": round(waste_kg, 1),
            "businesses_supported": businesses,
            "craft_experiences": crafts,
        },
        "sessions": sessions,
        "action_submissions": action_subs_map,
        "checkin_photos": checkin_photos,
        "redeemed_rewards": redeemed_ids,
    }


# ==============================================================================
# CONFIG & AUTHENTICATION + FORGOT PASSWORD OTP ROUTES
# ==============================================================================

@app.route("/api/health", methods=["GET"])
def api_health():
    db_ok = ensure_db_initialized()
    return jsonify({
        "ok": db_ok,
        "is_vercel": IS_VERCEL,
        "db_mode": "postgresql" if IS_POSTGRES else "sqlite",
        "db_env_key": DB_ENV_KEY or None,
        "db_initialized": db_mod.DB_INITIALIZED,
        "db_error": db_mod.DB_INIT_ERROR,
        "index_exists": (BASE_DIR / "index.html").exists(),
        "tracklog_count": len(list(TRACKLOG_DIR.glob("*.gpx"))) if TRACKLOG_DIR.exists() else 0,
    }), 200 if db_ok else 503


@app.route("/api/config", methods=["GET"])
def api_config():
    ensure_db_initialized()
    public_url = (
        os.environ.get("PUBLIC_APP_URL")
        or os.environ.get("NEXT_PUBLIC_APP_URL")
        or os.environ.get("VITE_APP_URL")
        or ""
    ).rstrip("/")
    return jsonify({
        "public_app_url": public_url,
        "db_mode": "postgresql" if IS_POSTGRES else "sqlite",
        "db_initialized": db_mod.DB_INITIALIZED,
        "db_error": db_mod.DB_INIT_ERROR,
        "storage_mode": "supabase" if (os.environ.get("SUPABASE_URL") and os.environ.get("SUPABASE_SERVICE_ROLE_KEY")) else "inline_or_local",
        "email_configured": bool(os.environ.get("RESEND_API_KEY") or (os.environ.get("SMTP_HOST") and os.environ.get("SMTP_USER"))),
    })


@app.route("/api/auth/register", methods=["POST"])
def api_register():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    phone = (body.get("phone") or "").strip()
    password = body.get("password") or ""
    full_name = (body.get("full_name") or "").strip()
    requested_uid = (body.get("user_id") or "").strip().upper()

    if not full_name:
        return jsonify({"error": "Vui lòng nhập tên hiển thị của bạn."}), 400
    if not email or "@" not in email:
        return jsonify({"error": "Vui lòng nhập địa chỉ Gmail hợp lệ (dùng để khôi phục mật khẩu)."}), 400
    if len(password) < 6:
        return jsonify({"error": "Mật khẩu phải có ít nhất 6 ký tự."}), 400

    db = get_db()
    if db.fetchone("SELECT id FROM users WHERE email = ?", (email,)):
        db.close()
        return jsonify({"error": "Email này đã được đăng ký trước đó."}), 400

    if phone and db.fetchone("SELECT id FROM users WHERE phone = ?", (phone,)):
        db.close()
        return jsonify({"error": "Số điện thoại này đã được đăng ký."}), 400

    if requested_uid:
        if db.fetchone("SELECT id FROM users WHERE passport_id = ?", (requested_uid,)):
            db.close()
            return jsonify({"error": f"User ID '{requested_uid}' đã tồn tại, vui lòng chọn mã khác hoặc để trống để hệ thống tự cấp."}), 400
        passport_id = requested_uid
    else:
        cnt = db.fetchone("SELECT COUNT(*) AS cnt FROM users WHERE role = 'participant'")["cnt"]
        num = cnt + 1
        passport_id = f"GP{num:03d}"
        while db.fetchone("SELECT id FROM users WHERE passport_id = ?", (passport_id,)):
            num += 1
            passport_id = f"GP{num:03d}"

    avatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
    user_id = db.insert_returning_id(
        """
        INSERT INTO users (email, phone, password_hash, full_name, avatar_url, role, passport_id, created_at)
        VALUES (?, ?, ?, ?, ?, 'participant', ?, ?)
        """,
        (email, phone or None, hash_password(password), full_name, avatar, passport_id, now_iso()),
    )
    db.commit()
    db.close()

    token = create_session_token(user_id)
    user_obj = {
        "id": user_id,
        "email": email,
        "phone": phone,
        "full_name": full_name,
        "avatar_url": avatar,
        "role": "participant",
        "passport_id": passport_id,
    }
    resp = make_response(jsonify({"user": user_obj, "token": token}), 201)
    return set_session_cookie(resp, token)


@app.route("/api/auth/login", methods=["POST"])
def api_login():
    body = request.get_json(silent=True) or {}
    role_tab = (body.get("role_tab") or "participant").strip().lower()
    user_code = (body.get("user_id") or "").strip().upper()
    identifier = (body.get("identifier") or body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    if not identifier or not password:
        return jsonify({"error": "Vui lòng nhập đầy đủ Tên tài khoản (Email/SĐT) và Mật khẩu."}), 400

    db = get_db()
    row = db.fetchone(
        "SELECT * FROM users WHERE LOWER(email) = ? OR phone = ?",
        (identifier, identifier),
    )
    db.close()

    if not row or not verify_password(password, row["password_hash"]):
        return jsonify({"error": "Tên tài khoản hoặc mật khẩu không chính xác."}), 401

    # Validate Role Tab match (Users vs Admin)
    expected_role = "admin" if role_tab == "admin" else "participant"
    if row["role"] != expected_role:
        if expected_role == "admin":
            return jsonify({"error": "Tài khoản này không có quyền Admin. Vui lòng chuyển sang tab Users."}), 403
        return jsonify({"error": "Đây là tài khoản Quản trị viên. Vui lòng chuyển sang tab Admin để đăng nhập."}), 403

    # Validate User ID / Admin ID if provided
    if user_code and row["passport_id"].upper() != user_code:
        id_label = "Admin ID" if expected_role == "admin" else "User ID"
        return jsonify({"error": f"{id_label} không khớp với tài khoản này (Mã đúng: {row['passport_id']})."}), 401

    token = create_session_token(row["id"])
    user_obj = {
        "id": row["id"],
        "email": row["email"],
        "phone": row.get("phone") or "",
        "full_name": row["full_name"],
        "avatar_url": row["avatar_url"],
        "role": row["role"],
        "passport_id": row["passport_id"],
    }
    resp = make_response(jsonify({"user": user_obj, "token": token}), 200)
    return set_session_cookie(resp, token)


@app.route("/api/auth/logout", methods=["POST"])
def api_logout():
    token = request.cookies.get(COOKIE_NAME)
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:].strip()
    if token:
        db = get_db()
        db.execute("DELETE FROM auth_sessions WHERE token = ?", (token,))
        db.commit()
        db.close()
    resp = make_response(jsonify({"ok": True}), 200)
    is_https = bool(os.environ.get("VERCEL") or request.is_secure)
    resp.delete_cookie(COOKIE_NAME, samesite="Lax", secure=is_https, httponly=True)
    return resp


@app.route("/api/auth/forgot-password", methods=["POST"])
def api_forgot_password():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    if not email or "@" not in email:
        return jsonify({"error": "Vui lòng nhập địa chỉ Gmail đã đăng ký."}), 400

    db = get_db()
    user = db.fetchone("SELECT id, email, full_name FROM users WHERE LOWER(email) = ?", (email,))
    if not user:
        db.close()
        return jsonify({"error": "Không tìm thấy tài khoản nào đăng ký với Gmail này."}), 404

    otp_code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = (datetime.datetime.now() + datetime.timedelta(minutes=10)).strftime("%Y-%m-%d %H:%M:%S")

    db.execute("UPDATE password_reset_otps SET used = 1 WHERE user_id = ? AND used = 0", (user["id"],))
    db.insert_returning_id(
        """
        INSERT INTO password_reset_otps (user_id, email, otp_hash, expires_at, used, created_at)
        VALUES (?, ?, ?, ?, 0, ?)
        """,
        (user["id"], user["email"], hash_otp(otp_code), expires_at, now_iso()),
    )
    db.commit()
    db.close()

    sent_ok, mode_or_err = send_otp_email(user["email"], user["full_name"], otp_code)
    if sent_ok:
        return jsonify({
            "ok": True,
            "delivery": mode_or_err,
            "message": f"Mã OTP 6 chữ số đã được gửi tới Gmail {user['email']} (hiệu lực 10 phút).",
        })

    if mode_or_err == "not_configured":
        print(f"[GREENLOOP OTP DEV FALLBACK] Email={user['email']} | OTP={otp_code} (expires in 10 mins)")
        return jsonify({
            "ok": True,
            "delivery": "dev_console",
            "dev_hint": "Chưa cấu hình RESEND_API_KEY hoặc SMTP_USER/SMTP_PASS trong biến môi trường. Mã OTP tạm thời đã được in ra console server để test nội bộ.",
            "message": "Chưa cấu hình dịch vụ gửi Email (RESEND_API_KEY / Gmail SMTP). Kiểm tra Terminal server để lấy mã OTP test nội bộ.",
        })

    return jsonify({"error": f"Không thể gửi email OTP: {mode_or_err}"}), 500


@app.route("/api/auth/reset-password", methods=["POST"])
def api_reset_password():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    otp_code = (body.get("otp") or "").strip()
    new_password = body.get("new_password") or ""

    if not email or not otp_code:
        return jsonify({"error": "Vui lòng nhập đầy đủ Gmail và mã xác nhận 6 chữ số."}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Mật khẩu mới cần ít nhất 6 ký tự."}), 400

    db = get_db()
    otp_row = db.fetchone(
        """
        SELECT * FROM password_reset_otps
        WHERE LOWER(email) = ? AND used = 0
        ORDER BY id DESC LIMIT 1
        """,
        (email,),
    )
    if not otp_row:
        db.close()
        return jsonify({"error": "Mã OTP không tồn tại hoặc đã được sử dụng."}), 400
    if otp_row["expires_at"] < now_iso():
        db.close()
        return jsonify({"error": "Mã OTP đã hết hạn (quá 10 phút). Vui lòng yêu cầu gửi lại mã mới."}), 400
    if otp_row["otp_hash"] != hash_otp(otp_code):
        db.close()
        return jsonify({"error": "Mã OTP không chính xác. Vui lòng kiểm tra lại Gmail."}), 400

    db.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hash_password(new_password), otp_row["user_id"]))
    db.execute("UPDATE password_reset_otps SET used = 1 WHERE id = ?", (otp_row["id"],))
    db.commit()
    db.close()
    return jsonify({"ok": True, "message": "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới."})


@app.route("/api/auth/me", methods=["GET"])
def api_me():
    user = get_current_user()
    if not user:
        return jsonify({"user": None, "passport": None})
    db = get_db()
    passport = build_user_passport_data(db, user)
    db.close()
    return jsonify({"user": user, "passport": passport})


# ==============================================================================
# GREEN ACTIONS (PHOTO + QR + ADMIN VERIFICATION) & REWARDS API
# ==============================================================================

@app.route("/api/green-actions", methods=["GET"])
def api_list_green_actions():
    user = get_current_user()
    my_subs: dict[str, Any] = {}
    admin_subs: list[dict[str, Any]] = []

    db = get_db()
    if user:
        for s in db.fetchall("SELECT * FROM green_action_submissions WHERE user_id = ? ORDER BY captured_at DESC", (user["id"],)):
            s["admin_verified"] = bool(s["admin_verified"])
            if s["action_id"] not in my_subs:
                my_subs[s["action_id"]] = s

        if user["role"] == "admin":
            admin_subs = db.fetchall(
                """
                SELECT s.*, u.full_name AS participant_name, u.email AS participant_email, u.passport_id
                FROM green_action_submissions s
                JOIN users u ON u.id = s.user_id
                ORDER BY s.captured_at DESC
                """
            )
            for s in admin_subs:
                s["admin_verified"] = bool(s["admin_verified"])
    db.close()

    return jsonify({
        "actions": GREEN_ACTIONS_SEED,
        "my_submissions": my_subs,
        "admin_submissions": admin_subs,
    })


@app.route("/api/green-actions/<action_id>/submit", methods=["POST"])
@require_participant
def api_submit_green_action_photo(action_id: str):
    """Participant submits photo proof for a Green Action. ALWAYS forces admin_verified = 0."""
    if action_id not in GP_ACTIONS_MAP:
        return jsonify({"error": "Hoạt động xanh không tồn tại."}), 404

    user = get_current_user()
    photo_url, gps_lat, gps_lng, err = extract_photo_from_request(f"ga_u{user['id']}_{action_id}")
    if err:
        return jsonify({"error": err}), 400

    qr_token = request.form.get("qr_token") if (request.content_type and "multipart/form-data" in request.content_type) else (request.get_json(silent=True) or {}).get("qr_token")
    ts = now_iso()

    db = get_db()
    existing = db.fetchone(
        "SELECT id FROM green_action_submissions WHERE user_id = ? AND action_id = ? ORDER BY captured_at DESC LIMIT 1",
        (user["id"], action_id),
    )
    if existing:
        db.execute(
            """
            UPDATE green_action_submissions
            SET photo_url = ?, qr_token = ?, captured_at = ?, gps_lat = ?, gps_lng = ?,
                admin_verified = 0, verification_status = 'pending',
                verified_by = NULL, verified_at = NULL, admin_note = NULL
            WHERE id = ?
            """,
            (photo_url, qr_token, ts, gps_lat, gps_lng, existing["id"]),
        )
        sub_id = existing["id"]
    else:
        sub_id = db.insert_returning_id(
            """
            INSERT INTO green_action_submissions (
                user_id, action_id, qr_token, photo_url, captured_at,
                gps_lat, gps_lng, admin_verified, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'pending')
            """,
            (user["id"], action_id, qr_token, photo_url, ts, gps_lat, gps_lng),
        )
    db.commit()
    sub = db.fetchone("SELECT * FROM green_action_submissions WHERE id = ?", (sub_id,))
    sub["admin_verified"] = bool(sub["admin_verified"])
    db.close()
    return jsonify({"submission": sub}), 201


@app.route("/api/rewards/redeem", methods=["POST"])
@require_participant
def api_redeem_reward():
    user = get_current_user()
    body = request.get_json(silent=True) or {}
    reward_id = (body.get("rewardId") or "").strip()
    if reward_id not in GP_REWARDS_CATALOG:
        return jsonify({"error": "Phần thưởng không tồn tại."}), 404

    db = get_db()
    passport = build_user_passport_data(db, user)
    if reward_id in passport["redeemed_rewards"]:
        db.close()
        return jsonify({"error": "Bạn đã đổi phần thưởng này rồi."}), 400

    cost = GP_REWARDS_CATALOG[reward_id]["cost"]
    if passport["available_gp"] < cost:
        db.close()
        return jsonify({"error": f"Cần thêm {cost - passport['available_gp']} GP nữa để đổi phần thưởng này."}), 400

    db.insert_returning_id(
        "INSERT INTO gp_redeemed_rewards (user_id, reward_id, redeemed_at) VALUES (?, ?, ?)",
        (user["id"], reward_id, now_iso()),
    )
    db.commit()
    updated_passport = build_user_passport_data(db, user)
    db.close()
    return jsonify({"passport": updated_passport, "code": GP_REWARDS_CATALOG[reward_id]["code"]})


# ==============================================================================
# GREEN TRAILS (6 KHÁNH HÒA LOCATIONS, DETAIL, GPX, PHOTO SUBMISSIONS)
# ==============================================================================

@app.route("/api/trails", methods=["GET"])
def api_list_trails():
    q = (request.args.get("q") or "").strip().lower()
    difficulty = (request.args.get("difficulty") or "").strip()
    duration = (request.args.get("duration") or "").strip()
    trail_type = (request.args.get("type") or "").strip()

    db = get_db()
    rows = db.fetchall("SELECT * FROM trails ORDER BY id ASC")
    act_counts = {r["trail_id"]: r["cnt"] for r in db.fetchall("SELECT trail_id, COUNT(*) AS cnt FROM trail_activities GROUP BY trail_id")}
    db.close()

    result = []
    for row in rows:
        item = serialize_trail(row, include_details=False)
        item["activity_count"] = act_counts.get(row["id"], 0)
        if q:
            haystack = f"{item['name']} {item['location']} {item['tagline']} {' '.join(item['trail_types'])}".lower()
            if q not in haystack:
                continue
        if difficulty and difficulty != "All" and item["difficulty"] != difficulty:
            continue
        if duration and duration != "All" and item["duration_category"] != duration:
            continue
        if trail_type and trail_type != "All" and trail_type not in item["trail_types"]:
            continue
        result.append(item)

    return jsonify({"trails": result})


@app.route("/api/trails/<id_or_slug>", methods=["GET"])
def api_get_trail_detail(id_or_slug: str):
    db = get_db()
    row = find_trail_row(db, id_or_slug)
    if not row:
        db.close()
        return jsonify({"error": "Không tìm thấy địa điểm."}), 404

    trail = serialize_trail(row, include_details=True)
    activities = db.fetchall("SELECT * FROM trail_activities WHERE trail_id = ? ORDER BY order_index ASC, id ASC", (trail["id"],))
    seed_acts = TRAILS_I18N_MAP.get(trail["slug"], {}).get("activities", [])
    for idx, a in enumerate(activities):
        a["requires_photo"] = bool(a["requires_photo"])
        if idx < len(seed_acts):
            a["title_en"] = seed_acts[idx].get("title_en", a["title"])
            a["description_en"] = seed_acts[idx].get("description_en", a["description"])
        else:
            a["title_en"] = a["title"]
            a["description_en"] = a["description"]

    user = get_current_user()
    active_session = None
    my_submissions: dict[str, Any] = {}
    admin_trail_submissions = []

    if user:
        active_session = db.fetchone(
            "SELECT * FROM user_trail_sessions WHERE user_id = ? AND trail_id = ? ORDER BY checkin_time DESC LIMIT 1",
            (user["id"], trail["id"]),
        )
        for s in db.fetchall(
            """
            SELECT sub.*, u.full_name AS verified_by_name
            FROM activity_submissions sub
            LEFT JOIN users u ON u.id = sub.verified_by
            WHERE sub.user_id = ? AND sub.trail_id = ?
            ORDER BY sub.captured_at DESC
            """,
            (user["id"], trail["id"]),
        ):
            aid_key = str(s["activity_id"])
            if aid_key not in my_submissions:
                s["admin_verified"] = bool(s["admin_verified"])
                my_submissions[aid_key] = s

        if user["role"] == "admin":
            admin_trail_submissions = db.fetchall(
                """
                SELECT sub.*, u.full_name AS participant_name, u.email AS participant_email,
                       u.passport_id, a.title AS activity_title
                FROM activity_submissions sub
                JOIN users u ON u.id = sub.user_id
                JOIN trail_activities a ON a.id = sub.activity_id
                WHERE sub.trail_id = ?
                ORDER BY sub.captured_at DESC
                """,
                (trail["id"],),
            )
            for s in admin_trail_submissions:
                s["admin_verified"] = bool(s["admin_verified"])

    db.close()
    trail["activities"] = activities
    return jsonify({
        "trail": trail,
        "session": active_session,
        "my_submissions": my_submissions,
        "admin_trail_submissions": admin_trail_submissions,
    })


@app.route("/api/trails/<id_or_slug>/gpx", methods=["GET"])
def api_download_gpx(id_or_slug: str):
    db = get_db()
    row = find_trail_row(db, id_or_slug)
    db.close()
    if not row:
        return jsonify({"error": "Not found"}), 404

    # Serve the exact original .gpx file from public/tracklog/ if available!
    real_file = get_tracklog_file_for_slug(row["slug"])
    if real_file:
        return send_from_directory(
            str(TRACKLOG_DIR),
            real_file.name,
            mimetype="application/gpx+xml",
            as_attachment=True,
            download_name=real_file.name,
        )

    trail = serialize_trail(row, include_details=True)
    return Response(
        build_gpx_xml(trail),
        mimetype="application/gpx+xml",
        headers={"Content-Disposition": f'attachment; filename="greenloop-{trail["slug"]}.gpx"'},
    )


@app.route("/api/trails/<int:trail_id>/start", methods=["POST"])
@require_participant
def api_start_trail(trail_id: int):
    user = get_current_user()
    db = get_db()
    if not db.fetchone("SELECT id FROM trails WHERE id = ?", (trail_id,)):
        db.close()
        return jsonify({"error": "Không tìm thấy địa điểm."}), 404

    existing = db.fetchone(
        "SELECT * FROM user_trail_sessions WHERE user_id = ? AND trail_id = ? AND status = 'in_progress' ORDER BY checkin_time DESC LIMIT 1",
        (user["id"], trail_id),
    )
    if existing:
        db.close()
        return jsonify({"session": existing, "resumed": True})

    sess_id = db.insert_returning_id(
        "INSERT INTO user_trail_sessions (user_id, trail_id, checkin_time, checkout_time, status) VALUES (?, ?, ?, NULL, 'in_progress')",
        (user["id"], trail_id, now_iso()),
    )
    db.commit()
    session_row = db.fetchone("SELECT * FROM user_trail_sessions WHERE id = ?", (sess_id,))
    db.close()
    return jsonify({"session": session_row, "resumed": False}), 201


@app.route("/api/trails/<int:trail_id>/activities/<int:activity_id>/submit", methods=["POST"])
@require_participant
def api_submit_trail_activity_photo(trail_id: int, activity_id: int):
    """Participant submits photo proof for a Green Trails checkpoint. ALWAYS forces admin_verified = 0."""
    user = get_current_user()
    db = get_db()
    if not db.fetchone("SELECT id FROM trail_activities WHERE id = ? AND trail_id = ?", (activity_id, trail_id)):
        db.close()
        return jsonify({"error": "Hoạt động không tồn tại."}), 404

    photo_url, gps_lat, gps_lng, err = extract_photo_from_request(f"gt_u{user['id']}_t{trail_id}_a{activity_id}")
    if err:
        db.close()
        return jsonify({"error": err}), 400

    ts = now_iso()
    sess = db.fetchone(
        "SELECT id FROM user_trail_sessions WHERE user_id = ? AND trail_id = ? AND status = 'in_progress' ORDER BY checkin_time DESC LIMIT 1",
        (user["id"], trail_id),
    )
    if sess:
        session_id = sess["id"]
    else:
        session_id = db.insert_returning_id(
            "INSERT INTO user_trail_sessions (user_id, trail_id, checkin_time, checkout_time, status) VALUES (?, ?, ?, NULL, 'in_progress')",
            (user["id"], trail_id, ts),
        )

    existing = db.fetchone(
        "SELECT id FROM activity_submissions WHERE user_id = ? AND trail_id = ? AND activity_id = ? ORDER BY captured_at DESC LIMIT 1",
        (user["id"], trail_id, activity_id),
    )
    if existing:
        db.execute(
            """
            UPDATE activity_submissions
            SET session_id = ?, photo_url = ?, captured_at = ?, gps_lat = ?, gps_lng = ?,
                admin_verified = 0, verification_status = 'pending',
                verified_by = NULL, verified_at = NULL, admin_note = NULL
            WHERE id = ?
            """,
            (session_id, photo_url, ts, gps_lat, gps_lng, existing["id"]),
        )
        sub_id = existing["id"]
    else:
        sub_id = db.insert_returning_id(
            """
            INSERT INTO activity_submissions (
                session_id, user_id, trail_id, activity_id, photo_url,
                captured_at, gps_lat, gps_lng, admin_verified, verification_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending')
            """,
            (session_id, user["id"], trail_id, activity_id, photo_url, ts, gps_lat, gps_lng),
        )
    db.commit()
    sub = db.fetchone("SELECT * FROM activity_submissions WHERE id = ?", (sub_id,))
    sub["admin_verified"] = bool(sub["admin_verified"])
    db.close()
    return jsonify({"submission": sub}), 201


# ==============================================================================
# QR RESOLUTION & CHECK-IN / CHECK-OUT (TRAILS + GREEN ACTIONS)
# ==============================================================================

@app.route("/api/qr/public-list", methods=["GET"])
def api_public_qr_list():
    db = get_db()
    rows = db.fetchall(
        """
        SELECT q.id, q.code_token, q.type, q.trail_id, q.action_id, q.placement_note, q.target_url,
               t.name AS trail_name, t.slug AS trail_slug
        FROM qr_codes q
        LEFT JOIN trails t ON t.id = q.trail_id
        ORDER BY q.id ASC
        """
    )
    db.close()
    for r in rows:
        if r.get("action_id") and r["action_id"] in GP_ACTIONS_MAP:
            r["action_title"] = GP_ACTIONS_MAP[r["action_id"]]["title_vi"]
            r["action_title_en"] = GP_ACTIONS_MAP[r["action_id"]]["title_en"]
    return jsonify({"qr_codes": rows})


def extract_and_validate_qr_token(raw_value: str) -> tuple[str | None, str | None, str | None]:
    """
    Strictly validates that a scanned/entered payload is a genuine GREENLOOP QR token.
    Rejects arbitrary text, random URLs, bank VietQR codes, Wi-Fi QR codes, etc.
    """
    raw = (raw_value or "").strip()
    if not raw:
        return None, "Mã QR trống. Vui lòng quét một mã QR hợp lệ của GREENLOOP.", "Empty QR code. Please scan a valid GREENLOOP QR code."

    token = raw
    if "token=" in raw:
        token = raw.split("token=", 1)[1].split("&", 1)[0].strip()
    elif raw.startswith("http://") or raw.startswith("https://"):
        # Non-token external URLs are rejected unless exact home access
        if "/scan" not in raw:
            return (
                None,
                "Mã QR không hợp lệ! Đây là đường dẫn ngoài, không phải mã QR của hệ thống GREENLOOP.",
                "Invalid QR code! This external URL is not a GREENLOOP QR code.",
            )

    token_upper = token.upper()
    if not QR_TOKEN_REGEX.match(token_upper):
        return (
            None,
            "Mã QR không hợp lệ! Nội dung quét được không đúng định dạng mã QR GREENLOOP.",
            "Invalid QR code! Scanned content does not match GREENLOOP QR format.",
        )
    return token_upper, None, None


@app.route("/api/qr/resolve/<path:token>", methods=["GET"])
def api_resolve_qr(token: str):
    valid_token, err_vi, err_en = extract_and_validate_qr_token(token)
    if err_vi:
        return jsonify({"error": err_vi, "error_en": err_en, "error_code": "INVALID_QR"}), 400

    db = get_db()
    qr_row = db.fetchone("SELECT * FROM qr_codes WHERE UPPER(code_token) = ?", (valid_token,))
    if not qr_row:
        db.close()
        return jsonify({
            "error": "Mã QR không tồn tại trong hệ thống GREENLOOP hoặc đã bị thu hồi.",
            "error_en": "QR code does not exist in GREENLOOP or has been revoked.",
            "error_code": "INVALID_QR",
        }), 404

    trail_data = None
    action_data = None
    if qr_row.get("trail_id"):
        tr = db.fetchone("SELECT * FROM trails WHERE id = ?", (qr_row["trail_id"],))
        if tr:
            trail_data = serialize_trail(tr, include_details=False)
    if qr_row.get("action_id"):
        action_data = GP_ACTIONS_MAP.get(qr_row["action_id"])
    db.close()
    return jsonify({"qr": qr_row, "trail": trail_data, "action": action_data})


@app.route("/api/qr/scan", methods=["POST"])
@require_participant
def api_process_qr_scan():
    body = request.get_json(silent=True) or {}
    valid_token, err_vi, err_en = extract_and_validate_qr_token(body.get("token") or "")
    if err_vi:
        return jsonify({"error": err_vi, "error_en": err_en, "error_code": "INVALID_QR"}), 400

    user = get_current_user()
    db = get_db()
    qr_row = db.fetchone("SELECT * FROM qr_codes WHERE UPPER(code_token) = ?", (valid_token,))
    if not qr_row:
        db.close()
        return jsonify({
            "error": "Mã QR không tồn tại trong hệ thống GREENLOOP hoặc đã bị thu hồi.",
            "error_en": "QR code does not exist in GREENLOOP or has been revoked.",
            "error_code": "INVALID_QR",
        }), 404

    qr_type = qr_row["type"]
    if qr_type == "web_access":
        db.close()
        return jsonify({"type": "web_access", "qr": qr_row})

    if qr_type == "action_checkin":
        action_meta = GP_ACTIONS_MAP.get(qr_row.get("action_id") or "")
        if not action_meta:
            db.close()
            return jsonify({"error": "Hoạt động xanh gắn với mã QR không tồn tại."}), 404
        existing_sub = db.fetchone(
            "SELECT * FROM green_action_submissions WHERE user_id = ? AND action_id = ? ORDER BY captured_at DESC LIMIT 1",
            (user["id"], action_meta["id"]),
        )
        db.close()
        return jsonify({
            "type": "action_checkin",
            "qr": qr_row,
            "action": action_meta,
            "submission": existing_sub,
        })

    tr_row = db.fetchone("SELECT * FROM trails WHERE id = ?", (qr_row["trail_id"],))
    if not tr_row:
        db.close()
        return jsonify({"error": "Địa điểm gắn với mã QR không còn tồn tại."}), 404

    trail = serialize_trail(tr_row, include_details=False)
    ts = now_iso()

    if qr_type == "trail_checkin":
        existing = db.fetchone(
            "SELECT * FROM user_trail_sessions WHERE user_id = ? AND trail_id = ? AND status = 'in_progress' ORDER BY checkin_time DESC LIMIT 1",
            (user["id"], trail["id"]),
        )
        if existing:
            session_obj = existing
        else:
            sess_id = db.insert_returning_id(
                "INSERT INTO user_trail_sessions (user_id, trail_id, checkin_time, checkout_time, status) VALUES (?, ?, ?, NULL, 'in_progress')",
                (user["id"], trail["id"], ts),
            )
            db.commit()
            session_obj = db.fetchone("SELECT * FROM user_trail_sessions WHERE id = ?", (sess_id,))
        db.close()
        return jsonify({"type": "trail_checkin", "qr": qr_row, "trail": trail, "session": session_obj})

    # trail_checkout
    active_sess = db.fetchone(
        "SELECT * FROM user_trail_sessions WHERE user_id = ? AND trail_id = ? AND status = 'in_progress' ORDER BY checkin_time DESC LIMIT 1",
        (user["id"], trail["id"]),
    )
    if active_sess:
        db.execute("UPDATE user_trail_sessions SET checkout_time = ?, status = 'completed' WHERE id = ?", (ts, active_sess["id"]))
        sess_id = active_sess["id"]
    else:
        sess_id = db.insert_returning_id(
            "INSERT INTO user_trail_sessions (user_id, trail_id, checkin_time, checkout_time, status) VALUES (?, ?, ?, ?, 'completed')",
            (user["id"], trail["id"], ts, ts),
        )
    db.commit()
    session_obj = db.fetchone("SELECT * FROM user_trail_sessions WHERE id = ?", (sess_id,))
    total_acts = db.fetchone("SELECT COUNT(*) AS cnt FROM trail_activities WHERE trail_id = ?", (trail["id"],))["cnt"]
    subs = db.fetchall("SELECT verification_status FROM activity_submissions WHERE user_id = ? AND trail_id = ?", (user["id"], trail["id"]))
    db.close()
    return jsonify({
        "type": "trail_checkout",
        "qr": qr_row,
        "trail": trail,
        "session": session_obj,
        "summary": {
            "total_activities": total_acts,
            "submitted_photos": len(subs),
            "admin_approved": sum(1 for s in subs if s["verification_status"] == "approved"),
            "pending_verification": sum(1 for s in subs if s["verification_status"] == "pending"),
        },
    })


# ==============================================================================
# ADMIN DASHBOARD API ROUTES (STRICTLY PROTECTED BY @require_admin)
# ==============================================================================

@app.route("/api/admin/overview", methods=["GET"])
@require_admin
def api_admin_overview():
    db = get_db()
    pending_trail = db.fetchone("SELECT COUNT(*) AS cnt FROM activity_submissions WHERE verification_status = 'pending'")["cnt"]
    pending_action = db.fetchone("SELECT COUNT(*) AS cnt FROM green_action_submissions WHERE verification_status = 'pending'")["cnt"]
    approved_trail = db.fetchone("SELECT COUNT(*) AS cnt FROM activity_submissions WHERE verification_status = 'approved'")["cnt"]
    approved_action = db.fetchone("SELECT COUNT(*) AS cnt FROM green_action_submissions WHERE verification_status = 'approved'")["cnt"]

    stats = {
        "total_trails": db.fetchone("SELECT COUNT(*) AS cnt FROM trails")["cnt"],
        "total_participants": db.fetchone("SELECT COUNT(*) AS cnt FROM users WHERE role = 'participant'")["cnt"],
        "active_sessions": db.fetchone("SELECT COUNT(*) AS cnt FROM user_trail_sessions WHERE status = 'in_progress'")["cnt"],
        "completed_sessions": db.fetchone("SELECT COUNT(*) AS cnt FROM user_trail_sessions WHERE status = 'completed'")["cnt"],
        "pending_submissions": pending_trail + pending_action,
        "approved_submissions": approved_trail + approved_action,
        "total_qr_codes": db.fetchone("SELECT COUNT(*) AS cnt FROM qr_codes")["cnt"],
    }
    db.close()
    return jsonify({"stats": stats})


@app.route("/api/admin/submissions", methods=["GET"])
@require_admin
def api_admin_submissions():
    status_filter = (request.args.get("status") or "all").strip().lower()
    source_filter = (request.args.get("source") or "all").strip().lower()

    db = get_db()
    unified: list[dict[str, Any]] = []

    if source_filter in ("all", "trail"):
        sql = """
            SELECT sub.*, u.full_name AS participant_name, u.email AS participant_email, u.passport_id,
                   t.name AS trail_name, t.slug AS trail_slug, a.title AS activity_title
            FROM activity_submissions sub
            JOIN users u ON u.id = sub.user_id
            JOIN trails t ON t.id = sub.trail_id
            JOIN trail_activities a ON a.id = sub.activity_id
            WHERE 1=1
        """
        params: list[Any] = []
        if status_filter in ("pending", "approved", "rejected"):
            sql += " AND sub.verification_status = ?"
            params.append(status_filter)
        for r in db.fetchall(sql, params):
            r["source"] = "trail"
            r["admin_verified"] = bool(r["admin_verified"])
            unified.append(r)

    if source_filter in ("all", "action"):
        sql = """
            SELECT sub.*, u.full_name AS participant_name, u.email AS participant_email, u.passport_id
            FROM green_action_submissions sub
            JOIN users u ON u.id = sub.user_id
            WHERE 1=1
        """
        params = []
        if status_filter in ("pending", "approved", "rejected"):
            sql += " AND sub.verification_status = ?"
            params.append(status_filter)
        for r in db.fetchall(sql, params):
            meta = GP_ACTIONS_MAP.get(r["action_id"], {})
            r["source"] = "action"
            r["trail_name"] = "Green Actions"
            r["activity_title"] = f"{meta.get('icon', '🌿')} {meta.get('title_vi', r['action_id'])} (+{meta.get('points', 5)} GP)"
            r["admin_verified"] = bool(r["admin_verified"])
            unified.append(r)

    db.close()
    order_rank = {"pending": 0, "rejected": 1, "approved": 2}
    unified.sort(key=lambda x: (order_rank.get(x["verification_status"], 9), -(len(x["captured_at"] or "")), x["captured_at"] or ""))
    # Sort pending first, then newest captured_at
    unified.sort(key=lambda x: x["captured_at"] or "", reverse=True)
    unified.sort(key=lambda x: order_rank.get(x["verification_status"], 9))
    return jsonify({"submissions": unified})


@app.route("/api/admin/submissions/<int:sub_id>/verify", methods=["POST"])
@require_admin
def api_admin_verify_trail_submission(sub_id: int):
    admin = get_current_user()
    body = request.get_json(silent=True) or {}
    decision = (body.get("status") or "approved").strip().lower()
    note = (body.get("admin_note") or "").strip()
    if decision not in ("approved", "rejected", "pending"):
        return jsonify({"error": "Trạng thái không hợp lệ."}), 400

    db = get_db()
    if not db.fetchone("SELECT id FROM activity_submissions WHERE id = ?", (sub_id,)):
        db.close()
        return jsonify({"error": "Không tìm thấy minh chứng."}), 404

    db.execute(
        """
        UPDATE activity_submissions
        SET admin_verified = ?, verification_status = ?, verified_by = ?, verified_at = ?, admin_note = ?
        WHERE id = ?
        """,
        (1 if decision == "approved" else 0, decision, admin["id"], now_iso(), note or None, sub_id),
    )
    db.commit()
    updated = db.fetchone("SELECT * FROM activity_submissions WHERE id = ?", (sub_id,))
    updated["admin_verified"] = bool(updated["admin_verified"])
    db.close()
    return jsonify({"submission": updated})


@app.route("/api/admin/action-submissions/<int:sub_id>/verify", methods=["POST"])
@require_admin
def api_admin_verify_action_submission(sub_id: int):
    admin = get_current_user()
    body = request.get_json(silent=True) or {}
    decision = (body.get("status") or "approved").strip().lower()
    note = (body.get("admin_note") or "").strip()
    if decision not in ("approved", "rejected", "pending"):
        return jsonify({"error": "Trạng thái không hợp lệ."}), 400

    db = get_db()
    if not db.fetchone("SELECT id FROM green_action_submissions WHERE id = ?", (sub_id,)):
        db.close()
        return jsonify({"error": "Không tìm thấy minh chứng Green Action."}), 404

    db.execute(
        """
        UPDATE green_action_submissions
        SET admin_verified = ?, verification_status = ?, verified_by = ?, verified_at = ?, admin_note = ?
        WHERE id = ?
        """,
        (1 if decision == "approved" else 0, decision, admin["id"], now_iso(), note or None, sub_id),
    )
    db.commit()
    updated = db.fetchone("SELECT * FROM green_action_submissions WHERE id = ?", (sub_id,))
    updated["admin_verified"] = bool(updated["admin_verified"])
    db.close()
    return jsonify({"submission": updated})


@app.route("/api/admin/trails", methods=["POST"])
@require_admin
def api_admin_create_trail():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Tên địa điểm không được để trống."}), 400

    slug = slugify(body.get("slug") or name)
    coords = body.get("tracklog_coordinates") or [
        {"lat": 12.2388, "lng": 109.1967, "ele": 20, "name": "START", "type": "start"},
        {"lat": 12.2440, "lng": 109.1900, "ele": 250, "name": "SUMMIT", "type": "summit"},
    ]
    if body.get("gpx_xml"):
        try:
            coords = parse_gpx_xml(body["gpx_xml"])
        except Exception as exc:
            return jsonify({"error": f"File GPX không hợp lệ: {exc}"}), 400

    db = get_db()
    base_slug, idx = slug, 2
    while db.fetchone("SELECT id FROM trails WHERE slug = ?", (slug,)):
        slug = f"{base_slug}-{idx}"
        idx += 1

    trail_id = db.insert_returning_id(
        """
        INSERT INTO trails (
            slug, name, tagline, location, difficulty, distance_km,
            duration_text, duration_category, elevation_gain_m, rating,
            trail_types, description, experiences, directions_guide,
            gpx_file_url, tracklog_coordinates, highlights, before_you_go,
            cover_image_url, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            slug,
            name,
            body.get("tagline") or "Khám phá thiên nhiên Khánh Hòa cùng GREENLOOP.",
            body.get("location") or "Khánh Hòa",
            body.get("difficulty") or "Moderate",
            float(body.get("distance_km") or 4.5),
            body.get("duration_text") or "2–3 hrs",
            body.get("duration_category") or "2–4 hours",
            int(body.get("elevation_gain_m") or 250),
            float(body.get("rating") or 4.8),
            json.dumps(body.get("trail_types") or ["Mountain"], ensure_ascii=False),
            body.get("description") or "",
            json.dumps(body.get("experiences") or ["🌿 Natural landscapes", "⛰️ Mountain views", "📸 Scenic photo spots"], ensure_ascii=False),
            body.get("directions_guide") or "",
            f"/api/trails/{slug}/gpx",
            json.dumps(coords, ensure_ascii=False),
            json.dumps(body.get("highlights") or [], ensure_ascii=False),
            json.dumps(["🎒 Bring enough water and snacks.", "👟 Wear suitable hiking shoes.", "☀️ Check the weather before starting your trip."], ensure_ascii=False),
            body.get("cover_image_url") or "https://galina.vn/storage/app/media/uploaded-files/du-lich-nui-co-tien-nha-trang.webp",
            now_iso(),
        ),
    )
    db.insert_returning_id(
        "INSERT INTO trail_activities (trail_id, order_index, title, description, requires_photo) VALUES (?, 1, ?, ?, 1)",
        (trail_id, "Check-in điểm xuất phát", "Chụp ảnh xác nhận khởi hành tại điểm đầu."),
    )
    db.commit()
    row = db.fetchone("SELECT * FROM trails WHERE id = ?", (trail_id,))
    db.close()
    return jsonify({"trail": serialize_trail(row, include_details=True)}), 201


@app.route("/api/admin/trails/<int:trail_id>", methods=["PUT"])
@require_admin
def api_admin_update_trail(trail_id: int):
    body = request.get_json(silent=True) or {}
    db = get_db()
    existing = db.fetchone("SELECT * FROM trails WHERE id = ?", (trail_id,))
    if not existing:
        db.close()
        return jsonify({"error": "Không tìm thấy địa điểm."}), 404

    coords = body.get("tracklog_coordinates")
    if body.get("gpx_xml"):
        try:
            coords = parse_gpx_xml(body["gpx_xml"])
        except Exception as exc:
            db.close()
            return jsonify({"error": f"GPX không hợp lệ: {exc}"}), 400

    db.execute(
        """
        UPDATE trails
        SET name = ?, tagline = ?, location = ?, difficulty = ?, distance_km = ?,
            duration_text = ?, duration_category = ?, elevation_gain_m = ?, rating = ?,
            trail_types = ?, description = ?, directions_guide = ?, cover_image_url = ?,
            tracklog_coordinates = ?
        WHERE id = ?
        """,
        (
            body.get("name", existing["name"]),
            body.get("tagline", existing["tagline"]),
            body.get("location", existing["location"]),
            body.get("difficulty", existing["difficulty"]),
            float(body.get("distance_km", existing["distance_km"])),
            body.get("duration_text", existing["duration_text"]),
            body.get("duration_category", existing["duration_category"]),
            int(body.get("elevation_gain_m", existing["elevation_gain_m"])),
            float(body.get("rating", existing["rating"])),
            json.dumps(body["trail_types"], ensure_ascii=False) if "trail_types" in body else existing["trail_types"],
            body.get("description", existing["description"]),
            body.get("directions_guide", existing["directions_guide"]),
            body.get("cover_image_url", existing["cover_image_url"]),
            json.dumps(coords, ensure_ascii=False) if coords is not None else existing["tracklog_coordinates"],
            trail_id,
        ),
    )
    db.commit()
    updated = db.fetchone("SELECT * FROM trails WHERE id = ?", (trail_id,))
    db.close()
    return jsonify({"trail": serialize_trail(updated, include_details=True)})


@app.route("/api/admin/trails/<int:trail_id>", methods=["DELETE"])
@require_admin
def api_admin_delete_trail(trail_id: int):
    db = get_db()
    db.execute("DELETE FROM trails WHERE id = ?", (trail_id,))
    db.commit()
    db.close()
    return jsonify({"ok": True})


@app.route("/api/admin/trails/<int:trail_id>/activities", methods=["POST"])
@require_admin
def api_admin_add_activity(trail_id: int):
    body = request.get_json(silent=True) or {}
    title = (body.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Vui lòng nhập tên hoạt động."}), 400
    db = get_db()
    max_ord = db.fetchone("SELECT COALESCE(MAX(order_index), 0) AS m FROM trail_activities WHERE trail_id = ?", (trail_id,))["m"]
    act_id = db.insert_returning_id(
        "INSERT INTO trail_activities (trail_id, order_index, title, description, requires_photo) VALUES (?, ?, ?, ?, 1)",
        (trail_id, max_ord + 1, title, (body.get("description") or "").strip()),
    )
    db.commit()
    act = db.fetchone("SELECT * FROM trail_activities WHERE id = ?", (act_id,))
    db.close()
    return jsonify({"activity": act}), 201


@app.route("/api/admin/qr-codes", methods=["GET"])
@require_admin
def api_admin_list_qrs():
    db = get_db()
    rows = db.fetchall(
        """
        SELECT q.*, t.name AS trail_name, t.slug AS trail_slug
        FROM qr_codes q
        LEFT JOIN trails t ON t.id = q.trail_id
        ORDER BY q.id DESC
        """
    )
    db.close()
    for r in rows:
        if r.get("action_id") and r["action_id"] in GP_ACTIONS_MAP:
            r["action_title"] = GP_ACTIONS_MAP[r["action_id"]]["title_vi"]
            r["action_title_en"] = GP_ACTIONS_MAP[r["action_id"]]["title_en"]
    return jsonify({"qr_codes": rows})


@app.route("/api/admin/qr-codes", methods=["POST"])
@require_admin
def api_admin_create_qr():
    admin = get_current_user()
    body = request.get_json(silent=True) or {}
    qr_type = (body.get("type") or "trail_checkin").strip()
    trail_id = body.get("trail_id")
    action_id = (body.get("action_id") or "").strip() or None
    placement_note = (body.get("placement_note") or "Điểm bắt đầu & Bảng thông tin").strip()

    if qr_type not in ("web_access", "trail_checkin", "trail_checkout", "action_checkin"):
        return jsonify({"error": "Loại mã QR không hợp lệ."}), 400

    db = get_db()
    if qr_type == "web_access":
        trail_id, action_id = None, None
        token = f"GL-WEB-{secrets.token_hex(3).upper()}"
        target_url = "/"
    elif qr_type == "action_checkin":
        trail_id = None
        if not action_id or action_id not in GP_ACTIONS_MAP:
            db.close()
            return jsonify({"error": "Vui lòng chọn hoạt động Green Action hợp lệ."}), 400
        token = f"GL-ACT-{action_id.upper().replace('-', '')[:6]}-{secrets.token_hex(2).upper()}"
        target_url = f"/scan?token={token}"
    else:
        action_id = None
        if not trail_id:
            db.close()
            return jsonify({"error": "Vui lòng chọn địa điểm."}), 400
        tr = db.fetchone("SELECT id, slug FROM trails WHERE id = ?", (int(trail_id),))
        if not tr:
            db.close()
            return jsonify({"error": "Địa điểm không tồn tại."}), 404
        prefix = "GL-IN" if qr_type == "trail_checkin" else "GL-OUT"
        token = f"{prefix}-{tr['slug'].upper().replace('-', '')[:8]}-{secrets.token_hex(2).upper()}"
        target_url = f"/scan?token={token}"

    qr_id = db.insert_returning_id(
        """
        INSERT INTO qr_codes (code_token, type, trail_id, action_id, placement_note, target_url, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (token, qr_type, trail_id, action_id, placement_note, target_url, admin["id"], now_iso()),
    )
    db.commit()
    created = db.fetchone(
        "SELECT q.*, t.name AS trail_name, t.slug AS trail_slug FROM qr_codes q LEFT JOIN trails t ON t.id = q.trail_id WHERE q.id = ?",
        (qr_id,),
    )
    db.close()
    if created.get("action_id") and created["action_id"] in GP_ACTIONS_MAP:
        created["action_title"] = GP_ACTIONS_MAP[created["action_id"]]["title_vi"]
    return jsonify({"qr": created}), 201


@app.route("/api/admin/qr-codes/<int:qr_id>", methods=["DELETE"])
@require_admin
def api_admin_delete_qr(qr_id: int):
    db = get_db()
    db.execute("DELETE FROM qr_codes WHERE id = ?", (qr_id,))
    db.commit()
    db.close()
    return jsonify({"ok": True})


# ==============================================================================
# STATIC, PWA & SPA ROUTES
# ==============================================================================

@app.route("/uploads/<path:filename>")
def serve_upload(filename: str):
    return send_from_directory(str(UPLOADS_DIR), filename)


@app.route("/public/<path:filename>")
def serve_public(filename: str):
    return send_from_directory(str(BASE_DIR / "public"), filename)


@app.route("/logo.png")
def serve_logo():
    return send_from_directory(str(BASE_DIR), "logo.png")


@app.route("/manifest.json")
def serve_manifest():
    return send_from_directory(str(BASE_DIR), "manifest.json", mimetype="application/manifest+json")


@app.route("/sw.js")
def serve_sw():
    resp = send_from_directory(str(BASE_DIR), "sw.js", mimetype="application/javascript")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/styles.css")
def serve_css():
    return send_from_directory(str(BASE_DIR), "styles.css")


@app.route("/app.js")
def serve_js():
    return send_from_directory(str(BASE_DIR), "app.js")


@app.route("/")
@app.route("/passport")
@app.route("/journey")
@app.route("/actions")
@app.route("/explore")
@app.route("/scan")
@app.route("/rewards")
@app.route("/impact")
@app.route("/admin")
@app.route("/trails/<path:subpath>")
def serve_spa(subpath: str | None = None):
    resp = send_from_directory(str(BASE_DIR), "index.html")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


# Safely initialize database on cold start (never crashes WSGI import on Vercel)
ensure_db_initialized()


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    print("=" * 72)
    print("🌿 GREENLOOP PRODUCTION SERVER (PostgreSQL/SQLite + PWA + OTP + RBAC)")
    print(f"📂 DB Mode   : {'PostgreSQL (Cloud)' if IS_POSTGRES else f'SQLite ({DB_PATH})'}")
    print(f"🌐 Local URL : http://{host}:{port}")
    print("🔑 Demo Accounts:")
    print("   • Users : User ID = GP001  | aurora@greenloop.vn | Trail@123")
    print("   • Admin : Admin ID = ADM001 | admin@greenloop.vn  | Admin@123")
    print("=" * 72)
    app.run(host=host, port=port, debug=True, use_reloader=True)
