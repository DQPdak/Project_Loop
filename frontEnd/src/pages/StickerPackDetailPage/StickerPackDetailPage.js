import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames/bind";
import styles from "./StickerPackDetailPage.module.css";
import { getStickerByPackId } from "../../services/shop/getStickerByPackId";
import { buySticker } from "../../services/shop/buySticker";
import { softDeleteSticker } from "../../services/shop/softDeleteSticker";
import { restoreSticker } from "../../services/shop/restoreSticker";
import { useToast } from "../../context/ToastContext";
import { setUser } from "../../redux/userSlice";
import EditStickerModal from "../../component/Stickers/EditStickerModals/EditStickerModals";
import StickerPackHeader from "../../component/Stickers/StickerPackHeader/StickerPackHeader";
import StickerCard from "../../component/Stickers/StickerCard/StickerCard";
import Loading from "../../component/Loading/Loading";
import AddPackItemsModal from "../../component/common/AddPackItemsModal/AddPackItemsModal";
import { addStickersToPack } from "../../services/shop/addStickersToPack";
import { MAX_PACK_STICKERS } from "../../hooks/useStickerUpload";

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
    const [editingSticker, setEditingSticker] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);

    const handleStickersAdded = (createdStickers) => {
        setStickers((prev) => [...createdStickers, ...prev]);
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

        if (packId) fetchStickers();

        return () => {
            isMounted = false;
        };
    }, [packId]);

    const handleStickerUpdated = (updatedSticker) => {
        setStickers((prev) =>
            prev.map((s) => (s._id === updatedSticker._id ? { ...s, ...updatedSticker } : s))
        );
    };

    const handleToggleStickerDelete = async (sticker) => {
        const res = sticker.isDeleted
            ? await restoreSticker(sticker._id)
            : await softDeleteSticker(sticker._id);

        if (!res.success) {
            toast.error(res.message || "Thao tác thất bại");
            return;
        }
        toast.success(res.message);
        if (!sticker.isDeleted && editingSticker?._id === sticker._id) {
            setEditingSticker(null);
        }
        setStickers((prev) =>
            prev.map((s) => (s._id === sticker._id ? { ...s, isDeleted: !sticker.isDeleted } : s))
        );
    };

    const handleBuy = async () => {
        if (!packInfo) return;
        if (currentCoins < packInfo.price) {
            toast.error("Ngân khố của bạn không đủ để mua bộ sticker này!");
            return;
        }

        setBuying(true);
        const res = await buySticker(packInfo._id || packId);
        setBuying(false);

        if (!res.success) {
            toast.error(res.message || "Lỗi khi mua hàng");
            return;
        }
        toast.success("Mua Bộ Sticker thành công!");
        setPackInfo((prev) => (prev ? { ...prev, isOwned: true } : prev));
        dispatch(
            setUser({
                user: { ...user, coins: res.coins },
                token: token || localStorage.getItem("token"),
            })
        );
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

            <StickerPackHeader
                packInfo={packInfo}
                stickerCount={stickers.length}
                isAdmin={isAdmin}
                buying={buying}
                currentCoins={currentCoins}
                onBuy={handleBuy}
                onAddStickers={() => setShowAddModal(true)}
            />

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
                    {stickers.map((sticker) => (
                        <StickerCard
                            key={sticker._id}
                            sticker={sticker}
                            isAdmin={isAdmin}
                            isPackDeleted={packInfo?.isDeleted}
                            onEdit={setEditingSticker}
                            onToggleDelete={handleToggleStickerDelete}
                        />
                    ))}
                </div>
            )}

            {isAdmin && editingSticker && (
                <EditStickerModal
                    key={editingSticker._id}
                    sticker={editingSticker}
                    onClose={() => setEditingSticker(null)}
                    onUpdated={handleStickerUpdated}
                    toast={toast}
                />
            )}

            {isAdmin && showAddModal && packInfo && (
                <AddPackItemsModal
                    key={`add-stickers-${packInfo._id || packId}`}
                    title={`Thêm sticker vào bộ "${packInfo.name}"`}
                    itemLabel="sticker"
                    maxTotal={MAX_PACK_STICKERS}
                    currentCount={stickers.filter((s) => !s.isDeleted).length}
                    folder="LOOP_STICKERS"
                    hasCode={false}
                    minNameLength={2}
                    onClose={() => setShowAddModal(false)}
                    onSubmitBatch={(uploadedItems) =>
                        addStickersToPack(packInfo._id || packId, uploadedItems)
                    }
                    onSuccess={(res) => handleStickersAdded(res.stickers || [])}
                />
            )}
        </div>
    );
}

export default StickerPackDetailPage;