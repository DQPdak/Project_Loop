const jwt = require("jsonwebtoken");

const OAUTH_TICKET_PURPOSE = "oauth_exchange";

/**
 * Tạo ticket ngắn hạn (2 phút) để truyền qua URL thay vì để lộ JWT đăng nhập 1 ngày
 */
function signOAuthTicket(userId) {
    return jwt.sign(
        { id: userId.toString(), purpose: OAUTH_TICKET_PURPOSE },
        process.env.JWT_SECRET,
        { expiresIn: "2m" }
    );
}

/**
 * Xác thực ticket từ FE gửi lên ở bước POST /auth/exchange
 */
function verifyOAuthTicket(code) {
    const decoded = jwt.verify(code, process.env.JWT_SECRET);
    if (decoded.purpose !== OAUTH_TICKET_PURPOSE || !decoded.id) {
        throw new Error("Invalid OAuth ticket");
    }
    return decoded;
}

module.exports = { signOAuthTicket, verifyOAuthTicket };