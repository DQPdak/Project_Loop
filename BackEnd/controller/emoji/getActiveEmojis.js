const PackEmoji = require("../../model/PackEmoji.Model");
const Emoji = require("../../model/Emoji.Model");

exports.getActiveEmojis = async (req, res) => {
    try {
        const [packs, allEmojis] = await Promise.all([
            PackEmoji.find({ isDeleted: false }).sort({ createdAt: 1 }).lean(),
            Emoji.find().select("name code imageUrl packEmojiId isDeleted").lean(),
        ]);

        const emojiMap = {};
        const byPack = {};

        for (const e of allEmojis) {
            emojiMap[e.code] = e.imageUrl; // Tin nhắn cũ vẫn parse được ảnh
            if (!e.isDeleted) {
                const key = String(e.packEmojiId);
                if (!byPack[key]) byPack[key] = [];
                byPack[key].push(e);
            }
        }

        const activePacks = packs.map((p) => ({
            ...p,
            emojis: byPack[String(p._id)] || [],
        }));

        return res.status(200).json({
            success: true,
            packs: activePacks,
            emojiMap,
        });
    } catch (err) {
        console.error("getActiveEmojis error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};