// Passport hoàn toàn không tự biết được quy trình OAuth của google nên ta cần sử dụng class Strategy của google để dạy Passport:
// + Cách tạo URL đăng nhập
// + Cách đổi code lấy token
// + Cách đọc profile trả về từ Google
const GoogleStrategy = require("passport-google-oauth20").Strategy;
// Utills này có tác dụng tìm các tài khoản được đăng nhập bằng google / facebook nếu đã được tạo.
// Nếu đăng ký thường thì đã dùng email trong google hoặc facebook thì liên kết nó với cách OAuth của google hoặc facebook
// Nếu chưa có tài khoản thì tạo mới và lưu vào database
const findOrCreateOAuthUser = require("../../utils/Auth/findOrCreateOAuthUser");

function createGoogleStrategy() {
    // backendUrl là biến dùng để định dạng lại đường link chuẩn của backend để phục vụ cho quá trình google URL tạo đăng nhập
    // Dùng biến trong .env thay vì gõ cứng vì khi deploy ta sẽ chạy bằng domain còn khi test ta sẽ chạy bằng local
    // Dùng hàm trim() để cắt bỏ khoản trống đầu cuối tránh trường hợp bị thừ khoảng trắng ví dụ: http://localhost:3001 /auth/google/callback
    // Dùng replace() để cắt bỏ đi dấu / cuối đường dẫn tránh trường hợp http://localhost:3001//auth/google/callback
    // Vì đường dẫn chỉ cần lệch 1 ký tự là sẽ sai ngay
    const backendUrl = (process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`)
        .trim()
        .replace(/\/+$/, "");

    // Phải khởi tạo 1 đối tượng GoogleStrategy mới để lưu cấu hình riêng dành cho app LOOP
    return new GoogleStrategy(
        {
            // Client ID: là mã định danh công khai của LOOP trên Google Cloud Console.
            // Giúp Google biết hiển thị thông tin của app và đối chiếu trên hộp thoại đăng nhập của google
            // Nếu thiểu hoặc sai Google sẽ báo lỗi invalid_client / deleted_client
            clientID: process.env.GOOGLE_CLIENT_ID,

            // Client Secret: Là khóa bí mật giữa BE và google không được hiển thị trên FE
            // Dùng ở bước server-to-server khi BE đổi mã code lấy access token, 
            // Chứng minh request thật sự phát ra từ server LOOP chứ không phải kẻ khác mạo danh clientID
            // Thiếu hoặc sai sẽ báo lỗi invalid_client lúc đổi code
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,

            // callbackURL: là địa chỉ backend mà google dẫn về đăng nhập với google thành công.
            // Sau khi đăng nhập thành công google sẽ trả về mã code đăng nhập đồng thời gọi API mà callbackURL đang gọi
            // Nếu đường dẫn này sai google sẽ không gọi được API dẫn đến không thể lấy được token cho App
            callbackURL: `${backendUrl}/auth/google/callback`,
        },

        // Hàm xác thực callback: Passport sau khi đã đổi code lấy token và lấy xong profile google sẽ tự động gọi hàm này
        // Mục đích của hàm này là kiểm tra xem tài khoản đăng nhập này là tài khoản nào trong database.
        // _accessToken và _refreshToken hoàn toàn bị bỏ qua vì LOOP tự dùng JWT riêng không cần gọi API Google để lấy
        async (_accessToken, _refreshToken, profile, done) => {
            try {
                // Vì Loop đăng nhập hay đăng ký tài khoản đều dựa vào email chứ không phải tên đăng nhập vì vậy mặc định phải lấy email từ profile mà google trả về để lưu vào database
                const email = profile.emails?.[0]?.value;
                if (!email) {
                    // done(null,false,info) nghĩa là không phải lỗi do server mà là từ chối đăng nhập có lý do
                    // Middleware sẽ đọc info.message để hiện toast tiếng việt tương ứng cho người dùng
                    return done(null, false, { message: "google_no_email" });
                }
                // Kiểm tra xem email của google đã được xác thực chưa tránh trường hợp liên kết nhầm email chưa xác thực
                const isEmailVerified = profile._json?.email_verified !== false;
                const avatar = profile.photos?.[0]?.value || null;

                // Sau đó dùng findOrCreateOAuthUser để kiểm tra xem profile trả
                // + Nếu đã có tài khoản thì trả về user
                // + Nếu email đã được dùng mà chưa liên kết thì liên kết
                // + Nếu chưa có tài khoản thì tạo tài khoản
                const user = await findOrCreateOAuthUser({
                    provider: "google",
                    providerId: profile.id, // ID bất biến của google dùng để liên kết tài khoản
                    email,
                    name: profile.displayName,
                    avatar,
                    isEmailVerified,
                });

                // done(null, user) báo cho Passport xác thực thành công và đưa user cho middleware để gắn vào req.user
                return done(null, user);
            } catch (error) {
                
                // done(error, null) báo lỗi kỹ thuật (vd: mất kết nối MongoDB) để middleware log và redirect oauth_failed
                return done(error, null);
            }
        }
    );
}

module.exports = createGoogleStrategy;