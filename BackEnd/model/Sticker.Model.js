const mongoose = require("mongoose");

const StickerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
        imageUrl: { type: String, required: true, trim: true },
        packStickerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PackSticker",
            default: null
        },
        isDeleted: {
            type: Boolean,
            default: true,
        },
        deletedAt: {
            type: Date,
            default: null,
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Sticker", StickerSchema);