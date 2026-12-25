import { io } from "socket.io-client";

// Xác định URL backend cho Socket.IO theo thứ tự ưu tiên:
// 1. REACT_APP_SOCKET_URL (ví dụ: https://project-loop-2vjw.onrender.com)
// 2. Nếu không set riêng, tự lấy REACT_APP_API_URL và cắt bỏ phần đuôi "/api"
//    (vì Socket.IO kết nối vào gốc server, không phải /api)
// 3. Cuối cùng mới fallback về http://localhost:3001 khi chạy dev ở máy cá nhân
const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL ||
  (process.env.REACT_APP_API_URL
    ? process.env.REACT_APP_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3001");

const socket = io(SOCKET_URL, {
  // Ưu tiên WebSocket cho tốc độ realtime nhanh nhất,
  // nhưng thêm "polling" để dự phòng nếu mạng/proxy chặn WebSocket lúc mới kết nối
  transports: ["websocket", "polling"], // thêm polling để ổn định hơn qua proxy cloud
});

socket.on("connect", () => { });
socket.on("connect_error", (err) => {
  console.error("❌ Socket error:", err.message);
});

export default socket;