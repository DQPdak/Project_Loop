const PackSticker = require("../../model/PackSticker.Model");
const Sticker = require("../../model/Sticker.Model");

exports.getAdminShopItems = async (req, res) => {
    try {
        const [packs, allStickers] = await Promise.all([
            PackSticker.find().sort({ createdAt: -1 }).lean(),
            Sticker.find().sort({ createdAt: -1 }).lean(),
        ]);

        const stickerMap = {};
        for (const s of allStickers) {
            const key = String(s.packStickerId);
            if (!stickerMap[key]) stickerMap[key] = [];
            stickerMap[key].push(s);
        }

        const result = packs.map((pack) => ({
            ...pack,
            stickers: stickerMap[String(pack._id)] || [],
        }));

        return res.status(200).json({ success: true, packs: result });
    } catch (err) {
        console.error("getAdminShopItems error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};