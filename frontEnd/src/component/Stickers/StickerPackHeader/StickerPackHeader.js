import React from "react";
import classNames from "classnames/bind";
import styles from "../../../pages/StickerPackDetailPage/StickerPackDetailPage.module.css";
import Loading from "../../Loading/Loading";
import { Plus } from "lucide-react";
const cx = classNames.bind(styles);

function StickerPackHeader({
    packInfo,
    stickerCount,
    isAdmin,
    buying,
    currentCoins,
    onBuy,
    onAddStickers,
}) {
    if (!packInfo) return null;

    const price = packInfo.price ?? 0;

    return (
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
                        <span>{stickerCount} sticker</span>
                        <span>•</span>
                        <span>{price.toLocaleString()} 💰</span>
                    </div>
                </div>
            </div>

            {isAdmin ? (
                !packInfo.isDeleted && (
                    <div className={cx("packAction")}>
                        <button
                            type="button"
                            className={cx("addBtn")}
                            onClick={onAddStickers}
                        >
                            <Plus size={16} />
                            Thêm sticker
                        </button>
                    </div>
                )
            ) : (
                <div className={cx("packAction")}>
                    {packInfo.isOwned ? (
                        <button type="button" className={cx("buyBtn", "ownedBtn")} disabled>
                            Đã sở hữu
                        </button>
                    ) : (
                        <button
                            type="button"
                            className={cx("buyBtn")}
                            disabled={buying || currentCoins < price}
                            onClick={onBuy}
                        >
                            {buying ? (
                                <Loading size="small" />
                            ) : (
                                `Mua cả bộ (${price.toLocaleString()} 💰)`
                            )}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

export default StickerPackHeader;