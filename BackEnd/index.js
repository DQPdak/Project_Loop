// Chỉ ép DNS Google khi đang chạy ở máy cá nhân (môi trường development)
if (process.env.NODE_ENV !== "production") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
  console.log(
    "🛠️ Đang chạy ở máy Local: Đã ép dùng Google DNS để chống lỗi mạng.",
  );
}

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connect_DB = require("./config/conect_DB");
const UserRoute = require("./routes/User.Routes");
const { connectCloudinary } = require("./config/Cloudinary");
const PostRoute = require("./routes/post.Routes");
const FriendRoute = require("./routes/Friend.Routes");
const ChatRoute = require("./routes/Chat.Routes");
const StreakRoute = require("./routes/Streak.Routes");
const SessionRoute = require("./routes/Session.Routes");
const NotificationRoute = require("./routes/Notification.Routes");
const AdminRoute = require("./routes/Admin.Routes");
const ShopRoute = require("./routes/Shop.Routes");
const EmojisRoute = require("./routes/Emoji.Routes")
const http = require("http"); // thêm http
const { initSocket } = require("./config/socker"); // sửa đường dẫn nếu cần
const { getIO, getOnlineUsers } = require("./config/socker");
const app = express();
// Render / Cloudflare Tunnel đứng làm reverse proxy trước Express.
// Không có dòng này, req.headers["x-forwarded-for"] và req.protocol không được Express tin tưởng.
app.set("trust proxy", 1);
app.set("trust proxy", 1);
const startMonthlyCron = require("./utils/monthlyCron");
// Nạp Passport đã đăng ký 2 strategy (nếu quên require file này sẽ báo lỗi không tìm thấy strategy)
const passport = require("./config/passport");
const AuthRoute = require("./routes/Auth.Routes");

// Lấy danh sách domain Frontend được phép gọi API (giống bên socker.js).
// Hỗ trợ cả khi chạy local (fallback localhost:3000) và khi chạy thật (đọc CLIENT_URL).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((url) => url.trim());
// Giới hạn CORS thay cho app.use(cors()) mở toàn bộ
app.use(
  cors({
    origin: allowedOrigins, // Chỉ domain trong danh sách mới gọi được API
    credentials: true, // Cho phép trình duyệt gửi kèm cookie / thông tin xác thực
  })
);

// Endpoint kiểm tra sức khỏe server (health check):
// - Trả về HTTP 200 kèm { ok: true } để Render và UptimeRobot biết backend đang hoạt động.
// - Không truy vấn MongoDB để phản hồi nhanh và nhẹ.
app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});
app.use(express.json());
// Gắn Passport vào vòng đời request của Express để route gọi được passport.authenticate(...)
app.use(passport.initialize());
// Tạo HTTP server từ Express
const server = http.createServer(app);

initSocket(server);

// Khởi động server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server đang chạy tại http://localhost:${PORT}`);
});

// Kết nối đến MongoDB
connect_DB();

// kết nối cloudinary
connectCloudinary();

// Bắt đầu cronjob
startMonthlyCron();

// Gắn các route vào server
app.use("/api/users", UserRoute);
app.use("/api/posts", PostRoute);
app.use("/api/friends", FriendRoute);
app.use("/api/chat", ChatRoute);
app.use("/api/streak", StreakRoute);
app.use("/api/session", SessionRoute);
app.use("/api/notification", NotificationRoute);
app.use("/api/admin", AdminRoute);
app.use("/api/shop", ShopRoute);
app.use("/api/emojis", EmojisRoute)
app.use("/auth", AuthRoute);
// Xuất io & onlineUsers để các controller (removeFriend, sendRequest, …) dùng
module.exports = { getIO, getOnlineUsers };
