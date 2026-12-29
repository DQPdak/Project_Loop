import { OAUTH_BASE_URL } from "./oauthConfig";

export function redirectToFacebookLogin() {
    window.location.href = `${OAUTH_BASE_URL}/facebook`;
}