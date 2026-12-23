const PackSticker = require("../../model/PackSticker.Model");
const Sticker = require("../../model/Sticker.Model");
const { validateStickerPackInput } = require("../../utils/Shop/validateStickerPack");

exports.createStickerPack = async (req, res) => {
    try {
        const { error, data } = validateStickerPackInput(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        const newPack = await PackSticker.create({
            name: data.name,
            description: data.description,
            coverImage: data.coverImage,
            price: data.price,
            creatorId: req.user.id,
        });

        try {
            const stickerDocs = data.stickers.map((s) => ({
                name: s.name,
                imageUrl: s.imageUrl,
                packStickerId: newPack._id,
            }));
            const createdStickers = await Sticker.insertMany(stickerDocs);

            return res.status(201).json({
                success: true,
                message: "Tạo bộ sticker thành công!",
                pack: { ...newPack.toObject(), stickers: createdStickers },
            });
        } catch (insertErr) {
            // Nếu lưu danh sách tấm bị lỗi thì xóa vỏ Pack để tránh bộ rỗng
            await PackSticker.findByIdAndDelete(newPack._id);
            console.error("Lỗi tải sticker:", insertErr)
            return res.status(400).json({
                success: false,
                message: `Tạo thành công PackerSticker: ${newPack.name}; Nhưng sảy ra lỗi trong khâu tải sticker`,
            })
        }
    } catch (err) {
        console.error("createStickerPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};