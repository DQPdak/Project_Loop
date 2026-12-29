import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUser, setNotiSettings } from "../../redux/userSlice";
import { exchangeOAuthCode } from "../../services/Auth/exchangeOAuthCode";
import { getOAuthErrorMessage } from "../../services/Auth/oauthErrorMessages";
import { getSettingsSounds } from "../../services/notifications/getNotiSettings";
import { useToast } from "../../context/ToastContext";
import Loading from "../../component/Loading/Loading";

function OAuthCallbackPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const toast = useToast();
    const hasProcessedRef = useRef(false); // Chặn chạy 2 lần do React.StrictMode

    useEffect(() => {
        if (hasProcessedRef.current) return;
        hasProcessedRef.current = true;

        const code = searchParams.get("code");
        const errorCode = searchParams.get("error");

        const processOAuth = async () => {
            if (errorCode) {
                toast.error(getOAuthErrorMessage(errorCode));
                navigate("/", { replace: true });
                return;
            }

            if (!code) {
                toast.error("Thiếu mã xác thực từ nhà cung cấp đăng nhập.");
                navigate("/", { replace: true });
                return;
            }

            const data = await exchangeOAuthCode(code);

            if (!data.success) {
                toast.error(data.message || "Đăng nhập thất bại.");
                navigate("/", { replace: true });
                return;
            }

            if (data.requires2FA) {
                toast.success(data.message || "Vui lòng nhập mã OTP 2FA.");
                navigate("/otp", {
                    replace: true,
                    state: { email: data.email, type: "2fa" },
                });
                return;
            }

            dispatch(setUser({ user: data.user, token: data.token }));
            localStorage.setItem(
                "userData",
                JSON.stringify({ user: data.user, token: data.token })
            );
            localStorage.setItem("token", data.token);

            try {
                const notiRes = await getSettingsSounds();
                if (notiRes.success && notiRes.data) {
                    dispatch(setNotiSettings(notiRes.data));
                }
            } catch (error) {
                console.error("Lỗi lấy cài đặt âm thanh khi đăng nhập OAuth:", error);
            }

            toast.success(data.message || "Đăng nhập thành công!");
            navigate(data.user.role === "admin" ? "/admin" : "/home", {
                replace: true,
            });
        };

        processOAuth();
    }, [searchParams, navigate, dispatch, toast]);

    return <Loading size="large" fullScreen text="Đang hoàn tất đăng nhập..." />;
}

export default OAuthCallbackPage;