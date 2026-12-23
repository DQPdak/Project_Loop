const UserStickerPackSchema = require("../../model/UserStickerPack.Model");
const PackSticker = require("../../model/PackSticker.Model");

exports.getStickerOwned = async (req, res) => {
    try {
        const userID = req.user.id;

        const [ownedRows, freePacks] = await Promise.all([
            UserStickerPackSchema.find({ userId: userID })
                .populate("packStickerId", "name coverImage isActive isDeleted isFree")
                .sort({ createdAt: -1 })
                .lean(),
            PackSticker.find({
                isFree: true,
                isActive: { $ne: false },
                isDeleted: { $ne: true },
            })
                .select("name coverImage isActive isDeleted isFree")
                .sort({ createdAt: -1 })
                .lean(),
        ]);

        // Lọc bỏ gói đã bị xóa/tắt, giữ lại những gói user thực sự sở hữu
        const validOwned = ownedRows.filter(
            (item) =>
                item.packStickerId &&
                item.packStickerId.isActive !== false &&
                item.packStickerId.isDeleted !== true
        );

        const ownedPackIds = new Set(
            validOwned.map((item) => String(item.packStickerId._id))
        );

        // Gói miễn phí mặc định chưa nằm trong validOwned sẽ tự động được cấp cho mọi user
        const defaultFreeRows = freePacks
            .filter((pack) => !ownedPackIds.has(String(pack._id)))
            .map((pack) => ({
                _id: `free-${pack._id}`,
                userId: userID,
                packStickerId: pack,
            }));

        return res.status(200).json({
            success: true,
            mypacks: [...defaultFreeRows, ...validOwned],
        });
    } catch (err) {
        console.error("getStickerOwned error:", err);
        return res.status(500).json({
            success: false,
            message: "Lỗi server",
        });
    }
};