import React from "react";
import classNames from "classnames/bind";
import { Pencil } from "lucide-react";
import styles from "../../../pages/StickerManagementPage/StickerManagement.module.css";

const cx = classNames.bind(styles);

function StickerPackCard({ pack, onOpen, onEdit, onToggleDelete }) {
    return (
        <div
            className={cx("card", { cardDeleted: pack.isDeleted })}
            onClick={() => onOpen(pack)}
        >
            {!pack.isDeleted && (
                <button
                    type="button"
                    title="Sửa bộ sticker"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(pack);
                    }}
                    className={cx("editIconBtn")}
                >
                    <Pencil size={15} />
                </button>
            )}

            <img src={pack.coverImage} alt={pack.name} className={cx("image")} />
            <h4 className={cx("name")}>{pack.name}</h4>
            <p className={cx("desc")}>
                {pack.stickers?.length || 0} tấm • {pack.description || "Không có mô tả"}
            </p>
            <div className={cx("price")}>{pack.price} Ngân khố</div>

            <div className={cx("actions")}>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleDelete(pack);
                    }}
                    className={cx(pack.isDeleted ? "restoreBtn" : "deleteBtn")}
                >
                    {pack.isDeleted ? "Hoàn tác" : "Xóa"}
                </button>
            </div>
        </div>
    );
}

export default StickerPackCard;