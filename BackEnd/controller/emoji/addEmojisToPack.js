const mongoose = require("mongoose");
const PackEmoji = require("../../model/PackEmoji.Model");
const Emoji = require("../../model/Emoji.Model");
const {
    validateEmojiItems,
    MAX_EMOJIS_PER_PACK,
} = require("../../utils/emoji/validateEmojiPack");

exports.addEmojisToPack = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "ID gói emoji không hợp lệ" });
        }

        const pack = await PackEmoji.findOne({ _id: id, isDeleted: { $ne: true } }).lean();
        if (!pack) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy gói emoji hoặc gói đã bị xóa",
            });
        }

        const { error, data: validEmojis } = validateEmojiItems(req.body?.emojis);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        // Kiểm tra giới hạn tối đa emoji trong 1 pack (đang hoạt động)
        const currentCount = await Emoji.countDocuments({
            packEmojiId: id,
            isDeleted: { $ne: true },
        });
        if (currentCount + validEmojis.length > MAX_EMOJIS_PER_PACK) {
            return res.status(400).json({
                success: false,
                message: `Gói emoji tối đa ${MAX_EMOJIS_PER_PACK} biểu tượng (hiện có ${currentCount}, chỉ thêm được tối đa ${MAX_EMOJIS_PER_PACK - currentCount})`,
            });
        }

        // Kiểm tra trùng code trong toàn bộ DB (vì code có unique: true)
        const codes = validEmojis.map((e) => e.code);
        const existing = await Emoji.find({ code: { $in: codes } }).select("code").lean();
        if (existing.length > 0) {
            const dupList = existing.map((e) => e.code).join(", ");
            return res.status(400).json({
                success: false,
                message: `Mã emoji đã tồn tại: ${dupList}`,
            });
        }

        const docs = validEmojis.map((e) => ({
            name: e.name,
            code: e.code,
            imageUrl: e.imageUrl,
            packEmojiId: pack._id,
            isDeleted: false,
        }));

        const createdEmojis = await Emoji.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: `Đã thêm ${createdEmojis.length} emoji vào gói "${pack.name}"!`,
            emojis: createdEmojis,
        });
    } catch (err) {
        console.error("addEmojisToPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};