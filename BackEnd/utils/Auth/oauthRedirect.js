function getFrontendBaseUrl() {
    if (process.env.FRONTEND_URL) {
        return process.env.FRONTEND_URL.trim().replace(/\/+$/, "");
    }

    const firstOrigin = (process.env.CLIENT_URL || "http://localhost:3000")
        .split(",")[0]
        .trim();

    return firstOrigin.replace(/\/+$/, "");
}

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