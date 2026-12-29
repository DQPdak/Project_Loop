const UAParser = require("ua-parser-js");
const UserSessionModel = require("../../model/UserSession.Model");
const getLocationFromIP = require("./getLocationFromIP");

/**
 * Tạo mới hoặc kích hoạt lại UserSession theo (userId, deviceId)
 */
async function upsertUserSession({ userId, deviceId, req }) {
    if (!deviceId) return;

    const parser = new UAParser(req.headers["user-agent"]);
    const result = parser.getResult();
    const browserName = `${result.browser.name || "Unknown"} ${result.browser.version || ""}`.trim();
    const deviceName = `${result.os.name || "Unknown"} ${result.os.version || ""}`.trim();

    const ipAddress =
        req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
        req.socket.remoteAddress ||
        "";

    const location = await getLocationFromIP(ipAddress);

    await UserSessionModel.findOneAndUpdate(
        { userId, deviceId },
        {
            $set: {
                deviceName,
                browserName,
                ipAddress,
                location,
                isActive: true,
                lastActiveAt: new Date(),
            },
        },
        { upsert: true, new: true }
    );
}

module.exports = upsertUserSession;