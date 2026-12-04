# -*- coding: utf-8 -*-
"""
Full Bilingual (VI & EN) Seed Data for GREENLOOP:
- 6 Khánh Hòa Locations (without 'Trail' in names, with updated cover images)
- 5 Core Green Actions
"""

GREEN_ACTIONS_SEED = [
    {
        "id": "craft-workshop",
        "sort_order": 1,
        "points": 10,
        "icon": "🏺",
        "stop_id": "truong-son",
        "waste_kg": 0.0,
        "businesses_supported": 1,
        "craft_count": 1,
        "title_vi": "Tham gia Workshop thủ công làng nghề",
        "title_en": "Join a Local Craft Workshop",
        "desc_vi": "Chụp ảnh check-in tại Làng nghề Trường Sơn khi tham gia trải nghiệm thủ công cùng nghệ nhân.",
        "desc_en": "Capture a live check-in photo at Trường Sơn Craft Village during a hands-on artisan workshop."
    },
    {
        "id": "local-story",
        "sort_order": 2,
        "points": 5,
        "icon": "📖",
        "stop_id": "truong-son",
        "waste_kg": 0.0,
        "businesses_supported": 0,
        "craft_count": 0,
        "title_vi": "Tìm hiểu câu chuyện văn hóa bản địa",
        "title_en": "Learn a Local Cultural Story",
        "desc_vi": "Chụp ảnh cùng nghệ nhân hoặc bảng di sản văn hóa địa phương tại điểm dừng.",
        "desc_en": "Capture a photo with a local artisan or heritage display board during storytelling."
    },
    {
        "id": "support-local",
        "sort_order": 3,
        "points": 5,
        "icon": "🏘️",
        "stop_id": "local-food",
        "waste_kg": 0.0,
        "businesses_supported": 2,
        "craft_count": 0,
        "title_vi": "Ủng hộ doanh nghiệp địa phương",
        "title_en": "Support a Local Business",
        "desc_vi": "Chụp ảnh trải nghiệm ẩm thực địa phương hoặc sản phẩm thủ công từ hộ dân Nha Trang.",
        "desc_en": "Capture your local dining or handicraft purchase supporting Nha Trang family businesses."
    },
    {
        "id": "reusable-items",
        "sort_order": 4,
        "points": 5,
        "icon": "🥤",
        "stop_id": "tri-nguyen",
        "waste_kg": 0.3,
        "businesses_supported": 0,
        "craft_count": 0,
        "title_vi": "Sử dụng vật dụng tái sử dụng",
        "title_en": "Use Reusable Items",
        "desc_vi": "Chụp ảnh sử dụng bình nước cá nhân, túi vải hoặc ly tre không dùng nhựa một lần.",
        "desc_en": "Take a live photo using your reusable bottle, cloth bag, or zero-waste cup."
    },
    {
        "id": "join-cleanup",
        "sort_order": 5,
        "points": 20,
        "icon": "♻️",
        "stop_id": "clean-up",
        "waste_kg": 1.5,
        "businesses_supported": 0,
        "craft_count": 0,
        "title_vi": "Tham gia thu gom rác xanh",
        "title_en": "Join a Green Clean-up",
        "desc_vi": "Chụp ảnh cùng túi rác thu gom được tại đảo Trí Nguyên, bờ biển hoặc dọc cung đường.",
        "desc_en": "Capture a photo of your collected waste bag during the coastal or mountain clean-up."
    }
]

TRAILS_SEED = [
    {
        "slug": "nui-co-tien",
        "name": "Núi Cô Tiên",
        "tagline": "Cung leo núi nhẹ nhàng săn bình minh và ngắm toàn cảnh Vịnh Nha Trang, bến du thuyền Ana Marina.",
        "tagline_en": "Gentle coastal hike for sunrise views overlooking Nha Trang Bay and Ana Marina.",
        "location": "P. Vĩnh Hòa, Nha Trang, Khánh Hòa",
        "location_en": "Vĩnh Hòa Ward, Nha Trang, Khánh Hòa",
        "difficulty": "Easy",
        "distance_km": 3.5,
        "duration_text": "1.5–2 giờ",
        "duration_text_en": "1.5–2 hrs",
        "duration_category": "Under 2 hours",
        "elevation_gain_m": 360,
        "rating": 4.8,
        "trail_types": ["Mountain", "Coastal"],
        "description": (
            "Núi Cô Tiên gồm ba đỉnh núi nối liền như dáng tiên nữ hướng ra biển Đông. Với quãng đường ngắn, dễ tiếp cận "
            "và cảnh sắc vịnh Nha Trang rực rỡ từ trên cao, đây là điểm đi bộ lý tưởng cho người mới bắt đầu, đón bình minh hoặc ngắm hoàng hôn."
        ),
        "description_en": (
            "Núi Cô Tiên features three connected peaks overlooking the East Sea. With a short, accessible climb and "
            "sweeping views of Nha Trang Bay, it is ideal for beginners, sunrise hikes, and sunset outings."
        ),
        "experiences": [
            "🌊 Toàn cảnh vịnh biển Nha Trang",
            "🌅 Ngắm bình minh & hoàng hôn",
            "📸 Điểm chụp ảnh ven biển tuyệt đẹp",
            "🥾 Phù hợp cho người mới bắt đầu",
            "🌿 Gió biển trong lành"
        ],
        "experiences_en": [
            "🌊 Panoramic Nha Trang Bay views",
            "🌅 Sunrise & sunset vantage",
            "📸 Scenic coastal photo spots",
            "🥾 Beginner-friendly hike",
            "🌿 Fresh sea breeze"
        ],
        "directions_guide": (
            "Di chuyển dọc đường biển Phạm Văn Đồng về phía Bắc Nha Trang, rẽ trái vào đường Ngô Văn Sở (phường Vĩnh Hòa) "
            "đi thẳng tới cuối đường đến chân núi Cô Tiên. Gửi xe tại bãi giữ xe người dân địa phương và đi bộ theo lối mòn chính."
        ),
        "directions_guide_en": (
            "Travel north along Phạm Văn Đồng coastal road in Nha Trang, turn left onto Ngô Văn Sở Street (Vĩnh Hòa Ward) "
            "and continue to the base of Núi Cô Tiên. Park at the local lot and begin along the main footpath."
        ),
        "cover_image_url": "https://galina.vn/storage/app/media/uploaded-files/du-lich-nui-co-tien-nha-trang.webp",
        "before_you_go": [
            "🎒 Mang đủ nước uống, đèn pin nếu đi săn bình minh/hoàng hôn và đồ ăn nhẹ.",
            "👟 Mang giày leo núi hoặc giày thể thao có độ bám tốt.",
            "☀️ Kiểm tra thời tiết trước khi khởi hành; trên sống núi thường có gió mạnh."
        ],
        "before_you_go_en": [
            "🎒 Bring enough water, a headlamp for sunrise/sunset hikes, and light snacks.",
            "👟 Wear suitable hiking shoes or trail runners with good grip.",
            "☀️ Check the weather before starting; winds can be strong on the ridge."
        ],
        "tracklog_coordinates": [
            {"lat": 12.2885, "lng": 109.2055, "ele": 25, "name": "Điểm xuất phát — Chân núi Ngô Văn Sở", "name_en": "START — Ngô Văn Sở Trailhead", "type": "start"},
            {"lat": 12.2908, "lng": 109.2044, "ele": 145, "name": "Điểm dừng 1 — Lối mòn dốc đất chân núi", "name_en": "Checkpoint 1 — Lower Hillside Path", "type": "checkpoint"},
            {"lat": 12.2935, "lng": 109.2032, "ele": 255, "name": "Điểm ngắm cảnh 📸 — Đỉnh 1 nhìn Ana Marina", "name_en": "Viewpoint 📸 — Peak 1 Overlooking Ana Marina", "type": "viewpoint"},
            {"lat": 12.2954, "lng": 109.2022, "ele": 325, "name": "Điểm dừng 2 — Sống lưng Đỉnh 2", "name_en": "Checkpoint 2 — Peak 2 Ridge", "type": "checkpoint"},
            {"lat": 12.2970, "lng": 109.2015, "ele": 385, "name": "ĐỈNH ⛰️ — Đỉnh 3 Núi Cô Tiên", "name_en": "SUMMIT ⛰️ — Peak 3 Núi Cô Tiên", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in lối mòn chân núi Cô Tiên",
                "title_en": "Check-in at Núi Cô Tiên Foothill Path",
                "description": "Chụp ảnh tại điểm xuất phát khu vực Ngô Văn Sở kèm bình nước cá nhân tái sử dụng.",
                "description_en": "Take a check-in photo at the Ngô Văn Sở starting point with your reusable bottle.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Chụp ảnh Đỉnh 1 nhìn xuống Bến du thuyền Ana Marina",
                "title_en": "Peak 1 Viewpoint Photo Overlooking Ana Marina",
                "description": "Ghi lại khung cảnh vịnh biển và bến du thuyền từ điểm dừng Đỉnh 1.",
                "description_en": "Capture the bay and marina panorama from the Peak 1 viewpoint.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Chinh phục Đỉnh 2–3 Núi Cô Tiên",
                "title_en": "Reach Peaks 2–3 of Núi Cô Tiên",
                "description": "Chụp ảnh check-in tại khu vực đỉnh cao nhất.",
                "description_en": "Take a live check-in photo at the highest summit area.",
                "requires_photo": True
            },
            {
                "order_index": 4,
                "title": "Cam kết không xả rác & mang rác xuống núi",
                "title_en": "Leave No Trace & Carry Out Waste",
                "description": "Chụp ảnh khu vực nghỉ sạch sẽ sau khi hoàn tất chuyến đi.",
                "description_en": "Capture a photo of the clean resting area before descending.",
                "requires_photo": True
            }
        ]
    },
    {
        "slug": "nui-chin-khuc",
        "name": "Núi Chín Khúc",
        "tagline": "Cung đi bộ rừng xanh và ngắm toàn cảnh thành phố, vịnh Nha Trang từ chín ngọn đồi uốn lượn.",
        "tagline_en": "Lush forest hike with sweeping views of Nha Trang City and the bay across nine rolling ridges.",
        "location": "Nha Trang, Khánh Hòa",
        "location_en": "Nha Trang, Khánh Hòa",
        "difficulty": "Moderate",
        "distance_km": 5.2,
        "duration_text": "3–3.5 giờ",
        "duration_text_en": "3–3.5 hrs",
        "duration_category": "2–4 hours",
        "elevation_gain_m": 320,
        "rating": 4.8,
        "trail_types": ["Mountain", "Forest"],
        "description": (
            "Núi Chín Khúc là điểm khám phá thiên nhiên giàu năng lượng xanh nằm phía Tây Nam thành phố Nha Trang. "
            "Cung đường uốn lượn qua rặng cây bụi, triền cỏ và các con dốc đất đỏ đặc trưng của vùng bán sơn địa Khánh Hòa, "
            "mở ra góc nhìn toàn cảnh thành phố biển và sông Quán Trường."
        ),
        "description_en": (
            "Núi Chín Khúc is a vibrant green highland route southwest of Nha Trang. "
            "The path winds through shaded forest edges, grassy hills, and red-earth slopes, revealing sweeping views of Nha Trang City and Quán Trường River."
        ),
        "experiences": [
            "🌿 Cảnh quan rừng tự nhiên",
            "⛰️ Tầm nhìn đồi núi thoáng đãng",
            "📸 Nhiều góc chụp ảnh toàn cảnh",
            "🥾 Trải nghiệm đi bộ ngoài trời",
            "♻️ Hành trình xanh không xả rác"
        ],
        "experiences_en": [
            "🌿 Natural forest landscapes",
            "⛰️ Open mountain ridge views",
            "📸 Scenic city-view photo spots",
            "🥾 Outdoor hiking adventure",
            "♻️ Leave No Trace green hike"
        ],
        "directions_guide": (
            "Từ trung tâm thành phố Nha Trang, đi theo đường Võ Nguyên Giáp hoặc đường 23/10 hướng về xã Vĩnh Trung / Vĩnh Thái, "
            "sau đó rẽ vào khu vực Đất Lành — đường dẫn lên chân núi Chín Khúc. Gửi xe tại hộ dân gần điểm tập kết."
        ),
        "directions_guide_en": (
            "From downtown Nha Trang, follow Võ Nguyên Giáp or 23/10 Street toward Vĩnh Trung / Vĩnh Thái, "
            "then turn into Đất Lành area to reach the base of Núi Chín Khúc. Park at local residences near the starting point."
        ),
        "cover_image_url": "https://cafefcdn.com/203337114487263232/2026/1/23/dji202601130638020928dphp-hdr-edit-140238-1769159719259-17691597194562135689595.jpg",
        "before_you_go": [
            "🎒 Mang đủ nước uống (tối thiểu 1.5–2L) và đồ ăn bổ sung năng lượng.",
            "👟 Mang giày leo núi có độ bám tốt trên dốc đất.",
            "☀️ Xem dự báo thời tiết trước khi đi và tránh leo giữa trưa nắng gắt."
        ],
        "before_you_go_en": [
            "🎒 Bring enough water (at least 1.5–2L) and energy snacks.",
            "👟 Wear hiking shoes with good grip on dirt slopes.",
            "☀️ Check the weather before starting and avoid midday heat."
        ],
        "tracklog_coordinates": [
            {"lat": 12.2165, "lng": 109.1380, "ele": 45, "name": "Điểm xuất phát — Chân núi Đất Lành", "name_en": "START — Đất Lành Foothill", "type": "start"},
            {"lat": 12.2152, "lng": 109.1356, "ele": 110, "name": "Điểm dừng 1 — Lối mòn bìa rừng xanh", "name_en": "Checkpoint 1 — Forest Path", "type": "checkpoint"},
            {"lat": 12.2134, "lng": 109.1325, "ele": 185, "name": "Điểm dừng 2 — Dốc đá & Triền cỏ", "name_en": "Checkpoint 2 — Rocky Slope & Meadow", "type": "checkpoint"},
            {"lat": 12.2108, "lng": 109.1288, "ele": 265, "name": "Điểm ngắm cảnh 📸 — Toàn cảnh TP. Nha Trang", "name_en": "Viewpoint 📸 — Nha Trang Panorama", "type": "viewpoint"},
            {"lat": 12.2080, "lng": 109.1245, "ele": 365, "name": "ĐỈNH ⛰️ — Đỉnh Núi Chín Khúc", "name_en": "SUMMIT ⛰️ — Núi Chín Khúc Peak", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in lối mòn bìa rừng Núi Chín Khúc",
                "title_en": "Forest Path Check-in at Núi Chín Khúc",
                "description": "Chụp ảnh tại lối mòn bìa rừng kèm bình nước cá nhân tái sử dụng.",
                "description_en": "Take a live photo at the forest entrance with your reusable water bottle.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Chụp ảnh điểm ngắm toàn cảnh TP. Nha Trang",
                "title_en": "Nha Trang City Scenic Viewpoint Photo",
                "description": "Ghi lại khoảnh khắc tại điểm nghỉ ngắm toàn cảnh thành phố ở độ cao ~265m.",
                "description_en": "Capture the city panorama from the 265m viewpoint.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Chạm mốc đỉnh Núi Chín Khúc",
                "title_en": "Summit Check-in at Núi Chín Khúc",
                "description": "Chụp ảnh xác nhận chinh phục đỉnh Núi Chín Khúc.",
                "description_en": "Take a check-in photo confirming arrival at the Núi Chín Khúc summit.",
                "requires_photo": True
            },
            {
                "order_index": 4,
                "title": "Thu gom rác xanh trên đường xuống núi",
                "title_en": "Green Waste Clean-up on Descent",
                "description": "Chụp ảnh túi rác thu gom được dọc đường mòn hoặc điểm nghỉ sạch đẹp.",
                "description_en": "Take a photo of collected litter or your clean resting spot along the path.",
                "requires_photo": True
            }
        ]
    },
    {
        "slug": "nui-hoang-nguu-son",
        "name": "Núi Hoàng Ngưu Sơn",
        "tagline": "Chinh phục 'Nóc nhà Nha Trang' cao 972m — thử thách thể lực qua suối đá, rừng già và đồi cỏ tranh.",
        "tagline_en": "Conquer the 972m 'Roof of Nha Trang' across boulder streams, dense forest, and steep grass ridges.",
        "location": "Xã Phước Đồng, Nha Trang, Khánh Hòa",
        "location_en": "Phước Đồng Commune, Nha Trang, Khánh Hòa",
        "difficulty": "Hard",
        "distance_km": 9.5,
        "duration_text": "5–6 giờ",
        "duration_text_en": "5–6 hrs",
        "duration_category": "Over 4 hours",
        "elevation_gain_m": 900,
        "rating": 4.9,
        "trail_types": ["Mountain", "Forest"],
        "description": (
            "Hoàng Ngưu Sơn cao 972m so với mực nước biển, được mệnh danh là 'Nóc nhà của thành phố Nha Trang'. "
            "Cung đường đòi hỏi thể lực tốt và kỹ năng bám dốc với địa hình thay đổi từ suối đá, rừng cây bụi đến triền cỏ tranh dốc đứng."
        ),
        "description_en": (
            "Rising 972m above sea level, Hoàng Ngưu Sơn is known as the 'Roof of Nha Trang'. "
            "This challenging ascent transitions from granite boulder streams and dense woodland to steep highland grass ridges."
        ),
        "experiences": [
            "⛰️ Thử thách đỉnh cao 972m",
            "🌿 Rừng nguyên sơ & suối đá tự nhiên",
            "🥾 Leo dốc thể lực kỹ thuật cao",
            "📸 Toàn cảnh 360° vịnh biển và thành phố",
            "🧭 Khám phá thiên nhiên hoang sơ"
        ],
        "experiences_en": [
            "⛰️ 972m summit challenge",
            "🌿 Forest & granite boulder stream",
            "🥾 Technical steep ridge climb",
            "📸 360° Nha Trang panoramic view",
            "🧭 True backcountry adventure"
        ],
        "directions_guide": (
            "Từ trung tâm Nha Trang đi theo Đại lộ Nguyễn Tất Thành hướng về xã Phước Đồng, "
            "rẽ vào khu vực thôn Đỗ Hậu đến chân núi Hoàng Ngưu Sơn. Khuyến nghị khởi hành sớm từ 5:30–6:30 sáng."
        ),
        "directions_guide_en": (
            "Follow Nguyễn Tất Thành Boulevard south from Nha Trang toward Phước Đồng Commune, "
            "turn into Đỗ Hậu Hamlet to reach the foot of Hoàng Ngưu Sơn. An early 5:30–6:30 AM start is recommended."
        ),
        "cover_image_url": "https://toongadventure.com/wp-content/uploads/2025/07/hoang-ngu-son.jpg",
        "before_you_go": [
            "🎒 Mang tối thiểu 2.5–3L nước, điện giải, bữa trưa và gậy leo núi.",
            "👟 Mang giày leo núi bám chắc và quần dài tránh cỏ tranh sắc.",
            "☀️ Theo dõi kỹ thời tiết; không leo khi trời mưa lớn hoặc sương mù dày."
        ],
        "before_you_go_en": [
            "🎒 Bring at least 2.5–3L water, electrolytes, lunch, and trekking poles.",
            "👟 Wear high-traction hiking boots and long pants for tall grass.",
            "☀️ Check the weather carefully; do not climb during heavy rain or thick fog."
        ],
        "tracklog_coordinates": [
            {"lat": 12.1850, "lng": 109.1460, "ele": 70, "name": "Điểm xuất phát — Chân núi thôn Đỗ Hậu", "name_en": "START — Đỗ Hậu Base", "type": "start"},
            {"lat": 12.1798, "lng": 109.1425, "ele": 280, "name": "Điểm dừng 1 — Suối đá & rừng cây bụi", "name_en": "Checkpoint 1 — Boulder Stream & Woodland", "type": "checkpoint"},
            {"lat": 12.1740, "lng": 109.1390, "ele": 520, "name": "Điểm dừng 2 — Trạm nghỉ Tảng Đá Lớn", "name_en": "Checkpoint 2 — Giant Rock Rest", "type": "checkpoint"},
            {"lat": 12.1682, "lng": 109.1355, "ele": 760, "name": "Điểm ngắm cảnh 📸 — Đồi cỏ tranh dốc đứng", "name_en": "Viewpoint 📸 — Steep Grass Ridge", "type": "viewpoint"},
            {"lat": 12.1620, "lng": 109.1320, "ele": 972, "name": "ĐỈNH ⛰️ — Chóp đỉnh Hoàng Ngưu Sơn 972m", "name_en": "SUMMIT ⛰️ — Hoàng Ngưu Sơn Peak (972m)", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in Suối đá & Rừng cây bụi",
                "title_en": "Boulder Stream & Forest Check-in",
                "description": "Chụp ảnh đánh dấu vượt qua chặng suối đá đầu tiên an toàn.",
                "description_en": "Take a check-in photo after crossing the lower boulder stream.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Ghi hình tại Đồi cỏ tranh dốc đứng",
                "title_en": "Steep Grass Ridge Viewpoint Photo",
                "description": "Chụp ảnh toàn cảnh từ triền dốc cỏ tranh hướng ra thành phố biển.",
                "description_en": "Capture the view overlooking Nha Trang from the grass ridge.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Chạm chóp đỉnh Hoàng Ngưu Sơn 972m",
                "title_en": "Reach Hoàng Ngưu Sơn Summit (972m)",
                "description": "Chụp ảnh check-in tại đỉnh 972m — Nóc nhà Nha Trang.",
                "description_en": "Take a live summit photo at the 972m peak.",
                "requires_photo": True
            },
            {
                "order_index": 4,
                "title": "Báo cáo an toàn & Dọn sạch rác cá nhân",
                "title_en": "Safe Return & Carry Out All Waste",
                "description": "Chụp ảnh xác nhận mang toàn bộ rác thải về điểm tập kết chân núi.",
                "description_en": "Capture proof of carrying all personal waste back to the base.",
                "requires_photo": True
            }
        ]
    },
    {
        "slug": "nui-san",
        "name": "Núi Sạn",
        "tagline": "Cung đi bộ bậc đá ngắn gần Hòn Chồng với góc nhìn biển Bắc Nha Trang cực gần.",
        "tagline_en": "Short natural stone walk near Hòn Chồng with close-up views of northern Nha Trang coast.",
        "location": "P. Vĩnh Hải, Nha Trang, Khánh Hòa",
        "location_en": "Vĩnh Hải Ward, Nha Trang, Khánh Hòa",
        "difficulty": "Easy",
        "distance_km": 2.5,
        "duration_text": "1–1.5 giờ",
        "duration_text_en": "1–1.5 hrs",
        "duration_category": "Under 2 hours",
        "elevation_gain_m": 150,
        "rating": 4.6,
        "trail_types": ["Mountain", "Coastal"],
        "description": (
            "Núi Sạn tọa lạc ngay trong khu vực nội đô phía Bắc Nha Trang, gần danh thắng Hòn Chồng. "
            "Cung đường ngắn với các bậc đá tự nhiên uốn lượn rất phù hợp cho buổi đi bộ ngắm biển hoặc rèn luyện sức khỏe buổi sáng."
        ),
        "description_en": (
            "Located in northern Nha Trang right next to Hòn Chồng, Núi Sạn offers a short stone-stepped route "
            "perfect for a morning wellness walk and close-up ocean panoramas."
        ),
        "experiences": [
            "🌊 Ngắm biển Hòn Chồng cực gần",
            "🪨 Đường mòn bậc đá tự nhiên",
            "📸 Góc chụp biển kết hợp phố thị",
            "🥾 Đi bộ rèn luyện buổi sáng nhẹ nhàng"
        ],
        "experiences_en": [
            "🌊 Close-up Hòn Chồng coastal view",
            "🪨 Natural stone pathway",
            "📸 Urban-meets-ocean photography",
            "🥾 Quick morning wellness walk"
        ],
        "directions_guide": (
            "Từ khu vực Hòn Chồng đi theo đường 2/4 hoặc đường Đặng Tất vào khu dân cư phường Vĩnh Hải, "
            "gửi xe gần chân núi Sạn và đi bộ theo lối mòn bậc đá dẫn lên đỉnh."
        ),
        "directions_guide_en": (
            "From Hòn Chồng, head along 2/4 Street or Đặng Tất Street into Vĩnh Hải Ward, "
            "park near the foot of Núi Sạn, and ascend via the stone steps."
        ),
        "cover_image_url": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRHH5H6yeiPQjekDjgEpk016RlHZveguKdZQjPOTBv0C7EjThfSiNki-R8&s=10",
        "before_you_go": [
            "🎒 Mang bình nước tái sử dụng (500ml–1L) và mũ chống nắng.",
            "👟 Mang giày đi bộ hoặc giày thể thao chống trượt.",
            "☀️ Nên đi vào sáng sớm hoặc chiều mát để ngắm biển đẹp nhất."
        ],
        "before_you_go_en": [
            "🎒 Bring a reusable water bottle (500ml–1L) and sun hat.",
            "👟 Wear comfortable walking shoes with non-slip soles.",
            "☀️ Best enjoyed early morning or late afternoon for cool sea breezes."
        ],
        "tracklog_coordinates": [
            {"lat": 12.2755, "lng": 109.1985, "ele": 15, "name": "Điểm xuất phát — Chân núi P. Vĩnh Hải", "name_en": "START — Vĩnh Hải Base", "type": "start"},
            {"lat": 12.2768, "lng": 109.1978, "ele": 65, "name": "Điểm dừng 1 — Đường mòn bậc đá tự nhiên", "name_en": "Checkpoint 1 — Natural Stone Steps", "type": "checkpoint"},
            {"lat": 12.2782, "lng": 109.1969, "ele": 118, "name": "Điểm ngắm cảnh 📸 — Bãi đá ngắm biển Hòn Chồng", "name_en": "Viewpoint 📸 — Hòn Chồng Coastal Overlook", "type": "viewpoint"},
            {"lat": 12.2795, "lng": 109.1960, "ele": 165, "name": "ĐỈNH ⛰️ — Đỉnh Núi Sạn Bắc Nha Trang", "name_en": "SUMMIT ⛰️ — Núi Sạn Summit", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in đường mòn bậc đá tự nhiên",
                "title_en": "Check-in at Natural Stone Path",
                "description": "Chụp ảnh tại đoạn lối mòn bậc đá đầu tiên khi bắt đầu hành trình.",
                "description_en": "Take a live check-in photo at the first stone-step section.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Chụp ảnh tại Bãi đá ngắm biển Hòn Chồng",
                "title_en": "Hòn Chồng Ocean Overlook Photo",
                "description": "Lưu lại khung hình hướng về danh thắng Hòn Chồng và mặt biển xanh.",
                "description_en": "Capture the view toward Hòn Chồng rocks and the coastline.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Hoàn thành Đỉnh Núi Sạn & Giữ sạch bãi đá",
                "title_en": "Núi Sạn Summit & Keep Rocks Clean",
                "description": "Chụp ảnh check-in trên đỉnh Núi Sạn và cam kết không để lại rác thải nhựa.",
                "description_en": "Take a summit photo confirming a plastic-free visit.",
                "requires_photo": True
            }
        ]
    },
    {
        "slug": "hon-ba",
        "name": "Hòn Bà",
        "tagline": "Khám phá rừng nguyên sinh mây mù và di tích nhà gỗ Bác sĩ Alexandre Yersin ở độ cao 1.578m.",
        "tagline_en": "Explore misty old-growth cloud forest and Dr. Alexandre Yersin's historic wooden house at 1,578m.",
        "location": "Huyện Cam Lâm, Khánh Hòa",
        "location_en": "Cam Lâm District, Khánh Hòa",
        "difficulty": "Moderate",
        "distance_km": 6.5,
        "duration_text": "3–4 giờ",
        "duration_text_en": "3–4 hrs",
        "duration_category": "2–4 hours",
        "elevation_gain_m": 450,
        "rating": 4.9,
        "trail_types": ["Forest", "Cultural"],
        "description": (
            "Được ví như 'Đà Lạt thứ hai của Khánh Hòa', Khu bảo tồn thiên nhiên Hòn Bà sở hữu hệ sinh thái rừng nguyên sinh "
            "giàu đa dạng sinh học, khí hậu mát lạnh quanh năm và giá trị lịch sử gắn liền với nhà bác học Alexandre Yersin."
        ),
        "description_en": (
            "Known as the 'second Đà Lạt of Khánh Hòa', Hòn Bà Nature Reserve preserves lush cloud forests, cool year-round "
            "mountain air, and the historic research station of Dr. Alexandre Yersin."
        ),
        "experiences": [
            "🌲 Đa dạng sinh học rừng nguyên sinh",
            "🏛️ Di tích nhà gỗ Bác sĩ A. Yersin",
            "💧 Suối đầu nguồn & cầu treo giữa rừng",
            "📸 Chụp ảnh rừng sương mù ấn tượng",
            "🌿 Khí hậu vùng cao mát lạnh quanh năm"
        ],
        "experiences_en": [
            "🌲 Cloud-forest biodiversity",
            "🏛️ Dr. Alexandre Yersin heritage site",
            "💧 Pristine streams & suspension bridge",
            "📸 Misty forest photography",
            "🌿 Cool highland microclimate"
        ],
        "directions_guide": (
            "Từ Nha Trang đi Quốc lộ 1A về hướng Nam đến ngã ba Suối Cát (huyện Cam Lâm), rẽ phải theo tuyến đường tỉnh lộ "
            "uốn lượn men hồ Suối Dầu lên Khu bảo tồn thiên nhiên Hòn Bà (cách Nha Trang ~55 km)."
        ),
        "directions_guide_en": (
            "Head south from Nha Trang on National Highway 1A to Suối Cát junction (Cam Lâm), then turn right along the winding "
            "mountain road past Suối Dầu Lake up to Hòn Bà Nature Reserve (~55 km from Nha Trang)."
        ),
        "cover_image_url": "https://galina.vn/storage/app/media/uploaded-files/trekking-hon-ba-nha-trang.webp",
        "before_you_go": [
            "🎒 Mang áo khoác gió/áo mưa nhẹ, đủ nước và đồ ăn nhẹ.",
            "👟 Mang giày chống trượt hoặc chống thấm vì đường rừng thường ẩm.",
            "☀️ Kiểm tra thời tiết và tuân thủ nghiêm quy định bảo vệ rừng đặc dụng."
        ],
        "before_you_go_en": [
            "🎒 Bring a light windbreaker/rain jacket, enough water, and snacks.",
            "👟 Wear waterproof or grippy shoes as forest paths can be damp.",
            "☀️ Check the weather and strictly respect Nature Reserve conservation rules."
        ],
        "tracklog_coordinates": [
            {"lat": 12.1180, "lng": 108.9480, "ele": 1150, "name": "Điểm xuất phát — Trạm Khu bảo tồn Hòn Bà", "name_en": "START — Hòn Bà Reserve Station", "type": "start"},
            {"lat": 12.1176, "lng": 108.9468, "ele": 1255, "name": "Điểm dừng 1 — Cầu treo & suối đầu nguồn", "name_en": "Checkpoint 1 — Suspension Bridge & Stream", "type": "checkpoint"},
            {"lat": 12.1172, "lng": 108.9455, "ele": 1390, "name": "Điểm dừng 2 — Rừng nguyên sinh mây mù", "name_en": "Checkpoint 2 — Misty Cloud Forest", "type": "checkpoint"},
            {"lat": 12.1168, "lng": 108.9444, "ele": 1510, "name": "Điểm ngắm cảnh 📸 — Vườn dược liệu cổ Yersin", "name_en": "Viewpoint 📸 — Historic Yersin Botanical Plot", "type": "viewpoint"},
            {"lat": 12.1165, "lng": 108.9435, "ele": 1578, "name": "ĐỈNH ⛰️ — Nhà gỗ Bác sĩ A. Yersin (1.578m)", "name_en": "SUMMIT ⛰️ — Dr. Yersin Wooden House (1,578m)", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in Cầu treo & Suối đầu nguồn",
                "title_en": "Suspension Bridge & Headwater Stream Check-in",
                "description": "Chụp ảnh tại khu vực cầu treo bắc qua suối đầu nguồn rừng bảo tồn.",
                "description_en": "Take a live photo at the suspension bridge over the forest stream.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Ghi nhận đa dạng sinh học Rừng nguyên sinh",
                "title_en": "Document Old-Growth Forest Biodiversity",
                "description": "Chụp ảnh một loài thực vật/cổ thụ đặc trưng (không hái bẻ).",
                "description_en": "Photograph a native forest plant or ancient tree without disturbing it.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Tham quan Nhà gỗ Bác sĩ Alexandre Yersin (1.578m)",
                "title_en": "Visit Dr. Alexandre Yersin's House (1,578m)",
                "description": "Chụp ảnh check-in tại khu di tích nhà làm việc của Bác sĩ Yersin trên đỉnh Hòn Bà.",
                "description_en": "Take a check-in photo at Dr. Yersin's historic summit wooden house.",
                "requires_photo": True
            },
            {
                "order_index": 4,
                "title": "Tìm hiểu câu chuyện di sản & Bảo vệ rừng xanh",
                "title_en": "Heritage Story & Forest Conservation Pledge",
                "description": "Chụp ảnh bảng thông tin di sản Yersin và cam kết không xả rác.",
                "description_en": "Photograph the heritage board and confirm a zero-litter hike.",
                "requires_photo": True
            }
        ]
    },
    {
        "slug": "cuc-dong-mui-doi",
        "name": "Cực Đông (Mũi Đôi)",
        "tagline": "Hành trình vượt đồi cát Đầm Môn, rừng ven biển và nhảy ghềnh đá chạm chóp Inox đón bình minh đầu tiên Việt Nam.",
        "tagline_en": "Traverse Đầm Môn sand dunes, coastal forest, and granite boulders to mainland Vietnam's easternmost sunrise point.",
        "location": "Bán đảo Hòn Gốm, Vạn Ninh, Khánh Hòa",
        "location_en": "Hòn Gốm Peninsula, Vạn Ninh, Khánh Hòa",
        "difficulty": "Hard",
        "distance_km": 12.0,
        "duration_text": "5–7 giờ",
        "duration_text_en": "5–7 hrs",
        "duration_category": "Over 4 hours",
        "elevation_gain_m": 380,
        "rating": 4.9,
        "trail_types": ["Coastal", "Forest"],
        "description": (
            "Mũi Đôi trên bán đảo Hòn Gốm là điểm cực Đông trên đất liền của Việt Nam — nơi đón ánh bình minh đầu tiên của Tổ quốc. "
            "Hành trình 12 km kết hợp đồi cát trắng nắng gió, rừng ven biển nguyên sơ, bãi Rạng thơ mộng và màn nhảy ghềnh đá đầy phấn khích."
        ),
        "description_en": (
            "Mũi Đôi on Hòn Gốm Peninsula is the easternmost point on mainland Vietnam, greeting the country's very first sunrise. "
            "This 12 km coastal trek spans sunlit dunes, coastal woodlands, turquoise Bãi Rạng bay, and iconic granite boulder hopping."
        ),
        "experiences": [
            "🌅 Đón ánh bình minh đầu tiên Việt Nam",
            "🏜️ Vượt đồi cát Đầm Môn hoang sơ",
            "🌊 Biển xanh ngọc tại Bãi Rạng",
            "🪨 Nhảy ghềnh đá chạm chóp Cực Đông",
            "♻️ Chung tay bảo tồn biển xanh"
        ],
        "experiences_en": [
            "🌅 First sunrise on mainland Vietnam",
            "🏜️ Đầm Môn coastal sand dunes",
            "🌊 Bãi Rạng crystal-clear bay",
            "🪨 Iconic boulder hopping to Mũi Đôi",
            "♻️ Coastal marine conservation"
        ],
        "directions_guide": (
            "Từ Nha Trang đi Quốc lộ 1A về hướng Bắc qua đèo Cổ Mã (~80 km), rẽ phải vào tuyến đường dẫn ra bán đảo Đầm Môn, "
            "tới nhà chú Hai Châu để gửi xe và bắt đầu hành trình vượt đồi cát và rừng ven biển ra Bãi Rạng — Mũi Đôi."
        ),
        "directions_guide_en": (
            "Drive ~80 km north from Nha Trang along Highway 1A past Cổ Mã Pass, turn right onto the Đầm Môn peninsula road, "
            "and arrive at Uncle Hai Châu's base to park and begin the trek toward Bãi Rạng and Mũi Đôi."
        ),
        "cover_image_url": "https://statics.vinpearl.com/Mui-Doi-Nha-Trang-hinh-anh1%20(1)_1628050336.jpg",
        "before_you_go": [
            "🎒 Mang tối thiểu 3L nước, điện giải, đồ chống nắng, găng tay và đèn pin đầu cho chặng nhảy ghềnh sáng sớm.",
            "👟 Mang giày bám chắc phù hợp cả đi cát lẫn bám ghềnh đá ven biển.",
            "☀️ Kiểm tra thủy triều & thời tiết kỹ; khuyến nghị đi cùng hướng dẫn viên bản địa."
        ],
        "before_you_go_en": [
            "🎒 Bring 3L+ water, electrolytes, sun protection, gloves, and a headlamp for pre-dawn boulder hopping.",
            "👟 Wear high-grip trekking shoes suited for both sand and coastal boulders.",
            "☀️ Check weather and sea tides carefully; local guide accompaniment is strongly recommended."
        ],
        "tracklog_coordinates": [
            {"lat": 12.6620, "lng": 109.3920, "ele": 15, "name": "Điểm xuất phát — Đầm Môn (Nhà chú Hai Châu)", "name_en": "START — Đầm Môn Base", "type": "start"},
            {"lat": 12.6588, "lng": 109.4095, "ele": 85, "name": "Điểm dừng 1 — Vượt Đồi Cát Đầm Môn", "name_en": "Checkpoint 1 — Đầm Môn Sand Dunes", "type": "checkpoint"},
            {"lat": 12.6552, "lng": 109.4290, "ele": 115, "name": "Điểm dừng 2 — Rừng ven biển Hòn Gốm", "name_en": "Checkpoint 2 — Hòn Gốm Coastal Forest", "type": "checkpoint"},
            {"lat": 12.6512, "lng": 109.4480, "ele": 12, "name": "Điểm ngắm cảnh 📸 — Bãi Rạng", "name_en": "Viewpoint 📸 — Bãi Rạng Bay", "type": "viewpoint"},
            {"lat": 12.6483, "lng": 109.4622, "ele": 28, "name": "ĐỈNH ⛰️ — Chóp Inox Cực Đông Mũi Đôi", "name_en": "SUMMIT ⛰️ — Easternmost Monument (Mũi Đôi)", "type": "summit"}
        ],
        "highlights": [],
        "activities": [
            {
                "order_index": 1,
                "title": "Check-in vượt Đồi Cát Đầm Môn",
                "title_en": "Đầm Môn Sand Dunes Check-in",
                "description": "Chụp ảnh chinh phục chặng đồi cát đầu tiên cùng bình nước cá nhân.",
                "description_en": "Take a live check-in photo crossing the Đầm Môn sand dunes.",
                "requires_photo": True
            },
            {
                "order_index": 2,
                "title": "Nghỉ chân & Thu gom rác nhựa tại Bãi Rạng",
                "title_en": "Bãi Rạng Rest & Marine Plastic Clean-up",
                "description": "Chụp ảnh bãi biển Bãi Rạng và hành động thu gom rác nhựa ven bờ.",
                "description_en": "Capture your coastal clean-up action at Bãi Rạng Bay.",
                "requires_photo": True
            },
            {
                "order_index": 3,
                "title": "Nhảy ghềnh đá chạm Chóp Inox Cực Đông",
                "title_en": "Touch the Easternmost Monument at Mũi Đôi",
                "description": "Chụp ảnh check-in tại chóp Inox Cực Đông — Mũi Đôi đón ánh bình minh.",
                "description_en": "Take a live check-in photo at the stainless-steel Mũi Đôi monument.",
                "requires_photo": True
            },
            {
                "order_index": 4,
                "title": "Ủng hộ hướng dẫn viên / hộ dân Đầm Môn",
                "title_en": "Support Local Đầm Môn Guides & Hosts",
                "description": "Chụp ảnh giao lưu cùng người dân hoặc hướng dẫn viên bản địa.",
                "description_en": "Take a photo supporting local community guides at Đầm Môn.",
                "requires_photo": True
            }
        ]
    }
]
