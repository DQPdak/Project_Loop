export const OAUTH_BASE_URL = (
    process.env.REACT_APP_API_URL_google_facebook ||
    (process.env.REACT_APP_API_URL
        ? process.env.REACT_APP_API_URL.replace(/\/api\/?$/, "/auth")
        : "http://localhost:3001/auth")
).replace(/\/+$/, "");