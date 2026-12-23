const mongoose = require("mongoose");
const PackSticker = require("../../model/PackSticker.Model");
const User = require("../../model/User.Model");
const UserStickerPack = require("../../model/UserStickerPack.Model");

exports.buySticker = async (req, res) => {
    try {
        const userId = req.user.id;
        const { packId } = req.body;

        if (!packId || !mongoose.Types.ObjectId.isValid(packId)) {
            return res.status(400).json({ success: false, message: "ID bộ sticker không hợp lệ" });
        }

        const [user, pack, alreadyOwned] = await Promise.all([
            User.findById(userId),
            PackSticker.findById(packId),
            UserStickerPack.exists({ userId, packStickerId: packId }),
        ]);

        if (!user) {
            return res.status(404).json({ success: false, message: "Người dùng không tồn tại" });
        }
        if (!pack || !pack.isActive) {
            return res.status(404).json({ success: false, message: "Bộ sticker không tồn tại" });
        }

        if (pack.isFree) {
            return res.status(400).json({
                success: false,
                message: "Bộ sticker này được tặng miễn phí mặc định cho tất cả mọi người",
            });
        }

        if (alreadyOwned) {
            return res.status(400).json({ success: false, message: "Bạn đã sở hữu bộ sticker này rồi" });
        }

        const currentCoins = Number(user.coins ?? 0);
        if (currentCoins < pack.price) {
            return res.status(400).json({ success: false, message: "Ngân khố không đủ" });
        }

        // Lưu giao dịch sở hữu trước (unique index bảo vệ khỏi bấm đúp), rồi trừ tiền
        await UserStickerPack.create({
            userId,
            packStickerId: pack._id,
        });

        user.coins = currentCoins - pack.price;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Mua bộ sticker thành công!",
            coins: user.coins,
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Bạn đã sở hữu bộ sticker này rồi" });
        }
        console.error("buySticker error:", error);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};