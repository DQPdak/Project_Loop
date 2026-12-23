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
import AddPackItemsModal from "../../../component/common/AddPackItemsModal/AddPackItemsModal";
import { addEmojisToPack } from "../../../services/emoji/addEmojisToPack";
import { MAX_EMOJIS_PER_PACK } from "../../../hooks/useEmojiUpload.js.js";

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
    // Thêm state lưu gói đang chọn (đặt cạnh các state khác trong EmojiManagement)
    const [activePackId, setActivePackId] = useState(null);
    const [addingToPack, setAddingToPack] = useState(null);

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



    // Khi tạo gói mới xong, tự chuyển sang tab gói vừa tạo
    const handleCreated = (newPack) => {
        setPacks((prev) => [newPack, ...prev]);
        if (newPack?._id) {
            setActivePackId(newPack._id);
        }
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

    const handleEmojisAdded = (packId, createdEmojis) => {
        invalidateEmojiCache();
        setPacks((prev) =>
            prev.map((p) =>
                p._id !== packId
                    ? p
                    : { ...p, emojis: [...createdEmojis, ...(p.emojis || [])] }
            )
        );
    };

    const displayedPacks = packs.filter((pack) =>
        filterTab === "deleted"
            ? pack.isDeleted || (pack.emojis || []).some((e) => e.isDeleted)
            : !pack.isDeleted
    );
    // Tính gói đang hiển thị (nếu chưa chọn hoặc đổi sang tab Thùng rác -> lấy gói đầu tiên)
    const activePack =
        displayedPacks.find((p) => p._id === activePackId) || displayedPacks[0] || null;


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
                <div className={cx("packWorkspace")}>
                    {/* Thanh chuyển tab kiểu Reaction ở message */}
                    <div className={cx("reactionBarScroll")}>
                        <div className={cx("reactionTabBar")} role="tablist" aria-label="Danh sách gói emoji">
                            {displayedPacks.map((pack) => {
                                const isActive = activePack?._id === pack._id;
                                const count = (pack.emojis || []).filter((e) =>
                                    filterTab === "deleted"
                                        ? pack.isDeleted || e.isDeleted
                                        : !e.isDeleted
                                ).length;

                                return (
                                    <button
                                        key={pack._id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        title={`${pack.name} (${count} emoji)`}
                                        onClick={() => setActivePackId(pack._id)}
                                        className={cx("reactionTabItem", {
                                            reactionTabActive: isActive,
                                            reactionTabDeleted: pack.isDeleted,
                                        })}
                                    >
                                        <img
                                            src={pack.coverImage}
                                            alt={pack.name}
                                            className={cx("reactionTabIcon")}
                                        />
                                        <span className={cx("reactionTabLabel")}>{pack.name}</span>
                                        <span className={cx("reactionTabCount")}>{count}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Chỉ hiển thị danh sách emoji của tab gói đang chọn */}
                    {activePack && (
                        <EmojiPackCard
                            key={activePack._id}
                            pack={activePack}
                            filterTab={filterTab}
                            onEditPack={setEditingPack}
                            onAddEmojis={setAddingToPack}
                            onTogglePack={handleTogglePack}
                            onEditEmoji={(packId, emoji) => setEditingEmoji({ packId, emoji })}
                            onToggleEmoji={handleToggleEmoji}
                        />
                    )}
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

            {addingToPack && (
                <AddPackItemsModal
                    key={`add-emojis-${addingToPack._id}`}
                    title={`Thêm emoji vào gói "${addingToPack.name}"`}
                    itemLabel="emoji"
                    maxTotal={MAX_EMOJIS_PER_PACK}
                    currentCount={(addingToPack.emojis || []).filter((e) => !e.isDeleted).length}
                    folder="LOOP_EMOJIS"
                    hasCode
                    minNameLength={1}
                    existingCodes={(addingToPack.emojis || []).map((e) => e.code)}
                    onClose={() => setAddingToPack(null)}
                    onSubmitBatch={(uploadedItems) =>
                        addEmojisToPack(addingToPack._id, uploadedItems)
                    }
                    onSuccess={(res) =>
                        handleEmojisAdded(addingToPack._id, res.emojis || [])
                    }
                />
            )}
        </div>
    );
}

export default EmojiManagement;