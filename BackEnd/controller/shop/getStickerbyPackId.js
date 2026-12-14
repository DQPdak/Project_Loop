const mongoose = require("mongoose");
const Sticker = require("../../model/Sticker.Model");

exports.getStickerByPackId = async (req, res) => {
    try {
        const { packId } = req.params;

        if (!packId || !mongoose.Types.ObjectId.isValid(packId)) {
            return res.status(400).json({
                success: false,
                message: "ID bộ sticker không hợp lệ",
            });
        }

        const stickers = await Sticker.find({ packStickerId: packId, isDeleted: { $ne: true } }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            stickers,
        });
    } catch (err) {
        console.error("Lỗi lấy danh sách sticker theo bộ sticker:", err);
        return res.status(500).json({
            success: false,
            message: "Lỗi server",
        });
    }
};
