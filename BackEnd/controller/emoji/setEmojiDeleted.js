const mongoose = require("mongoose");
const Emoji = require("../../model/Emoji.Model");

exports.setEmojiDeleted = (isDeleted) => async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID emoji không hợp lệ" });
        }

        const updated = await Emoji.findByIdAndUpdate(
            id,
            { isDeleted, deletedAt: isDeleted ? new Date() : null },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ success: false, message: "Không tìm thấy emoji" });
        }

        return res.status(200).json({
            success: true,
            message: isDeleted ? "Đã xóa emoji!" : "Đã hoàn tác emoji!",
            emoji: updated,
        });
    } catch (err) {
        console.error("setEmojiDeleted error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};