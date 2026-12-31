const UserPenalty = require("../../model/UserPenalty.Model");

const REASON_MAP = {
  spam: "Spam / Tin rác",
  harassment: "Quấy rối / Bắt nạt",
  hate_speech: "Ngôn từ thù ghét",
  inappropriate_content: "Nội dung phản cảm",
  other: "Lý do khác",
};

/**
 * Kiểm tra user có bị vô hiệu hóa hoặc đang bị khóa bởi UserPenalty hay không.
 * Trả về { allowed: true } hoặc { allowed: false, status, payload }.
 */
async function checkUserLoginAllowed(user) {
  // Kiểm tra vô hiệu hóa trước: tài khoản đã xóa mềm không được cấp JWT mới
  if (user.isdelete) {
    return {
      allowed: false,
      status: 403,
      payload: {
        success: false,
        isDeactivated: true,
        email: user.email,
        // Báo thêm hasPassword để FE biết user này có thể khôi phục bằng mật khẩu cũ hay chỉ có OAuth
        hasPassword: Boolean(user.password),
        message:
          "Tài khoản của bạn đã bị vô hiệu hóa. Bạn có muốn khôi phục lại không?",
      },
    };
  }
  // Kiểm tra hình phạt đang hiệu lực trong bảng UserPenalty
  const penalty = await UserPenalty.findOne({ user: user._id });
  // Chỉ chặn nếu bị khóa vĩnh viễn HOẶC thời hạn khóa chưa trôi qua (đã hết hạn thì tự cho đăng nhập lại)
  if (penalty && penalty.penaltyLevel > 0) {
    const now = new Date();
    if (
      penalty.isPendingPermanent ||
      (penalty.banUntil && now < penalty.banUntil)
    ) {
      const latestHistory =
        penalty.history && penalty.history.length > 0
          ? penalty.history[penalty.history.length - 1]
          : null;

      let reasonText = "Vi phạm tiêu chuẩn cộng đồng";
      if (latestHistory?.reasonLabels?.length > 0) {
        reasonText = latestHistory.reasonLabels
          .map((r) => REASON_MAP[r] || r)
          .join(", ");
      }

      const unlockDate =
        penalty.isPendingPermanent || !penalty.banUntil
          ? "Vĩnh viễn"
          : penalty.banUntil.toLocaleString("vi-VN");

      return {
        allowed: false,
        status: 403,
        payload: {
          success: false,
          message: `Tài khoản của bạn đã bị khóa\nLý do: ${reasonText}\nLoại khóa: Level ${penalty.penaltyLevel}\nNgày mở khóa: ${unlockDate}`,
        },
      };
    }
  }

  return { allowed: true };
}

module.exports = checkUserLoginAllowed;