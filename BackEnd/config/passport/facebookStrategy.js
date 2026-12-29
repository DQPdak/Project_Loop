const FacebookStrategy = require("passport-facebook").Strategy;
const findOrCreateOAuthUser = require("../../utils/Auth/findOrCreateOAuthUser");

function createFacebookStrategy() {
    const backendUrl = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`)
        .trim()
        .replace(/\/+$/, "");

    return new FacebookStrategy(
        {
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: `${backendUrl}/auth/facebook/callback`,
            graphAPIVersion: "v25.0",
            profileFields: ["id", "displayName", "emails", "photos"],
            enableProof: true,
        },
        async (_accessToken, _refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;
                if (!email) {
                    return done(null, false, { message: "facebook_no_email" });
                }

                const avatar = profile.photos?.[0]?.value || null;

                const user = await findOrCreateOAuthUser({
                    provider: "facebook",
                    providerId: profile.id,
                    email,
                    name: profile.displayName,
                    avatar,
                    isEmailVerified: true,
                });

                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        }
    );
}

module.exports = createFacebookStrategy;