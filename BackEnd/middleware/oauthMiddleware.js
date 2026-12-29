const passport = require("../config/passport");
const { buildOAuthErrorRedirect } = require("../utils/Auth/oauthRedirect");

const startGoogleOAuth = passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
    session: false,
});

const startFacebookOAuth = passport.authenticate("facebook", {
    scope: ["email", "public_profile"],
    session: false,
});

function handleOAuthCallback(provider) {
    return (req, res, next) => {
        passport.authenticate(provider, { session: false }, (err, user, info) => {
            if (err) {
                console.error(`Lỗi xác thực ${provider}:`, err);
                return res.redirect(buildOAuthErrorRedirect("oauth_failed"));
            }

            if (!user) {
                const reason = info?.message || "oauth_cancelled";
                return res.redirect(buildOAuthErrorRedirect(reason));
            }

            req.user = user;
            return next();
        })(req, res, next);
    };
}

module.exports = {
    startGoogleOAuth,
    startFacebookOAuth,
    handleOAuthCallback,
};