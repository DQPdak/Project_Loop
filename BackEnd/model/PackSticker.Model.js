const mongoose = require("mongoose")

const PackStickers = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Tên bộ Sticker không được để trông"],
        trim: true,
        minlength: [2, "Tên bộ Sticker tối thiếu 2 ký tự"],
        maxlength: [50, "Tên bộ Sticker tối đa 50 ký tự"],
    },
    description: {
        type: String,
        default: "",
        trim: true,
        maxlength: [200, "Mô tả tối đa 200 ký tự"]
    },
    coverImage: {
        type: String,
        required: true,
        trim: true,
    },
    price: {
        type: Number,
        required: true,
        default: 100,
        min: [0, "Giá không được âm"],
        max: [100000, "Giá tối đa 100.000"],
        validate: {
            validator: Number.isInteger,
            message: "Giá bộ sticker phải là số nguyên",
        },
    },
    creatorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isDeleted: {
        type: Boolean,
        default: true,
    },
    deletedAt: {
        type: Date,
        default: null,
    },
    isFree: {
        type: Boolean,
        default: false,
    }
},
    { timestamps: true }
)

module.exports = mongoose.model("PackSticker", PackStickers);