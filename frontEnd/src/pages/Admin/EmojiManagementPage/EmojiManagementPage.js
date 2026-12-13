import React, { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./EmojiManagement.module.css";
import EmojiUploadForm from "../../../component/Emojis/EmojiUploadForm";
import { getAdminEmojis } from "../../../services/emoji/getAdminEmojis";
import { softDeleteEmoji } from "../../../services/emoji/softDeleteEmoji";
import { restoreEmoji } from "../../../services/emoji/restoreEmoji";
import { softDeleteEmojiPack } from "../../../services/emoji/softDeleteEmojiPack";
import { restoreEmojiPack } from "../../../services/emoji/restoreEmojiPack";
import { invalidateEmojiCache } from "../../../hooks/useCustomEmojis";
import { useToast } from "../../../context/ToastContext";

const cx = classNames.bind(styles);

function EmojiManagement() {
    const [packs, setPacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTab, setFilterTab] = useState("active"); // "active" | "deleted"
    const toast = useToast();

    const fetchPacks = async () => {
        setLoading(true);
        const res = await getAdminEmojis();
        if (res?.success) {
            setPacks(res.packs || []);
        } else {
            toast.error(res?.message || "Không thể tải danh sách emoji");
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPacks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCreated = (newPack) => {
        setPacks((prev) => [newPack, ...prev]);
    };

    const handleTogglePack = async (pack) => {
        const res = pack.isDeleted
            ? await restoreEmojiPack(pack._id)
            : await softDeleteEmojiPack(pack._id);

        if (res?.success) {
            toast.success(res.message);
            invalidateEmojiCache();
            setPacks((prev) =>
                prev.map((p) => (p._id === pack._id ? { ...p, isDeleted: !pack.isDeleted } : p))
            );
        } else {
            toast.error(res?.message || "Thao tác thất bại");
        }
    };

    const handleToggleEmoji = async (packId, emoji) => {
        const res = emoji.isDeleted
            ? await restoreEmoji(emoji._id)
            : await softDeleteEmoji(emoji._id);

        if (res?.success) {
            toast.success(res.message);
            invalidateEmojiCache();
            setPacks((prev) =>
                prev.map((p) => {
                    if (p._id !== packId) return p;
                    return {
                        ...p,
                        emojis: (p.emojis || []).map((e) =>
                            e._id === emoji._id ? { ...e, isDeleted: !emoji.isDeleted } : e
                        ),
                    };
                })
            );
        } else {
            toast.error(res?.message || "Thao tác thất bại");
        }
    };

    // Lọc theo tab: Đang hoạt động hoặc Thùng rác (gói bị xóa hoặc gói có emoji bị xóa)
    const displayedPacks = packs.filter((pack) => {
        if (filterTab === "deleted") {
            return pack.isDeleted || (pack.emojis || []).some((e) => e.isDeleted);
        }
        return !pack.isDeleted;
    });

    return (
        <div className={cx("page")}>
            <h1 className={cx("heading")}>Quản lý Emoji</h1>

            <EmojiUploadForm onCreated={handleCreated} />

            <div className={cx("filterBar")}>
                <button
                    type="button"
                    onClick={() => setFilterTab("active")}
                    className={cx("tabBtn", { tabActive: filterTab === "active" })}
                >
                    Đang hoạt động
                </button>
                <button
                    type="button"
                    onClick={() => setFilterTab("deleted")}
                    className={cx("tabBtn", { tabActive: filterTab === "deleted" })}
                >
                    Thùng rác (Đã xóa)
                </button>
            </div>

            {loading ? (
                <p>Đang tải...</p>
            ) : displayedPacks.length === 0 ? (
                <p>
                    {filterTab === "active"
                        ? "Chưa có gói emoji nào đang hoạt động."
                        : "Thùng rác đang trống."}
                </p>
            ) : (
                <div className={cx("packList")}>
                    {displayedPacks.map((pack) => {
                        const visibleEmojis = (pack.emojis || []).filter((e) =>
                            filterTab === "deleted" ? pack.isDeleted || e.isDeleted : !e.isDeleted
                        );

                        return (
                            <div
                                key={pack._id}
                                className={cx("packCard", { packDeleted: pack.isDeleted })}
                            >
                                <div className={cx("packHeader")}>
                                    <div className={cx("packInfo")}>
                                        <img src={pack.coverImage} alt={pack.name} className={cx("packCover")} />
                                        <div>
                                            <h3 className={cx("packTitle")}>{pack.name}</h3>
                                            <p className={cx("packMeta")}>
                                                {(pack.emojis || []).length} biểu tượng •{" "}
                                                {pack.description || "Không có mô tả"}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleTogglePack(pack)}
                                        className={cx(pack.isDeleted ? "restoreBtn" : "deleteBtn")}
                                    >
                                        {pack.isDeleted ? "↺ Hoàn tác gói" : "🗑 Xóa gói"}
                                    </button>
                                </div>

                                <div className={cx("emojiGrid")}>
                                    {visibleEmojis.map((emoji) => (
                                        <div
                                            key={emoji._id}
                                            className={cx("emojiCard", { emojiCardDeleted: emoji.isDeleted })}
                                        >
                                            <img src={emoji.imageUrl} alt={emoji.name} className={cx("emojiImg")} />
                                            <span className={cx("emojiName")}>{emoji.name}</span>
                                            <span className={cx("emojiCode")}>[{emoji.code}]</span>
                                            <button
                                                type="button"
                                                onClick={() => handleToggleEmoji(pack._id, emoji)}
                                                className={cx(emoji.isDeleted ? "restoreBtn" : "deleteBtn")}
                                            >
                                                {emoji.isDeleted ? "Hoàn tác" : "Xóa"}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default EmojiManagement;