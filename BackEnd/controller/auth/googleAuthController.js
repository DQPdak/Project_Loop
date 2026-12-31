const { signOAuthTicket } = require("../../utils/Auth/oauthTicket");
const {
    buildOAuthSuccessRedirect,
    buildOAuthErrorRedirect,
} = require("../../utils/Auth/oauthRedirect");
// Tách riêng controller Google để sau này nếu cần logic riêng (vd: log analytics, lưu cờ Google)
// sẽ không đụng chạm code của Facebook.
exports.googleCallback = (req, res) => {
    try {
        // Chỉ phát "vé tạm" 2 phút (không phát JWT 1 ngày) vì ngay sau đây phải nhét nó vào query string URL.
        // Ở bước tiếp theo FE sẽ gửi vé này + deviceId lên POST /auth/exchange để đổi JWT thật
        const code = signOAuthTicket(req.user._id);
        return res.redirect(buildOAuthSuccessRedirect(code));
    } catch (error) {
        // Tránh treo trang trắng nếu ký JWT lỗi (vd: quên đặt JWT_SECRET trong .env)
        console.error("Lỗi googleCallback:", error);
        return res.redirect(buildOAuthErrorRedirect("oauth_failed"));
    }
};