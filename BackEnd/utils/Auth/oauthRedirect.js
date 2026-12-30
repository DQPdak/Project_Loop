// Tại sao phải tách FRONTEND_URL riêng thay vì dùng thẳng CLIENT_URL?
// Vì CLIENT_URL trong dự án cho phép liệt kê NHIỀU domain để cấu hình CORS (vd: "http://localhost:3000,https://...vercel.app"),
// còn redirect của trình duyệt CHỈ được trỏ về ĐÚNG 1 địa chỉ duy nhất!
function getFrontendBaseUrl() {
    if (process.env.FRONTEND_URL) {
        return process.env.FRONTEND_URL.trim().replace(/\/+$/, "");
    }

    const firstOrigin = (process.env.CLIENT_URL || "http://localhost:3000")
        .split(",")[0]
        .trim();

    return firstOrigin.replace(/\/+$/, "");
}

// Dùng URLSearchParams để tự encode ký tự đặc biệt (dấu ".", "_", "-", "=", "&") an toàn trong query string
function buildOAuthSuccessRedirect(code) {
    const params = new URLSearchParams({ code });
    return `${getFrontendBaseUrl()}/oauth-callback?${params.toString()}`;
}

function buildOAuthErrorRedirect(errorCode) {
    const params = new URLSearchParams({ error: errorCode });
    return `${getFrontendBaseUrl()}/oauth-callback?${params.toString()}`;
}

module.exports = {
    getFrontendBaseUrl,
    buildOAuthSuccessRedirect,
    buildOAuthErrorRedirect,
};