const { signOAuthTicket } = require("../../utils/Auth/oauthTicket");
const {
    buildOAuthSuccessRedirect,
    buildOAuthErrorRedirect,
} = require("../../utils/Auth/oauthRedirect");

exports.googleCallback = (req, res) => {
    try {
        const code = signOAuthTicket(req.user._id);
        return res.redirect(buildOAuthSuccessRedirect(code));
    } catch (error) {
        console.error("Lỗi googleCallback:", error);
        return res.redirect(buildOAuthErrorRedirect("oauth_failed"));
    }
};