import { OAUTH_BASE_URL } from "./oauthConfig";
import { getDeviceId } from "../../utils/getDeviceId";

export async function exchangeOAuthCode(code) {
  try {
    const deviceId = await getDeviceId();

    const res = await fetch(`${OAUTH_BASE_URL}/exchange`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code, deviceId }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: data.message || "Đăng nhập mạng xã hội thất bại",
        isDeactivated: data.isDeactivated || false,
        hasPassword: data.hasPassword,
        email: data.email || null,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: "Lỗi kết nối server",
      error,
    };
  }
}