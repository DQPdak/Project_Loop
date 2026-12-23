import React from "react";
import classNames from "classnames/bind";
import styles from "./EmojiUploadForm.module.css";
import { useEmojiUpload, MAX_EMOJIS_PER_PACK } from "../../../hooks/useEmojiUpload.js.js";

const cx = classNames.bind(styles);

function EmojiUploadForm({ onCreated, folder = "LOOP_EMOJIS" }) {
    const {
        packName,
        setPackName,
        description,
        setDescription,
        coverIndex,
        setCoverIndex,
        items,
        submitting,
        progress,
        filesInputRef,
        folderInputRef,
        handleFilesSelected,
        updateItemField,
        removeItem,
        handleSubmitPack,
    } = useEmojiUpload({ onCreated, folder });

    return (
        <form onSubmit={handleSubmitPack} className={cx("form")}>
            <div className={cx("header")}>
                <h3 className={cx("title")}>
                    Tạo Gói Emoji mới (1 - {MAX_EMOJIS_PER_PACK} emoji/gói)
                </h3>

                <div className={cx("buttonGroup")}>
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => filesInputRef.current?.click()}
                        className={cx("btnSecondary")}
                    >
                        + Chọn nhiều ảnh
                    </button>

                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => folderInputRef.current?.click()}
                        className={cx("btnPrimary")}
                    >
                        📁 Chọn cả thư mục
                    </button>
                </div>

                <input
                    ref={filesInputRef}
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                    className={cx("hiddenInput")}
                    onChange={(e) => handleFilesSelected(e.target.files)}
                />

                <input
                    ref={folderInputRef}
                    type="file"
                    webkitdirectory=""
                    directory=""
                    multiple
                    className={cx("hiddenInput")}
                    onChange={(e) => handleFilesSelected(e.target.files)}
                />
            </div>

            <div className={cx("infoGrid")}>
                <div className={cx("field")}>
                    <label className={cx("label")}>
                        Tên Gói Emoji ({packName.trim().length}/50)
                    </label>
                    <input
                        type="text"
                        maxLength={50}
                        value={packName}
                        disabled={submitting}
                        onChange={(e) => setPackName(e.target.value)}
                        placeholder="Ví dụ: Emoji Mặc Định"
                        className={cx("input")}
                    />
                </div>

                <div className={cx("field")}>
                    <label className={cx("label")}>
                        Mô tả ({description.trim().length}/200)
                    </label>
                    <input
                        type="text"
                        maxLength={200}
                        value={description}
                        disabled={submitting}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Mô tả ngắn về gói emoji..."
                        className={cx("input")}
                    />
                </div>
            </div>

            {items.length > 0 && (
                <div className={cx("grid")}>
                    {items.map((item, idx) => (
                        <div
                            key={item.id}
                            className={cx("card", {
                                cardCover: coverIndex === idx,
                                cardError: Boolean(item.error),
                            })}
                        >
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => removeItem(idx)}
                                title="Xóa"
                                className={cx("removeBtn")}
                            >
                                ×
                            </button>

                            <div className={cx("previewBox")}>
                                <img src={item.preview} alt={item.name} className={cx("previewImg")} />
                            </div>

                            <input
                                type="text"
                                maxLength={50}
                                value={item.name}
                                disabled={submitting}
                                onChange={(e) => updateItemField(item.id, "name", e.target.value)}
                                placeholder="Tên emoji"
                                className={cx("input")}
                            />

                            <input
                                type="text"
                                value={item.code}
                                disabled={submitting}
                                onChange={(e) => updateItemField(item.id, "code", e.target.value)}
                                placeholder="Mã: emoji-haha"
                                className={cx("input")}
                            />

                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setCoverIndex(idx)}
                                className={cx("coverBtn", { coverBtnActive: coverIndex === idx })}
                            >
                                {coverIndex === idx ? "★ Đang làm ảnh bìa" : "Đặt làm ảnh bìa"}
                            </button>

                            {item.error && <span className={cx("errorText")}>{item.error}</span>}
                        </div>
                    ))}
                </div>
            )}

            {items.length > 0 && (
                <button type="submit" disabled={submitting} className={cx("submitBtn")}>
                    {submitting
                        ? `Đang tải lên (${progress.current}/${progress.total})...`
                        : `Đăng Gói Emoji (${items.length} biểu tượng)`}
                </button>
            )}
        </form>
    );
}

export default EmojiUploadForm;