import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { Provider } from "react-redux";
import { store } from "./redux/store";
import { ToastProvider } from "./context/ToastContext";
import { clearUser } from "./redux/userSlice";

let isRedirecting = false; // Biến cờ ngăn chặn việc gọi redirect nhiều lần đồng thời

const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const url = typeof args[0] === "string" ? args[0] : args[0]?.url || "";
  const response = await originalFetch(...args);

  // Chỉ miễn trừ các API auth public
  if (
    url.includes("/login") ||
    url.includes("/signup") ||
    url.includes("/verify-otp") ||
    url.includes("/auth/exchange")
  ) {
    return response;
  }

  if (response.status === 401) {
    // Nếu API khác đã kích hoạt chuyển hướng rồi -> giữ pending im lặng chờ reload
    if (isRedirecting) {
      return new Promise(() => { });
    }

    isRedirecting = true;

    let errMessage = "Phiên đăng nhập đã hết hạn. Đang chuyển hướng...";
    try {
      const data = await response.clone().json();
      if (data?.message && data.message !== "jwt expired") {
        errMessage = data.message;
      }
    } catch (_) {
      // Response 401 không phải JSON -> giữ thông báo mặc định
    }

    const msgDiv = document.createElement("div");
    msgDiv.className = "app-message app-message__err";
    msgDiv.textContent = errMessage;
    document.body.appendChild(msgDiv);

    // Dọn đồng bộ cả Redux lẫn localStorage
    store.dispatch(clearUser());

    setTimeout(() => {
      msgDiv.classList.add("fade-out");
    }, 2500);

    setTimeout(() => {
      isRedirecting = false;
      window.location.replace("/");
    }, 3000);

    // Giữ pending thay vì reject để service không rơi vào catch báo thêm "Lỗi kết nối server"
    return new Promise(() => { });
  }

  return response;
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </Provider>
  </React.StrictMode>
);

reportWebVitals();