import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearUser } from "../../redux/userSlice";

// Đọc dữ liệu bên trong JWT (token) ngay ở phía trình duyệt
function parseJwtPayload(token) {
  try {
    // Tách token thành 3(hearder.Payload.Signature) phần nếu không đủ token không hợp lệ
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // đổi phần Payload về chuẩn base64
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    // Kiểm tra và bù vào để chuẩn yêu cầu độ dài
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    // giải mã thành chuỗi json để lất thông tin
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}
// tính thời gian còn sống của token
function getTokenRemainingMs(token) {
  if (!token) return 0;
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return 0;
  return payload.exp * 1000 - Date.now();
}

function AuthRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.user);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const publicRoutes = ["/", "/otp", "/forget-password", "/reset-password", "/oauth-callback",];
    const isPublicRoute = publicRoutes.includes(location.pathname);

    const remainingMs = getTokenRemainingMs(token);
    const isExpiredOrInvalid = Boolean(token) && remainingMs <= 0;

    // Token đã hết hạn hoặc bị hỏng trong localStorage -> dọn sạch và về login
    if (isExpiredOrInvalid) {
      dispatch(clearUser());
      if (!isPublicRoute) {
        navigate("/", { replace: true });
      }
      return;
    }

    // KỊCH BẢN 1: Không có token nhưng cố vào trang nội bộ
    if (!token && !isPublicRoute) {
      navigate("/", { replace: true });
      return;
    }

    // KỊCH BẢN 2: Còn token hợp lệ mà vào trang public
    if (token && isPublicRoute && currentUser) {
      if (currentUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/home", { replace: true });
      }
      return;
    }

    // KỊCH BẢN 3: Phân tách route admin / user
    if (token && currentUser) {
      const isAdminRoute = location.pathname.startsWith("/admin");
      if (currentUser.role === "admin" && !isAdminRoute) {
        navigate("/admin", { replace: true });
      } else if (currentUser.role !== "admin" && isAdminRoute) {
        navigate("/home", { replace: true });
      }
    }

    // Hẹn giờ tự logout khi đang treo tab tới lúc hết hạn (giới hạn max 32-bit của setTimeout)
    if (token && remainingMs > 0 && remainingMs <= 2147483647) {
      const timer = setTimeout(() => {
        dispatch(clearUser());
        window.location.replace("/");
      }, remainingMs);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, navigate, dispatch, currentUser]);

  return null;
}

export default AuthRedirect;