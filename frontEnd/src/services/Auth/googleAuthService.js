import { OAUTH_BASE_URL } from "./oauthConfig";

export function redirectToGoogleLogin() {
    window.location.href = `${OAUTH_BASE_URL}/google`;
}