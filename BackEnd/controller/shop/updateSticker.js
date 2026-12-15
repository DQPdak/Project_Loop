const mongoose = require("mongoose");
const Sticker = require("../../model/Sticker.Model");

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;

exports.updateSticker = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID sticker không hợp lệ" });
        }

        const { name, imageUrl } = req.body || {};
        const updates = {};

        if (name !== undefined) {
            const cleanName = typeof name === "string" ? name.trim() : "";
            if (cleanName.length < 2 || cleanName.length > 50) {
                return res.status(400).json({ success: false, message: "Tên sticker phải từ 2 đến 50 ký tự" });
            }
            updates.name = cleanName;
        }

        if (imageUrl !== undefined) {
            const cleanUrl = typeof imageUrl === "string" ? imageUrl.trim() : "";
            if (!CLOUDINARY_URL_REGEX.test(cleanUrl)) {
                return res.status(400).json({ success: false, message: "Đường dẫn ảnh sticker không hợp lệ" });
            }
            updates.imageUrl = cleanUrl;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "Không có dữ liệu cần cập nhật" });
        }

        const updatedSticker = await Sticker.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updates }, { new: true });
        if (!updatedSticker) {
            return res.status(404).json({ success: false, message: "Không tìm thấy sticker" });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật sticker thành công!",
            sticker: updatedSticker,
        });
    } catch (err) {
        console.error("updateSticker error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};