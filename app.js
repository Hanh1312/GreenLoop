/**
 * GREENLOOP PRODUCTION WEB APP
 * - 100% Pure Bilingual VI | EN (zero mixed language text)
 * - Real Live Check-in Camera (getUserMedia viewfinder + flip + capture + compress) for Green Trails & Green Actions
 * - Strict QR Code Validation (rejects non-QR / external / fake codes with clear error; advances step-by-step when valid)
 * - Clear Role Separation between Users (participant) and Admin (admin)
 */

const QR_TOKEN_REGEX = /^GL-(WEB|IN|OUT|ACT)-[A-Z0-9-]+$/;

const I18N = {
  vi: {
    brandSubtitle: "Du lịch Xanh. Sống Bản địa.",
    lblPassportCard: "HỘ CHIẾU XANH",
    navHome: "Trang chủ",
    navPassport: "Hộ chiếu của tôi",
    navJourney: "Hành trình xanh",
    navActions: "Hành động xanh",
    navTrails: "Khám phá cung xanh",
    navRewards: "Đổi thưởng",
    navImpact: "Tác động xanh",
    navAdmin: "Bảng quản trị",
    locProvince: "Khánh Hòa, Việt Nam",
    mobHome: "Trang chủ",
    mobPassport: "Hộ chiếu",
    mobTrails: "Địa điểm",
    mobActions: "Hoạt động",
    mobAdmin: "Quản trị",
    adminModeShort: "Chế độ Quản trị viên",
    btnScanQr: "Quét mã QR",
    btnLogin: "Đăng nhập",
    btnLogout: "Thoát",
    btnMyQr: "Mã QR của tôi",
    btnOpenTrails: "Khám phá 6 địa điểm xanh",
    btnExploreTrails: "Danh sách địa điểm",
    btnOpenPassport: "Mở Hộ chiếu →",
    btnViewAll: "Xem tất cả →",
    btnRouteMap: "Bản đồ tuyến Nha Trang",
    btnScanActionQr: "Quét QR hoạt động",
    btnOpenFilter: "Mở bộ lọc →",
    btnResetFilter: "Đặt lại bộ lọc",
    btnBackExplore: "Quay lại danh sách",
    btnStartCamera: "Bật Camera quét QR",
    btnStopCamera: "Dừng Camera",
    btnPickQrImage: "Chọn ảnh QR từ máy",
    btnConfirm: "Xác nhận",
    btnRetryScan: "🔄 Quét lại mã QR khác",
    btnForgotPw: "Quên mật khẩu?",
    btnCreateAccount: "Đăng ký tài khoản mới",
    btnSubmitRegister: "Tạo tài khoản & Cấp Hộ chiếu xanh",
    btnBackToLogin: "← Quay lại Đăng nhập",
    btnSendOtp: "Gửi mã xác nhận (OTP) về Gmail",
    btnConfirmResetPw: "Xác nhận & Đổi mật khẩu",
    btnCancel: "Hủy",
    btnSaveLocation: "💾 Lưu địa điểm",
    btnAddLocation: "+ Thêm địa điểm mới",
    btnView: "Xem",
    btnEdit: "Sửa",
    btnDelete: "Xóa",
    btnAddAct: "+ Hoạt động",
    btnDownloadPng: "⬇️ Tải PNG",
    btnDownloadSvg: "⬇️ Tải SVG",
    btnPrintQr: "🖨️ In mã QR",
    btnCreateQr: "✨ Tự động tạo & Lưu mã QR",
    homeHeroSubtitle: "Chào mừng đến với GREENLOOP — Hành trình du lịch xanh của bạn tại Khánh Hòa",
    homeSlogan: "Du lịch xanh hơn, Tạo khác biệt thật!",
    eyebrowProfile: "HỒ SƠ CÁ NHÂN GREENLOOP",
    homeProfileCardTitle: "Thông tin Du khách & Tiến độ",
    eyebrowRoles: "PHÂN QUYỀN HỆ THỐNG",
    rolesCompareTitle: "Quyền hạn Người dùng & Quản trị viên",
    roleUsersTitle: "🥾 Người dùng (Users)",
    roleAdminTitle: "🛡️ Quản trị viên (Admin)",
    permU1: "✓ Quét mã QR check-in / check-out địa điểm & hoạt động",
    permU2: "✓ Mở Camera chụp ảnh check-in thực tế",
    permU3: "✓ Xem Hộ chiếu, dấu mộc tròn & đổi thưởng GP",
    permU4: "✕ Không thể tự tick duyệt hoặc vào Bảng quản trị",
    permA1: "✓ Xem & phóng to toàn bộ ảnh minh chứng của Người dùng",
    permA2: "✓ Duyệt \"Xác nhận đã tham gia\" hoặc từ chối",
    permA3: "✓ Thêm / Sửa / Xóa địa điểm, hoạt động & tạo mã QR",
    permA4: "✕ Không chụp ảnh check-in hay đổi thưởng thay Người dùng",
    fw1: "1 DU LỊCH",
    fw2: "2 TRẢI NGHIỆM",
    fw3: "3 TÍCH ĐIỂM",
    fw4: "4 ĐỔI QUÀ",
    fw5: "5 QUAY LẠI",
    eyebrowJourney: "DẤU CHÂN XANH GREENLOOP",
    journeySub: "Các điểm đến và hoạt động đã được Quản trị viên xác nhận trên hành trình của bạn",
    eyebrowActions: "HÀNH ĐỘNG NHỎ • TÁC ĐỘNG LỚN",
    actionsSub: "Mở camera chụp ảnh check-in thực tế (hoặc quét QR tại điểm hoạt động). Khi Quản trị viên xác nhận, điểm GP sẽ tự động cộng và đóng dấu mộc vào Hộ chiếu.",
    colLeftProof: "📷 Ô 1: CHỤP ẢNH CHECK-IN (NGƯỜI DÙNG)",
    colRightVerify: "🛡️ Ô 2: XÁC NHẬN CỦA QUẢN TRỊ VIÊN",
    lblGreenPoints: "Điểm Xanh (GP)",
    lblTraveler: "Tên người dùng",
    lblUserCode: "Mã định danh",
    lblLevel: "Cấp độ xanh",
    lblVerifiedActs: "Hoạt động đã xác nhận",
    lblPendingActs: "Ảnh chờ xác nhận",
    lblTotalEarned: "Tổng điểm đã xác nhận",
    lblVerifiedCount: "Đã xác nhận tham gia:",
    lblAvailableGp: "Điểm khả dụng",
    actionsMotto: "Chỉ những hoạt động được Quản trị viên xác nhận tham gia mới được cộng điểm GP.",
    tabOverview: "Giới thiệu",
    tabLocationDetail: "Chi tiết địa điểm",
    gtBadge: "🌿 GREENLOOP — KHÁNH HÒA",
    gtHeroTitle: "KHÁM PHÁ CUNG XANH",
    gtKicker: "Khám phá • Chinh phục • Kết nối",
    gtSlogan: "Khám phá Khánh Hòa qua từng cung đường xanh.",
    gtIntro: "Trải nghiệm vẻ đẹp thiên nhiên Khánh Hòa qua 6 địa điểm được xác thực. Theo dõi bản đồ định vị trực tiếp, mở camera chụp ảnh check-in và nhận dấu mộc tròn GREENLOOP trong Hộ chiếu của bạn.",
    eyebrowKhanhHoa: "6 ĐỊA ĐIỂM ĐÃ XÁC THỰC TẠI KHÁNH HÒA",
    featuredLocationsTitle: "Các địa điểm nổi bật",
    exploreHeading: "KHÁM PHÁ ĐỊA ĐIỂM",
    exploreSubtitle: "Tìm chuyến phiêu lưu xanh tiếp theo của bạn tại Khánh Hòa.",
    searchPlaceholder: "Tìm địa điểm... (Núi Cô Tiên, Núi Chín Khúc, Hòn Bà, Cực Đông...)",
    lblDifficulty: "Độ khó",
    lblDuration: "Thời gian",
    lblTrailType: "Loại hình",
    fltAll: "Tất cả",
    diffEasy: "Dễ",
    diffModerate: "Trung bình",
    diffHard: "Khó",
    durShort: "Dưới 2 giờ",
    durMed: "2–4 giờ",
    durLong: "Trên 4 giờ",
    typeMountain: "Núi",
    typeForest: "Rừng",
    typeCoastal: "Ven biển",
    typeCultural: "Văn hóa",
    eyebrowQrScan: "XÁC THỰC MÃ QR GREENLOOP",
    scanSubtitle: "Hệ thống chỉ chấp nhận mã QR hợp lệ của GREENLOOP. Nếu không phải mã QR hoặc mã sai định dạng, hệ thống sẽ báo lỗi và không chuyển bước.",
    qrStep1: "Quét mã QR",
    qrStep2: "Kiểm tra hợp lệ",
    qrStep3: "Chuyển trạng thái",
    scanHintBox: "Nhấn \"Bật Camera quét QR\" hoặc chọn ảnh mã QR từ máy",
    orEnterToken: "hoặc nhập mã QR GREENLOOP thủ công",
    phManualQr: "Nhập mã QR (VD: GL-IN-NUICOTIEN)",
    eyebrowRewards: "ƯU ĐÃI ĐỐI TÁC ĐỊA PHƯƠNG",
    rewardsSub: "Sử dụng Điểm Xanh tích lũy để đổi phiếu ưu đãi và quà địa phương tại Nha Trang",
    eyebrowMyVouchers: "ƯU ĐÃI ĐÃ ĐỔI",
    myVouchersTitle: "Phiếu ưu đãi của tôi",
    loopBanner: "DU LỊCH → TRẢI NGHIỆM → TÍCH ĐIỂM → ĐỔI QUÀ → QUAY LẠI",
    eyebrowImpact: "ĐO LƯỜNG TÁC ĐỘNG BỀN VỮNG",
    impactSub: "Số liệu tác động thực tế từ các hoạt động đã được Quản trị viên xác nhận",
    tabPersonalImpact: "🌱 Cá nhân",
    tabCommunityImpact: "📊 Cộng đồng (1 tháng)",
    lblWaste: "Rác thải thu gom",
    lblLocalBiz: "Doanh nghiệp địa phương hỗ trợ",
    lblCraftExp: "Trải nghiệm làng nghề",
    commTravelers: "Du khách tham gia (1 tháng)",
    commBusinesses: "Doanh nghiệp địa phương hỗ trợ",
    commWaste: "Rác thải thu gom",
    commCultural: "Hoạt động văn hóa hoàn thành",
    eyebrowAdmin: "HỆ THỐNG QUẢN TRỊ GREENLOOP",
    adminSub: "Duyệt ảnh minh chứng của Người dùng, quản lý địa điểm và tạo mã QR dùng thực tế.",
    adminTabVerify: "Duyệt minh chứng",
    adminTabLocations: "Quản lý địa điểm",
    adminTabQr: "Tạo & Quản lý QR",
    adminQueueTitle: "Danh sách ảnh minh chứng người dùng gửi lên",
    srcAll: "Tất cả nguồn",
    srcTrails: "⛰️ Cung đường xanh",
    srcActions: "🍃 Hành động xanh",
    adminLocationsTitle: "Quản lý Địa điểm & Hoạt động",
    qrGenTitle: "Tự động tạo mã QR thực địa",
    lblQrDomain: "Tên miền QR:",
    localhostWarn: "⚠️ Bạn đang chạy cục bộ. Khi triển khai lên Vercel/Netlify (hoặc đặt biến PUBLIC_APP_URL), mã QR sẽ tự động dùng tên miền HTTPS thật để quét trên mọi điện thoại 24/7.",
    lblQrType: "Loại mã QR",
    optQrWeb: "🌐 Mã QR truy cập trang chủ",
    optQrIn: "🟢 Mã QR Check-in địa điểm",
    optQrOut: "🏁 Mã QR Check-out hoàn thành",
    optQrAct: "🍃 Mã QR Hành động xanh",
    lblSelectLocation: "Chọn địa điểm",
    lblSelectAction: "Chọn hoạt động xanh",
    lblQrPlacement: "Vị trí đặt mã QR",
    plStart: "Điểm bắt đầu",
    plBoard: "Bảng thông tin",
    plPassport: "Hộ chiếu giấy",
    plPoster: "Ấn phẩm / Áp phích",
    plPartner: "Điểm đối tác",
    qrPosterFooter: "Quét bằng máy ảnh điện thoại để mở GREENLOOP",
    savedQrListTitle: "Danh sách mã QR đã tạo",
    authWelcome: "Chào mừng đến với GREENLOOP!",
    authSubtitle: "Đăng nhập để lưu hành trình xanh và nhận dấu mộc xác nhận",
    tabUsers: "Người dùng",
    tabAdmin: "Quản trị viên",
    lblAccountName: "Tên tài khoản",
    phEmailOrPhone: "Email hoặc số điện thoại",
    lblPassword: "Mật khẩu",
    lblDisplayName: "Tên hiển thị (Họ và tên) *",
    lblRegUserId: "Mã người dùng (tùy chọn)",
    lblPhone: "Số điện thoại",
    lblEmailRequired: "Gmail đăng ký *",
    lblPasswordRequired: "Mật khẩu *",
    lblRegisteredGmail: "Nhập Gmail đã đăng ký",
    lblOtpCode: "Mã xác nhận 6 chữ số (từ Gmail)",
    lblNewPassword: "Mật khẩu mới",
    passportQrDesc: "Đưa mã QR cá nhân này cho Hướng dẫn viên hoặc quét tại trạm kiểm tra.",
    eyebrowLiveCam: "CHỤP ẢNH CHECK-IN TRỰC TIẾP",
    btnFlipCam: "Đổi camera",
    btnTakePhoto: "Chụp ảnh check-in",
    btnRetake: "Chụp lại",
    btnSubmitCaptured: "Gửi ảnh check-in",
    lblLocName: "Tên địa điểm *",
    lblLocPlace: "Vị trí *",
    lblLocTagline: "Mô tả ngắn",
    lblDistanceKm: "Cự ly (km)",
    lblDurationCat: "Nhóm thời gian",
    lblElevationM: "Độ cao (m)",
    lblRating: "Đánh giá",
    lblCoverUrl: "Ảnh bìa (URL)",
    lblDirections: "Hướng dẫn di chuyển",
    lblDesc: "Mô tả chi tiết",
    // Dynamic status & UI messages
    greetingPrefix: "Xin chào",
    guestName: "Du khách",
    notLoggedIn: "Chưa đăng nhập",
    pleaseSignIn: "Vui lòng đăng nhập",
    nextLevelFmt: "Cấp tiếp theo:",
    level0: "Khởi đầu xanh",
    level1: "Nhà thám hiểm xanh",
    level2: "Người bảo vệ xanh",
    levelPrefix: "Cấp",
    statusPending: "⏳ Chờ xác nhận",
    statusApproved: "✅ Xác nhận đã tham gia",
    statusRejected: "❌ Cần chụp lại",
    statusUnsubmitted: "⚪ Chưa gửi ảnh",
    btnOpenLiveCam: "📸 Chụp ảnh check-in",
    btnUploadExisting: "🖼️ Tải ảnh có sẵn",
    btnLoginToCapture: "📷 Đăng nhập tài khoản Người dùng để chụp check-in",
    adminNoCheckinHint: "🛡️ Tài khoản Quản trị viên chỉ dùng để xem và duyệt minh chứng — không chụp ảnh check-in thay Người dùng.",
    readonlyHint: "🔒 Chỉ đọc — Chỉ Quản trị viên mới có quyền bấm xác nhận.",
    btnAdminApprove: "✓ Xác nhận đã tham gia",
    btnAdminReject: "✕ Từ chối",
    sentPhotoTag: "✓ Đã gửi ảnh check-in",
    uploadingText: "Đang nén và gửi ảnh lên máy chủ...",
    passportGalleryTitle: "📸 Bộ sưu tập ảnh Check-in & Dấu mộc GREENLOOP",
    passportGallerySub: "Các ảnh đã được Quản trị viên xác nhận sẽ tự động đóng dấu mộc tròn GREENLOOP ở góc dưới bên phải.",
    passportEmptyGallery: "Bạn chưa chụp ảnh check-in nào. Hãy vào Khám phá cung xanh hoặc Hành động xanh và chụp ảnh đầu tiên!",
    btnViewDetail: "Xem chi tiết →",
    metricLocation: "📍 Vị trí",
    metricDiff: "🥾 Độ khó",
    metricDist: "📏 Cự ly",
    metricTime: "⏱️ Thời gian dự kiến",
    metricEle: "⛰️ Độ cao tăng",
    metricRating: "⭐ Đánh giá",
    btnStartRoute: "🗺️ BẮT ĐẦU HÀNH TRÌNH",
    btnContinueRoute: "🗺️ TIẾP TỤC HÀNH TRÌNH",
    btnViewTracklog: "📍 XEM BẢN ĐỒ ĐƯỜNG ĐI",
    headingAbout: "🌿 GIỚI THIỆU ĐỊA ĐIỂM",
    headingDirections: "🧭 Hướng dẫn di chuyển tới điểm xuất phát:",
    headingChecklist: "📋 Xác nhận tham gia hoạt động",
    eyebrowChecklist: "CHỤP ẢNH CHECK-IN & DUYỆT MINH CHỨNG",
    headingTracklog: "🗺️ BẢN ĐỒ DẪN ĐƯỜNG (TRACKLOG)",
    tracklogNote: "Đi đúng tuyến đường đã đánh dấu và theo dõi định vị GPS trong suốt hành trình.",
    btnOpenTracklog: "🧭 MỞ BẢN ĐỒ GPS TOÀN MÀN HÌNH",
    btnDownloadGpx: "⬇️ TẢI TỆP GPX",
    headingBeforeGo: "⚠️ LƯU Ý AN TOÀN TRƯỚC KHI ĐI",
    qrInvalidTitle: "❌ Không phải mã QR hợp lệ của GREENLOOP!",
    qrNotFoundInImage: "Không phát hiện thấy mã QR nào trong hình ảnh bạn chọn! Vui lòng chọn đúng hình ảnh chứa mã QR hợp lệ của GREENLOOP.",
    qrInvalidFormat: "Nội dung quét được không phải mã QR thuộc hệ thống GREENLOOP. Hệ thống đã chặn chuyển bước để đảm bảo tính xác thực.",
    qrAdminBlocked: "Tài khoản Quản trị viên không thực hiện quét check-in. Vui lòng đăng nhập bằng tài khoản Người dùng (Users).",
    qrWelcomeTitle: "XÁC THỰC MÃ QR THÀNH CÔNG! 🌿",
    qrAboutToExplore: "Bạn đã Check-in thành công tại địa điểm:",
    qrGoChecklist: "📸 Mở Checklist & Chụp check-in",
    qrStartMap: "🧭 Mở bản đồ GPS",
    qrCheckoutTitle: "HOÀN THÀNH HÀNH TRÌNH! 🎉",
    qrGoPassport: "🛂 Xem Hộ chiếu & Dấu mộc",
    qrActionReady: "Mã QR hoạt động xanh hợp lệ! Hãy mở camera chụp ảnh check-in ngay.",
    qrActionOpenCam: "📸 Mở Camera chụp check-in ngay",
    roleHintUsers: "🥾 Quyền Người dùng: Quét mã QR, chụp ảnh check-in, nhận dấu mộc Hộ chiếu và đổi thưởng. Không truy cập Bảng quản trị.",
    roleHintAdmin: "🛡️ Quyền Quản trị viên: Duyệt ảnh minh chứng của Người dùng, quản lý 6 địa điểm và tạo mã QR thực địa.",
    bannerUserText: "🥾 Bạn đang đăng nhập với quyền <strong>Người dùng (Users)</strong> — có thể quét QR, chụp ảnh check-in và đổi thưởng.",
    bannerAdminText: "🛡️ Bạn đang đăng nhập với quyền <strong>Quản trị viên (Admin)</strong> — quản lý địa điểm, tạo mã QR và duyệt ảnh minh chứng của Người dùng.",
    btnGoAdminNow: "Mở Bảng quản trị →",
    redeemNow: "Đổi thưởng ngay",
    redeemedLabel: "✓ Đã đổi ưu đãi",
    noRedeemedYet: "Chưa có ưu đãi nào được đổi.",
    kpiPending: "⏳ Ảnh chờ duyệt",
    kpiApproved: "✅ Đã xác nhận",
    kpiLocations: "⛰️ Địa điểm",
    kpiUsers: "👥 Người dùng",
    kpiQrs: "📲 Mã QR",
    kpiPhotos: "📸 Ảnh check-in",
    notePlaceholder: "Ghi chú xác nhận...",
    viewDownloadQr: "👁️ Xem & Tải",
    noSubmissions: "Chưa có minh chứng nào trong mục này."
  },
  en: {
    brandSubtitle: "Explore Green. Live Local.",
    lblPassportCard: "GREEN PASSPORT",
    navHome: "Home",
    navPassport: "My Passport",
    navJourney: "My Journey",
    navActions: "Green Actions",
    navTrails: "Green Trails",
    navRewards: "Rewards",
    navImpact: "My Impact",
    navAdmin: "Admin Dashboard",
    locProvince: "Khánh Hòa, Vietnam",
    mobHome: "Home",
    mobPassport: "Passport",
    mobTrails: "Trails",
    mobActions: "Actions",
    mobAdmin: "Admin",
    adminModeShort: "Admin Mode",
    btnScanQr: "Scan QR",
    btnLogin: "Sign In",
    btnLogout: "Sign Out",
    btnMyQr: "My Passport QR",
    btnOpenTrails: "Explore 6 Green Destinations",
    btnExploreTrails: "Explore Destinations",
    btnOpenPassport: "Open My Passport →",
    btnViewAll: "View All →",
    btnRouteMap: "Nha Trang Route Map",
    btnScanActionQr: "Scan Action QR",
    btnOpenFilter: "Open Filters →",
    btnResetFilter: "Reset Filters",
    btnBackExplore: "Back to Destinations",
    btnStartCamera: "Start QR Camera",
    btnStopCamera: "Stop Camera",
    btnPickQrImage: "Upload QR Image",
    btnConfirm: "Confirm",
    btnRetryScan: "🔄 Scan Another QR Code",
    btnForgotPw: "Forgot password?",
    btnCreateAccount: "Create new account",
    btnSubmitRegister: "Create Account & Issue Passport",
    btnBackToLogin: "← Back to Sign In",
    btnSendOtp: "Send 6-Digit OTP to Gmail",
    btnConfirmResetPw: "Verify OTP & Reset Password",
    btnCancel: "Cancel",
    btnSaveLocation: "💾 Save Destination",
    btnAddLocation: "+ Add New Destination",
    btnView: "View",
    btnEdit: "Edit",
    btnDelete: "Delete",
    btnAddAct: "+ Activity",
    btnDownloadPng: "⬇️ Download PNG",
    btnDownloadSvg: "⬇️ Download SVG",
    btnPrintQr: "🖨️ Print QR",
    btnCreateQr: "✨ Auto Generate & Save QR",
    homeHeroSubtitle: "Welcome to GREENLOOP — Your sustainable travel journey in Khánh Hòa",
    homeSlogan: "Travel greener, Make a difference!",
    eyebrowProfile: "GREENLOOP TRAVELER PROFILE",
    homeProfileCardTitle: "Traveler Profile & Progress",
    eyebrowRoles: "ROLE-BASED ACCESS CONTROL",
    rolesCompareTitle: "Users vs Admin Permissions",
    roleUsersTitle: "🥾 Users (Participants)",
    roleAdminTitle: "🛡️ Administrators (Admin)",
    permU1: "✓ Scan QR codes for check-in / check-out",
    permU2: "✓ Open live camera to take check-in proof photos",
    permU3: "✓ View My Passport, verified stamps & redeem rewards",
    permU4: "✕ Cannot self-approve proofs or access Admin Dashboard",
    permA1: "✓ Review & zoom all user-submitted check-in photos",
    permA2: "✓ Approve \"Participation Verified\" or reject proofs",
    permA3: "✓ Create / Edit / Delete locations, activities & QR codes",
    permA4: "✕ Does not submit check-in photos or redeem user rewards",
    fw1: "1 TRAVEL",
    fw2: "2 PARTICIPATE",
    fw3: "3 EARN GP",
    fw4: "4 REDEEM",
    fw5: "5 TRAVEL AGAIN",
    eyebrowJourney: "GREENLOOP DIGITAL FOOTPRINT",
    journeySub: "Verified destinations and green footprints confirmed by Admin on your journey",
    eyebrowActions: "SMALL ACTIONS • BIG IMPACT",
    actionsSub: "Open your camera to take a live check-in photo (or scan the checkpoint QR). Once Admin verifies it, GP points and a circular GREENLOOP stamp are added to My Passport.",
    colLeftProof: "📷 BOX 1: LIVE CHECK-IN PHOTO (USER)",
    colRightVerify: "🛡️ BOX 2: ADMIN VERIFICATION",
    lblGreenPoints: "Green Points (GP)",
    lblTraveler: "Traveler Name",
    lblUserCode: "Account ID",
    lblLevel: "Green Level",
    lblVerifiedActs: "Verified Activities",
    lblPendingActs: "Pending Photos",
    lblTotalEarned: "Total Verified Points",
    lblVerifiedCount: "Participation Verified:",
    lblAvailableGp: "Available Points",
    actionsMotto: "Green Points are credited strictly after Admin verifies your check-in photo.",
    tabOverview: "Overview",
    tabLocationDetail: "Destination Details",
    gtBadge: "🌿 GREENLOOP — KHÁNH HÒA",
    gtHeroTitle: "GREEN TRAILS",
    gtKicker: "Explore • Hike • Connect",
    gtSlogan: "Discover Khánh Hòa, one green route at a time.",
    gtIntro: "Experience Khánh Hòa's natural beauty across 6 verified outdoor destinations. Follow live GPS tracklogs, capture real-time camera check-in photos, and collect verified GREENLOOP stamps.",
    eyebrowKhanhHoa: "6 VERIFIED KHÁNH HÒA DESTINATIONS",
    featuredLocationsTitle: "Featured Destinations",
    exploreHeading: "EXPLORE DESTINATIONS",
    exploreSubtitle: "Find your next sustainable outdoor adventure in Khánh Hòa.",
    searchPlaceholder: "Search destinations... (Núi Cô Tiên, Núi Chín Khúc, Hòn Bà, Cực Đông...)",
    lblDifficulty: "Difficulty",
    lblDuration: "Duration",
    lblTrailType: "Category",
    fltAll: "All",
    diffEasy: "Easy",
    diffModerate: "Moderate",
    diffHard: "Hard",
    durShort: "Under 2 hours",
    durMed: "2–4 hours",
    durLong: "Over 4 hours",
    typeMountain: "Mountain",
    typeForest: "Forest",
    typeCoastal: "Coastal",
    typeCultural: "Cultural",
    eyebrowQrScan: "GREENLOOP QR VERIFICATION",
    scanSubtitle: "Only authentic GREENLOOP QR codes are accepted. Non-QR images or invalid codes trigger an error and block progression.",
    qrStep1: "Scan QR Code",
    qrStep2: "Validate Code",
    qrStep3: "Next Step",
    scanHintBox: "Click \"Start QR Camera\" or upload a QR image from your device",
    orEnterToken: "or enter a GREENLOOP QR token manually",
    phManualQr: "Enter QR token (e.g. GL-IN-NUICOTIEN)",
    eyebrowRewards: "LOCAL PARTNER PERKS",
    rewardsSub: "Redeem your verified Green Points for local vouchers and gifts in Nha Trang",
    eyebrowMyVouchers: "REDEEMED VOUCHERS",
    myVouchersTitle: "My Local Perks",
    loopBanner: "TRAVEL → PARTICIPATE → EARN → REDEEM → TRAVEL AGAIN",
    eyebrowImpact: "SUSTAINABILITY IMPACT METRICS",
    impactSub: "Measurable social and environmental impact from Admin-verified activities",
    tabPersonalImpact: "🌱 Personal",
    tabCommunityImpact: "📊 Community (1 Month)",
    lblWaste: "Waste Collected",
    lblLocalBiz: "Local Businesses Supported",
    lblCraftExp: "Traditional Craft Experience",
    commTravelers: "Travelers (1 Month)",
    commBusinesses: "Local Businesses Supported",
    commWaste: "Waste Collected",
    commCultural: "Cultural Activities Completed",
    eyebrowAdmin: "GREENLOOP MANAGEMENT CONSOLE",
    adminSub: "Verify user check-in photos, manage destinations, and generate production HTTPS QR codes.",
    adminTabVerify: "Verify Proofs",
    adminTabLocations: "Manage Destinations",
    adminTabQr: "QR Generator",
    adminQueueTitle: "User Check-in Photo Verification Queue",
    srcAll: "All Sources",
    srcTrails: "⛰️ Green Trails",
    srcActions: "🍃 Green Actions",
    adminLocationsTitle: "Manage Destinations & Activities",
    qrGenTitle: "Auto Production QR Code Generator",
    lblQrDomain: "QR Domain:",
    localhostWarn: "⚠️ Running locally. Once deployed on Vercel/Netlify (or with PUBLIC_APP_URL set), QR codes automatically use your live HTTPS domain 24/7.",
    lblQrType: "QR Code Type",
    optQrWeb: "🌐 Web Home Access QR",
    optQrIn: "🟢 Destination Check-in QR",
    optQrOut: "🏁 Destination Check-out QR",
    optQrAct: "🍃 Green Action Check-in QR",
    lblSelectLocation: "Select Destination",
    lblSelectAction: "Select Green Action",
    lblQrPlacement: "Placement Note",
    plStart: "Starting Point",
    plBoard: "Info Board",
    plPassport: "Printed Passport",
    plPoster: "Brochure / Poster",
    plPartner: "Local Partner",
    qrPosterFooter: "Scan with your phone camera to open GREENLOOP",
    savedQrListTitle: "Saved QR Codes",
    authWelcome: "Welcome to GreenLoop!",
    authSubtitle: "Sign in to save your green journey and earn verified passport stamps",
    tabUsers: "Users",
    tabAdmin: "Admin",
    lblAccountName: "Account Name",
    phEmailOrPhone: "Email or phone number",
    lblPassword: "Password",
    lblDisplayName: "Display Name (Full Name) *",
    lblRegUserId: "User ID (optional)",
    lblPhone: "Phone Number",
    lblEmailRequired: "Registered Gmail *",
    lblPasswordRequired: "Password *",
    lblRegisteredGmail: "Enter your registered Gmail",
    lblOtpCode: "6-Digit OTP Code (from Gmail)",
    lblNewPassword: "New Password",
    passportQrDesc: "Present this personal QR code to guides or scan at verification checkpoints.",
    eyebrowLiveCam: "LIVE CHECK-IN CAMERA",
    btnFlipCam: "Flip Camera",
    btnTakePhoto: "Capture Check-in Photo",
    btnRetake: "Retake",
    btnSubmitCaptured: "Submit Check-in Photo",
    lblLocName: "Destination Name *",
    lblLocPlace: "Location *",
    lblLocTagline: "Short Tagline",
    lblDistanceKm: "Distance (km)",
    lblDurationCat: "Duration Group",
    lblElevationM: "Elevation (m)",
    lblRating: "Rating",
    lblCoverUrl: "Cover Image URL",
    lblDirections: "Directions Guide",
    lblDesc: "Detailed Description",
    // Dynamic status & UI messages
    greetingPrefix: "Hi",
    guestName: "Explorer",
    notLoggedIn: "Not signed in",
    pleaseSignIn: "Please sign in",
    nextLevelFmt: "Next level:",
    level0: "Green Starter",
    level1: "Green Explorer",
    level2: "Green Guardian",
    levelPrefix: "Level",
    statusPending: "⏳ Pending Verification",
    statusApproved: "✅ Participation Verified",
    statusRejected: "❌ Retake Required",
    statusUnsubmitted: "⚪ Not Submitted",
    btnOpenLiveCam: "📸 Take Check-in Photo",
    btnUploadExisting: "🖼️ Upload Photo",
    btnLoginToCapture: "📷 Sign in as User to Take Check-in Photo",
    adminNoCheckinHint: "🛡️ Admin accounts review and approve proofs only — Admins do not submit check-in photos for users.",
    readonlyHint: "🔒 Read-only — Only Admins can approve participation.",
    btnAdminApprove: "✓ Verify Participation",
    btnAdminReject: "✕ Reject",
    sentPhotoTag: "✓ Check-in Photo Submitted",
    uploadingText: "Compressing & uploading photo...",
    passportGalleryTitle: "📸 Check-in Photo Gallery & GREENLOOP Stamps",
    passportGallerySub: "Every photo verified by Admin automatically displays the circular GREENLOOP stamp in the bottom-right corner.",
    passportEmptyGallery: "No check-in photos yet. Visit Green Trails or Green Actions and capture your first live photo!",
    btnViewDetail: "View Details →",
    metricLocation: "📍 Location",
    metricDiff: "🥾 Difficulty",
    metricDist: "📏 Distance",
    metricTime: "⏱️ Estimated Time",
    metricEle: "⛰️ Elevation Gain",
    metricRating: "⭐ Rating",
    btnStartRoute: "🗺️ START THIS ROUTE",
    btnContinueRoute: "🗺️ CONTINUE ROUTE",
    btnViewTracklog: "📍 VIEW TRACKLOG",
    headingAbout: "🌿 ABOUT THIS DESTINATION",
    headingDirections: "🧭 Directions to Starting Point:",
    headingChecklist: "📋 Activity Participation Verification",
    eyebrowChecklist: "LIVE CHECK-IN PHOTO & ADMIN VERIFICATION",
    headingTracklog: "🗺️ TRACKLOG — FOLLOW THE ROUTE",
    tracklogNote: "Stay on the marked route and follow live GPS tracking throughout your journey.",
    btnOpenTracklog: "🧭 OPEN FULLSCREEN GPS MAP",
    btnDownloadGpx: "⬇️ DOWNLOAD GPX",
    headingBeforeGo: "⚠️ BEFORE YOU GO",
    qrInvalidTitle: "❌ Invalid GREENLOOP QR Code!",
    qrNotFoundInImage: "No QR code was detected in the selected image! Please choose a valid GREENLOOP QR image.",
    qrInvalidFormat: "Scanned content is not an official GREENLOOP QR code. Progression has been blocked.",
    qrAdminBlocked: "Admin accounts cannot perform user QR check-ins. Please sign in with a User account.",
    qrWelcomeTitle: "QR CODE VERIFIED! 🌿",
    qrAboutToExplore: "Check-in confirmed for destination:",
    qrGoChecklist: "📸 Open Checklist & Take Photo",
    qrStartMap: "🧭 Open Live GPS Map",
    qrCheckoutTitle: "ROUTE COMPLETED! 🎉",
    qrGoPassport: "🛂 View My Passport & Stamps",
    qrActionReady: "Valid Green Action QR verified! Open your camera to take your check-in photo now.",
    qrActionOpenCam: "📸 Open Live Check-in Camera",
    roleHintUsers: "🥾 User Role: Scan QR codes, take live check-in photos, view Passport stamps & redeem rewards. No Admin access.",
    roleHintAdmin: "🛡️ Admin Role: Verify user check-in photos, manage the 6 destinations & generate production QR codes.",
    bannerUserText: "🥾 Signed in as <strong>User (Participant)</strong> — You can scan QR codes, capture live check-in photos, and redeem Green Points.",
    bannerAdminText: "🛡️ Signed in as <strong>Administrator (Admin)</strong> — Manage destinations, generate QR codes, and approve user check-in photos.",
    btnGoAdminNow: "Open Admin Dashboard →",
    redeemNow: "Redeem Now",
    redeemedLabel: "✓ Redeemed",
    noRedeemedYet: "No rewards redeemed yet.",
    kpiPending: "⏳ Pending Proofs",
    kpiApproved: "✅ Verified",
    kpiLocations: "⛰️ Destinations",
    kpiUsers: "👥 Users",
    kpiQrs: "📲 QR Codes",
    kpiPhotos: "📸 Check-in Photos",
    notePlaceholder: "Verification note...",
    viewDownloadQr: "👁️ View & Download",
    noSubmissions: "No submissions found."
  }
};

const GP_JOURNEY_STOPS = [
  {
    id: "truong-son",
    actionIds: ["craft-workshop", "local-story"],
    icon: "🏺",
    stampTitle: "TRUONG SON VILLAGE",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=700&q=80",
    title_vi: "Làng nghề Trường Sơn",
    title_en: "Trường Sơn Craft Village",
    sub_vi: "Workshop thủ công & Kể chuyện nghề",
    sub_en: "Craft Workshop & Artisan Story",
    desc_vi: "Trực tiếp trải nghiệm làm đồ thủ công truyền thống và nghe kể chuyện giữ nghề từ nghệ nhân Nha Trang.",
    desc_en: "Experience traditional crafts hands-on and listen to Nha Trang artisans' heritage stories."
  },
  {
    id: "local-food",
    actionIds: ["support-local"],
    icon: "🍜",
    stampTitle: "LOCAL FOOD",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=80",
    title_vi: "Ẩm thực Bản địa",
    title_en: "Local Food Experience",
    sub_vi: "Ủng hộ hộ kinh doanh địa phương",
    sub_en: "Support Local Family Kitchens",
    desc_vi: "Thưởng thức đặc sản địa phương tại hộ gia đình bản xứ, hạn chế rác thải nhựa.",
    desc_en: "Enjoy authentic coastal cuisine prepared by local family kitchens."
  },
  {
    id: "tri-nguyen",
    actionIds: ["reusable-items"],
    icon: "🏝️",
    stampTitle: "TRI NGUYEN ISLAND",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=80",
    title_vi: "Đảo Trí Nguyên",
    title_en: "Trí Nguyên Island",
    sub_vi: "Dùng bình cá nhân & túi tái sử dụng",
    sub_en: "Plastic-Free Island Discovery",
    desc_vi: "Khám phá làng chài trên đảo với bình nước cá nhân và túi vải tái sử dụng.",
    desc_en: "Discover island fishing village life with zero single-use plastics."
  },
  {
    id: "clean-up",
    actionIds: ["join-cleanup"],
    icon: "♻️",
    stampTitle: "GREEN CLEAN-UP",
    image: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=700&q=80",
    title_vi: "Thu gom rác xanh",
    title_en: "Green Clean-up Activity",
    sub_vi: "Làm sạch bờ biển & phân loại rác",
    sub_en: "Coastal Waste Recovery",
    desc_vi: "Cùng cộng đồng GREENLOOP thu gom rác thải nhựa bảo vệ vịnh Nha Trang.",
    desc_en: "Join GREENLOOP guides to recover coastal plastic waste around Nha Trang Bay."
  }
];

const GP_REWARDS = [
  {
    id: "cafe-voucher",
    cost: 30,
    code: "GL-CAFE-30NT",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80",
    title_vi: "Phiếu cà phê bản địa xanh",
    title_en: "Local Café Voucher",
    partner_vi: "An Café & Rang xay xanh Nha Trang",
    partner_en: "An Café & Zero-Waste Roastery Nha Trang",
    desc_vi: "Tặng 01 thức uống đặc sản địa phương phục vụ trong ly tre/thủy tinh tái sử dụng.",
    desc_en: "Complimentary specialty iced coffee or herbal tea served in a reusable cup."
  },
  {
    id: "handicraft-gift",
    cost: 50,
    code: "GL-CRAFT-50TS",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80",
    title_vi: "Quà thủ công mỹ nghệ Trường Sơn",
    title_en: "Local Handicraft Gift",
    partner_vi: "Hợp tác xã Làng nghề Trường Sơn",
    partner_en: "Trường Sơn Craft Village Cooperative",
    desc_vi: "Túi cói đan tay hoặc quà lưu niệm gốm thủ công từ nghệ nhân Trường Sơn.",
    desc_en: "Handwoven sedge tote bag or ceramic keepsake crafted by Nha Trang artisans."
  },
  {
    id: "next-tour-discount",
    cost: 80,
    code: "GL-TOUR-80OFF",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=700&q=80",
    title_vi: "Giảm 10% hành trình xanh tiếp theo",
    title_en: "10% Off Next Green Tour",
    partner_vi: "Hệ thống du lịch xanh GREENLOOP",
    partner_en: "GREENLOOP Sustainable Tours",
    desc_vi: "Giảm 10% cho hành trình du lịch xanh tiếp theo tại Khánh Hòa!",
    desc_en: "10% discount on your next Khánh Hòa eco-itinerary!"
  }
];

const state = {
  lang: localStorage.getItem("greenloop_lang") || "vi",
  config: { public_app_url: "" },
  user: null,
  passport: null,
  greenActionsPayload: null,
  trails: [],
  currentTrailPayload: null,
  selectedStopId: "truong-son",
  activeView: "home",
  trailsSubView: "overview",
  loginRoleTab: "participant",
  filters: { q: "", difficulty: "All", duration: "All", type: "All" },
  adminSubFilter: "all",
  adminSubSource: "all",
  activeQrPreview: null,
  pendingQrTokenAfterLogin: null,
  // Live Camera Modal state
  liveCamStream: null,
  liveCamFacing: "environment",
  liveCamCapturedFile: null,
  liveCamTarget: null, // { kind: 'trail'|'action', trailId?, trailSlug?, activityId?, actionId?, qrToken?, label }
  // Maps & QR Scanner
  inlineMap: null,
  fsMap: null,
  fsWatchId: null,
  fsUserMarker: null,
  fsLayerMode: "osm",
  fsTileLayer: null,
  html5Scanner: null,
  isCameraScanning: false
};

/* ==========================================================================
   PURE BILINGUAL HELPERS & CIRCULAR GREENLOOP STAMP
   ========================================================================== */

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.vi[key] || key;
}

function localizedDiff(diff) {
  if (diff === "Easy") return t("diffEasy");
  if (diff === "Moderate") return t("diffModerate");
  if (diff === "Hard") return t("diffHard");
  return diff;
}

function localizedType(tp) {
  if (tp === "Mountain") return t("typeMountain");
  if (tp === "Forest") return t("typeForest");
  if (tp === "Coastal") return t("typeCoastal");
  if (tp === "Cultural") return t("typeCultural");
  return tp;
}

function localizedLevel(num) {
  if (num >= 2) return t("level2");
  if (num >= 1) return t("level1");
  return t("level0");
}

function applyI18n() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-lang-select]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang-select") === state.lang);
  });
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (t(k)) el.textContent = t(k);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const k = el.getAttribute("data-i18n-placeholder");
    if (t(k)) el.setAttribute("placeholder", t(k));
  });
  setLoginRoleTab(state.loginRoleTab);
}

function buildGreenLoopStampSvg(uid = "s") {
  const pathId = `glStampArc_${uid}_${Math.random().toString(36).slice(2, 6)}`;
  const ringText = state.lang === "en" ? "GREENLOOP • VERIFIED • OFFICIAL STAMP •" : "GREENLOOP • ĐÃ XÁC NHẬN • DẤU MỘC XANH •";
  return `
    <div class="verified-stamp-overlay" title="GREENLOOP">
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <defs><path id="${pathId}" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" /></defs>
        <circle cx="60" cy="60" r="56" fill="#123123" fill-opacity="0.86" stroke="#57a773" stroke-width="2.5" stroke-dasharray="5 3"/>
        <circle cx="60" cy="60" r="35" fill="none" stroke="#d97d28" stroke-width="2" stroke-opacity="0.85"/>
        <text fill="#e9f7ee" font-size="8.2" font-weight="800" letter-spacing="1.4">
          <textPath href="#${pathId}" startOffset="3%">${ringText}</textPath>
        </text>
        <path d="M56 32 C38 34 31 50 36 68 C40 79 49 84 56 85" fill="none" stroke="#57a773" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M64 33 C82 36 89 53 84 70 C80 80 71 85 62 85" fill="none" stroke="#d97d28" stroke-width="5.5" stroke-linecap="round"/>
        <polygon points="44,73 56,50 65,64 69,58 76,73" fill="#ffffff" />
        <path d="M65 56 C65 48 70 43 76 44 C75 51 70 55 65 56 Z" fill="#57a773"/>
        <path d="M65 56 C61 52 57 50 54 51 C57 55 61 57 65 56 Z" fill="#8ce09a"/>
      </svg>
    </div>
  `;
}

/* ==========================================================================
   UTILITIES
   ========================================================================== */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message, isError = false) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = `toast-msg ${isError ? "error" : ""}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 4200);
}

async function apiFetch(url, options = {}) {
  const opts = { credentials: "same-origin", ...options };
  if (opts.body && !(opts.body instanceof FormData) && typeof opts.body === "object") {
    opts.headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  let data = {};
  try {
    data = await res.json();
  } catch (_e) {}
  if (!res.ok) {
    const msg = state.lang === "en" && data.error_en ? data.error_en : data.error || `Error (${res.status})`;
    const err = new Error(msg);
    err.code = data.error_code || null;
    throw err;
  }
  return data;
}

function compressImageFile(file, maxDim = 1280, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(state.lang === "en" ? "Cannot read image." : "Không thể đọc tệp ảnh."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(state.lang === "en" ? "Invalid image file." : "Ảnh không hợp lệ."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Compression failed."));
            resolve(new File([blob], "checkin-proof.jpg", { type: "image/jpeg" }));
          },
          "image/jpeg",
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function getCurrentGpsOptional(timeoutMs = 3500) {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ lat: null, lng: null });
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) }),
      () => resolve({ lat: null, lng: null }),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 15000 }
    );
  });
}

function openModal(id) {
  document.getElementById(id)?.classList.add("open");
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove("open");
  if (id === "tracklogModal") stopFullscreenGpsWatch();
  if (id === "liveCameraModal") stopLiveCameraStream();
}

function openPhotoLightbox(url, caption = "", showStamp = false) {
  document.getElementById("lightboxImg").src = url;
  document.getElementById("lightboxCaption").textContent = caption;
  document.getElementById("lightboxStampMount").innerHTML = showStamp ? buildGreenLoopStampSvg("lb") : "";
  openModal("photoLightboxModal");
}

function closeMobileSidebar() {
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebarBackdrop")?.classList.remove("open");
}

function renderStatusBadgeHtml(sub) {
  if (!sub) return `<span class="status-badge unsubmitted">${t("statusUnsubmitted")}</span>`;
  if (sub.verification_status === "approved") return `<span class="status-badge approved">${t("statusApproved")}</span>`;
  if (sub.verification_status === "rejected") return `<span class="status-badge rejected">${t("statusRejected")}</span>`;
  return `<span class="status-badge pending">${t("statusPending")}</span>`;
}

function getProductionBaseUrl() {
  return (state.config && state.config.public_app_url) || window.location.origin;
}

/* ==========================================================================
   LIVE CHECK-IN CAMERA MODULE (REAL CAMERA CAPTURE FOR TRAILS & GREEN ACTIONS)
   ========================================================================== */

function stopLiveCameraStream() {
  if (state.liveCamStream) {
    state.liveCamStream.getTracks().forEach((tr) => tr.stop());
    state.liveCamStream = null;
  }
  const vid = document.getElementById("liveCamVideo");
  if (vid) vid.srcObject = null;
}

async function startLiveCameraStream() {
  stopLiveCameraStream();
  const vid = document.getElementById("liveCamVideo");
  const prev = document.getElementById("liveCamPreviewImg");
  const errBox = document.getElementById("liveCamErrorBox");
  const capCtrl = document.getElementById("liveCamCaptureControls");
  const confCtrl = document.getElementById("liveCamConfirmControls");

  prev.classList.add("hidden");
  errBox.classList.add("hidden");
  vid.classList.remove("hidden");
  capCtrl.classList.remove("hidden");
  confCtrl.classList.add("hidden");
  state.liveCamCapturedFile = null;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    vid.classList.add("hidden");
    capCtrl.classList.add("hidden");
    errBox.classList.remove("hidden");
    errBox.textContent =
      state.lang === "en"
        ? "Camera API is unavailable on this browser (HTTPS required on mobile). Please use the Upload Photo option."
        : "Trình duyệt chưa hỗ trợ mở Camera trực tiếp (trên điện thoại cần HTTPS). Vui lòng dùng nút Tải ảnh có sẵn.";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: state.liveCamFacing }, width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    state.liveCamStream = stream;
    vid.srcObject = stream;
    await vid.play();
  } catch (_err) {
    // Fallback to any camera (e.g. laptop webcam without rear facingMode)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      state.liveCamStream = stream;
      vid.srcObject = stream;
      await vid.play();
    } catch (_e2) {
      vid.classList.add("hidden");
      capCtrl.classList.add("hidden");
      errBox.classList.remove("hidden");
      errBox.textContent =
        state.lang === "en"
          ? "Camera permission denied or no camera detected. Please allow camera access or use 'Upload Photo'."
          : "Không thể truy cập Camera (chưa cấp quyền hoặc thiết bị không có camera). Hãy cấp quyền camera hoặc dùng nút 'Tải ảnh có sẵn'.";
    }
  }
}

function openLiveCheckinCamera(target) {
  if (!state.user) {
    openAuthModal("login", "participant");
    return;
  }
  if (state.user.role !== "participant") {
    showToast(t("adminNoCheckinHint"), true);
    return;
  }
  state.liveCamTarget = target;
  document.getElementById("liveCamActivityTitle").textContent = target.label || "";
  document.getElementById("liveCamMetaLine").textContent = `🕒 ${new Date().toLocaleString()}`;
  openModal("liveCameraModal");
  startLiveCameraStream();
}

function captureFrameFromLiveCamera() {
  const vid = document.getElementById("liveCamVideo");
  const canvas = document.getElementById("liveCamCanvas");
  const prev = document.getElementById("liveCamPreviewImg");
  if (!vid.videoWidth || !vid.videoHeight) return;

  const maxDim = 1280;
  let w = vid.videoWidth;
  let h = vid.videoHeight;
  if (w > maxDim || h > maxDim) {
    if (w >= h) {
      h = Math.round((h * maxDim) / w);
      w = maxDim;
    } else {
      w = Math.round((w * maxDim) / h);
      h = maxDim;
    }
  }
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(vid, 0, 0, w, h);

  // Subtle timestamp watermark bar at bottom-left for authentic field check-in proof
  const stampText = `GREENLOOP CHECK-IN • ${new Date().toLocaleString()}`;
  ctx.fillStyle = "rgba(18, 49, 35, 0.72)";
  ctx.fillRect(14, h - 42, Math.min(w - 28, 390), 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText(stampText, 24, h - 23);

  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      state.liveCamCapturedFile = new File([blob], "live-checkin.jpg", { type: "image/jpeg" });
      prev.src = URL.createObjectURL(blob);
      stopLiveCameraStream();
      vid.classList.add("hidden");
      prev.classList.remove("hidden");
      document.getElementById("liveCamCaptureControls").classList.add("hidden");
      document.getElementById("liveCamConfirmControls").classList.remove("hidden");
    },
    "image/jpeg",
    0.82
  );
}

async function submitProofFileToBackend(target, file) {
  const gps = await getCurrentGpsOptional();
  const fd = new FormData();
  fd.append("photo", file);
  if (gps.lat != null && gps.lng != null) {
    fd.append("gps_lat", String(gps.lat));
    fd.append("gps_lng", String(gps.lng));
  }
  if (target.qrToken) fd.append("qr_token", target.qrToken);

  if (target.kind === "trail") {
    await apiFetch(`/api/trails/${target.trailId}/activities/${target.activityId}/submit`, { method: "POST", body: fd });
    showToast(state.lang === "en" ? "📸 Check-in photo submitted! Status: Pending Verification." : "📸 Đã chụp & gửi ảnh check-in! Trạng thái: Chờ xác nhận.");
    await loadAppState();
    await loadTrailDetail(target.trailSlug);
  } else {
    await apiFetch(`/api/green-actions/${encodeURIComponent(target.actionId)}/submit`, { method: "POST", body: fd });
    showToast(state.lang === "en" ? "📸 Green Action check-in photo submitted! Pending Verification." : "📸 Đã gửi ảnh check-in hoạt động xanh! Trạng thái: Chờ xác nhận.");
    await loadAppState();
    if (state.activeView === "actions") await loadGreenActionsView();
    else navigateMain("passport");
  }
}

/* ==========================================================================
   AUTH, ROLE SEPARATION & CHROME RENDERING
   ========================================================================== */

async function loadAppState() {
  try {
    const [cfg, me] = await Promise.all([apiFetch("/api/config"), apiFetch("/api/auth/me")]);
    state.config = cfg || { public_app_url: "" };
    state.user = me.user || null;
    state.passport = me.passport || null;
  } catch (_e) {
    state.user = null;
    state.passport = null;
  }
  renderAuthAndChrome();
  renderHomeAndJourneyAndRewardsAndImpact();
}

function renderAuthAndChrome() {
  const isAdmin = state.user && state.user.role === "admin";
  const isParticipant = state.user && state.user.role === "participant";

  // STRICT UI ROLE SEPARATION:
  // Admin sees Admin Dashboard & management views; participant-only actions (Scan QR, Passport, Rewards) are hidden for Admin!
  document.querySelectorAll(".admin-only").forEach((el) => el.classList.toggle("hidden", !isAdmin));
  document.querySelectorAll(".user-only-scan").forEach((el) => el.classList.toggle("hidden", isAdmin));
  document.querySelectorAll(".user-section-nav").forEach((el) => el.classList.toggle("hidden", isAdmin));

  const p = state.passport;
  document.getElementById("headerPointsValue").textContent = p ? p.available_gp : 0;
  document.getElementById("navPassportPhotoBadge").textContent = p ? (p.checkin_photos || []).length : 0;
  document.getElementById("navActionsBadge").textContent = `${p ? p.total_earned_gp : 0} GP`;

  // Role Banner on Home
  const roleBanner = document.getElementById("homeRoleBanner");
  if (isAdmin) {
    roleBanner.className = "role-info-banner admin-banner";
    roleBanner.innerHTML = `<span>${t("bannerAdminText")}</span><button class="btn-cta-primary btn-sm" id="bannerGoAdminBtn">${t("btnGoAdminNow")}</button>`;
    document.getElementById("bannerGoAdminBtn").addEventListener("click", () => navigateMain("admin"));
  } else if (isParticipant) {
    roleBanner.className = "role-info-banner user-banner";
    roleBanner.innerHTML = `<span>${t("bannerUserText")}</span>`;
  } else {
    roleBanner.className = "role-info-banner hidden";
  }

  if (state.user) {
    const name = state.user.full_name;
    const pid = state.user.passport_id;
    document.getElementById("sidebarPassportId").textContent = `${pid} • ${name}`;
    document.getElementById("homePassportBadgeText").textContent = `GREENLOOP • ${pid}`;
    document.getElementById("homeGreetingText").textContent = `${t("greetingPrefix")}, ${name}! 👋`;
    document.getElementById("kvTravelerName").textContent = name;
    document.getElementById("kvPassportId").textContent = pid;
    document.getElementById("modalPassportId").textContent = pid;
    document.getElementById("modalTravelerName").textContent = name;

    document.getElementById("headerAuthArea").innerHTML = `
      <div style="display:flex; align-items:center; gap:6px;">
        <button class="user-pill-btn" id="headerProfileJumpBtn">
          <img src="${escapeHtml(state.user.avatar_url)}" alt="${escapeHtml(name)}" />
          <span>${escapeHtml(name)}</span>
          <span class="role-chip ${isAdmin ? "admin" : ""}">${isAdmin ? t("tabAdmin") : escapeHtml(pid)}</span>
        </button>
        <button class="btn-outline-sm" id="logoutBtn">${t("btnLogout")}</button>
      </div>
    `;
    document.getElementById("headerProfileJumpBtn").addEventListener("click", () => navigateMain(isAdmin ? "admin" : "passport"));
    document.getElementById("logoutBtn").addEventListener("click", async () => {
      await apiFetch("/api/auth/logout", { method: "POST" });
      await loadAppState();
      showToast(state.lang === "en" ? "Signed out." : "Đã đăng xuất tài khoản.");
      navigateMain("home");
    });
  } else {
    document.getElementById("sidebarPassportId").textContent = t("notLoggedIn");
    document.getElementById("homePassportBadgeText").textContent = "GREENLOOP";
    document.getElementById("homeGreetingText").textContent = `${t("greetingPrefix")}, ${t("guestName")}! 👋`;
    document.getElementById("kvTravelerName").textContent = t("pleaseSignIn");
    document.getElementById("kvPassportId").textContent = "—";
    document.getElementById("modalPassportId").textContent = "—";
    document.getElementById("modalTravelerName").textContent = "—";

    document.getElementById("headerAuthArea").innerHTML = `<button class="btn-outline-sm" id="openAuthModalBtn">${t("btnLogin")}</button>`;
    document.getElementById("openAuthModalBtn").addEventListener("click", () => openAuthModal("login"));
  }

  const trailsChip = document.getElementById("trailsActiveUserChip");
  if (trailsChip) {
    trailsChip.innerHTML = state.user
      ? `<span class="status-badge approved" style="padding:5px 10px;">${isAdmin ? `🛡️ ${t("tabAdmin")}` : `🥾 ${escapeHtml(state.user.full_name)} (${escapeHtml(state.user.passport_id)})`}</span>`
      : `<button class="btn-outline-sm" id="trailsLoginHintBtn">🔑 ${t("btnLogin")}</button>`;
    document.getElementById("trailsLoginHintBtn")?.addEventListener("click", () => openAuthModal("login"));
  }
}

/* ==========================================================================
   NAVIGATION
   ========================================================================== */

async function navigateMain(viewName) {
  closeMobileSidebar();

  if (viewName === "admin") {
    if (!state.user) {
      showToast(state.lang === "en" ? "Please sign in as Admin." : "Vui lòng đăng nhập tài khoản Quản trị viên.", true);
      return openAuthModal("login", "admin");
    }
    if (state.user.role !== "admin") {
      showToast(state.lang === "en" ? "Access denied: Admin role required." : "Truy cập bị từ chối: Chỉ Quản trị viên mới có quyền vào mục này.", true);
      return;
    }
  }

  if (viewName !== "trails") stopCameraScanner();

  state.activeView = viewName;
  document.querySelectorAll(".page-view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewName}`));
  document.querySelectorAll(".nav-item, .mob-nav-btn").forEach((btn) => {
    if (btn.hasAttribute("data-nav")) btn.classList.toggle("active", btn.getAttribute("data-nav") === viewName);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (viewName === "passport") {
    await loadAppState();
    renderMyPassportView();
  } else if (viewName === "actions") {
    await loadGreenActionsView();
  } else if (viewName === "trails") {
    await switchTrailsSubView(state.trailsSubView);
  } else if (viewName === "admin") {
    await loadAdminDashboard();
  } else {
    renderHomeAndJourneyAndRewardsAndImpact();
  }
}

async function switchTrailsSubView(subName, param = null) {
  if (subName !== "scan") stopCameraScanner();
  state.trailsSubView = subName;
  document.querySelectorAll(".trails-subview").forEach((v) => v.classList.toggle("active", v.id === `trails-sub-${subName}`));
  document.querySelectorAll(".trails-subtab").forEach((b) => b.classList.toggle("active", b.getAttribute("data-trails-sub") === subName));

  if (subName === "overview") {
    await loadTrailsForOverview();
  } else if (subName === "explore") {
    await loadExploreTrails();
  } else if (subName === "detail" && param) {
    document.getElementById("trailsDetailSubtab").classList.remove("hidden");
    await loadTrailDetail(param);
  } else if (subName === "scan") {
    resetQrScanStage();
    await loadQuickQrPresets();
    if (param) {
      await handleQrTokenDetected(param);
    }
  }
}

/* ==========================================================================
   HOME, MY PASSPORT, JOURNEY, REWARDS, IMPACT
   ========================================================================== */

function renderHomeAndJourneyAndRewardsAndImpact() {
  const p = state.passport || {
    passport_id: "—",
    total_earned_gp: 0,
    available_gp: 0,
    level_num: 0,
    next_level_gp: 30,
    approved_activities: 0,
    approved_action_ids: [],
    pending_activities: 0,
    impact: { activities_completed: 0, waste_kg: 0, businesses_supported: 0, craft_experiences: 0 },
    sessions: [],
    checkin_photos: [],
    redeemed_rewards: []
  };

  const lvlTitle = localizedLevel(p.level_num);
  document.getElementById("homePointsValue").textContent = p.available_gp;
  document.getElementById("homeLevelName").textContent = lvlTitle;
  document.getElementById("homeLevelNumber").textContent = `${t("levelPrefix")} ${p.level_num} • ${p.passport_id}`;
  const pct = Math.min(100, Math.round((p.total_earned_gp / (p.next_level_gp || 30)) * 100));
  document.getElementById("homeProgressFill").style.width = `${pct}%`;
  document.getElementById("homeNextLevelText").textContent = `${t("nextLevelFmt")} ${p.next_level_gp} GP`;
  document.getElementById("homeProgressFraction").textContent = `${p.total_earned_gp} / ${p.next_level_gp} GP`;
  document.getElementById("homeApprovedCount").textContent = p.approved_activities;
  document.getElementById("homePendingCount").textContent = p.pending_activities;
  document.getElementById("loopStepRedeem")?.classList.toggle("active", (p.redeemed_rewards || []).length > 0);

  document.getElementById("modalLevelText").textContent = `${lvlTitle} (${t("levelPrefix")} ${p.level_num})`;
  document.getElementById("modalPointsText").textContent = p.available_gp;
  const qrMount = document.getElementById("passportQrSvgContainer");
  if (qrMount && typeof qrcode !== "undefined") {
    const q = qrcode(0, "M");
    q.addData(`${getProductionBaseUrl()}/?passport=${p.passport_id}`);
    q.make();
    qrMount.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2 });
  }

  // My Journey
  const approvedActIds = p.approved_action_ids || [];
  const completedStops = GP_JOURNEY_STOPS.filter((st) => st.actionIds.some((id) => approvedActIds.includes(id)));
  document.getElementById("navJourneyBadge").textContent = `${completedStops.length}/${GP_JOURNEY_STOPS.length}`;

  document.getElementById("journeyTimelineNodes").innerHTML = GP_JOURNEY_STOPS.map((stop) => {
    const done = stop.actionIds.some((id) => approvedActIds.includes(id));
    const title = state.lang === "en" ? stop.title_en : stop.title_vi;
    return `
      <div class="timeline-node ${done ? "verified" : "unverified"} ${state.selectedStopId === stop.id ? "selected" : ""}" data-select-stop="${stop.id}">
        <div class="node-photo-ring"><img src="${stop.image}" alt="${escapeHtml(title)}" /><span class="node-check-badge">${done ? "✓" : "•"}</span></div>
        <div class="node-title">${escapeHtml(title)}</div>
        <div class="node-points-tag">${done ? t("statusApproved") : t("statusPending")}</div>
      </div>
    `;
  }).join("");

  const curStop = GP_JOURNEY_STOPS.find((s) => s.id === state.selectedStopId) || GP_JOURNEY_STOPS[0];
  const curDone = curStop.actionIds.some((id) => approvedActIds.includes(id));
  document.getElementById("journeyStampSpotlight").innerHTML = `
    <div class="digital-stamp-seal">
      <span class="stamp-seal-top">GREENLOOP</span>
      <span class="stamp-seal-icon">${curStop.icon}</span>
      <span class="stamp-seal-name">${escapeHtml(state.lang === "en" ? curStop.title_en : curStop.title_vi)}</span>
      <span class="stamp-seal-status">${curDone ? "✓" : "…"}</span>
    </div>
    <div>
      <h3 style="color:var(--forest-dark); font-size:1.2rem;">${escapeHtml(state.lang === "en" ? curStop.title_en : curStop.title_vi)}</h3>
      <p class="muted-text" style="margin-top:4px;">${escapeHtml(state.lang === "en" ? curStop.desc_en : curStop.desc_vi)}</p>
    </div>
    <div class="spotlight-thumb"><img src="${curStop.image}" alt="" /></div>
  `;

  document.getElementById("journeyPhotoCardsGrid").innerHTML = GP_JOURNEY_STOPS.map((stop) => {
    const done = stop.actionIds.some((id) => approvedActIds.includes(id));
    return `
      <article class="journey-photo-card" data-select-stop="${stop.id}">
        <div class="j-card-img-wrap"><img src="${stop.image}" alt="" /><span class="j-card-check">${done ? "✓" : "⏳"}</span></div>
        <div class="j-card-body">
          <h3 class="j-card-title">${escapeHtml(state.lang === "en" ? stop.title_en : stop.title_vi)}</h3>
          <p class="j-card-sub">${escapeHtml(state.lang === "en" ? stop.sub_en : stop.sub_vi)}</p>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll("[data-select-stop]").forEach((el) => {
    el.addEventListener("click", () => {
      state.selectedStopId = el.getAttribute("data-select-stop");
      renderHomeAndJourneyAndRewardsAndImpact();
    });
  });

  // Rewards
  document.getElementById("rewardsPointsValue").textContent = p.available_gp;
  const redeemedIds = p.redeemed_rewards || [];
  document.getElementById("rewardsCatalogGrid").innerHTML = GP_REWARDS.map((r) => {
    const isRed = redeemedIds.includes(r.id);
    const canAfford = state.user && state.user.role === "participant" && p.available_gp >= r.cost;
    const cls = isRed ? "is-redeemed" : canAfford ? "can-redeem" : "is-locked";
    const lbl = isRed ? t("redeemedLabel") : canAfford ? t("redeemNow") : `🔒 ${p.available_gp}/${r.cost} GP`;
    const rTitle = state.lang === "en" ? r.title_en : r.title_vi;
    const rPartner = state.lang === "en" ? r.partner_en : r.partner_vi;
    const rDesc = state.lang === "en" ? r.desc_en : r.desc_vi;
    return `
      <article class="reward-card">
        <div class="reward-img-wrap"><img src="${r.image}" alt="${escapeHtml(rTitle)}" /><span class="reward-partner-tag">${escapeHtml(rPartner)}</span></div>
        <div class="reward-body">
          <h3 class="reward-title">${escapeHtml(rTitle)}</h3>
          <p class="reward-desc">${escapeHtml(rDesc)}</p>
          <div class="reward-cost-row"><span class="reward-cost-gp">${r.cost} GP</span><span class="muted-text">${p.available_gp}/${r.cost} GP</span></div>
          <button class="reward-action-btn ${cls}" data-gp-redeem="${r.id}">${lbl}</button>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll("[data-gp-redeem]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!state.user) return openAuthModal("login", "participant");
      try {
        const res = await apiFetch("/api/rewards/redeem", { method: "POST", body: { rewardId: btn.getAttribute("data-gp-redeem") } });
        state.passport = res.passport;
        renderAuthAndChrome();
        renderHomeAndJourneyAndRewardsAndImpact();
        showToast(`🎉 ${res.code}`);
      } catch (err) {
        showToast(err.message, true);
      }
    });
  });

  const histEl = document.getElementById("redeemedRewardsList");
  histEl.innerHTML =
    redeemedIds.length === 0
      ? `<p class="muted-text">${t("noRedeemedYet")}</p>`
      : redeemedIds
          .map((rid) => {
            const r = GP_REWARDS.find((x) => x.id === rid);
            if (!r) return "";
            return `<div class="redeemed-voucher-item"><div><strong>🎁 ${escapeHtml(state.lang === "en" ? r.title_en : r.title_vi)} (${r.cost} GP)</strong><div class="muted-text">${escapeHtml(state.lang === "en" ? r.partner_en : r.partner_vi)}</div></div><span class="voucher-code-pill">${r.code}</span></div>`;
          })
          .join("");

  // My Impact
  document.getElementById("impactPersonalActivities").textContent = p.impact.activities_completed;
  document.getElementById("impactPersonalWaste").textContent = p.impact.waste_kg;
  document.getElementById("impactPersonalBusinesses").textContent = p.impact.businesses_supported;
  document.getElementById("impactPersonalCrafts").textContent = p.impact.craft_experiences;
}

function renderMyPassportView() {
  const mount = document.getElementById("myPassportContainer");
  if (!state.user || !state.passport) {
    mount.innerHTML = `
      <div class="surface-card" style="text-align:center; padding:42px 20px;">
        <img src="/logo.png" alt="GREENLOOP" class="auth-logo-img" />
        <h2 style="color:var(--forest-dark); margin-bottom:6px;">${t("navPassport")}</h2>
        <p class="muted-text" style="max-width:440px; margin:0 auto 18px;">${t("authSubtitle")}</p>
        <button class="btn-cta-primary" id="passportNeedLoginBtn">${t("btnLogin")}</button>
      </div>
    `;
    document.getElementById("passportNeedLoginBtn").addEventListener("click", () => openAuthModal("login", "participant"));
    return;
  }

  const p = state.passport;
  const photos = p.checkin_photos || [];
  const lvlTitle = localizedLevel(p.level_num);

  const galleryHtml =
    photos.length === 0
      ? `<div class="surface-card" style="text-align:center; padding:32px;"><p class="muted-text">${t("passportEmptyGallery")}</p></div>`
      : `<div class="passport-gallery-grid">
          ${photos
            .map((item, idx) => {
              const isVerified = item.verification_status === "approved";
              const title = state.lang === "en" && item.title_en ? item.title_en : item.title;
              const srcLabel = item.source === "trail" ? t("srcTrails") : t("srcActions");
              const locLabel = item.source === "action" ? t("navActions") : item.location_name;
              return `
                <article class="passport-photo-card">
                  <div class="passport-photo-frame" data-passport-zoom="${idx}">
                    <img class="checkin-img" src="${escapeHtml(item.photo_url)}" alt="${escapeHtml(title)}" referrerpolicy="no-referrer" />
                    <span class="photo-source-pill">${srcLabel}</span>
                    ${isVerified ? buildGreenLoopStampSvg(`p${idx}`) : ""}
                  </div>
                  <div class="passport-photo-body">
                    <div class="passport-photo-loc">📍 ${escapeHtml(locLabel)}</div>
                    <h4 class="passport-photo-title">${escapeHtml(title)}</h4>
                    <div class="passport-photo-time">🕒 ${escapeHtml(item.captured_at)}</div>
                    <div style="margin-top:6px;">${renderStatusBadgeHtml(item)}</div>
                    ${item.admin_note ? `<div class="muted-text" style="font-size:0.75rem;">💬 ${escapeHtml(item.admin_note)}</div>` : ""}
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>`;

  mount.innerHTML = `
    <div class="passport-hero-banner">
      <div class="passport-hero-user">
        <img src="${escapeHtml(state.user.avatar_url)}" alt="${escapeHtml(state.user.full_name)}" />
        <div>
          <span class="passport-badge-inline" style="margin-bottom:4px;">${t("lblUserCode")}: ${escapeHtml(p.passport_id)}</span>
          <h1 style="font-size:1.55rem;">${escapeHtml(state.user.full_name)}</h1>
          <p style="font-size:0.84rem; opacity:0.88;">${escapeHtml(state.user.email)} ${state.user.phone ? `• ${escapeHtml(state.user.phone)}` : ""}</p>
        </div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:0.74rem; opacity:0.85; font-weight:700;">${escapeHtml(lvlTitle.toUpperCase())}</div>
        <div style="font-size:2.1rem; font-weight:800; color:#fde4b4;">🌿 ${p.available_gp} GP</div>
        <button class="qr-glass-btn" id="passportOpenQrBtn" style="margin-top:6px; padding:7px 12px; font-size:0.76rem;">📲 ${t("btnMyQr")}</button>
      </div>
    </div>

    <div class="passport-stats-grid">
      <div class="kpi-box"><span>🌿 ${t("lblTotalEarned")}</span><strong>${p.total_earned_gp} GP</strong></div>
      <div class="kpi-box"><span>✅ ${t("lblVerifiedActs")}</span><strong>${p.approved_activities}</strong></div>
      <div class="kpi-box"><span>⏳ ${t("lblPendingActs")}</span><strong style="color:var(--sand-accent);">${p.pending_activities}</strong></div>
      <div class="kpi-box"><span>${t("kpiPhotos")}</span><strong>${photos.length}</strong></div>
    </div>

    <div class="surface-card">
      <div class="card-header-row">
        <div>
          <h2 class="card-title">${t("passportGalleryTitle")}</h2>
          <p class="muted-text">${t("passportGallerySub")}</p>
        </div>
      </div>
      ${galleryHtml}
    </div>
  `;

  document.getElementById("passportOpenQrBtn")?.addEventListener("click", () => openModal("passportModal"));
  mount.querySelectorAll("[data-passport-zoom]").forEach((frame) => {
    frame.addEventListener("click", () => {
      const item = photos[Number(frame.getAttribute("data-passport-zoom"))];
      if (!item) return;
      const title = state.lang === "en" && item.title_en ? item.title_en : item.title;
      openPhotoLightbox(item.photo_url, `${item.location_name} — ${title} • 🕒 ${item.captured_at}`, item.verification_status === "approved");
    });
  });
}

/* ==========================================================================
   GREEN ACTIONS VIEW (LIVE CAMERA CHECK-IN + UPLOAD + STRICT ROLE SEPARATION)
   ========================================================================== */

async function loadGreenActionsView() {
  try {
    const data = await apiFetch("/api/green-actions");
    state.greenActionsPayload = data;
    renderGreenActionsView(data);
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderGreenActionsView(data) {
  const { actions = [], my_submissions = {}, admin_submissions = [] } = data;
  const isAdmin = state.user && state.user.role === "admin";
  const p = state.passport;

  document.getElementById("actionsTotalPoints").textContent = p ? p.total_earned_gp : 0;
  document.getElementById("actionsAvailableBalance").textContent = `${p ? p.available_gp : 0} GP`;
  document.getElementById("actionsCompletedRatio").textContent = `${p ? (p.approved_action_ids || []).length : 0} / ${actions.length}`;

  const mount = document.getElementById("greenActionsList");
  mount.innerHTML = actions
    .map((act, idx) => {
      const sub = my_submissions[act.id];
      const title = state.lang === "en" ? act.title_en : act.title_vi;
      const desc = state.lang === "en" ? act.desc_en : act.desc_vi;
      const adminSubsForAct = admin_submissions.filter((s) => s.action_id === act.id);

      let leftBox = "";
      if (!state.user) {
        leftBox = `<button class="btn-cta-primary btn-sm" data-ga-need-login>${t("btnLoginToCapture")}</button>`;
      } else if (isAdmin) {
        leftBox = `<span class="readonly-lock-hint">${t("adminNoCheckinHint")}</span>`;
      } else {
        leftBox = `
          ${
            sub
              ? `<div class="proof-preview-row">
                  <img class="proof-thumb" src="${escapeHtml(sub.photo_url)}" alt="Proof" data-lightbox-src="${escapeHtml(sub.photo_url)}" data-lightbox-cap="${escapeHtml(title)} • ${escapeHtml(sub.captured_at)}" data-lightbox-stamp="${sub.verification_status === "approved" ? "1" : "0"}" />
                  <div class="proof-meta">
                    <span class="proof-done-tag">${t("sentPhotoTag")}</span>
                    <div>🕒 ${escapeHtml(sub.captured_at)}</div>
                    ${sub.gps_lat ? `<div>📍 ${sub.gps_lat}, ${sub.gps_lng}</div>` : ""}
                  </div>
                </div>`
              : ""
          }
          <div class="proof-action-row" id="gaBtnRow-${act.id}">
            <button type="button" class="btn-cta-primary btn-sm" data-ga-livecam="${act.id}" data-ga-label="${escapeHtml(title)}">
              ${t("btnOpenLiveCam")}
            </button>
            <label class="btn-outline-sm" style="cursor:pointer;">
              <span>${t("btnUploadExisting")}</span>
              <input type="file" accept="image/*" capture="environment" data-ga-upload="${act.id}" hidden />
            </label>
          </div>
          <div class="upload-spinner-row hidden" id="gaUploadSpin-${act.id}">
            <span class="spinner-dot"></span><span>${t("uploadingText")}</span>
          </div>
        `;
      }

      const rightBox = !isAdmin
        ? `
          ${renderStatusBadgeHtml(sub)}
          ${sub && sub.admin_note ? `<div class="proof-meta"><strong>Admin:</strong> ${escapeHtml(sub.admin_note)}</div>` : ""}
          <span class="readonly-lock-hint">${t("readonlyHint")}</span>
        `
        : adminSubsForAct.length === 0
          ? `<span class="status-badge unsubmitted">${t("statusUnsubmitted")}</span>`
          : adminSubsForAct
              .map(
                (s) => `
              <div style="border:1px solid var(--border); border-radius:10px; padding:9px; background:var(--cream-bg); display:flex; flex-direction:column; gap:7px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                  <strong style="font-size:0.8rem;">🥾 ${escapeHtml(s.participant_name)} (${escapeHtml(s.passport_id)})</strong>
                  ${renderStatusBadgeHtml(s)}
                </div>
                <div class="proof-preview-row">
                  <img class="proof-thumb" src="${escapeHtml(s.photo_url)}" alt="Proof" data-lightbox-src="${escapeHtml(s.photo_url)}" data-lightbox-cap="${escapeHtml(s.participant_name)} — ${escapeHtml(title)}" data-lightbox-stamp="${s.verification_status === "approved" ? "1" : "0"}" />
                  <div class="proof-meta"><div>🕒 ${escapeHtml(s.captured_at)}</div></div>
                </div>
                <div class="admin-verify-btns">
                  <button class="btn-success-sm" data-ga-admin-verify="${s.id}" data-decision="approved">${t("btnAdminApprove")}</button>
                  <button class="btn-danger-sm" data-ga-admin-verify="${s.id}" data-decision="rejected">${t("btnAdminReject")}</button>
                </div>
              </div>
            `
              )
              .join("");

      return `
        <div class="activity-row-card">
          <div class="activity-row-head">
            <span class="activity-index-badge">${idx + 1}</span>
            <div style="flex:1;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <h4 style="color:var(--forest-dark);">${act.icon} ${escapeHtml(title)}</h4>
                <span class="action-gp-pill">+${act.points} GP</span>
              </div>
              <p class="muted-text" style="font-size:0.82rem;">${escapeHtml(desc)}</p>
            </div>
          </div>
          <div class="activity-dual-boxes">
            <div class="proof-box"><span class="box-mini-label">${t("colLeftProof")}</span>${leftBox}</div>
            <div class="verify-box"><span class="box-mini-label">${t("colRightVerify")}</span>${rightBox}</div>
          </div>
        </div>
      `;
    })
    .join("");

  mount.querySelectorAll("[data-ga-need-login]").forEach((b) => b.addEventListener("click", () => openAuthModal("login", "participant")));

  mount.querySelectorAll("[data-ga-livecam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLiveCheckinCamera({
        kind: "action",
        actionId: btn.getAttribute("data-ga-livecam"),
        label: btn.getAttribute("data-ga-label")
      });
    });
  });

  mount.querySelectorAll("[data-ga-upload]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const aid = input.getAttribute("data-ga-upload");
      const spin = document.getElementById(`gaUploadSpin-${aid}`);
      const row = document.getElementById(`gaBtnRow-${aid}`);
      try {
        spin?.classList.remove("hidden");
        row?.classList.add("hidden");
        const compressed = await compressImageFile(file);
        await submitProofFileToBackend({ kind: "action", actionId: aid }, compressed);
      } catch (err) {
        showToast(err.message, true);
        spin?.classList.add("hidden");
        row?.classList.remove("hidden");
      }
    });
  });

  mount.querySelectorAll("[data-ga-admin-verify]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-ga-admin-verify");
      const decision = btn.getAttribute("data-decision");
      await apiFetch(`/api/admin/action-submissions/${id}/verify`, {
        method: "POST",
        body: { status: decision, admin_note: decision === "approved" ? t("statusApproved") : t("statusRejected") }
      });
      showToast(decision === "approved" ? t("statusApproved") : t("statusRejected"));
      await loadAppState();
      await loadGreenActionsView();
    });
  });

  mount.querySelectorAll("[data-lightbox-src]").forEach((img) => {
    img.addEventListener("click", () => {
      openPhotoLightbox(img.getAttribute("data-lightbox-src"), img.getAttribute("data-lightbox-cap"), img.getAttribute("data-lightbox-stamp") === "1");
    });
  });
}

/* ==========================================================================
   GREEN TRAILS MODULE (PURE BILINGUAL + LIVE CHECK-IN CAMERA + STRICT RBAC)
   ========================================================================== */

function buildTrailCardHtml(trail) {
  const typesHtml = (trail.trail_types || []).map((tp) => `<span class="type-pill">${escapeHtml(localizedType(tp))}</span>`).join("");
  const loc = state.lang === "en" ? trail.location_en || trail.location : trail.location;
  const dur = state.lang === "en" ? trail.duration_text_en || trail.duration_text : trail.duration_text;
  return `
    <article class="trail-card">
      <div class="trail-card-media">
        <img src="${escapeHtml(trail.cover_image_url)}" alt="${escapeHtml(trail.name)}" loading="lazy" referrerpolicy="no-referrer" />
        <span class="diff-badge diff-${escapeHtml(trail.difficulty)}">${escapeHtml(localizedDiff(trail.difficulty))}</span>
        <div class="type-tags-overlay">${typesHtml}</div>
      </div>
      <div class="trail-card-body">
        <h3 class="trail-card-title">⛰️ ${escapeHtml(trail.name)}</h3>
        <div class="trail-card-loc">📍 ${escapeHtml(loc)}</div>
        <div class="trail-metrics-mini">
          <span>🥾 ${escapeHtml(localizedDiff(trail.difficulty))}</span>
          <span>📏 ${escapeHtml(trail.distance_km)} km</span>
          <span>⏱️ ${escapeHtml(dur)}</span>
          <span>⭐ ${escapeHtml(trail.rating)}</span>
        </div>
        <div class="trail-card-footer">
          <button class="btn-cta-primary full-width btn-sm" data-open-trail="${escapeHtml(trail.slug)}">${t("btnViewDetail")}</button>
        </div>
      </div>
    </article>
  `;
}

function bindTrailCards(container) {
  container.querySelectorAll("[data-open-trail]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateMain("trails").then(() => switchTrailsSubView("detail", btn.getAttribute("data-open-trail")));
    });
  });
}

async function loadTrailsForOverview() {
  try {
    const data = await apiFetch("/api/trails");
    state.trails = data.trails || [];
    const grid = document.getElementById("gtOverviewTrailsGrid");
    grid.innerHTML = state.trails.map(buildTrailCardHtml).join("");
    bindTrailCards(grid);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadExploreTrails() {
  const params = new URLSearchParams();
  if (state.filters.q) params.set("q", state.filters.q);
  if (state.filters.difficulty !== "All") params.set("difficulty", state.filters.difficulty);
  if (state.filters.duration !== "All") params.set("duration", state.filters.duration);
  if (state.filters.type !== "All") params.set("type", state.filters.type);
  try {
    const data = await apiFetch(`/api/trails?${params.toString()}`);
    const list = data.trails || [];
    document.getElementById("exploreResultCount").textContent =
      state.lang === "en" ? `Found ${list.length} destinations` : `Tìm thấy ${list.length} địa điểm`;
    const grid = document.getElementById("exploreTrailsGrid");
    grid.innerHTML = list.length === 0
      ? `<div class="surface-card" style="grid-column:1/-1; text-align:center;">${t("noSubmissions")}</div>`
      : list.map(buildTrailCardHtml).join("");
    bindTrailCards(grid);
  } catch (err) {
    showToast(err.message, true);
  }
}

async function loadTrailDetail(slugOrId) {
  const mount = document.getElementById("trailDetailContainer");
  mount.innerHTML = `<div class="surface-card"><div class="upload-spinner-row"><span class="spinner-dot"></span>...</div></div>`;
  try {
    const payload = await apiFetch(`/api/trails/${encodeURIComponent(slugOrId)}`);
    state.currentTrailPayload = payload;
    renderTrailDetail(payload);
  } catch (err) {
    mount.innerHTML = `<div class="surface-card"><p>${escapeHtml(err.message)}</p></div>`;
  }
}

function renderTrailDetail(payload) {
  const { trail, session, my_submissions = {}, admin_trail_submissions = [] } = payload;
  const isAdmin = state.user && state.user.role === "admin";
  const isEn = state.lang === "en";

  const tagline = isEn ? trail.tagline_en || trail.tagline : trail.tagline;
  const locationTxt = isEn ? trail.location_en || trail.location : trail.location;
  const durTxt = isEn ? trail.duration_text_en || trail.duration_text : trail.duration_text;
  const descTxt = isEn ? trail.description_en || trail.description : trail.description;
  const dirTxt = isEn ? trail.directions_guide_en || trail.directions_guide : trail.directions_guide;
  const exps = isEn ? trail.experiences_en || trail.experiences : trail.experiences;
  const safety = isEn ? trail.before_you_go_en || trail.before_you_go : trail.before_you_go;

  document.getElementById("detailSessionBadge").innerHTML = session
    ? session.status === "completed"
      ? `<span class="status-badge approved">🏁 ${isEn ? "Completed" : "Đã hoàn thành"} (${escapeHtml(session.checkout_time || "")})</span>`
      : `<span class="status-badge pending">🥾 ${isEn ? "Active" : "Đang đi"} • ${escapeHtml(session.checkin_time)}</span>`
    : "";

  /* === TRAIL HIGHLIGHTS TEMPORARILY HIDDEN (KEPT IN SOURCE CODE FOR FUTURE USE) ===
  const highlightsHtml = (trail.highlights || [])
    .map((h) => `<div class="highlight-card"><img src="${escapeHtml(h.image_url)}" /><div class="highlight-card-body"><h4>${escapeHtml(h.title)}</h4><p>${escapeHtml(h.description)}</p></div></div>`).join("");
  === END TRAIL HIGHLIGHTS COMMENT === */

  const activitiesHtml = (trail.activities || [])
    .map((act) => {
      const sub = my_submissions[String(act.id)];
      const adminSubs = admin_trail_submissions.filter((s) => s.activity_id === act.id);
      const actTitle = isEn ? act.title_en || act.title : act.title;
      const actDesc = isEn ? act.description_en || act.description : act.description;

      let leftBox = "";
      if (!state.user) {
        leftBox = `<button class="btn-cta-primary btn-sm" data-need-login>${t("btnLoginToCapture")}</button>`;
      } else if (isAdmin) {
        leftBox = `<span class="readonly-lock-hint">${t("adminNoCheckinHint")}</span>`;
      } else {
        leftBox = `
          ${
            sub
              ? `<div class="proof-preview-row">
                  <img class="proof-thumb" src="${escapeHtml(sub.photo_url)}" alt="Proof" data-lightbox-src="${escapeHtml(sub.photo_url)}" data-lightbox-cap="${escapeHtml(trail.name)} — ${escapeHtml(actTitle)} • ${escapeHtml(sub.captured_at)}" data-lightbox-stamp="${sub.verification_status === "approved" ? "1" : "0"}" />
                  <div class="proof-meta">
                    <span class="proof-done-tag">${t("sentPhotoTag")}</span>
                    <div>🕒 ${escapeHtml(sub.captured_at)}</div>
                    ${sub.gps_lat ? `<div>📍 ${sub.gps_lat}, ${sub.gps_lng}</div>` : ""}
                  </div>
                </div>`
              : ""
          }
          <div class="proof-action-row" id="gtBtnRow-${act.id}">
            <button type="button" class="btn-cta-primary btn-sm" data-trail-livecam="${act.id}" data-act-label="${escapeHtml(`${trail.name} — ${actTitle}`)}">
              ${t("btnOpenLiveCam")}
            </button>
            <label class="btn-outline-sm" style="cursor:pointer;">
              <span>${t("btnUploadExisting")}</span>
              <input type="file" accept="image/*" capture="environment" data-activity-upload="${act.id}" hidden />
            </label>
          </div>
          <div class="upload-spinner-row hidden" id="uploadSpinner-${act.id}">
            <span class="spinner-dot"></span><span>${t("uploadingText")}</span>
          </div>
        `;
      }

      const rightBox = !isAdmin
        ? `
          ${renderStatusBadgeHtml(sub)}
          ${sub && sub.admin_note ? `<div class="proof-meta"><strong>Admin:</strong> ${escapeHtml(sub.admin_note)}</div>` : ""}
          <span class="readonly-lock-hint">${t("readonlyHint")}</span>
        `
        : adminSubs.length === 0
          ? `<span class="status-badge unsubmitted">${t("statusUnsubmitted")}</span>`
          : adminSubs
              .map(
                (s) => `
              <div style="border:1px solid var(--border); border-radius:10px; padding:9px; background:var(--cream-bg); display:flex; flex-direction:column; gap:7px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong style="font-size:0.8rem;">🥾 ${escapeHtml(s.participant_name)} (${escapeHtml(s.passport_id)})</strong>
                  ${renderStatusBadgeHtml(s)}
                </div>
                <div class="proof-preview-row">
                  <img class="proof-thumb" src="${escapeHtml(s.photo_url)}" alt="Proof" data-lightbox-src="${escapeHtml(s.photo_url)}" data-lightbox-cap="${escapeHtml(s.participant_name)} — ${escapeHtml(actTitle)}" data-lightbox-stamp="${s.verification_status === "approved" ? "1" : "0"}" />
                  <div class="proof-meta"><div>🕒 ${escapeHtml(s.captured_at)}</div></div>
                </div>
                <div class="admin-verify-btns">
                  <button class="btn-success-sm" data-inline-verify="${s.id}" data-decision="approved">${t("btnAdminApprove")}</button>
                  <button class="btn-danger-sm" data-inline-verify="${s.id}" data-decision="rejected">${t("btnAdminReject")}</button>
                </div>
              </div>
            `
              )
              .join("");

      return `
        <div class="activity-row-card">
          <div class="activity-row-head">
            <span class="activity-index-badge">${act.order_index}</span>
            <div>
              <h4 style="color:var(--forest-dark);">${escapeHtml(actTitle)}</h4>
              <p class="muted-text" style="font-size:0.82rem;">${escapeHtml(actDesc)}</p>
            </div>
          </div>
          <div class="activity-dual-boxes">
            <div class="proof-box"><span class="box-mini-label">${t("colLeftProof")}</span>${leftBox}</div>
            <div class="verify-box"><span class="box-mini-label">${t("colRightVerify")}</span>${rightBox}</div>
          </div>
        </div>
      `;
    })
    .join("");

  const stepperHtml = (trail.tracklog_coordinates || [])
    .map(
      (pt, i) => `
      <div class="stepper-node type-${escapeHtml(pt.type || "checkpoint")}">
        <span class="stepper-dot"></span>
        <strong>${escapeHtml(isEn ? pt.name_en || pt.name : pt.name || `Checkpoint ${i + 1}`)}</strong>
        <small>GPS: ${pt.lat}, ${pt.lng} • ~${pt.ele || 0}m</small>
      </div>
    `
    )
    .join("");

  const container = document.getElementById("trailDetailContainer");
  container.innerHTML = `
    <div class="detail-hero-card">
      <img src="${escapeHtml(trail.cover_image_url)}" alt="${escapeHtml(trail.name)}" referrerpolicy="no-referrer" />
      <div class="detail-hero-overlay">
        <span class="diff-badge diff-${escapeHtml(trail.difficulty)}" style="position:static; display:inline-block; margin-bottom:6px;">${escapeHtml(localizedDiff(trail.difficulty))}</span>
        <h1>⛰️ ${escapeHtml(trail.name)}</h1>
        <p>${escapeHtml(tagline)}</p>
      </div>
    </div>

    <div class="six-metrics-grid">
      <div class="metric-tile"><span>${t("metricLocation")}</span><strong>${escapeHtml(locationTxt)}</strong></div>
      <div class="metric-tile"><span>${t("metricDiff")}</span><strong>${escapeHtml(localizedDiff(trail.difficulty))}</strong></div>
      <div class="metric-tile"><span>${t("metricDist")}</span><strong>${escapeHtml(trail.distance_km)} km</strong></div>
      <div class="metric-tile"><span>${t("metricTime")}</span><strong>${escapeHtml(durTxt)}</strong></div>
      <div class="metric-tile"><span>${t("metricEle")}</span><strong>+${escapeHtml(trail.elevation_gain_m)} m</strong></div>
      <div class="metric-tile"><span>${t("metricRating")}</span><strong>${escapeHtml(trail.rating)} / 5.0</strong></div>
    </div>

    <div class="detail-primary-actions">
      ${
        !isAdmin
          ? `<button class="btn-cta-primary" id="startThisTrailBtn">${session && session.status === "in_progress" ? t("btnContinueRoute") : t("btnStartRoute")}</button>`
          : `<button class="btn-cta-primary" id="detailJumpAdminTopBtn">🛡️ ${t("navAdmin")}</button>`
      }
      <button class="btn-cta-sand" id="scrollToTracklogBtn">${t("btnViewTracklog")}</button>
    </div>

    <div class="surface-card detail-section">
      <h2 class="detail-section-title">${t("headingAbout")}</h2>
      <p style="font-size:0.92rem; color:var(--text-body);">${escapeHtml(descTxt)}</p>
      <div class="directions-callout"><strong>${t("headingDirections")}</strong><br/>${escapeHtml(dirTxt)}</div>
      <div class="experiences-row">${(exps || []).map((e) => `<span class="exp-pill">${escapeHtml(e)}</span>`).join("")}</div>
    </div>

    <div class="surface-card detail-section" id="trailChecklistSection">
      <div class="card-header-row">
        <div>
          <span class="eyebrow">${t("eyebrowChecklist")}</span>
          <h2 class="detail-section-title" style="margin-bottom:0;">${t("headingChecklist")}</h2>
        </div>
        ${isAdmin ? `<button class="btn-outline-sm" id="detailJumpAdminBtn">🛡️ ${t("navAdmin")} →</button>` : ""}
      </div>
      <div class="checklist-columns-legend">
        <span>${t("colLeftProof")}</span>
        <span>${t("colRightVerify")}</span>
      </div>
      <div class="activity-checklist-stack">${activitiesHtml}</div>
    </div>

    <div class="surface-card detail-section" id="trailTracklogSection">
      <div class="card-header-row" style="margin-bottom:8px;">
        <div>
          <h2 class="detail-section-title" style="margin-bottom:2px;">${t("headingTracklog")}</h2>
          <p class="muted-text">${t("tracklogNote")}</p>
        </div>
        ${
          trail.tracklog_stats && trail.tracklog_stats.is_real_gpx
            ? `<span class="status-badge approved" style="font-size:0.74rem;">
                🛰️ ${isEn
                  ? `Real GPX: ${escapeHtml(trail.tracklog_stats.filename)} • ${trail.tracklog_stats.raw_points.toLocaleString()} pts • ${trail.tracklog_stats.ele_min}m–${trail.tracklog_stats.ele_max}m`
                  : `GPX thực tế: ${escapeHtml(trail.tracklog_stats.filename)} • ${trail.tracklog_stats.raw_points.toLocaleString()} điểm GPS • ${trail.tracklog_stats.ele_min}m–${trail.tracklog_stats.ele_max}m`}
               </span>`
            : ""
        }
      </div>
      <div class="tracklog-layout">
        <div class="vertical-stepper">${stepperHtml}</div>
        <div>
          <div id="inlineTracklogMap" class="inline-map-box"></div>
          <div class="tracklog-btn-row">
            <button class="btn-cta-primary btn-sm" id="openFsTracklogBtn">${t("btnOpenTracklog")}</button>
            <a class="btn-cta-sand btn-sm" href="/api/trails/${encodeURIComponent(trail.slug)}/gpx" download style="text-decoration:none;">${t("btnDownloadGpx")}</a>
          </div>
        </div>
      </div>
    </div>

    <div class="safety-card detail-section">
      <h3>${t("headingBeforeGo")}</h3>
      <ul class="safety-list">${(safety || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </div>
  `;

  document.getElementById("startThisTrailBtn")?.addEventListener("click", async () => {
    if (!state.user) return openAuthModal("login", "participant");
    try {
      await apiFetch(`/api/trails/${trail.id}/start`, { method: "POST" });
      showToast(isEn ? `🥾 Started route: ${trail.name}!` : `🥾 Đã bắt đầu hành trình tại ${trail.name}!`);
      await loadAppState();
      await loadTrailDetail(trail.slug);
      document.getElementById("trailChecklistSection")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById("detailJumpAdminTopBtn")?.addEventListener("click", () => navigateMain("admin"));
  document.getElementById("detailJumpAdminBtn")?.addEventListener("click", () => navigateMain("admin"));
  document.getElementById("scrollToTracklogBtn").addEventListener("click", () => {
    document.getElementById("trailTracklogSection")?.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("openFsTracklogBtn").addEventListener("click", () => openFullscreenTracklog(trail));
  container.querySelectorAll("[data-need-login]").forEach((b) => b.addEventListener("click", () => openAuthModal("login", "participant")));

  // LIVE CAMERA CHECK-IN BUTTON
  container.querySelectorAll("[data-trail-livecam]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openLiveCheckinCamera({
        kind: "trail",
        trailId: trail.id,
        trailSlug: trail.slug,
        activityId: Number(btn.getAttribute("data-trail-livecam")),
        label: btn.getAttribute("data-act-label")
      });
    });
  });

  // SECONDARY UPLOAD PHOTO BUTTON
  container.querySelectorAll("[data-activity-upload]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const actId = Number(input.getAttribute("data-activity-upload"));
      const spin = document.getElementById(`uploadSpinner-${actId}`);
      const row = document.getElementById(`gtBtnRow-${actId}`);
      try {
        spin?.classList.remove("hidden");
        row?.classList.add("hidden");
        const compressed = await compressImageFile(file);
        await submitProofFileToBackend({ kind: "trail", trailId: trail.id, trailSlug: trail.slug, activityId: actId }, compressed);
      } catch (err) {
        showToast(err.message, true);
        spin?.classList.add("hidden");
        row?.classList.remove("hidden");
      }
    });
  });

  container.querySelectorAll("[data-inline-verify]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const subId = btn.getAttribute("data-inline-verify");
      const decision = btn.getAttribute("data-decision");
      await apiFetch(`/api/admin/submissions/${subId}/verify`, {
        method: "POST",
        body: { status: decision, admin_note: decision === "approved" ? t("statusApproved") : t("statusRejected") }
      });
      showToast(decision === "approved" ? t("statusApproved") : t("statusRejected"));
      await loadAppState();
      await loadTrailDetail(trail.slug);
    });
  });

  container.querySelectorAll("[data-lightbox-src]").forEach((img) => {
    img.addEventListener("click", () => {
      openPhotoLightbox(img.getAttribute("data-lightbox-src"), img.getAttribute("data-lightbox-cap"), img.getAttribute("data-lightbox-stamp") === "1");
    });
  });

  renderInlineLeafletMap(trail);
}

/* ==========================================================================
   LEAFLET MAPS
   ========================================================================== */

function getTrailLatLngs(trail) {
  if (Array.isArray(trail.tracklog_polyline) && trail.tracklog_polyline.length >= 2) {
    return trail.tracklog_polyline.map((p) => [p[0], p[1]]);
  }
  return (trail.tracklog_coordinates || []).map((p) => [p.lat, p.lng]);
}

function renderInlineLeafletMap(trail) {
  if (typeof L === "undefined") return;
  if (state.inlineMap) {
    state.inlineMap.remove();
    state.inlineMap = null;
  }
  const coords = trail.tracklog_coordinates || [];
  const latLngs = getTrailLatLngs(trail);
  if (latLngs.length === 0) return;

  const map = L.map("inlineTracklogMap", { scrollWheelZoom: false });
  state.inlineMap = map;
  const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(map);
  const topo = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17 });
  L.control.layers({ OSM: osm, Topo: topo }).addTo(map);

  // Dual-layer GPX route casing so the real mountain curve stands out clearly
  L.polyline(latLngs, { color: "#ffffff", weight: 7.5, opacity: 0.85 }).addTo(map);
  const line = L.polyline(latLngs, { color: "#d97d28", weight: 4.5, opacity: 0.96 }).addTo(map);

  coords.forEach((pt, idx) => {
    const color = pt.type === "start" ? "#16a34a" : pt.type === "summit" ? "#b91c1c" : pt.type === "viewpoint" ? "#d97d28" : "#123123";
    const label = state.lang === "en" ? pt.name_en || pt.name : pt.name;
    L.circleMarker([pt.lat, pt.lng], { radius: 8, color: "#fff", weight: 2.5, fillColor: color, fillOpacity: 1 })
      .addTo(map)
      .bindPopup(`<strong>${escapeHtml(label || `Point ${idx + 1}`)}</strong><br/>~${pt.ele || 0}m`);
  });
  map.fitBounds(line.getBounds(), { padding: [26, 26] });
}

function openFullscreenTracklog(trail) {
  document.getElementById("fsTracklogTitle").textContent = `🗺️ ${trail.name} — GPS`;
  openModal("tracklogModal");
  setTimeout(() => {
    if (typeof L === "undefined") return;
    if (state.fsMap) state.fsMap.remove();
    const coords = trail.tracklog_coordinates || [];
    const latLngs = getTrailLatLngs(trail);
    const map = L.map("fsTracklogMap");
    state.fsMap = map;
    state.fsLayerMode = "osm";
    state.fsTileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(map);
    if (latLngs.length > 0) {
      L.polyline(latLngs, { color: "#ffffff", weight: 9, opacity: 0.85 }).addTo(map);
      const line = L.polyline(latLngs, { color: "#d97d28", weight: 5, opacity: 0.96 }).addTo(map);
      coords.forEach((pt) => L.marker([pt.lat, pt.lng]).addTo(map).bindPopup(`<strong>${escapeHtml(state.lang === "en" ? pt.name_en || pt.name : pt.name)}</strong><br/>~${pt.ele || 0}m`));
      map.fitBounds(line.getBounds(), { padding: [40, 40] });
    }
    if (navigator.geolocation) {
      state.fsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          document.getElementById("fsGpsStatus").textContent = `📍 GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (±${Math.round(accuracy)}m)`;
          if (!state.fsUserMarker) {
            state.fsUserMarker = L.circleMarker([latitude, longitude], { radius: 9, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }).addTo(map);
          } else {
            state.fsUserMarker.setLatLng([latitude, longitude]);
          }
        },
        () => {
          document.getElementById("fsGpsStatus").textContent = state.lang === "en" ? "⚠️ GPS unavailable — tracklog still visible." : "⚠️ Chưa bật GPS — vẫn xem được bản đồ tuyến.";
        },
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
    }
  }, 150);
}

function stopFullscreenGpsWatch() {
  if (state.fsWatchId != null && navigator.geolocation) {
    navigator.geolocation.clearWatch(state.fsWatchId);
    state.fsWatchId = null;
  }
  state.fsUserMarker = null;
}

/* ==========================================================================
   STRICT QR SCAN VALIDATION & 3-STEP TRANSITION
   ========================================================================== */

function setQrStepState(step1, step2, step3) {
  const map = [
    ["qrStep1", step1],
    ["qrStep2", step2],
    ["qrStep3", step3]
  ];
  map.forEach(([id, cls]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("active", "done", "error");
    if (cls) el.classList.add(cls);
  });
}

function resetQrScanStage() {
  setQrStepState("active", "", "");
  document.getElementById("scanErrorBanner")?.classList.add("hidden");
  document.getElementById("scanCameraCard")?.classList.remove("hidden");
  document.getElementById("scanResultContainer")?.classList.add("hidden");
}

function showQrValidationError(detailMsg) {
  setQrStepState("done", "error", "");
  document.getElementById("scanErrorTitle").textContent = t("qrInvalidTitle");
  document.getElementById("scanErrorDetail").textContent = detailMsg;
  document.getElementById("scanErrorBanner").classList.remove("hidden");
  document.getElementById("scanCameraCard").classList.remove("hidden");
  document.getElementById("scanResultContainer").classList.add("hidden");
  showToast(detailMsg, true);
}

function extractClientQrToken(rawInput) {
  const raw = (rawInput || "").trim();
  if (!raw) return null;
  let token = raw;
  if (raw.includes("token=")) {
    token = raw.split("token=")[1].split("&")[0].trim();
  } else if (/^https?:\/\//i.test(raw)) {
    // Reject external non-GREENLOOP URLs
    if (!raw.includes("/scan")) return null;
  }
  const upper = token.toUpperCase();
  if (!QR_TOKEN_REGEX.test(upper)) return null;
  return upper;
}

async function loadQuickQrPresets() {
  try {
    const data = await apiFetch("/api/qr/public-list");
    const list = (data.qr_codes || []).filter((q) => q.type !== "web_access").slice(0, 8);
    const mount = document.getElementById("quickQrPresets");
    mount.innerHTML = list
      .map((q) => {
        const label = q.trail_name || (state.lang === "en" ? q.action_title_en || q.action_title : q.action_title) || q.code_token;
        const prefix = q.type === "action_checkin" ? "🍃" : q.type === "trail_checkin" ? "🟢" : "🏁";
        return `<button type="button" class="quick-qr-btn ${q.type === "trail_checkout" ? "checkout" : ""}" data-sim-qr="${escapeHtml(q.code_token)}">${prefix} ${escapeHtml(label)}</button>`;
      })
      .join("");
    mount.querySelectorAll("[data-sim-qr]").forEach((btn) => {
      btn.addEventListener("click", () => handleQrTokenDetected(btn.getAttribute("data-sim-qr")));
    });
  } catch (_e) {}
}

async function startCameraScanner() {
  if (typeof Html5Qrcode === "undefined") return showToast("QR Scanner library unavailable.", true);
  resetQrScanStage();
  try {
    stopCameraScanner();
    state.html5Scanner = new Html5Qrcode("qrReaderMount");
    await state.html5Scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 210, height: 210 } },
      (decodedText) => {
        stopCameraScanner();
        handleQrTokenDetected(decodedText);
      },
      () => {}
    );
    state.isCameraScanning = true;
    document.getElementById("startCameraScanBtn").classList.add("hidden");
    document.getElementById("stopCameraScanBtn").classList.remove("hidden");
  } catch (_err) {
    showToast(state.lang === "en" ? "Camera access unavailable. Upload a QR image or enter a valid token." : "Không mở được Camera. Hãy chọn ảnh mã QR hoặc nhập mã hợp lệ.", true);
  }
}

function stopCameraScanner() {
  if (state.html5Scanner && state.isCameraScanning) {
    state.html5Scanner.stop().catch(() => {});
    state.isCameraScanning = false;
  }
  document.getElementById("startCameraScanBtn")?.classList.remove("hidden");
  document.getElementById("stopCameraScanBtn")?.classList.add("hidden");
}

async function handleQrTokenDetected(rawInput) {
  document.getElementById("scanErrorBanner")?.classList.add("hidden");
  setQrStepState("done", "active", "");

  // 1. STRICT CLIENT FORMAT VALIDATION: reject non-QR / bank QR / random text immediately!
  const validToken = extractClientQrToken(rawInput);
  if (!validToken) {
    return showQrValidationError(t("qrInvalidFormat"));
  }

  // 2. Role check: Admin cannot perform user check-in
  if (state.user && state.user.role === "admin") {
    return showQrValidationError(t("qrAdminBlocked"));
  }

  // 3. Backend strict token existence validation
  if (!state.user) {
    try {
      await apiFetch(`/api/qr/resolve/${encodeURIComponent(validToken)}`);
      state.pendingQrTokenAfterLogin = validToken;
      showToast(state.lang === "en" ? "Valid GREENLOOP QR verified! Sign in as User to continue." : "Mã QR hợp lệ! Vui lòng đăng nhập tài khoản Người dùng để tiếp tục.");
      openAuthModal("login", "participant");
    } catch (err) {
      showQrValidationError(err.message);
    }
    return;
  }

  try {
    const res = await apiFetch("/api/qr/scan", { method: "POST", body: { token: validToken } });
    // Verified! Advance strictly to Step 3!
    setQrStepState("done", "done", "active");
    await loadAppState();
    renderQrScanResult(res);
  } catch (err) {
    showQrValidationError(err.message);
  }
}

function renderQrScanResult(res) {
  document.getElementById("scanCameraCard").classList.add("hidden");
  const box = document.getElementById("scanResultContainer");
  box.classList.remove("hidden");

  if (res.type === "web_access") {
    box.innerHTML = `<div class="welcome-scan-card"><h2>${t("qrWelcomeTitle")}</h2><p style="margin:10px 0 18px;">GREENLOOP — ${t("brandSubtitle")}</p><button class="btn-cta-sand full-width" id="scanGoHomeBtn">${t("navHome")} →</button></div>`;
    document.getElementById("scanGoHomeBtn").addEventListener("click", () => navigateMain("home"));
    return;
  }

  if (res.type === "action_checkin") {
    const act = res.action;
    const title = state.lang === "en" ? act.title_en : act.title_vi;
    box.innerHTML = `
      <div class="welcome-scan-card">
        <div class="passport-badge-inline">✓ QR VERIFIED • +${act.points} GP</div>
        <h2>${act.icon} ${escapeHtml(title)}</h2>
        <p style="margin:8px 0 18px;">${t("qrActionReady")}</p>
        <div class="welcome-cta-row">
          <button class="btn-cta-sand" id="qrActionLiveCamBtn">${t("qrActionOpenCam")}</button>
          <button class="btn-outline-sm" id="qrGoActionsBtn" style="background:#fff;">${t("navActions")} →</button>
        </div>
      </div>
    `;
    document.getElementById("qrActionLiveCamBtn").addEventListener("click", () => {
      openLiveCheckinCamera({ kind: "action", actionId: act.id, qrToken: res.qr.code_token, label: title });
    });
    document.getElementById("qrGoActionsBtn").addEventListener("click", () => navigateMain("actions"));
    return;
  }

  const trail = res.trail;
  const dur = state.lang === "en" ? trail.duration_text_en || trail.duration_text : trail.duration_text;

  if (res.type === "trail_checkin") {
    showToast(`🟢 Check-in: ${trail.name}!`);
    box.innerHTML = `
      <div class="welcome-scan-card">
        <div class="passport-badge-inline">✓ CHECK-IN • ${escapeHtml(res.session.checkin_time)}</div>
        <h2>${t("qrWelcomeTitle")}</h2>
        <p>${t("qrAboutToExplore")}</p>
        <div class="welcome-trail-name">⛰️ ${escapeHtml(trail.name)}</div>
        <div class="welcome-quick-stats">
          <div class="welcome-stat-pill">${t("metricDist")}<br/><strong>${trail.distance_km} km</strong></div>
          <div class="welcome-stat-pill">${t("metricDiff")}<br/><strong>${escapeHtml(localizedDiff(trail.difficulty))}</strong></div>
          <div class="welcome-stat-pill">${t("metricTime")}<br/><strong>${escapeHtml(dur)}</strong></div>
        </div>
        <div class="welcome-cta-row">
          <button class="btn-cta-sand" id="scanGoViewTrailBtn">${t("qrGoChecklist")}</button>
          <button class="btn-outline-sm" id="scanStartTracklogBtn" style="background:#fff;">${t("qrStartMap")}</button>
        </div>
      </div>
    `;
    document.getElementById("scanGoViewTrailBtn").addEventListener("click", async () => {
      await switchTrailsSubView("detail", trail.slug);
      document.getElementById("trailChecklistSection")?.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("scanStartTracklogBtn").addEventListener("click", async () => {
      await switchTrailsSubView("detail", trail.slug);
      if (state.currentTrailPayload?.trail) openFullscreenTracklog(state.currentTrailPayload.trail);
    });
    return;
  }

  const sum = res.summary || {};
  showToast(`🏁 Check-out: ${trail.name}!`);
  box.innerHTML = `
    <div class="welcome-scan-card">
      <div class="passport-badge-inline" style="background:rgba(217,125,40,0.9);">🏁 CHECK-OUT</div>
      <h2>${t("qrCheckoutTitle")}</h2>
      <div class="welcome-trail-name">⛰️ ${escapeHtml(trail.name)}</div>
      <div class="welcome-quick-stats">
        <div class="welcome-stat-pill">${t("kpiPhotos")}<br/><strong>${sum.submitted_photos || 0}/${sum.total_activities || 0}</strong></div>
        <div class="welcome-stat-pill">${t("kpiApproved")}<br/><strong>${sum.admin_approved || 0}</strong></div>
        <div class="welcome-stat-pill">${t("kpiPending")}<br/><strong>${sum.pending_verification || 0}</strong></div>
      </div>
      <div class="welcome-cta-row">
        <button class="btn-cta-sand" id="coGoPassportBtn">${t("qrGoPassport")}</button>
        <button class="btn-outline-sm" id="coGoDetailBtn" style="background:#fff;">${t("tabLocationDetail")}</button>
      </div>
    </div>
  `;
  document.getElementById("coGoPassportBtn").addEventListener("click", () => navigateMain("passport"));
  document.getElementById("coGoDetailBtn").addEventListener("click", () => switchTrailsSubView("detail", trail.slug));
}

/* ==========================================================================
   ADMIN DASHBOARD (PURE BILINGUAL)
   ========================================================================== */

async function loadAdminDashboard() {
  try {
    const [overview, subs, trailsRes, qrsRes, gaRes] = await Promise.all([
      apiFetch("/api/admin/overview"),
      apiFetch(`/api/admin/submissions?status=${state.adminSubFilter}&source=${state.adminSubSource}`),
      apiFetch("/api/trails"),
      apiFetch("/api/admin/qr-codes"),
      apiFetch("/api/green-actions")
    ]);
    state.trails = trailsRes.trails || [];
    const st = overview.stats;
    document.getElementById("adminPendingBadge").textContent = st.pending_submissions;
    document.getElementById("sidebarPendingBadge").textContent = st.pending_submissions;
    document.getElementById("adminKpiGrid").innerHTML = `
      <div class="kpi-box"><span>${t("kpiPending")}</span><strong style="color:var(--sand-accent);">${st.pending_submissions}</strong></div>
      <div class="kpi-box"><span>${t("kpiApproved")}</span><strong>${st.approved_submissions}</strong></div>
      <div class="kpi-box"><span>${t("kpiLocations")}</span><strong>${st.total_trails}</strong></div>
      <div class="kpi-box"><span>${t("kpiUsers")}</span><strong>${st.total_participants}</strong></div>
      <div class="kpi-box"><span>${t("kpiQrs")}</span><strong>${st.total_qr_codes}</strong></div>
    `;
    renderAdminSubmissions(subs.submissions || []);
    renderAdminTrailsList(state.trails);
    renderAdminQrSection(qrsRes.qr_codes || [], state.trails, gaRes.actions || []);
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderAdminSubmissions(submissions) {
  const mount = document.getElementById("adminSubmissionsList");
  if (submissions.length === 0) {
    mount.innerHTML = `<p class="muted-text">${t("noSubmissions")}</p>`;
    return;
  }
  mount.innerHTML = submissions
    .map(
      (s) => `
      <div class="admin-sub-card">
        <img class="admin-sub-photo" src="${escapeHtml(s.photo_url)}" alt="Proof" data-lightbox-src="${escapeHtml(s.photo_url)}" data-lightbox-cap="${escapeHtml(s.participant_name)} • ${escapeHtml(s.trail_name)} — ${escapeHtml(s.activity_title)}" data-lightbox-stamp="${s.verification_status === "approved" ? "1" : "0"}" />
        <div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:5px;">
            <span class="type-pill">${s.source === "trail" ? t("srcTrails") : t("srcActions")}</span>
            ${renderStatusBadgeHtml(s)}
            <span class="muted-text">🕒 ${escapeHtml(s.captured_at)}</span>
          </div>
          <h4 style="color:var(--forest-dark);">${escapeHtml(s.activity_title)}</h4>
          <p class="muted-text">📍 ${escapeHtml(s.trail_name)} • 🥾 <strong>${escapeHtml(s.participant_name)}</strong> (${escapeHtml(s.passport_id)})</p>
          ${s.gps_lat ? `<p class="muted-text">GPS: ${s.gps_lat}, ${s.gps_lng}</p>` : ""}
        </div>
        <div class="admin-verify-controls">
          <input type="text" class="admin-note-input" id="adminNote-${s.source}-${s.id}" value="${escapeHtml(s.admin_note || "")}" placeholder="${escapeHtml(t("notePlaceholder"))}" />
          <div class="admin-verify-btns">
            <button class="btn-success-sm" data-admin-verify="${s.id}" data-source="${s.source}" data-status="approved">${t("btnAdminApprove")}</button>
            <button class="btn-danger-sm" data-admin-verify="${s.id}" data-source="${s.source}" data-status="rejected">${t("btnAdminReject")}</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  mount.querySelectorAll("[data-lightbox-src]").forEach((img) => {
    img.addEventListener("click", () => openPhotoLightbox(img.getAttribute("data-lightbox-src"), img.getAttribute("data-lightbox-cap"), img.getAttribute("data-lightbox-stamp") === "1"));
  });

  mount.querySelectorAll("[data-admin-verify]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-admin-verify");
      const src = btn.getAttribute("data-source");
      const status = btn.getAttribute("data-status");
      const note = document.getElementById(`adminNote-${src}-${id}`)?.value || "";
      const endpoint = src === "action" ? `/api/admin/action-submissions/${id}/verify` : `/api/admin/submissions/${id}/verify`;
      await apiFetch(endpoint, { method: "POST", body: { status, admin_note: note } });
      showToast(status === "approved" ? t("statusApproved") : t("statusRejected"));
      await loadAppState();
      await loadAdminDashboard();
    });
  });
}

function renderAdminTrailsList(trails) {
  const mount = document.getElementById("adminTrailsTable");
  mount.innerHTML = trails
    .map(
      (tr) => `
      <div class="admin-trail-row">
        <div>
          <strong>⛰️ ${escapeHtml(tr.name)}</strong>
          <div class="muted-text">📍 ${escapeHtml(state.lang === "en" ? tr.location_en || tr.location : tr.location)} • ${escapeHtml(localizedDiff(tr.difficulty))} • ${tr.distance_km} km</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn-outline-sm" data-admin-open-trail="${escapeHtml(tr.slug)}">${t("btnView")}</button>
          <button class="btn-outline-sm" data-add-act="${tr.id}" data-tname="${escapeHtml(tr.name)}">${t("btnAddAct")}</button>
          <button class="btn-outline-sm" data-edit-trail="${escapeHtml(tr.slug)}">✏️ ${t("btnEdit")}</button>
          <button class="btn-danger-sm" data-del-trail="${tr.id}" data-tname="${escapeHtml(tr.name)}">${t("btnDelete")}</button>
        </div>
      </div>
    `
    )
    .join("");

  mount.querySelectorAll("[data-admin-open-trail]").forEach((b) => {
    b.addEventListener("click", () => navigateMain("trails").then(() => switchTrailsSubView("detail", b.getAttribute("data-admin-open-trail"))));
  });
  mount.querySelectorAll("[data-add-act]").forEach((b) => {
    b.addEventListener("click", async () => {
      const title = window.prompt(`${t("btnAddAct")} — ${b.getAttribute("data-tname")}:`);
      if (!title?.trim()) return;
      const desc = window.prompt(t("lblDesc"), "") || "";
      await apiFetch(`/api/admin/trails/${b.getAttribute("data-add-act")}/activities`, { method: "POST", body: { title: title.trim(), description: desc } });
      await loadAdminDashboard();
    });
  });
  mount.querySelectorAll("[data-edit-trail]").forEach((b) => {
    b.addEventListener("click", async () => {
      const data = await apiFetch(`/api/trails/${encodeURIComponent(b.getAttribute("data-edit-trail"))}`);
      openTrailEditorModal(data.trail);
    });
  });
  mount.querySelectorAll("[data-del-trail]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!window.confirm(`${t("btnDelete")} "${b.getAttribute("data-tname")}"?`)) return;
      await apiFetch(`/api/admin/trails/${b.getAttribute("data-del-trail")}`, { method: "DELETE" });
      await loadAdminDashboard();
    });
  });
}

function openTrailEditorModal(trail = null) {
  document.getElementById("trailEditorHeading").textContent = trail ? `${t("btnEdit")}: ${trail.name}` : t("btnAddLocation");
  document.getElementById("editTrailId").value = trail ? trail.id : "";
  document.getElementById("editTrailName").value = trail ? trail.name : "";
  document.getElementById("editTrailLocation").value = trail ? trail.location : "Nha Trang, Khánh Hòa";
  document.getElementById("editTrailTagline").value = trail ? trail.tagline : "";
  document.getElementById("editTrailDifficulty").value = trail ? trail.difficulty : "Moderate";
  document.getElementById("editTrailDistance").value = trail ? trail.distance_km : "5.0";
  document.getElementById("editTrailDurationText").value = trail ? trail.duration_text : "2–3 giờ";
  document.getElementById("editTrailDurationCat").value = trail ? trail.duration_category : "2–4 hours";
  document.getElementById("editTrailElevation").value = trail ? trail.elevation_gain_m : "300";
  document.getElementById("editTrailRating").value = trail ? trail.rating : "4.8";
  document.getElementById("editTrailTypes").value = trail ? (trail.trail_types || []).join(", ") : "Mountain, Forest";
  document.getElementById("editTrailCover").value = trail ? trail.cover_image_url : "";
  document.getElementById("editTrailDirections").value = trail ? trail.directions_guide : "";
  document.getElementById("editTrailDescription").value = trail ? trail.description : "";
  openModal("trailEditorModal");
}

function getFullQrUrl(qrObj) {
  const base = getProductionBaseUrl();
  return qrObj.type === "web_access" ? `${base}/` : `${base}/scan?token=${encodeURIComponent(qrObj.code_token)}`;
}

function renderQrPreviewCard(qrObj) {
  state.activeQrPreview = qrObj;
  const fullUrl = getFullQrUrl(qrObj);
  const labels = {
    web_access: "WEB QR",
    trail_checkin: "CHECK-IN",
    trail_checkout: "CHECK-OUT",
    action_checkin: "GREEN ACTION"
  };
  const actTitle = state.lang === "en" ? qrObj.action_title_en || qrObj.action_title : qrObj.action_title;
  document.getElementById("qrPreviewTypeBadge").textContent = labels[qrObj.type] || qrObj.type;
  document.getElementById("qrPreviewTitle").textContent = qrObj.type === "web_access" ? "GREENLOOP KHÁNH HÒA" : qrObj.trail_name || actTitle || qrObj.code_token;
  document.getElementById("qrPreviewPlacement").textContent = `📍 ${qrObj.placement_note}`;
  document.getElementById("qrPreviewUrl").textContent = fullUrl;

  const mount = document.getElementById("qrPreviewMount");
  if (typeof qrcode !== "undefined") {
    const q = qrcode(0, "M");
    q.addData(fullUrl);
    q.make();
    mount.innerHTML = q.createSvgTag({ cellSize: 5, margin: 3 });
    const svg = mount.querySelector("svg");
    if (svg) {
      svg.setAttribute("width", "185");
      svg.setAttribute("height", "185");
    }
  }
}

function downloadActiveQrSvg() {
  const svg = document.querySelector("#qrPreviewMount svg");
  if (!svg || !state.activeQrPreview) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([svg.outerHTML], { type: "image/svg+xml;charset=utf-8" }));
  a.download = `greenloop-${state.activeQrPreview.code_token}.svg`;
  a.click();
}

function downloadActiveQrPng() {
  const svg = document.querySelector("#qrPreviewMount svg");
  if (!svg || !state.activeQrPreview) return;
  const canvas = document.createElement("canvas");
  canvas.width = 620;
  canvas.height = 760;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 620, 760);
  ctx.strokeStyle = "#123123";
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, 584, 724);
  ctx.fillStyle = "#123123";
  ctx.font = "800 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🌿 GREENLOOP • KHÁNH HÒA", 310, 76);
  ctx.fillStyle = "#D97D28";
  ctx.font = "800 20px sans-serif";
  ctx.fillText(document.getElementById("qrPreviewTypeBadge").textContent, 310, 114);
  ctx.fillStyle = "#132A1E";
  ctx.font = "800 24px sans-serif";
  ctx.fillText(document.getElementById("qrPreviewTitle").textContent, 310, 156);

  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg.outerHTML], { type: "image/svg+xml;charset=utf-8" }));
  img.onload = () => {
    ctx.drawImage(img, 115, 185, 390, 390);
    URL.revokeObjectURL(url);
    ctx.fillStyle = "#395144";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(state.activeQrPreview.placement_note, 310, 625);
    ctx.fillText(t("qrPosterFooter"), 310, 670);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `greenloop-${state.activeQrPreview.code_token}.png`;
    a.click();
  };
  img.src = url;
}

function renderAdminQrSection(qrCodes, trails, actions) {
  const base = getProductionBaseUrl();
  document.getElementById("currentDomainLabel").textContent = base;
  const isLocal = base.includes("localhost") || base.includes("127.0.0.1");
  document.getElementById("localhostQrWarning").classList.toggle("hidden", !isLocal);

  document.getElementById("qrTrailSelect").innerHTML = trails.map((tr) => `<option value="${tr.id}">${escapeHtml(tr.name)}</option>`).join("");
  document.getElementById("qrActionSelect").innerHTML = actions.map((a) => `<option value="${a.id}">${a.icon} ${escapeHtml(state.lang === "en" ? a.title_en : a.title_vi)}</option>`).join("");
  if (qrCodes.length > 0 && !state.activeQrPreview) renderQrPreviewCard(qrCodes[0]);

  const list = document.getElementById("adminQrListContainer");
  list.innerHTML = qrCodes
    .map((q) => {
      const actTitle = state.lang === "en" ? q.action_title_en || q.action_title : q.action_title;
      return `
      <div class="qr-saved-item">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="status-badge ${q.type === "trail_checkin" || q.type === "action_checkin" ? "approved" : q.type === "trail_checkout" ? "pending" : "unsubmitted"}" style="padding:2px 8px; font-size:0.68rem;">
            ${q.type === "web_access" ? "🌐 Web" : q.type === "action_checkin" ? "🍃 Action" : q.type === "trail_checkin" ? "🟢 Check-in" : "🏁 Check-out"}
          </span>
          <small class="muted-text">${escapeHtml(q.code_token)}</small>
        </div>
        <strong style="font-size:0.86rem; color:var(--forest-dark);">${escapeHtml(q.trail_name || actTitle || "GREENLOOP")}</strong>
        <small class="muted-text">📍 ${escapeHtml(q.placement_note)}</small>
        <div style="display:flex; gap:6px; margin-top:5px;">
          <button class="btn-outline-sm" style="padding:4px 8px; font-size:0.72rem;" data-preview-qr="${q.id}">${t("viewDownloadQr")}</button>
          <button class="btn-danger-sm" style="padding:4px 8px; font-size:0.72rem;" data-del-qr="${q.id}">${t("btnDelete")}</button>
        </div>
      </div>
    `;
    })
    .join("");

  list.querySelectorAll("[data-preview-qr]").forEach((b) => {
    b.addEventListener("click", () => {
      const q = qrCodes.find((x) => String(x.id) === b.getAttribute("data-preview-qr"));
      if (q) renderQrPreviewCard(q);
    });
  });
  list.querySelectorAll("[data-del-qr]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!window.confirm(`${t("btnDelete")} QR?`)) return;
      await apiFetch(`/api/admin/qr-codes/${b.getAttribute("data-del-qr")}`, { method: "DELETE" });
      state.activeQrPreview = null;
      await loadAdminDashboard();
    });
  });
}

/* ==========================================================================
   AUTH MODAL HELPERS
   ========================================================================== */

function openAuthModal(mode = "login", roleTab = "participant") {
  switchAuthPanel(mode);
  setLoginRoleTab(roleTab);
  openModal("authModal");
}

function switchAuthPanel(mode) {
  document.getElementById("authLoginPanel").classList.toggle("hidden", mode !== "login");
  document.getElementById("authRegisterPanel").classList.toggle("hidden", mode !== "register");
  document.getElementById("authForgotPanel").classList.toggle("hidden", mode !== "forgot");
}

function setLoginRoleTab(role) {
  state.loginRoleTab = role;
  document.querySelectorAll("[data-login-role]").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-login-role") === role);
  });
  const isAdmin = role === "admin";
  document.getElementById("loginCodeIdLabel").textContent = isAdmin
    ? state.lang === "en" ? "Admin ID" : "Mã Quản trị (Admin ID)"
    : state.lang === "en" ? "User ID" : "Mã Người dùng (User ID)";
  document.getElementById("loginCodeId").placeholder = isAdmin ? "ADM001" : "GP001";
  document.getElementById("openRegisterModeBtn").classList.toggle("hidden", isAdmin);

  const hint = document.getElementById("authRoleHint");
  if (hint) {
    hint.className = `auth-role-hint ${isAdmin ? "is-admin" : ""}`;
    hint.textContent = isAdmin ? t("roleHintAdmin") : t("roleHintUsers");
  }
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */

async function initApp() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }

  // Language switcher (VI | EN) — re-renders EVERY view cleanly!
  document.querySelectorAll("[data-lang-select]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.getAttribute("data-lang-select");
      localStorage.setItem("greenloop_lang", state.lang);
      applyI18n();
      renderAuthAndChrome();
      renderHomeAndJourneyAndRewardsAndImpact();
      if (state.activeView === "passport") renderMyPassportView();
      if (state.activeView === "actions" && state.greenActionsPayload) renderGreenActionsView(state.greenActionsPayload);
      if (state.activeView === "trails") {
        if (state.trailsSubView === "overview") loadTrailsForOverview();
        else if (state.trailsSubView === "explore") loadExploreTrails();
        else if (state.trailsSubView === "detail" && state.currentTrailPayload) renderTrailDetail(state.currentTrailPayload);
        else if (state.trailsSubView === "scan") loadQuickQrPresets();
      }
      if (state.activeView === "admin") loadAdminDashboard();
    });
  });

  // Mobile sidebar drawer
  document.getElementById("openSidebarBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  });
  document.getElementById("closeSidebarBtn").addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => navigateMain(btn.getAttribute("data-nav")));
  });

  const openScan = () => navigateMain("trails").then(() => switchTrailsSubView("scan"));
  document.getElementById("topbarScanQrBtn").addEventListener("click", openScan);
  document.getElementById("mobScanQrBtn").addEventListener("click", openScan);
  document.getElementById("actionsScanQrBtn").addEventListener("click", openScan);

  document.querySelectorAll("[data-trails-sub]").forEach((btn) => {
    btn.addEventListener("click", () => switchTrailsSubView(btn.getAttribute("data-trails-sub")));
  });

  // Live Camera Modal Controls
  document.getElementById("flipCameraBtn").addEventListener("click", () => {
    state.liveCamFacing = state.liveCamFacing === "environment" ? "user" : "environment";
    startLiveCameraStream();
  });
  document.getElementById("shutterCaptureBtn").addEventListener("click", captureFrameFromLiveCamera);
  document.getElementById("retakePhotoBtn").addEventListener("click", startLiveCameraStream);
  document.getElementById("submitCapturedPhotoBtn").addEventListener("click", async () => {
    if (!state.liveCamCapturedFile || !state.liveCamTarget) return;
    const btn = document.getElementById("submitCapturedPhotoBtn");
    try {
      btn.disabled = true;
      await submitProofFileToBackend(state.liveCamTarget, state.liveCamCapturedFile);
      closeModal("liveCameraModal");
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  // Impact Scope Tabs
  document.querySelectorAll("[data-impact-scope]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sc = btn.getAttribute("data-impact-scope");
      document.querySelectorAll("[data-impact-scope]").forEach((b) => b.classList.toggle("active", b === btn));
      document.getElementById("personalImpactPanel").classList.toggle("active", sc === "personal");
      document.getElementById("communityImpactPanel").classList.toggle("active", sc === "community");
    });
  });

  // Modals
  document.getElementById("openPassportQrBtn").addEventListener("click", () => openModal("passportModal"));
  document.getElementById("heroQrBtn").addEventListener("click", () => openModal("passportModal"));
  document.getElementById("openMapModalBtn").addEventListener("click", () => openModal("mapModal"));

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  // Password Eye Toggle
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.getAttribute("data-toggle-pw"));
      if (!input) return;
      const isHidden = input.type === "password";
      input.type = isHidden ? "text" : "password";
      btn.textContent = isHidden ? "🙈" : "👁️";
    });
  });

  // Auth Tabs & Forms
  document.querySelectorAll("[data-login-role]").forEach((btn) => {
    btn.addEventListener("click", () => setLoginRoleTab(btn.getAttribute("data-login-role")));
  });
  document.getElementById("openRegisterModeBtn").addEventListener("click", () => switchAuthPanel("register"));
  document.getElementById("openForgotPwBtn").addEventListener("click", () => {
    document.getElementById("forgotResetForm").classList.add("hidden");
    switchAuthPanel("forgot");
  });
  document.getElementById("backToLoginFromRegBtn").addEventListener("click", () => switchAuthPanel("login"));
  document.getElementById("backToLoginFromForgotBtn").addEventListener("click", () => switchAuthPanel("login"));

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: {
          role_tab: state.loginRoleTab,
          user_id: document.getElementById("loginCodeId").value.trim(),
          identifier: document.getElementById("loginIdentifier").value.trim(),
          password: document.getElementById("loginPassword").value
        }
      });
      await loadAppState();
      closeModal("authModal");
      showToast(`🌿 ${t("greetingPrefix")}, ${data.user.full_name}!`);
      if (state.pendingQrTokenAfterLogin && data.user.role === "participant") {
        const tok = state.pendingQrTokenAfterLogin;
        state.pendingQrTokenAfterLogin = null;
        return navigateMain("trails").then(() => switchTrailsSubView("scan", tok));
      }
      if (data.user.role === "admin") navigateMain("admin");
      else if (state.activeView === "passport") renderMyPassportView();
      else if (state.activeView === "actions") loadGreenActionsView();
      else if (state.currentTrailPayload?.trail) loadTrailDetail(state.currentTrailPayload.trail.slug);
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: {
          full_name: document.getElementById("regName").value.trim(),
          user_id: document.getElementById("regUserId").value.trim(),
          phone: document.getElementById("regPhone").value.trim(),
          email: document.getElementById("regEmail").value.trim(),
          password: document.getElementById("regPassword").value
        }
      });
      await loadAppState();
      closeModal("authModal");
      showToast(`🎉 ${t("greetingPrefix")}, ${data.user.full_name}! (${data.user.passport_id})`);
      if (state.pendingQrTokenAfterLogin) {
        const tok = state.pendingQrTokenAfterLogin;
        state.pendingQrTokenAfterLogin = null;
        return navigateMain("trails").then(() => switchTrailsSubView("scan", tok));
      }
      navigateMain("passport");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById("forgotSendOtpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("sendOtpSubmitBtn");
    try {
      btn.disabled = true;
      const res = await apiFetch("/api/auth/forgot-password", { method: "POST", body: { email: document.getElementById("forgotEmailInput").value.trim() } });
      showToast(res.message);
      document.getElementById("forgotResetForm").classList.remove("hidden");
    } catch (err) {
      showToast(err.message, true);
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById("forgotResetForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: {
          email: document.getElementById("forgotEmailInput").value.trim(),
          otp: document.getElementById("resetOtpInput").value.trim(),
          new_password: document.getElementById("resetNewPassword").value
        }
      });
      showToast(`✅ ${res.message}`);
      document.getElementById("loginIdentifier").value = document.getElementById("forgotEmailInput").value.trim();
      switchAuthPanel("login");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Explore Filters
  let debounce = null;
  document.getElementById("trailSearchInput").addEventListener("input", (e) => {
    state.filters.q = e.target.value.trim();
    clearTimeout(debounce);
    debounce = setTimeout(loadExploreTrails, 180);
  });
  document.querySelectorAll("[data-filter-group]").forEach((grp) => {
    const key = grp.getAttribute("data-filter-group");
    grp.querySelectorAll(".filter-chip").forEach((c) => {
      c.addEventListener("click", () => {
        state.filters[key] = c.getAttribute("data-value");
        grp.querySelectorAll(".filter-chip").forEach((x) => x.classList.toggle("active", x === c));
        loadExploreTrails();
      });
    });
  });
  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    state.filters = { q: "", difficulty: "All", duration: "All", type: "All" };
    document.getElementById("trailSearchInput").value = "";
    document.querySelectorAll("[data-filter-group]").forEach((grp) => {
      grp.querySelectorAll(".filter-chip").forEach((x) => x.classList.toggle("active", x.getAttribute("data-value") === "All"));
    });
    loadExploreTrails();
  });

  // Fullscreen Tracklog Controls
  document.getElementById("fsToggleLayerBtn").addEventListener("click", () => {
    if (!state.fsMap || !state.fsTileLayer) return;
    state.fsMap.removeLayer(state.fsTileLayer);
    if (state.fsLayerMode === "osm") {
      state.fsLayerMode = "topo";
      state.fsTileLayer = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", { maxZoom: 17 }).addTo(state.fsMap);
    } else {
      state.fsLayerMode = "osm";
      state.fsTileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(state.fsMap);
    }
  });
  document.getElementById("fsLocateMeBtn").addEventListener("click", () => {
    if (state.fsMap && state.fsUserMarker) state.fsMap.setView(state.fsUserMarker.getLatLng(), 16);
    else showToast("GPS...");
  });

  // STRICT QR SCANNER CONTROLS
  document.getElementById("startCameraScanBtn").addEventListener("click", startCameraScanner);
  document.getElementById("stopCameraScanBtn").addEventListener("click", stopCameraScanner);
  document.getElementById("scanRetryAfterErrorBtn").addEventListener("click", resetQrScanStage);

  document.getElementById("qrImageFileInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (typeof Html5Qrcode === "undefined") return showQrValidationError(t("qrNotFoundInImage"));
    try {
      const decoded = await new Html5Qrcode("qrReaderMount").scanFile(file, true);
      await handleQrTokenDetected(decoded);
    } catch (_err) {
      // Strictly reject non-QR images!
      showQrValidationError(t("qrNotFoundInImage"));
    }
  });

  document.getElementById("manualQrForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleQrTokenDetected(document.getElementById("manualQrTokenInput").value);
  });

  // Admin Tabs & Queue Filters
  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-admin-tab");
      document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".admin-panel").forEach((p) => p.classList.toggle("active", p.id === `admin-panel-${tab}`));
    });
  });
  document.querySelectorAll("[data-sub-filter]").forEach((c) => {
    c.addEventListener("click", () => {
      state.adminSubFilter = c.getAttribute("data-sub-filter");
      document.querySelectorAll("[data-sub-filter]").forEach((x) => x.classList.toggle("active", x === c));
      loadAdminDashboard();
    });
  });
  document.querySelectorAll("[data-sub-source]").forEach((c) => {
    c.addEventListener("click", () => {
      state.adminSubSource = c.getAttribute("data-sub-source");
      document.querySelectorAll("[data-sub-source]").forEach((x) => x.classList.toggle("active", x === c));
      loadAdminDashboard();
    });
  });

  // Admin Location Editor
  document.getElementById("openCreateTrailBtn").addEventListener("click", () => openTrailEditorModal(null));
  document.getElementById("trailEditorForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("editTrailId").value;
    const payload = {
      name: document.getElementById("editTrailName").value.trim(),
      location: document.getElementById("editTrailLocation").value.trim(),
      tagline: document.getElementById("editTrailTagline").value.trim(),
      difficulty: document.getElementById("editTrailDifficulty").value,
      distance_km: Number(document.getElementById("editTrailDistance").value),
      duration_text: document.getElementById("editTrailDurationText").value.trim(),
      duration_category: document.getElementById("editTrailDurationCat").value,
      elevation_gain_m: Number(document.getElementById("editTrailElevation").value),
      rating: Number(document.getElementById("editTrailRating").value),
      trail_types: document.getElementById("editTrailTypes").value.split(",").map((s) => s.trim()).filter(Boolean),
      cover_image_url: document.getElementById("editTrailCover").value.trim() || undefined,
      directions_guide: document.getElementById("editTrailDirections").value.trim(),
      description: document.getElementById("editTrailDescription").value.trim()
    };
    try {
      if (editId) await apiFetch(`/api/admin/trails/${editId}`, { method: "PUT", body: payload });
      else await apiFetch("/api/admin/trails", { method: "POST", body: payload });
      showToast("✅ OK");
      closeModal("trailEditorModal");
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Admin QR Generator
  document.getElementById("qrTypeSelect").addEventListener("change", (e) => {
    const val = e.target.value;
    document.getElementById("qrTrailSelectWrap").classList.toggle("hidden", val !== "trail_checkin" && val !== "trail_checkout");
    document.getElementById("qrActionSelectWrap").classList.toggle("hidden", val !== "action_checkin");
  });
  document.querySelectorAll("[data-placement-vi]").forEach((b) => {
    b.addEventListener("click", () => {
      document.getElementById("qrPlacementInput").value = state.lang === "en" ? b.getAttribute("data-placement-en") : b.getAttribute("data-placement-vi");
    });
  });
  document.getElementById("adminQrCreateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const type = document.getElementById("qrTypeSelect").value;
    const trail_id = type === "trail_checkin" || type === "trail_checkout" ? Number(document.getElementById("qrTrailSelect").value) : null;
    const action_id = type === "action_checkin" ? document.getElementById("qrActionSelect").value : null;
    const placement_note = document.getElementById("qrPlacementInput").value.trim();
    try {
      const res = await apiFetch("/api/admin/qr-codes", { method: "POST", body: { type, trail_id, action_id, placement_note } });
      renderQrPreviewCard(res.qr);
      showToast("✨ QR OK");
      await loadAdminDashboard();
    } catch (err) {
      showToast(err.message, true);
    }
  });
  document.getElementById("downloadQrPngBtn").addEventListener("click", downloadActiveQrPng);
  document.getElementById("downloadQrSvgBtn").addEventListener("click", downloadActiveQrSvg);
  document.getElementById("printQrBtn").addEventListener("click", () => window.print());

  // Initial Boot
  applyI18n();
  await loadAppState();

  const urlParams = new URLSearchParams(window.location.search);
  const scanToken = urlParams.get("token");
  const path = window.location.pathname;

  if (path.startsWith("/scan") || scanToken) {
    await navigateMain("trails");
    await switchTrailsSubView("scan", scanToken);
  } else if (path.startsWith("/trails/")) {
    await navigateMain("trails");
    await switchTrailsSubView("detail", path.replace("/trails/", "").split("/")[0]);
  } else if (path === "/passport") {
    await navigateMain("passport");
  } else if (path === "/actions") {
    await navigateMain("actions");
  } else if (path === "/explore") {
    await navigateMain("trails");
    await switchTrailsSubView("explore");
  } else if (path === "/admin") {
    await navigateMain("admin");
  } else {
    await navigateMain("home");
  }
}

document.addEventListener("DOMContentLoaded", initApp);
