import FingerprintJS from "@fingerprintjs/fingerprintjs";

const CACHE_KEY = "deviceId";

/**
 * Lấy deviceId ổn định theo trình duyệt (dùng FingerprintJS + cache localStorage).
 */
export async function getDeviceId() {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) return cached;

    const fp = await FingerprintJS.load();
    const result = await fp.get();
    const deviceId = result.visitorId;

    localStorage.setItem(CACHE_KEY, deviceId);
    return deviceId;
}