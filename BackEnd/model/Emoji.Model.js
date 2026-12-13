const mongoose = require("mongoose");

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;

const EmojiSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Tên Emoji không được để trống"],
            trim: true,
            minlength: [1, "Tên Emoji tối thiểu 1 ký tự"],
            maxlength: [50, "Tên Emoji tối đa 50 ký tự"],
        },
        // Mã dùng để chèn vào tin nhắn dạng [emoji-haha]
        code: {
            type: String,
            required: [true, "Mã Emoji không được để trống"],
            unique: true,
            trim: true,
            validate: {
                validator: (v) => EMOJI_CODE_REGEX.test(v),
                message: "Mã Emoji phải có dạng emoji-ten (chỉ gồm chữ, số, _, -)",
            },
        },
        imageUrl: {
            type: String,
            required: [true, "Đường dẫn ảnh Emoji không được để trống"],
            trim: true,
            validate: {
                validator: (v) => CLOUDINARY_URL_REGEX.test(v),
                message: "Ảnh Emoji phải là URL Cloudinary hợp lệ",
            },
        },
        packEmojiId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PackEmoji",
            required: true,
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
);

module.exports = mongoose.model("Emoji", EmojiSchema);