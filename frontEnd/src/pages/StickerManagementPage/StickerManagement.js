import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import classNames from "classnames/bind";
import styles from "./StickerManagement.module.css";
import StickerUploadForm from "../../component/Stickers/StickerUploadForm/StickerUploadForm";
import EditStickerPackModal from "../../component/Stickers/EditStickerPackModal/EditStickerPackModal";
import StickerPackCard from "../../component/Stickers/StickerPackCard/StickerPackCard";
import PackFilterTabs from "../../component/common/PackFilterTabs/PackFilterTabs";
import { getAdminShopItems } from "../../services/shop/getAdminShopItems";
import { softDeleteStickerPack } from "../../services/shop/softDeleteStickerPack";
import { restoreStickerPack } from "../../services/shop/restoreStickerPack";
import { useToast } from "../../context/ToastContext";

const cx = classNames.bind(styles);

function StickerManagement() {
    const [packs, setPacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTab, setFilterTab] = useState("active");
    const [editingPack, setEditingPack] = useState(null);

    const navigate = useNavigate();
    const toast = useToast();

    const fetchPacks = async () => {
        setLoading(true);
        const res = await getAdminShopItems();
        if (res.success) {
            setPacks(res.packs || []);
        } else {
            toast.error(res.message || "Không thể tải danh sách bộ sticker");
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
        setPacks((prev) =>
            prev.map((p) =>
                p._id === updatedPack._id ? { ...p, ...updatedPack, stickers: p.stickers } : p
            )
        );
    };

    const handleToggleDelete = async (pack) => {
        const res = pack.isDeleted
            ? await restoreStickerPack(pack._id)
            : await softDeleteStickerPack(pack._id);

        if (!res.success) {
            toast.error(res.message || "Thao tác thất bại");
            return;
        }
        toast.success(res.message);
        if (!pack.isDeleted && editingPack?._id === pack._id) {
            setEditingPack(null);
        }
        setPacks((prev) =>
            prev.map((p) => (p._id === pack._id ? { ...p, isDeleted: !pack.isDeleted } : p))
        );
    };

    const activeCount = packs.filter((p) => !p.isDeleted).length;
    const deletedCount = packs.filter((p) => p.isDeleted).length;
    const displayedPacks = packs.filter((p) =>
        filterTab === "deleted" ? p.isDeleted : !p.isDeleted
    );

    const filterTabs = [
        { key: "active", label: `Đang hoạt động (${activeCount})` },
        { key: "deleted", label: `Thùng rác (${deletedCount})` },
    ];

    return (
        <div className={cx("page")}>
            <h1 className={cx("heading")}>Quản lý Bộ Sticker</h1>

            <StickerUploadForm onCreated={handleCreated} />

            <PackFilterTabs
                tabs={filterTabs}
                activeTab={filterTab}
                onChange={setFilterTab}
            />

            {loading ? (
                <p>Đang tải...</p>
            ) : displayedPacks.length === 0 ? (
                <p>
                    {filterTab === "active"
                        ? "Chưa có bộ sticker nào trong cửa hàng."
                        : "Thùng rác đang trống."}
                </p>
            ) : (
                <div className={cx("grid")}>
                    {displayedPacks.map((pack) => (
                        <StickerPackCard
                            key={pack._id}
                            pack={pack}
                            onOpen={(item) =>
                                navigate(`/admin/stickers/${item._id}`, { state: { pack: item } })
                            }
                            onEdit={setEditingPack}
                            onToggleDelete={handleToggleDelete}
                        />
                    ))}
                </div>
            )}

            {editingPack && (
                <EditStickerPackModal
                    key={editingPack._id}
                    pack={editingPack}
                    onClose={() => setEditingPack(null)}
                    onUpdated={handlePackUpdated}
                    toast={toast}
                />
            )}
        </div>
    );
}

export default StickerManagement;