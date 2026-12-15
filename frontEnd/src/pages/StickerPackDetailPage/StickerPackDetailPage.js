import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames/bind";
import styles from "./StickerPackDetailPage.module.css";
import { getStickerByPackId } from "../../services/shop/getStickerByPackId";
import { buySticker } from "../../services/shop/buySticker";
import { useToast } from "../../context/ToastContext";
import { setUser } from "../../redux/userSlice";
import { updateSticker } from "../../services/shop/updateSticker"
import { softDeleteSticker } from "../../services/shop/softDeleteSticker";
import { restoreSticker } from "../../services/shop/restoreSticker";
import Loading from "../../component/Loading/Loading";
import { Pencil } from "lucide-react";
const cx = classNames.bind(styles);

function StickerPackDetailPage({ isAdmin = false }) {
    const { packId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    const toast = useToast();

    const { user, token } = useSelector((state) => state.user);
    const currentCoins = user?.coins ?? 0;

    const [packInfo, setPackInfo] = useState(location.state?.pack || null);
    const [stickers, setStickers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const [error, setError] = useState("");

    const [editingStickerId, setEditingStickerId] = useState(null);
    const [stickerNameInput, setStickerNameInput] = useState("");

    const handleSaveStickerName = async (stickerId) => {
        const res = await updateSticker(stickerId, { name: stickerNameInput });
        if (res.success) {
            toast.success(res.message);
            setStickers((prev) =>
                prev.map((s) => (s._id === stickerId ? { ...s, ...res.sticker } : s))
            );
            setEditingStickerId(null);
        } else {
            toast.error(res.message || "Cập nhật thất bại");
        }
    };

    const handleToggleStickerDelete = async (sticker) => {
        const res = sticker.isDeleted
            ? await restoreSticker(sticker._id)
            : await softDeleteSticker(sticker._id);

        if (res.success) {
            toast.success(res.message);
            if (!sticker.isDeleted && editingStickerId === sticker._id) {
                setEditingStickerId(null);
            }
            setStickers((prev) =>
                prev.map((s) =>
                    s._id === sticker._id ? { ...s, isDeleted: !sticker.isDeleted } : s
                )
            );
        } else {
            toast.error(res.message || "Thao tác thất bại");
        }
    };

    useEffect(() => {
        let isMounted = true;

        const fetchStickers = async () => {
            setLoading(true);
            setError("");
            const res = await getStickerByPackId(packId);

            if (!isMounted) return;
            if (res.success) {
                setStickers(res.stickers || []);
                if (res.pack) {
                    setPackInfo((prev) => ({ ...prev, ...res.pack }));
                }
            } else {
                setError(res.message || "Không thể tải danh sách sticker");
            }
            setLoading(false);
        };

        if (packId) {
            fetchStickers();
        }

        return () => {
            isMounted = false;
        };
    }, [packId]);

    const handleBuy = async () => {
        if (!packInfo) return;

        if (currentCoins < packInfo.price) {
            toast.error("Ngân khố của bạn không đủ để mua bộ sticker này!");
            return;
        }

        setBuying(true);
        const res = await buySticker(packInfo._id || packId);
        setBuying(false);

        if (res.success) {
            toast.success("Mua Bộ Sticker thành công!");
            setPackInfo((prev) => (prev ? { ...prev, isOwned: true } : prev));
            dispatch(
                setUser({
                    user: { ...user, coins: res.coins },
                    token: token || localStorage.getItem("token"),
                })
            );
        } else {
            toast.error(res.message || "Lỗi khi mua hàng");
        }
    };

    return (
        <div className={cx("page")}>
            <div className={cx("topBar")}>
                <button
                    type="button"
                    className={cx("backBtn")}
                    onClick={() => navigate(-1)}
                >
                    ← Quay lại
                </button>

                {isAdmin ? (
                    <span className={cx("adminBadge")}>Chế độ Admin</span>
                ) : (
                    <div className={cx("balanceBadge")}>
                        💰 {currentCoins.toLocaleString()} Ngân khố
                    </div>
                )}
            </div>

            {packInfo && (
                <div className={cx("packHeader")}>
                    <div className={cx("packLeft")}>
                        <img
                            src={packInfo.coverImage}
                            alt={packInfo.name}
                            className={cx("cover")}
                        />
                        <div className={cx("packMeta")}>
                            <h1 className={cx("title")}>{packInfo.name}</h1>
                            <p className={cx("desc")}>
                                {packInfo.description || "Bộ sticker đặc biệt"}
                            </p>
                            <div className={cx("stats")}>
                                <span>{stickers.length} sticker</span>
                                <span>•</span>
                                <span>
                                    {(packInfo.price ?? 0).toLocaleString()} 💰
                                </span>
                            </div>
                        </div>
                    </div>

                    {!isAdmin && (
                        <div className={cx("packAction")}>
                            {packInfo.isOwned ? (
                                <button
                                    type="button"
                                    className={cx("buyBtn", "ownedBtn")}
                                    disabled
                                >
                                    Đã sở hữu
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className={cx("buyBtn")}
                                    disabled={
                                        buying || currentCoins < (packInfo.price ?? 0)
                                    }
                                    onClick={handleBuy}
                                >
                                    {buying ? (
                                        <Loading size="small" />
                                    ) : (
                                        `Mua cả bộ (${(packInfo.price ?? 0).toLocaleString()} 💰)`
                                    )}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            <h2 className={cx("sectionTitle")}>
                Danh sách Sticker ({stickers.length})
            </h2>

            {loading ? (
                <div className={cx("centerBox")}>
                    <Loading size="medium" text="Đang tải danh sách sticker..." />
                </div>
            ) : error ? (
                <p className={cx("errorText")}>{error}</p>
            ) : stickers.length === 0 ? (
                <p className={cx("emptyText")}>Bộ này chưa có sticker nào.</p>
            ) : (
                <div className={cx("grid")}>
                    {stickers.map((s) => {
                        const isEditing = editingStickerId === s._id;
                        return (
                            <div
                                key={s._id}
                                className={cx("card")}
                                style={s.isDeleted ? { opacity: 0.55, border: "1px dashed #ef4444" } : undefined}
                            >
                                {isAdmin && !isEditing && !s.isDeleted && !packInfo?.isDeleted && (
                                    <button
                                        type="button"
                                        title="Sửa tên sticker"
                                        onClick={() => {
                                            setEditingStickerId(s._id);
                                            setStickerNameInput(s.name);
                                        }}
                                        className={cx("editIconBtn")}
                                    >
                                        <Pencil size={14} />
                                    </button>
                                )}
                                <img src={s.imageUrl} alt={s.name} className={cx("stickerImg")} />

                                {isAdmin && isEditing ? (
                                    <div style={{ display: "grid", gap: "6px", width: "100%", marginTop: "8px" }}>
                                        <input
                                            type="text"
                                            maxLength={50}
                                            value={stickerNameInput}
                                            onChange={(e) => setStickerNameInput(e.target.value)}
                                            style={{ padding: "4px 6px", fontSize: "12px", borderRadius: "6px", border: "1px solid #ddd" }}
                                        />
                                        <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
                                            <button className={cx("saveBtn")} type="button" onClick={() => handleSaveStickerName(s._id)}>Lưu</button>
                                            <button className={cx("cancelBtn")} type="button" onClick={() => setEditingStickerId(null)}>Hủy</button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <span className={cx("stickerName")}>{s.name}</span>
                                        {isAdmin && (
                                            <div className={cx(s.isDeleted ? "restoreBtn" : "deleteBtn")}>
                                                <button type="button" onClick={() => handleToggleStickerDelete(s)}>
                                                    {s.isDeleted ? "Hoàn tác" : "Xóa"}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default StickerPackDetailPage;