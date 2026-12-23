const mongoose = require("mongoose");
const Emoji = require("../../model/Emoji.Model");

const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;

exports.updateEmoji = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID emoji không hợp lệ" });
        }

        const { name, code, imageUrl } = req.body || {};
        const updates = {};

        if (name !== undefined) {
            const cleanName = typeof name === "string" ? name.trim() : "";
            if (cleanName.length < 1 || cleanName.length > 50) {
                return res.status(400).json({ success: false, message: "Tên emoji phải từ 1 đến 50 ký tự" });
            }
            updates.name = cleanName;
        }

        if (code !== undefined) {
            const cleanCode = typeof code === "string" ? code.trim() : "";
            if (!EMOJI_CODE_REGEX.test(cleanCode)) {
                return res.status(400).json({ success: false, message: "Mã emoji phải có dạng emoji-ten (không dấu)" });
            }
            const dup = await Emoji.findOne({ code: cleanCode, _id: { $ne: id } }).select("_id").lean();
            if (dup) {
                return res.status(400).json({ success: false, message: `Mã emoji "${cleanCode}" đã tồn tại` });
            }
            updates.code = cleanCode;
        }

        if (imageUrl !== undefined) {
            const cleanUrl = typeof imageUrl === "string" ? imageUrl.trim() : "";
            if (!CLOUDINARY_URL_REGEX.test(cleanUrl)) {
                return res.status(400).json({ success: false, message: "Đường dẫn ảnh emoji không hợp lệ" });
            }
            updates.imageUrl = cleanUrl;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "Không có dữ liệu cần cập nhật" });
        }

        const updatedEmoji = await Emoji.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, { $set: updates }, { new: true });
        if (!updatedEmoji) {
            return res.status(404).json({ success: false, message: "Không tìm thấy emoji" });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật emoji thành công!",
            emoji: updatedEmoji,
        });
    } catch (err) {
        console.error("updateEmoji error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};