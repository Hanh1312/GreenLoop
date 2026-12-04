# -*- coding: utf-8 -*-
"""
Production Database Layer for GREENLOOP (Dual-Driver: Supabase/PostgreSQL + SQLite fallback)
- Set DATABASE_URL=postgresql://... for Cloud Production (Supabase / Neon / Render)
- Automatically uses SQLite (greenloop.db) locally when DATABASE_URL is unset
"""

from __future__ import annotations

import datetime
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import tempfile
import urllib.parse
from pathlib import Path
from typing import Any

from seed_data import GREEN_ACTIONS_SEED, TRAILS_SEED

BASE_DIR = Path(__file__).resolve().parent
IS_VERCEL = bool(os.environ.get("VERCEL"))
DB_PATH = (Path(tempfile.gettempdir()) / "greenloop.db") if IS_VERCEL else (BASE_DIR / "greenloop.db")
UPLOADS_DIR = (Path(tempfile.gettempdir()) / "uploads") if IS_VERCEL else (BASE_DIR / "uploads")


def _load_database_url() -> tuple[str, str]:
    """Read & sanitize PostgreSQL URL from common Vercel / Neon / Supabase env vars."""
    for key in ("DATABASE_URL", "POSTGRES_URL", "POSTGRES_PRISMA_URL", "NEON_DATABASE_URL", "DATABASE_URL_UNPOOLED"):
        raw = (os.environ.get(key) or "").strip()
        if not raw:
            continue
        # Handle accidental copy-paste of Neon CLI snippet: psql 'postgresql://...'
        if raw.lower().startswith("psql "):
            raw = raw[5:].strip()
        if len(raw) >= 2 and raw[0] == raw[-1] and raw[0] in ("'", '"'):
            raw = raw[1:-1].strip()
        if raw.startswith("postgres://"):
            raw = "postgresql://" + raw[len("postgres://"):]
        if raw.startswith("postgresql://"):
            try:
                parts = urllib.parse.urlsplit(raw)
                qparams = [
                    (k, v)
                    for k, v in urllib.parse.parse_qsl(parts.query, keep_blank_values=True)
                    if k.lower() != "channel_binding"
                ]
                has_ssl = any(k.lower() == "sslmode" for k, _ in qparams)
                if not has_ssl and parts.hostname and parts.hostname not in ("localhost", "127.0.0.1"):
                    qparams.append(("sslmode", "require"))
                clean_query = urllib.parse.urlencode(qparams)
                raw = urllib.parse.urlunsplit((parts.scheme, parts.netloc, parts.path, clean_query, parts.fragment))
            except Exception:
                pass
            return raw, key
    return "", ""


DATABASE_URL, DB_ENV_KEY = _load_database_url()
IS_POSTGRES = bool(DATABASE_URL)
DB_INITIALIZED = False
DB_INIT_ERROR: str | None = None

if IS_POSTGRES:
    try:
        import psycopg2
        import psycopg2.extras
    except Exception as _pg_import_err:
        DB_INIT_ERROR = f"psycopg2 import failed: {_pg_import_err}"
        IS_POSTGRES = False


def now_iso() -> str:
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
    return f"pbkdf2_sha256${salt}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, salt, expected_hex = stored_hash.split("$", 2)
        if algo != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000)
        return hmac.compare_digest(dk.hex(), expected_hex)
    except Exception:
        return False


def hash_otp(otp: str) -> str:
    return hashlib.sha256(f"greenloop_otp:{otp}".encode("utf-8")).hexdigest()


class DBConn:
    """Thin unified wrapper so queries work identically on PostgreSQL and SQLite."""

    def __init__(self, raw_conn, is_pg: bool):
        self.raw = raw_conn
        self.is_pg = is_pg

    def _adapt_sql(self, sql: str) -> str:
        if not self.is_pg:
            return sql
        return sql.replace("?", "%s")

    def execute(self, sql: str, params: tuple | list = ()):
        cur = self.raw.cursor(cursor_factory=psycopg2.extras.RealDictCursor) if self.is_pg else self.raw.cursor()
        cur.execute(self._adapt_sql(sql), params)
        return cur

    def fetchone(self, sql: str, params: tuple | list = ()) -> dict[str, Any] | None:
        cur = self.execute(sql, params)
        row = cur.fetchone()
        cur.close()
        return dict(row) if row is not None else None

    def fetchall(self, sql: str, params: tuple | list = ()) -> list[dict[str, Any]]:
        cur = self.execute(sql, params)
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        return rows

    def insert_returning_id(self, sql: str, params: tuple | list = ()) -> int:
        if self.is_pg:
            pg_sql = self._adapt_sql(sql.rstrip().rstrip(";")) + " RETURNING id"
            cur = self.raw.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
            cur.execute(pg_sql, params)
            new_id = int(cur.fetchone()["id"])
            cur.close()
            return new_id
        cur = self.raw.cursor()
        cur.execute(sql, params)
        new_id = int(cur.lastrowid)
        cur.close()
        return new_id

    def commit(self) -> None:
        self.raw.commit()

    def close(self) -> None:
        self.raw.close()


def get_db() -> DBConn:
    if IS_POSTGRES:
        conn = psycopg2.connect(DATABASE_URL, connect_timeout=10)
        return DBConn(conn, is_pg=True)
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return DBConn(conn, is_pg=False)


def sanitize_db_error(err: Exception | str | None) -> str | None:
    if not err:
        return None
    msg = str(err)
    msg = re.sub(r"postgres(?:ql)?://[^\s\"']+", "postgresql://***REDACTED***", msg)
    return msg[:300]


def _create_tables(db: DBConn) -> None:
    pk = "SERIAL PRIMARY KEY" if db.is_pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
    real_type = "DOUBLE PRECISION" if db.is_pg else "REAL"

    ddl_statements = [
        f"""
        CREATE TABLE IF NOT EXISTS users (
            id {pk},
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            avatar_url TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('admin', 'participant')),
            passport_id TEXT UNIQUE NOT NULL,
            created_at TEXT NOT NULL
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS auth_sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS password_reset_otps (
            id {pk},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            email TEXT NOT NULL,
            otp_hash TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            used INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS trails (
            id {pk},
            slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            tagline TEXT NOT NULL,
            location TEXT NOT NULL,
            difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy', 'Moderate', 'Hard')),
            distance_km {real_type} NOT NULL,
            duration_text TEXT NOT NULL,
            duration_category TEXT NOT NULL CHECK(duration_category IN ('Under 2 hours', '2–4 hours', 'Over 4 hours')),
            elevation_gain_m INTEGER NOT NULL,
            rating {real_type} NOT NULL DEFAULT 4.8,
            trail_types TEXT NOT NULL,
            description TEXT NOT NULL,
            experiences TEXT NOT NULL,
            directions_guide TEXT NOT NULL,
            gpx_file_url TEXT,
            tracklog_coordinates TEXT NOT NULL,
            highlights TEXT NOT NULL,
            before_you_go TEXT NOT NULL,
            cover_image_url TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS trail_activities (
            id {pk},
            trail_id INTEGER NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
            order_index INTEGER NOT NULL DEFAULT 1,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            requires_photo INTEGER NOT NULL DEFAULT 1
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS user_trail_sessions (
            id {pk},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            trail_id INTEGER NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
            checkin_time TEXT NOT NULL,
            checkout_time TEXT,
            status TEXT NOT NULL CHECK(status IN ('in_progress', 'completed'))
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS activity_submissions (
            id {pk},
            session_id INTEGER REFERENCES user_trail_sessions(id) ON DELETE SET NULL,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            trail_id INTEGER NOT NULL REFERENCES trails(id) ON DELETE CASCADE,
            activity_id INTEGER NOT NULL REFERENCES trail_activities(id) ON DELETE CASCADE,
            photo_url TEXT NOT NULL,
            captured_at TEXT NOT NULL,
            gps_lat {real_type},
            gps_lng {real_type},
            admin_verified INTEGER NOT NULL DEFAULT 0,
            verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending', 'approved', 'rejected')),
            verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            verified_at TEXT,
            admin_note TEXT
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS green_action_submissions (
            id {pk},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            action_id TEXT NOT NULL,
            qr_token TEXT,
            photo_url TEXT NOT NULL,
            captured_at TEXT NOT NULL,
            gps_lat {real_type},
            gps_lng {real_type},
            admin_verified INTEGER NOT NULL DEFAULT 0,
            verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending', 'approved', 'rejected')),
            verified_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            verified_at TEXT,
            admin_note TEXT
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS qr_codes (
            id {pk},
            code_token TEXT UNIQUE NOT NULL,
            type TEXT NOT NULL CHECK(type IN ('web_access', 'trail_checkin', 'trail_checkout', 'action_checkin')),
            trail_id INTEGER REFERENCES trails(id) ON DELETE CASCADE,
            action_id TEXT,
            placement_note TEXT NOT NULL,
            target_url TEXT NOT NULL,
            created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TEXT NOT NULL
        )
        """,
        f"""
        CREATE TABLE IF NOT EXISTS gp_redeemed_rewards (
            id {pk},
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            reward_id TEXT NOT NULL,
            redeemed_at TEXT NOT NULL,
            UNIQUE(user_id, reward_id)
        )
        """,
    ]

    for stmt in ddl_statements:
        db.execute(stmt)

    # Safe schema migrations for existing SQLite databases (add phone / action_id if missing)
    if not db.is_pg:
        user_cols = [c["name"] for c in db.fetchall("PRAGMA table_info(users)")]
        if "phone" not in user_cols:
            db.execute("ALTER TABLE users ADD COLUMN phone TEXT")
        qr_cols = [c["name"] for c in db.fetchall("PRAGMA table_info(qr_codes)")]
        if "action_id" not in qr_cols:
            db.execute("ALTER TABLE qr_codes ADD COLUMN action_id TEXT")


def init_database() -> None:
    if not os.environ.get("VERCEL"):
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

    db = get_db()
    _create_tables(db)
    ts = now_iso()

    # 1. Seed default Admin & Participant accounts if empty
    cnt_users = db.fetchone("SELECT COUNT(*) AS cnt FROM users")["cnt"]
    if cnt_users == 0:
        db.insert_returning_id(
            """
            INSERT INTO users (email, phone, password_hash, full_name, avatar_url, role, passport_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "admin@greenloop.vn",
                "0901000001",
                hash_password("Admin@123"),
                "Minh Quản",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
                "admin",
                "ADM001",
                ts,
            ),
        )
        db.insert_returning_id(
            """
            INSERT INTO users (email, phone, password_hash, full_name, avatar_url, role, passport_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "aurora@greenloop.vn",
                "0901000002",
                hash_password("Trail@123"),
                "Aurora",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80",
                "participant",
                "GP001",
                ts,
            ),
        )

    # 2. Seed or refresh 6 Khánh Hòa locations (ensuring NO 'Trail' in names & latest cover images!)
    cnt_trails = db.fetchone("SELECT COUNT(*) AS cnt FROM trails")["cnt"]
    if cnt_trails == 0:
        for t in TRAILS_SEED:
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
                    t["slug"],
                    t["name"],
                    t["tagline"],
                    t["location"],
                    t["difficulty"],
                    t["distance_km"],
                    t["duration_text"],
                    t["duration_category"],
                    t["elevation_gain_m"],
                    t["rating"],
                    json.dumps(t["trail_types"], ensure_ascii=False),
                    t["description"],
                    json.dumps(t["experiences"], ensure_ascii=False),
                    t["directions_guide"],
                    f"/api/trails/{t['slug']}/gpx",
                    json.dumps(t["tracklog_coordinates"], ensure_ascii=False),
                    json.dumps(t["highlights"], ensure_ascii=False),
                    json.dumps(t["before_you_go"], ensure_ascii=False),
                    t["cover_image_url"],
                    ts,
                ),
            )
            for act in t["activities"]:
                db.insert_returning_id(
                    """
                    INSERT INTO trail_activities (trail_id, order_index, title, description, requires_photo)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        trail_id,
                        act["order_index"],
                        act["title"],
                        act["description"],
                        1 if act.get("requires_photo", True) else 0,
                    ),
                )
    else:
        # Sync updated names (without 'Trail'), cover images, and pure Vietnamese content
        for t in TRAILS_SEED:
            db.execute(
                """
                UPDATE trails
                SET name = ?, cover_image_url = ?, duration_text = ?,
                    experiences = ?, before_you_go = ?, tracklog_coordinates = ?
                WHERE slug = ?
                """,
                (
                    t["name"],
                    t["cover_image_url"],
                    t["duration_text"],
                    json.dumps(t["experiences"], ensure_ascii=False),
                    json.dumps(t["before_you_go"], ensure_ascii=False),
                    json.dumps(t["tracklog_coordinates"], ensure_ascii=False),
                    t["slug"],
                ),
            )

    # 3. Seed QR Codes (Web access + Trail Check-in/Check-out + Green Actions Check-in)
    cnt_qrs = db.fetchone("SELECT COUNT(*) AS cnt FROM qr_codes")["cnt"]
    if cnt_qrs == 0:
        admin_row = db.fetchone("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
        admin_id = admin_row["id"] if admin_row else None

        db.insert_returning_id(
            """
            INSERT INTO qr_codes (code_token, type, trail_id, action_id, placement_note, target_url, created_by, created_at)
            VALUES (?, 'web_access', NULL, NULL, ?, '/', ?, ?)
            """,
            ("GL-WEB-ACCESS-HOME", "Green Passport / Brochure / Poster truy cập Web chung", admin_id, ts),
        )

        for tr in db.fetchall("SELECT id, slug FROM trails ORDER BY id ASC"):
            slug_key = tr["slug"].upper().replace("-", "")[:10]
            tok_in = f"GL-IN-{slug_key}"
            tok_out = f"GL-OUT-{slug_key}"
            db.insert_returning_id(
                """
                INSERT INTO qr_codes (code_token, type, trail_id, action_id, placement_note, target_url, created_by, created_at)
                VALUES (?, 'trail_checkin', ?, NULL, ?, ?, ?, ?)
                """,
                (tok_in, tr["id"], "Điểm bắt đầu & Bảng thông tin", f"/scan?token={tok_in}", admin_id, ts),
            )
            db.insert_returning_id(
                """
                INSERT INTO qr_codes (code_token, type, trail_id, action_id, placement_note, target_url, created_by, created_at)
                VALUES (?, 'trail_checkout', ?, NULL, ?, ?, ?, ?)
                """,
                (tok_out, tr["id"], "Điểm kết thúc & Trạm đối tác", f"/scan?token={tok_out}", admin_id, ts),
            )

        for ga in GREEN_ACTIONS_SEED:
            tok_act = f"GL-ACT-{ga['id'].upper().replace('-', '')[:10]}"
            db.insert_returning_id(
                """
                INSERT INTO qr_codes (code_token, type, trail_id, action_id, placement_note, target_url, created_by, created_at)
                VALUES (?, 'action_checkin', NULL, ?, ?, ?, ?, ?)
                """,
                (tok_act, ga["id"], f"Trạm QR hoạt động: {ga['title_vi']}", f"/scan?token={tok_act}", admin_id, ts),
            )

    # 4. Seed sample verified & pending submissions for demo participant (GP001)
    cnt_sessions = db.fetchone("SELECT COUNT(*) AS cnt FROM user_trail_sessions")["cnt"]
    if cnt_sessions == 0:
        participant = db.fetchone("SELECT id FROM users WHERE role = 'participant' ORDER BY id ASC LIMIT 1")
        admin = db.fetchone("SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1")
        chin_khuc = db.fetchone("SELECT id FROM trails WHERE slug = 'nui-chin-khuc'")
        if participant and chin_khuc:
            sess_id = db.insert_returning_id(
                """
                INSERT INTO user_trail_sessions (user_id, trail_id, checkin_time, checkout_time, status)
                VALUES (?, ?, ?, NULL, 'in_progress')
                """,
                (participant["id"], chin_khuc["id"], ts),
            )
            acts = db.fetchall("SELECT id FROM trail_activities WHERE trail_id = ? ORDER BY order_index ASC", (chin_khuc["id"],))
            if len(acts) >= 2:
                db.insert_returning_id(
                    """
                    INSERT INTO activity_submissions (
                        session_id, user_id, trail_id, activity_id, photo_url,
                        captured_at, gps_lat, gps_lng, admin_verified,
                        verification_status, verified_by, verified_at, admin_note
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'approved', ?, ?, ?)
                    """,
                    (
                        sess_id,
                        participant["id"],
                        chin_khuc["id"],
                        acts[0]["id"],
                        "https://cafefcdn.com/203337114487263232/2026/1/23/dji202601130638020928dphp-hdr-edit-140238-1769159719259-17691597194562135689595.jpg",
                        ts,
                        12.2152,
                        109.1356,
                        admin["id"] if admin else None,
                        ts,
                        "Ảnh check-in Núi Chín Khúc rõ nét, đạt tiêu chuẩn GreenLoop!",
                    ),
                )
                db.insert_returning_id(
                    """
                    INSERT INTO activity_submissions (
                        session_id, user_id, trail_id, activity_id, photo_url,
                        captured_at, gps_lat, gps_lng, admin_verified, verification_status
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'pending')
                    """,
                    (
                        sess_id,
                        participant["id"],
                        chin_khuc["id"],
                        acts[1]["id"],
                        "https://galina.vn/storage/app/media/uploaded-files/du-lich-nui-co-tien-nha-trang.webp",
                        ts,
                        12.2108,
                        109.1288,
                    ),
                )

        # Sample approved + pending Green Action submissions so My Passport & Admin Queue look rich immediately
        if participant and db.fetchone("SELECT COUNT(*) AS cnt FROM green_action_submissions")["cnt"] == 0:
            db.insert_returning_id(
                """
                INSERT INTO green_action_submissions (
                    user_id, action_id, qr_token, photo_url, captured_at,
                    gps_lat, gps_lng, admin_verified, verification_status,
                    verified_by, verified_at, admin_note
                ) VALUES (?, 'craft-workshop', 'GL-ACT-CRAFTWORKS', ?, ?, 12.2450, 109.1850, 1, 'approved', ?, ?, ?)
                """,
                (
                    participant["id"],
                    "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
                    ts,
                    admin["id"] if admin else None,
                    ts,
                    "Xác nhận tham gia Craft Workshop Làng nghề Trường Sơn!",
                ),
            )
            db.insert_returning_id(
                """
                INSERT INTO green_action_submissions (
                    user_id, action_id, qr_token, photo_url, captured_at,
                    gps_lat, gps_lng, admin_verified, verification_status,
                    verified_by, verified_at, admin_note
                ) VALUES (?, 'join-cleanup', 'GL-ACT-JOINCLEANU', ?, ?, 12.2015, 109.2240, 1, 'approved', ?, ?, ?)
                """,
                (
                    participant["id"],
                    "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80",
                    ts,
                    admin["id"] if admin else None,
                    ts,
                    "Đã xác nhận thu gom 1.5 kg rác nhựa ven biển!",
                ),
            )

    db.commit()
    db.close()

    global DB_INITIALIZED, DB_INIT_ERROR
    DB_INITIALIZED = True
    DB_INIT_ERROR = None


def ensure_db_initialized() -> bool:
    global DB_INITIALIZED, DB_INIT_ERROR
    if DB_INITIALIZED:
        return True
    try:
        init_database()
        return True
    except Exception as exc:
        DB_INIT_ERROR = sanitize_db_error(exc)
        return False
