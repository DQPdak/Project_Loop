import React from "react";
import classNames from "classnames/bind";
import { Pencil, Plus } from "lucide-react";
import styles from "../../../pages/Admin/EmojiManagementPage/EmojiManagement.module.css";
import EmojiCard from "../EmojiCard/EmojiCard";

const cx = classNames.bind(styles);

function EmojiPackCard({
    pack,
    filterTab,
    onEditPack,
    onAddEmojis,
    onTogglePack,
    onEditEmoji,
    onToggleEmoji,
}) {
    const visibleEmojis = (pack.emojis || []).filter((e) =>
        filterTab === "deleted" ? pack.isDeleted || e.isDeleted : !e.isDeleted
    );

    return (
        <div className={cx("packCard", { packDeleted: pack.isDeleted })}>
            <div className={cx("packHeader")}>
                <div className={cx("packInfo")}>
                    <img src={pack.coverImage} alt={pack.name} className={cx("packCover")} />
                    <div>
                        <h3 className={cx("packTitle")}>{pack.name}</h3>
                        <p className={cx("packMeta")}>
                            {(pack.emojis || []).length} biểu tượng •{" "}
                            {pack.description || "Không có mô tả"}
                        </p>
                    </div>
                </div>

                <div className={cx("packActions")}>
                    {!pack.isDeleted && (
                        <>
                            <button
                                type="button"
                                onClick={() => onAddEmojis(pack)}
                                className={cx("addBtn")}
                            >
                                <Plus size={14} />
                                Thêm emoji
                            </button>
                            <button
                                type="button"
                                onClick={() => onEditPack(pack)}
                                className={cx("editBtn")}
                            >
                                <Pencil size={14} />
                                Sửa gói
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        onClick={() => onTogglePack(pack)}
                        className={cx(pack.isDeleted ? "restoreBtn" : "deleteBtn")}
                    >
                        {pack.isDeleted ? "↺ Hoàn tác gói" : "🗑 Xóa gói"}
                    </button>
                </div>
            </div>

            <div className={cx("emojiGrid")}>
                {visibleEmojis.map((emoji) => (
                    <EmojiCard
                        key={emoji._id}
                        emoji={emoji}
                        isPackDeleted={pack.isDeleted}
                        onEdit={() => onEditEmoji(pack._id, emoji)}
                        onToggleDelete={() => onToggleEmoji(pack._id, emoji)}
                    />
                ))}
            </div>
        </div>
    );
}

export default EmojiPackCard;