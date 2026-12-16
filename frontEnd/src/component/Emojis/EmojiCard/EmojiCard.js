import React from "react";
import classNames from "classnames/bind";
import { Pencil } from "lucide-react";
import styles from "../../../pages/Admin/EmojiManagementPage/EmojiManagement.module.css";

const cx = classNames.bind(styles);

function EmojiCard({ emoji, isPackDeleted, onEdit, onToggleDelete }) {
    return (
        <div className={cx("emojiCard", { emojiCardDeleted: emoji.isDeleted })}>
            {!isPackDeleted && !emoji.isDeleted && (
                <button
                    type="button"
                    title="Chỉnh sửa emoji"
                    onClick={onEdit}
                    className={cx("editIconBtn")}
                >
                    <Pencil size={14} />
                </button>
            )}

            <img src={emoji.imageUrl} alt={emoji.name} className={cx("emojiImg")} />
            <span className={cx("emojiName")}>{emoji.name}</span>
            <span className={cx("emojiCode")}>[{emoji.code}]</span>

            <button
                type="button"
                onClick={onToggleDelete}
                className={cx(emoji.isDeleted ? "restoreBtn" : "deleteBtn")}
            >
                {emoji.isDeleted ? "Hoàn tác" : "Xóa"}
            </button>
        </div>
    );
}

export default EmojiCard;