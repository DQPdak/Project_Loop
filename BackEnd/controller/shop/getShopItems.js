const PackSticker = require("../../model/PackSticker.Model");

exports.getShopItems = async (req, res) => {
    try {
        const stickers = await PackSticker.find({
            isFree: { $ne: true },
            isActive: { $ne: false },
            isDeleted: { $ne: true },
        }).sort({
            createdAt: -1,
        });
        return res.status(200).json({ success: true, packs: stickers });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};