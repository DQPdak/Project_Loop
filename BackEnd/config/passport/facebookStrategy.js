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
            // Bắt buộc chỉ định vì thư viện passport-facebook cũ (từ 2019) mặc định gọi Graph API v3.2 đã lỗi thời;
            // ghim v25.0 giúp tránh bị Facebook đổi hành vi ngầm khi fallback version
            graphAPIVersion: "v25.0",
            // Bắt buộc phải khai báo vì khác với google facebook chỉ trả về id và name nếu thiếu emails và photo database sẽ lưu thiếu thông tin và sẽ lỗi vì email không được null
            profileFields: ["id", "displayName", "emails", "photos"],
            // Bật ký HMAC-SHA256 (appsecret_proof) gửi kèm access_token khi gọi /me.
            // Giúp chứng minh kể cả token bị rò rỉ cũng không ai gọi Graph API thay mặt server LOOP được.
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
                    isEmailVerified: true, // Meta chỉ trả trường email nếu email đó đã xác thực trên Facebook
                });

                return done(null, user);
            } catch (error) {
                return done(error, null);
            }
        }
    );
}

module.exports = createFacebookStrategy;