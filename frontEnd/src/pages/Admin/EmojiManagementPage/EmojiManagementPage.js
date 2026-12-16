import React, { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./EmojiManagement.module.css";
import EmojiUploadForm from "../../../component/Emojis/EmojiUploadForm/EmojiUploadForm";
import EditEmojiPackModal from "../../../component/Emojis/EditEmojiPackModal/EditEmojiPackModal";
import EditEmojiModal from "../../../component/Emojis/EditEmojiModal/EditEmojiModal";
import EmojiPackCard from "../../../component/Emojis/EmojiPackCard/EmojiPackCard";
import PackFilterTabs from "../../../component/common/PackFilterTabs/PackFilterTabs";
import { getAdminEmojis } from "../../../services/emoji/getAdminEmojis";
import { softDeleteEmoji } from "../../../services/emoji/softDeleteEmoji";
import { restoreEmoji } from "../../../services/emoji/restoreEmoji";
import { softDeleteEmojiPack } from "../../../services/emoji/softDeleteEmojiPack";
import { restoreEmojiPack } from "../../../services/emoji/restoreEmojiPack";
import { invalidateEmojiCache } from "../../../hooks/useCustomEmojis";
import { useToast } from "../../../context/ToastContext";

const cx = classNames.bind(styles);

const FILTER_TABS = [
    { key: "active", label: "Đang hoạt động" },
    { key: "deleted", label: "Thùng rác (Đã xóa)" },
];

function EmojiManagement() {
    const [packs, setPacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTab, setFilterTab] = useState("active");
    const [editingPack, setEditingPack] = useState(null);
    const [editingEmoji, setEditingEmoji] = useState(null);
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

    const handlePackUpdated = (updatedPack) => {
        invalidateEmojiCache();
        setPacks((prev) =>
            prev.map((p) =>
                p._id === updatedPack._id ? { ...p, ...updatedPack, emojis: p.emojis } : p
            )
        );
    };

    const handleEmojiUpdated = (packId, updatedEmoji) => {
        invalidateEmojiCache();
        setPacks((prev) =>
            prev.map((p) =>
                p._id !== packId
                    ? p
                    : {
                        ...p,
                        emojis: (p.emojis || []).map((e) =>
                            e._id === updatedEmoji._id ? { ...e, ...updatedEmoji } : e
                        ),
                    }
            )
        );
    };

    const handleTogglePack = async (pack) => {
        const res = pack.isDeleted
            ? await restoreEmojiPack(pack._id)
            : await softDeleteEmojiPack(pack._id);

        if (!res?.success) {
            toast.error(res?.message || "Thao tác thất bại");
            return;
        }
        toast.success(res.message);
        invalidateEmojiCache();
        setPacks((prev) =>
            prev.map((p) => (p._id === pack._id ? { ...p, isDeleted: !pack.isDeleted } : p))
        );
    };

    const handleToggleEmoji = async (packId, emoji) => {
        const res = emoji.isDeleted
            ? await restoreEmoji(emoji._id)
            : await softDeleteEmoji(emoji._id);

        if (!res?.success) {
            toast.error(res?.message || "Thao tác thất bại");
            return;
        }
        toast.success(res.message);
        invalidateEmojiCache();
        setPacks((prev) =>
            prev.map((p) =>
                p._id !== packId
                    ? p
                    : {
                        ...p,
                        emojis: (p.emojis || []).map((e) =>
                            e._id === emoji._id ? { ...e, isDeleted: !emoji.isDeleted } : e
                        ),
                    }
            )
        );
    };

    const displayedPacks = packs.filter((pack) =>
        filterTab === "deleted"
            ? pack.isDeleted || (pack.emojis || []).some((e) => e.isDeleted)
            : !pack.isDeleted
    );

    return (
        <div className={cx("page")}>
            <h1 className={cx("heading")}>Quản lý Emoji</h1>

            <EmojiUploadForm onCreated={handleCreated} />

            <PackFilterTabs
                tabs={FILTER_TABS}
                activeTab={filterTab}
                onChange={setFilterTab}
            />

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
                    {displayedPacks.map((pack) => (
                        <EmojiPackCard
                            key={pack._id}
                            pack={pack}
                            filterTab={filterTab}
                            onEditPack={setEditingPack}
                            onTogglePack={handleTogglePack}
                            onEditEmoji={(packId, emoji) => setEditingEmoji({ packId, emoji })}
                            onToggleEmoji={handleToggleEmoji}
                        />
                    ))}
                </div>
            )}

            {editingPack && (
                <EditEmojiPackModal
                    key={editingPack._id}
                    pack={editingPack}
                    onClose={() => setEditingPack(null)}
                    onUpdated={handlePackUpdated}
                    toast={toast}
                />
            )}

            {editingEmoji && (
                <EditEmojiModal
                    key={editingEmoji.emoji._id}
                    emoji={editingEmoji.emoji}
                    packId={editingEmoji.packId}
                    onClose={() => setEditingEmoji(null)}
                    onUpdated={handleEmojiUpdated}
                    toast={toast}
                />
            )}
        </div>
    );
}

export default EmojiManagement;