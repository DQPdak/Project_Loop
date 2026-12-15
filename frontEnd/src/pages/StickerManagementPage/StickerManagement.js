import React, { useEffect, useState } from "react";
import classNames from "classnames/bind";
import styles from "./StickerManagement.module.css";
import StickerUploadForm from "../../component/Stickers/StickerUploadForm/StickerUploadForm";
import { getAdminShopItems } from "../../services/shop/getAdminShopItems"
import { updateStickerPack } from "../../services/shop/updateStickerPack";
import { softDeleteStickerPack } from "../../services/shop/softDeleteStickerPack";
import { restoreStickerPack } from "../../services/shop/restoreStickerPack";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { Pencil } from "lucide-react";

const cx = classNames.bind(styles);

function StickerManagement() {
    const [packs, setPacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterTab, setFilterTab] = useState("active"); // "active" | "deleted"
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", price: 0, description: "" });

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

    const startEdit = (e, pack) => {
        e.stopPropagation();
        setEditingId(pack._id);
        setEditForm({
            name: pack.name || "",
            price: pack.price ?? 0,
            description: pack.description || "",
        });
    };

    const handleSaveEdit = async (e, packId) => {
        e.stopPropagation();
        const res = await updateStickerPack(packId, {
            name: editForm.name,
            price: Number(editForm.price),
            description: editForm.description,
        });

        if (res.success) {
            toast.success(res.message);
            setPacks((prev) =>
                prev.map((p) => (p._id === packId ? { ...p, ...res.pack } : p))
            );
            setEditingId(null);
        } else {
            toast.error(res.message || "Cập nhật thất bại");
        }
    };

    const handleToggleDelete = async (e, pack) => {
        e.stopPropagation();
        const res = pack.isDeleted
            ? await restoreStickerPack(pack._id)
            : await softDeleteStickerPack(pack._id);

        if (res.success) {
            toast.success(res.message);
            if (!pack.isDeleted && editingId === pack._id) {
                setEditingId(null);
            }
            setPacks((prev) =>
                prev.map((p) => (p._id === pack._id ? { ...p, isDeleted: !pack.isDeleted } : p))
            );
        } else {
            toast.error(res.message || "Thao tác thất bại");
        }
    };

    const displayedPacks = packs.filter((p) =>
        filterTab === "deleted" ? p.isDeleted : !p.isDeleted
    );

    return (
        <div className={cx("page")}>
            <h1 className={cx("heading")}>Quản lý Bộ Sticker</h1>

            <StickerUploadForm onCreated={handleCreated} />

            <div className={cx("filterBar")}>
                <button
                    type="button"
                    onClick={() => setFilterTab("active")}
                    className={cx("tabBtn", { tabActive: filterTab === "active" })}
                >
                    Đang hoạt động ({packs.filter((p) => !p.isDeleted).length})
                </button>
                <button
                    type="button"
                    onClick={() => setFilterTab("deleted")}
                    className={cx("tabBtn", { tabActive: filterTab === "deleted" })}
                >
                    Thùng rác ({packs.filter((p) => p.isDeleted).length})
                </button>
            </div>

            <div>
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
                        {displayedPacks.map((pack) => {
                            const isEditing = editingId === pack._id;

                            return (
                                <div
                                    key={pack._id}
                                    className={cx("card", { cardDeleted: pack.isDeleted })}
                                    onClick={() =>
                                        !isEditing &&
                                        navigate(`/admin/stickers/${pack._id}`, { state: { pack } })
                                    }
                                >
                                    <img src={pack.coverImage} alt={pack.name} className={cx("image")} />

                                    {isEditing ? (
                                        <div
                                            className={cx("editForm")}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <input
                                                type="text"
                                                maxLength={50}
                                                value={editForm.name}
                                                onChange={(e) =>
                                                    setEditForm((prev) => ({ ...prev, name: e.target.value }))
                                                }
                                                placeholder="Tên bộ"
                                                className={cx("editInput")}
                                            />
                                            <input
                                                type="number"
                                                min={0}
                                                max={100000}
                                                value={editForm.price}
                                                onChange={(e) =>
                                                    setEditForm((prev) => ({ ...prev, price: e.target.value }))
                                                }
                                                placeholder="Giá Ngân khố"
                                                className={cx("editInput")}
                                            />
                                            <input
                                                type="text"
                                                maxLength={200}
                                                value={editForm.description}
                                                onChange={(e) =>
                                                    setEditForm((prev) => ({ ...prev, description: e.target.value }))
                                                }
                                                placeholder="Mô tả"
                                                className={cx("editInput")}
                                            />
                                            <div className={cx("actions")}>
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleSaveEdit(e, pack._id)}
                                                    className={cx("saveBtn")}
                                                >
                                                    Lưu
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditingId(null);
                                                    }}
                                                    className={cx("cancelBtn")}
                                                >
                                                    Hủy
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <h4 className={cx("name")}>{pack.name}</h4>
                                            <p className={cx("desc")}>
                                                {pack.stickers?.length || 0} tấm •{" "}
                                                {pack.description || "Không có mô tả"}
                                            </p>
                                            <div className={cx("price")}>{pack.price} Ngân khố</div>

                                            <div className={cx("actions")}>
                                                {!pack.isDeleted && !isEditing && (
                                                    <button
                                                        type="button"
                                                        title="Sửa bộ sticker"
                                                        onClick={(e) => startEdit(e, pack)}
                                                        className={cx("editIconBtn")}
                                                    >
                                                        <Pencil size={15} />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleToggleDelete(e, pack)}
                                                    className={cx(pack.isDeleted ? "restoreBtn" : "deleteBtn")}
                                                >
                                                    {pack.isDeleted ? "Hoàn tác" : "Xóa"}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default StickerManagement;