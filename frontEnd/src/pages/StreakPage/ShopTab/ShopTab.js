import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames/bind";
import styles from "./ShopTab.module.css";
import { getShopItems } from "../../../services/shop/getShopItems";
import { getStickerOwned } from "../../../services/shop/getStickerOwned";
import { buySticker } from "../../../services/shop/buySticker";
import { useToast } from "../../../context/ToastContext";
import { setUser } from "../../../redux/userSlice";
import Loading from "../../../component/Loading/Loading";
import { useNavigate } from "react-router-dom";

const cx = classNames.bind(styles);

function ShopTab() {
    const [packs, setPacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const { user, token } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const toast = useToast();

    const navigate = useNavigate();


    const currentCoins = user?.coins ?? 0;

    useEffect(() => {
        const fetchPacks = async () => {
            setLoading(true);
            // Gọi song song 2 API để tối ưu tốc độ tải
            const [shopRes, ownedRes] = await Promise.all([
                getShopItems(),
                getStickerOwned()
            ]);

            if (shopRes.success) {
                const allPacks = shopRes.packs || [];
                const myPacks = ownedRes.success ? (ownedRes.mypacks || []) : []

                // Tạo Set chứa các ID của pack đã sở hữu để tra cứu nhanh
                // Lưu ý: Kiểm tra trong UserStickerPack Model trường lưu ID gói tên là `packId`, `stickerPackId` hay `pack`
                const ownedIds = new Set(
                    myPacks.map((item) => String(item.packStickerId))
                );

                // Gắn thêm thuộc tính isOwned cho từng pack
                const mergedPacks = allPacks.map((pack) => ({
                    ...pack,
                    isOwned: ownedIds.has(String(pack._id)),
                }));

                console.log("Packs", ownedIds)

                setPacks(mergedPacks);
            } else {
                toast.error(shopRes.message || "Không thể tải danh sách cửa hàng");
            }
            setLoading(false);
        };

        fetchPacks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);



    const handleBuy = async (pack) => {
        if (currentCoins < pack.price) {
            toast.error("Ngân khố của bạn không đủ để mua bộ sticker này!");
            return;
        }

        setProcessingId(pack._id);
        const res = await buySticker(pack._id);
        setProcessingId(null);

        if (res.success) {
            toast.success("Mua Bộ Sticker thành công!");
            setPacks((prev) =>
                prev.map((p) => (p._id === pack._id ? { ...p, isOwned: true } : p))
            );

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

    if (loading) {
        return (
            <section className={cx("section")}>
                <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
                    <Loading size="medium" text="Đang tải cửa hàng..." />
                </div>
            </section>
        );
    }

    return (
        <section className={cx("section")}>
            <div className={cx("sectionHeader")}>
                <div className={cx("titleGroup")}>
                    <h2 className={cx("title")}>🛒 Cửa Hàng Bộ Sticker</h2>
                    <p className={cx("desc")}>Dùng Ngân khố của bạn để đổi các bộ sticker độc đáo</p>
                </div>

                <div className={cx("balanceBadge")}>
                    <span className={cx("coinIcon")}>💰</span>
                    <span className={cx("coinValue")}>{currentCoins.toLocaleString()} Ngân khố</span>
                </div>
            </div>

            <div className={cx("grid")}>
                {packs.length > 0 ? (
                    packs.map((pack) => {
                        const isProcessing = processingId === pack._id;

                        return (
                            <div key={pack._id} className={cx("card")} onClick={() => navigate(`/sticker-pack/${pack._id}`, { state: { pack } })}>
                                <div className={cx("imageWrapper")}>
                                    <img src={pack.coverImage} alt={pack.name} className={cx("image")} />
                                </div>

                                {/* Xem trước tối đa 4 tấm trong bộ */}
                                {pack.stickers?.length > 0 && (
                                    <div style={{ display: "flex", gap: "6px", justifyContent: "center", marginTop: "8px" }}>
                                        {pack.stickers.slice(0, 4).map((s) => (
                                            <img
                                                key={s._id}
                                                src={s.imageUrl}
                                                alt={s.name}
                                                title={s.name}
                                                style={{ width: "28px", height: "28px", objectFit: "contain" }}
                                            />
                                        ))}
                                    </div>
                                )}

                                <div className={cx("info")}>
                                    <h3 className={cx("itemName")}>{pack.name}</h3>
                                    <p className={cx("itemDesc")}>
                                        {pack.stickers?.length || 0} tấm • {pack.description || "Bộ sticker đặc biệt"}
                                    </p>
                                </div>

                                <div className={cx("actionArea")} onClick={(e) => e.stopPropagation()}>
                                    <span className={cx("price")}>{pack.price.toLocaleString()} 💰</span>

                                    {pack.isOwned ? (
                                        <button className={cx("buyBtn", "ownedBtn")} disabled>
                                            Đã sở hữu
                                        </button>
                                    ) : (
                                        <button
                                            className={cx("buyBtn")}
                                            disabled={isProcessing || currentCoins < pack.price}
                                            onClick={() => handleBuy(pack)}
                                        >
                                            {isProcessing ? <Loading size="small" /> : "Mua Sticker"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className={cx("emptyText")}>Cửa hàng hiện chưa có bộ sticker nào.</p>
                )}
            </div>
        </section>
    );
}

export default ShopTab;