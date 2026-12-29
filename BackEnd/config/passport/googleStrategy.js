const GoogleStrategy = require("passport-google-oauth20").Strategy;
const findOrCreateOAuthUser = require("../../utils/Auth/findOrCreateOAuthUser");

function createGoogleStrategy() {
    const backendUrl = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`)
        .trim()
        .replace(/\/+$/, "");

    return new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: `${backendUrl}/auth/google/callback`,
        },
        async (_accessToken, _refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;
                if (!email) {
                    return done(null, false, { message: "google_no_email" });
                }

                const isEmailVerified = profile._json?.email_verified !== false;
                const avatar = profile.photos?.[0]?.value || null;

                const user = await findOrCreateOAuthUser({
                    provider: "google",
                    providerId: profile.id,
                    email,
                    name: profile.displayName,
                    avatar,
                    isEmailVerified,
                });

                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        }
    );
}

module.exports = createGoogleStrategy;