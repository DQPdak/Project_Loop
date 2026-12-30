const passport = require("../config/passport");
const { buildOAuthErrorRedirect } = require("../utils/Auth/oauthRedirect");

// Danh sách bot quét link preview
// Trong thực tế, bot của chính Meta tự Get vào URL callback trước trình duyệt 1.5s và tiêu thụ mất code dùng 1 lần
// Khi google tới sau facebook thì sẽ nhận được thống báo "This authorization code has been used" (subcode 36009).
const OAUTH_BOT_UA_REGEX =
    /facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|twitterbot|slackbot|discordbot|telegrambot|linkedinbot|whatsapp|googlebot|bingbot|duckduckbot/i;

// Khởi động đăng nhập google (chỉ là redirect sang trang accounts.google.com)
const startGoogleOAuth = passport.authenticate("google", {
    // scope quy định các thông tin mà LOOP muốn xin truy cập từ google
    scope: ["profile", "email"],
    // Ép box đăng nhập của google luôn hiển thị danh sách các tài khoản google đã đăng nhập trên trình duyệt
    prompt: "select_account",
    //  Vô hiệu hóa cơ chế quản lý phiên đăng nhập bằng Session/Cookie mặc định của Passport.Tắt cookie session của Passport vì LOOP xác thực bằng JWT (stateless)
    session: false,
});

// tương tự như google 
const startFacebookOAuth = passport.authenticate("facebook", {
    scope: ["email", "public_profile"],
    session: false,
});

// Lọc bỏ các request không phải người thật bấm trước khi chạm vào mã code 1 lần
function shouldIgnoreOAuthCallback(req) {
    // Express tự cho phép route GET xử lý cả HEAD; bot kiểm tra link thường gửi HEAD trước
    if (req.method === "HEAD") return true;

    // Chặn bot quét link preview (đặc biệt facebookexternahit)
    const userAgent = req.headers["user-agent"] || "";
    if (OAUTH_BOT_UA_REGEX.test(userAgent)) return true;

    // Một số trình duyệt tự tải trước (prefetch) URL nền -> nếu đề chạy Passport ngay sẽ làm cháy mã code trước khi user mở
    const purpose = String(
        req.headers["purpose"] || req.headers["sec-purpose"] || ""
    ).toLowerCase();
    if (purpose.includes("prefetch")) return true;

    return false;
}


// Dùng wrapper middleware thay vì viết thằng trong router để đường dẫn không rối
function handleOAuthCallback(provider) {
    return (req, res, next) => {
        // Chặn bot quét link (vd: facebookexternalhit) và prefetch làm mất mã code 1 lần
        // nếu shouldIgnoreOAuthCallback trả về true thì phải chặn trước để bot dừng lại mà không tiêu code
        if (shouldIgnoreOAuthCallback(req)) {
            return res.status(204).end();
        }
        // Chặn việc cache lưu lại URL chứa code cũ để giảm lỗi dùng lại code khi bấm back
        res.set("Cache-Control", "no-store");

        // Dùng custom callback "(err, user, info)" thay vì failureRedirect mặc định vì:
        // 1. Có thể phân biệt lỗi hệ thống (oauth_failed) với lỗi người dùng (facebook_no_email / oauth_cancelled)
        // 2. Có thể log stack trace thật lên Render Logs để debug
        // 3. Không bị phụ thuộc đường dẫn cố định khi đổi giữa localhost và Vercel
        passport.authenticate(provider, { session: false }, (err, user, info) => {
            if (err) {
                console.error(`Lỗi xác thực ${provider}:`, err);
                return res.redirect(buildOAuthErrorRedirect("oauth_failed"));
            }

            if (!user) {
                const reason = info?.message || "oauth_cancelled";
                return res.redirect(buildOAuthErrorRedirect(reason));
            }
            // Gán thủ công req.user vì dùng custom callback Passport sẽ không tự gán giúp
            req.user = user;
            return next();
        })(req, res, next); // Bắt buộc tự gọi hàm trả về của passport.authenticate 
                            // hàm passport.authenticate mặc định sẽ trả về 1 hàm xacthuc nếu không có dòng (req, res, next) thì hàm xacthuc sẽ không được chạy
                            // (req, res, next) có nghĩa là hàm xacthuc sẽ tự chạy với 3 giá trị đầu vào là req, res và next
    };
}

module.exports = {
    startGoogleOAuth,
    startFacebookOAuth,
    handleOAuthCallback,
};