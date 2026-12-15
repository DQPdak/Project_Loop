const mongoose = require("mongoose");
const PackSticker = require("../../model/PackSticker.Model");

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;

exports.updateStickerPack = async (req, res) => {
    try {
        const { packId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(packId)) {
            return res.status(400).json({ success: false, message: "ID bộ sticker không hợp lệ" });
        }

        const { name, description, price, coverImage, isActive } = req.body || {};
        const updates = {};

        if (name !== undefined) {
            const cleanName = typeof name === "string" ? name.trim() : "";
            if (cleanName.length < 2 || cleanName.length > 50) {
                return res.status(400).json({ success: false, message: "Tên bộ Sticker phải từ 2 đến 50 ký tự" });
            }
            updates.name = cleanName;
        }

        if (description !== undefined) {
            const cleanDesc = typeof description === "string" ? description.trim() : "";
            if (cleanDesc.length > 200) {
                return res.status(400).json({ success: false, message: "Mô tả tối đa 200 ký tự" });
            }
            updates.description = cleanDesc;
        }

        if (price !== undefined) {
            if (price === null || price === "" || typeof price === "boolean") {
                return res.status(400).json({ success: false, message: "Giá bộ Sticker không hợp lệ" });
            }
            const parsedPrice = Number(price);
            if (!Number.isFinite(parsedPrice) || !Number.isInteger(parsedPrice) || parsedPrice < 0 || parsedPrice > 100000) {
                return res.status(400).json({ success: false, message: "Giá phải là số nguyên từ 0 đến 100.000" });
            }
            updates.price = parsedPrice;
        }

        if (coverImage !== undefined) {
            const cleanCover = typeof coverImage === "string" ? coverImage.trim() : "";
            if (!CLOUDINARY_URL_REGEX.test(cleanCover)) {
                return res.status(400).json({ success: false, message: "Ảnh bìa không hợp lệ" });
            }
            updates.coverImage = cleanCover;
        }

        if (typeof isActive === "boolean") {
            updates.isActive = isActive;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "Không có dữ liệu cần cập nhật" });
        }

        const updatedPack = await PackSticker.findOneAndUpdate({ _id: packId, isDeleted: { $ne: true } }, { $set: updates }, { new: true });
        if (!updatedPack) {
            return res.status(404).json({ success: false, message: "Không tìm thấy bộ sticker" });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật bộ sticker thành công!",
            pack: updatedPack,
        });
    } catch (err) {
        console.error("updateStickerPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};