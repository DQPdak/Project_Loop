import { io } from "socket.io-client";

// Lấy URL backend gốc (bỏ đuôi /api nếu dùng chung REACT_APP_API_URL)
const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL ||
  (process.env.REACT_APP_API_URL
    ? process.env.REACT_APP_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3001");

const socket = io(SOCKET_URL, {
  transports: ["websocket", "polling"], // thêm polling để ổn định hơn qua proxy cloud
});

socket.on("connect", () => { });
socket.on("connect_error", (err) => {
  console.error("❌ Socket error:", err.message);
});

export default socket;