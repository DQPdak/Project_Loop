const mongoose = require("mongoose")

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;

const PackEmojiSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Tên gói Emoji không thể để trống"],
            trim: true,
            minlength: [2, "Tên gói Emoji tối thiểu 2 ký tự"],
            maxlength: [50, "Tên gói Emoji tối đa 50 ký tự"],
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: [200, "Mô tả tối đa 200 ký tự"],
        },
        coverImage: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator: (v) => CLOUDINARY_URL_REGEX.test(v),
                message: "Ảnh bìa phải là URL Cloudinary hợp lệ",
            },
        },
        creatorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
)
module.exports = mongoose.model("PackEmoji", PackEmojiSchema);