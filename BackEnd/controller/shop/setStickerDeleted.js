const mongoose = require("mongoose");
const Sticker = require("../../model/Sticker.Model");

exports.setStickerDeleted = (isDeleted) => async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "ID sticker không hợp lệ" });
    }

    const updated = await Sticker.findByIdAndUpdate(
      id,
      { isDeleted, deletedAt: isDeleted ? new Date() : null },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy sticker" });
    }

    return res.status(200).json({
      success: true,
      message: isDeleted ? "Đã xóa sticker!" : "Đã khôi phục sticker!",
      sticker: updated,
    });
  } catch (err) {
    console.error("setStickerDeleted error:", err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
};