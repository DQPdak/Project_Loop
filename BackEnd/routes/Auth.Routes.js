const express = require("express");
const router = express.Router();

const {
    startGoogleOAuth,
    startFacebookOAuth,
    handleOAuthCallback,
} = require("../middleware/oauthMiddleware");
const googleAuthController = require("../controller/auth/googleAuthController");
const facebookAuthController = require("../controller/auth/facebookAuthController");
const exchangeOAuthCodeController = require("../controller/auth/exchangeOAuthCodeController");

// Tách 2 bước (GET /callback -> POST /exchange) để:
// - Không lộ JWT 1 ngày lên thanh URL
// - Nhận thêm deviceId từ trình duyệt để tạo UserSection đúng chuẩn hệ thống

// Google OAuth
router.get("/google", startGoogleOAuth);
router.get(
    "/google/callback",
    handleOAuthCallback("google"),
    googleAuthController.googleCallback
);

// Facebook OAuth
router.get("/facebook", startFacebookOAuth);
router.get(
    "/facebook/callback",
    handleOAuthCallback("facebook"),
    facebookAuthController.facebookCallback
);

// Dùng POST (không dùng GET) vì gửi code + deviceId trong body sẽ không lưu vào server URL log / Referer
router.post("/exchange", exchangeOAuthCodeController.exchangeOAuthCode);

module.exports = router;