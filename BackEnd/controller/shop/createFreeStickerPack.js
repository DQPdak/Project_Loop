const PackSticker = require("../../model/PackSticker.Model");
const Sticker = require("../../model/Sticker.Model");
const { validateFreeStickerPackInput } = require("../../utils/Shop/validateStickerPack");

exports.createFreeStickerPack = async (req, res) => {
    try {
        const { error, data } = validateFreeStickerPackInput(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const newPack = await PackSticker.create({
            name: data.name,
            description: data.description,
            coverImage: data.coverImage,
            price: 0,
            isFree: true,
            isActive: true,
            isDeleted: false,
            creatorId: req.user.id,
        });

        try {
            const stickerDocs = data.stickers.map((s) => ({
                name: s.name,
                imageUrl: s.imageUrl,
                packStickerId: newPack._id,
                isDeleted: false,
            }));
            const createdStickers = await Sticker.insertMany(stickerDocs);

            return res.status(201).json({
                success: true,
                message: "Tạo bộ sticker miễn phí thành công!",
                pack: { ...newPack.toObject(), stickers: createdStickers },
            });
        } catch (insertErr) {
            await PackSticker.findByIdAndDelete(newPack._id);
            console.error("Lỗi tạo sticker miễn phí:", insertErr);
            return res.status(400).json({
                success: false,
                message: `Tạo thành công PackSticker: ${newPack.name}; Nhưng xảy ra lỗi khi lưu danh sách sticker`,
            });
        }
    } catch (err) {
        console.error("createFreeStickerPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};