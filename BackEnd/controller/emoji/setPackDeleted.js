const mongoose = require("mongoose");
const PackEmoji = require("../../model/PackEmoji.Model");

exports.setPackDeleted = (isDeleted) => async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID gói emoji không hợp lệ" });
        }

        const updatedPack = await PackEmoji.findByIdAndUpdate(
            id,
            { isDeleted, deletedAt: isDeleted ? new Date() : null },
            { new: true }
        );

        if (!updatedPack) {
            return res.status(404).json({ success: false, message: "Không tìm thấy gói emoji" });
        }

        return res.status(200).json({
            success: true,
            message: isDeleted ? "Đã xóa gói emoji!" : "Đã hoàn tác gói emoji!",
            pack: updatedPack,
        });
    } catch (err) {
        console.error("setPackDeleted error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};