const mongoose = require("mongoose");
const PackSticker = require("../../model/PackSticker.Model");
const Sticker = require("../../model/Sticker.Model");
const {
    validateStickerItems,
    MAX_PACK_STICKERS,
} = require("../../utils/Shop/validateStickerPack");

exports.addStickersToPack = async (req, res) => {
    try {
        const { packId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(packId)) {
            return res.status(400).json({ success: false, message: "ID bộ sticker không hợp lệ" });
        }

        const pack = await PackSticker.findOne({
            _id: packId,
            isDeleted: { $ne: true },
        }).lean();

        if (!pack) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy bộ sticker hoặc bộ đã bị xóa",
            });
        }

        const { error, data: validStickers } = validateStickerItems(req.body?.stickers);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        // Kiểm tra giới hạn tối đa sticker đang hoạt động trong 1 bộ
        const currentCount = await Sticker.countDocuments({
            packStickerId: packId,
            isDeleted: { $ne: true },
        });
        if (currentCount + validStickers.length > MAX_PACK_STICKERS) {
            return res.status(400).json({
                success: false,
                message: `Một bộ sticker tối đa ${MAX_PACK_STICKERS} tấm (hiện có ${currentCount}, chỉ thêm được tối đa ${MAX_PACK_STICKERS - currentCount})`,
            });
        }

        const docs = validStickers.map((s) => ({
            name: s.name,
            imageUrl: s.imageUrl,
            packStickerId: pack._id,
            isDeleted: false, // Bắt buộc set false vì StickerSchema đang đặt default: true
        }));

        const createdStickers = await Sticker.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: `Đã thêm ${createdStickers.length} sticker vào bộ "${pack.name}"!`,
            stickers: createdStickers,
        });
    } catch (err) {
        console.error("addStickersToPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};