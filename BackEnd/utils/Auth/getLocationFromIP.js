/**
 * Lấy vị trí địa lý từ IP thông qua ip-api.com
 * @param {string} ip
 * @returns {Promise<string>}
 */
async function getLocationFromIP(ip) {
    if (!ip || ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1") {
        return "Localhost (Đang phát triển)";
    }

    try {
        const res = await fetch(
            `http://ip-api.com/json/${ip}?fields=status,city,regionName,country&lang=vi`,
            { signal: AbortSignal.timeout(3000) }
        );
        const geo = await res.json();
        if (geo.status === "success") {
            return `${geo.city || geo.regionName || "Unknown City"}, ${geo.country}`;
        }
        return "Không xác định";
    } catch {
        return "Không xác định";
    }
}

module.exports = getLocationFromIP;