const mongoose = require("mongoose");
const PackSticker = require("../../model/PackSticker.Model");

exports.setStickerPackDeleted = (isDeleted) => async (req, res) => {
  try {
    const { packId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(packId)) {
      return res.status(400).json({ success: false, message: "ID bộ sticker không hợp lệ" });
    }

    const updated = await PackSticker.findByIdAndUpdate(
      packId,
      { isDeleted, deletedAt: isDeleted ? new Date() : null },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy bộ sticker" });
    }

    return res.status(200).json({
      success: true,
      message: isDeleted ? "Đã xóa bộ sticker!" : "Đã khôi phục bộ sticker!",
      pack: updated,
    });
  } catch (err) {
    console.error("setStickerPackDeleted error:", err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

