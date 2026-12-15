const mongoose = require("mongoose");
const PackEmoji = require("../../model/PackEmoji.Model");

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;

exports.updateEmojiPack = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID gói emoji không hợp lệ" });
        }

        const { name, description, coverImage } = req.body || {};
        const updates = {};

        if (name !== undefined) {
            const cleanName = typeof name === "string" ? name.trim() : "";
            if (cleanName.length < 2 || cleanName.length > 50) {
                return res.status(400).json({ success: false, message: "Tên gói Emoji phải từ 2 đến 50 ký tự" });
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

        if (coverImage !== undefined) {
            const cleanCover = typeof coverImage === "string" ? coverImage.trim() : "";
            if (!CLOUDINARY_URL_REGEX.test(cleanCover)) {
                return res.status(400).json({ success: false, message: "Ảnh bìa không hợp lệ" });
            }
            updates.coverImage = cleanCover;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "Không có dữ liệu cần cập nhật" });
        }

        const updatedPack = await PackEmoji.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updates }, { new: true });
        if (!updatedPack) {
            return res.status(404).json({ success: false, message: "Không tìm thấy gói emoji" });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật gói Emoji thành công!",
            pack: updatedPack,
        });
    } catch (err) {
        console.error("updateEmojiPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};