const jwt = require("jsonwebtoken");
const UserModel = require("../../model/User.Model");
const { verifyOAuthTicket } = require("../../utils/Auth/oauthTicket");
const checkUserLoginAllowed = require("../../utils/Auth/checkUserLoginAllowed");
const upsertUserSession = require("../../utils/Auth/upsertUserSession");
const { completeTaskForUser } = require("../../utils/streakHelper");
const generateOTP = require("../../utils/generateOTP");
const sendEmail = require("../../utils/sendEmail");

// Hàm xử lý dữ liệu truyển về từ OAuth và lưu vào data như đăng nhập thường
exports.exchangeOAuthCode = async (req, res) => {
    try {
        const { code, deviceId } = req.body;

        if (!code) {
            return res.status(400).json({
                success: false,
                message: "Thiếu mã xác thực đăng nhập",
            });
        }

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: "Thiếu thông tin thiết bị",
            });
        }

        let decoded;
        try {
            decoded = verifyOAuthTicket(code);
        } catch {
            return res.status(401).json({
                success: false,
                message: "Phiên đăng nhập mạng xã hội đã hết hạn. Vui lòng thử lại.",
            });
        }

        // Không loại bỏ mật khẩu để FE biết được rằng tài khoản này thuộc kiểu đăng nhập nào mà lựa chọn cách xử lý cho phù hợp
        const user = await UserModel.findById(decoded.id)
            .select("-otp -otptype -otpExpires")
            .populate("friends", "name avatar")
            .populate("profile");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy người dùng",
            });
        }
        // Phải chuyển sang plain object (toObject) mới delete được field của Mongoose Document.
        // Xóa sạch password hash và OTP trước khi trả về để tuyệt đối không lộ dữ liệu nhạy cảm xuống localStorage!
        const userObj = user.toObject();
        delete userObj.password;
        delete userObj.otp;
        delete userObj.otptype;
        delete userObj.otpExpires;

        // Phải kiểm tra khóa/vô hiệu hóa ở đây (không thể bỏ qua khi login bằng GG/FB),
        // nếu không người bị ban có thể lách luật đăng nhập bằng Google/Facebook!
        const loginCheck = await checkUserLoginAllowed(user);
        if (!loginCheck.allowed) {
            return res.status(loginCheck.status).json(loginCheck.payload);
        }

        // Nếu tài khoản bật 2FA → gửi OTP y hệt LoginController
        if (user.twoFactorEnabled) {
            const otp = generateOTP();
            await UserModel.updateOne(
                { _id: user._id },
                {
                    $set: {
                        otp,
                        otptype: "2fa",
                        otpExpires: new Date(Date.now() + 5 * 60 * 1000),
                    },
                }
            );

            await sendEmail.sendEmail(
                user.email,
                "Mã xác thực 2 bước (2FA)",
                `Mã OTP đăng nhập của bạn là: ${otp}. Mã có hiệu lực trong 5 phút.`
            );

            return res.status(200).json({
                success: true,
                requires2FA: true,
                email: user.email,
                message: "Mã bảo mật đã được gửi đến email của bạn.",
            });
        }
        // Gắn deviceId vào trong JWT để middleware Authorization.js đối chiếu đúng phiên thiết bị này có bị thu hồi không
        const token = jwt.sign(
            { id: user._id, role: user.role, deviceId },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        await upsertUserSession({ userId: user._id, deviceId, req });

        // Task 4: Đăng nhập hôm nay (10 điểm)
        completeTaskForUser(user._id, 4).catch(() => { });

        return res.status(200).json({
            success: true,
            message: "Đăng nhập thành công!",
            user: userObj,
            token,
        });
    } catch (error) {
        console.error("Lỗi exchangeOAuthCode:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi kết nối server",
        });
    }
};