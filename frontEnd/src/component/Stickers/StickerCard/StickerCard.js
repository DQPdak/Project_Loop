import React from "react";
import classNames from "classnames/bind";
import { Pencil } from "lucide-react";
import styles from "../../../pages/StickerPackDetailPage/StickerPackDetailPage.module.css";

const cx = classNames.bind(styles);

function StickerCard({ sticker, isAdmin, isPackDeleted, onEdit, onToggleDelete }) {
    return (
        <div
            className={cx("card")}
            style={
                sticker.isDeleted
                    ? { opacity: 0.55, border: "1px dashed #ef4444" }
                    : undefined
            }
        >
            {isAdmin && !sticker.isDeleted && !isPackDeleted && (
                <button
                    type="button"
                    title="Chỉnh sửa sticker"
                    onClick={() => onEdit(sticker)}
                    className={cx("editIconBtn")}
                >
                    <Pencil size={14} />
                </button>
            )}

            <img src={sticker.imageUrl} alt={sticker.name} className={cx("stickerImg")} />
            <span className={cx("stickerName")}>{sticker.name}</span>

            {isAdmin && (
                <button
                    type="button"
                    onClick={() => onToggleDelete(sticker)}
                    className={cx(sticker.isDeleted ? "restoreBtn" : "deleteBtn")}
                    style={{ marginTop: "8px" }}
                >
                    {sticker.isDeleted ? "Hoàn tác" : "Xóa"}
                </button>
            )}
        </div>
    );
}

export default StickerCard;