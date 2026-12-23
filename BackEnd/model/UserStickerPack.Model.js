const mongoose = require("mongoose");

const UserStickerPackSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        packStickerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PackSticker",
            required: true,
        },
    },
    { timestamps: true }
);

// Đảm bảo mỗi user chỉ sở hữu tối đa 1 lần cho mỗi bộ sticker
UserStickerPackSchema.index({ userId: 1, packStickerId: 1 }, { unique: true });

module.exports = mongoose.model("UserStickerPack", UserStickerPackSchema);