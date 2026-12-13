const PackEmoji = require("../../model/PackEmoji.Model");
const Emoji = require("../../model/Emoji.Model");
const { validateEmojiPackInput } = require("../../utils/emoji/validateEmojiPack");

exports.createEmojiPack = async (req, res) => {
    try {
        const { error, data } = validateEmojiPackInput(req.body);
        if (error) {
            return res.status(400).json({ success: false, message: error });
        }

        // Kiểm tra trùng code với DB trước khi tạo
        const codes = data.emojis.map((e) => e.code);
        const existing = await Emoji.find({ code: { $in: codes } }).select("code").lean();
        if (existing.length > 0) {
            const dupList = existing.map((e) => e.code).join(", ");
            return res.status(400).json({
                success: false,
                message: `Mã emoji đã tồn tại: ${dupList}`,
            });
        }

        const newPack = await PackEmoji.create({
            name: data.name,
            description: data.description,
            coverImage: data.coverImage,
            creatorId: req.user.id,
        });

        try {
            const docs = data.emojis.map((e) => ({
                name: e.name,
                code: e.code,
                imageUrl: e.imageUrl,
                packEmojiId: newPack._id,
            }));
            const createdEmojis = await Emoji.insertMany(docs);

            return res.status(201).json({
                success: true,
                message: "Tạo gói Emoji thành công!",
                pack: { ...newPack.toObject(), emojis: createdEmojis },
            });
        } catch (insertErr) {
            await PackEmoji.findByIdAndDelete(newPack._id);
            throw insertErr;
        }
    } catch (err) {
        console.error("createEmojiPack error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};