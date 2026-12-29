const UserModel = require("../../model/User.Model");

/**
 * Tìm user theo providerId, nếu chưa có thì liên kết theo email (khi email đã được xác thực),
 * nếu vẫn chưa có thì tạo user mới.
 */
async function findOrCreateOAuthUser({
    provider,
    providerId,
    email,
    name,
    avatar,
    isEmailVerified = true,
}) {
    const providerField = provider === "google" ? "googleId" : "facebookId";

    // 1. Tìm theo ID của Google/Facebook
    let user = await UserModel.findOne({ [providerField]: providerId });
    if (user) return user;

    // 2. Nếu chưa liên kết providerId, kiểm tra theo email
    const normalizedEmail = email.trim().toLowerCase();
    user = await UserModel.findOne({ email: normalizedEmail });

    if (user) {
        user[providerField] = providerId;
        if (!user.isVerified && isEmailVerified) {
            user.isVerified = true;
        }
        await user.save();
        return user;
    }

    // 3. Tạo user mới (pre-save hook sẽ tự sinh friendCode)
    const newUser = new UserModel({
        name: name?.trim() || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        ...(avatar ? { avatar } : {}),
        [providerField]: providerId,
        authProvider: provider,
        isVerified: true,
    });

    await newUser.save();
    return newUser;
}

module.exports = findOrCreateOAuthUser;