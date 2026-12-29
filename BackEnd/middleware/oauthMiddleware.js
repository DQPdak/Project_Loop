const passport = require("../config/passport");
const { buildOAuthErrorRedirect } = require("../utils/Auth/oauthRedirect");

const OAUTH_BOT_UA_REGEX =
    /facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|twitterbot|slackbot|discordbot|telegrambot|linkedinbot|whatsapp|googlebot|bingbot|duckduckbot/i;

const startGoogleOAuth = passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account",
    session: false,
});

const startFacebookOAuth = passport.authenticate("facebook", {
    scope: ["email", "public_profile"],
    session: false,
});

function shouldIgnoreOAuthCallback(req) {
    if (req.method === "HEAD") return true;

    const userAgent = req.headers["user-agent"] || "";
    if (OAUTH_BOT_UA_REGEX.test(userAgent)) return true;

    const purpose = String(
        req.headers["purpose"] || req.headers["sec-purpose"] || ""
    ).toLowerCase();
    if (purpose.includes("prefetch")) return true;

    return false;
}

function handleOAuthCallback(provider) {
    return (req, res, next) => {
        // Chặn bot quét link (vd: facebookexternalhit) và prefetch làm mất mã code 1 lần
        if (shouldIgnoreOAuthCallback(req)) {
            return res.status(204).end();
        }

        res.set("Cache-Control", "no-store");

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