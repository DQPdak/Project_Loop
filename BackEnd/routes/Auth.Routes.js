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

// Đổi ticket OAuth ngắn hạn + deviceId lấy JWT thật & tạo UserSession
router.post("/exchange", exchangeOAuthCodeController.exchangeOAuthCode);

module.exports = router;