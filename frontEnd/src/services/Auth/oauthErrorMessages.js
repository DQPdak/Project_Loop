const OAUTH_ERROR_MAP = {
    google_no_email:
        "Không lấy được email từ tài khoản Google. Vui lòng thử tài khoản khác.",
    facebook_no_email:
        "Tài khoản Facebook của bạn không có email hoặc chưa cấp quyền email. Vui lòng dùng Google hoặc đăng ký bằng email.",
    oauth_cancelled: "Bạn đã hủy đăng nhập.",
    oauth_failed: "Đăng nhập bằng mạng xã hội thất bại. Vui lòng thử lại.",
};

export function getOAuthErrorMessage(errorCode) {
    return (
        OAUTH_ERROR_MAP[errorCode] ||
        "Đăng nhập bằng mạng xã hội thất bại. Vui lòng thử lại."
    );
}