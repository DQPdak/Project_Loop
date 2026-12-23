const PackEmoji = require("../../model/PackEmoji.Model");
const Emoji = require("../../model/Emoji.Model");

exports.getAdminEmojis = async (req, res) => {
    try {
        const [packs, emojis] = await Promise.all([
            PackEmoji.find().sort({ createdAt: -1 }).lean(),
            Emoji.find().sort({ createdAt: -1 }).lean(),
        ]);

        const byPack = {};
        for (const e of emojis) {
            const key = String(e.packEmojiId);
            if (!byPack[key]) byPack[key] = [];
            byPack[key].push(e);
        }

        const result = packs.map((p) => ({
            ...p,
            emojis: byPack[String(p._id)] || [],
        }));

        return res.status(200).json({ success: true, packs: result });
    } catch (err) {
        console.error("getAdminEmojis error:", err);
        return res.status(500).json({ success: false, message: "Lỗi server" });
    }
};