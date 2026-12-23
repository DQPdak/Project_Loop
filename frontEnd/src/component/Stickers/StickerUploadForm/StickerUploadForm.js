import React from "react";
import classNames from "classnames/bind";
import styles from "./StickerUploadForm.module.css";
import {
    useStickerUpload,
    MAX_PACK_STICKERS,
    MAX_STICKER_PRICE,
} from "../../../hooks/useStickerUpload";

const cx = classNames.bind(styles);

function StickerUploadForm({ onCreated, folder = "LOOP_STICKERS" }) {
    const {
        packName,
        setPackName,
        price,
        setPrice,
        isFree,
        handleToggleFree,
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
        updateItemName,
        removeItem,
        handleSubmitPack,
    } = useStickerUpload({ onCreated, folder });

    return (
        <form onSubmit={handleSubmitPack} className={cx("form")}>
            <div className={cx("header")}>
                <h3 className={cx("title")}>
                    Tạo Bộ Sticker mới (1 - {MAX_PACK_STICKERS} tấm/bộ)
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

            {/* Thông tin chung của cả Bộ */}
            <div className={cx("packInfoGrid")}>
                <div className={cx("field")}>
                    <label className={cx("label")}>Tên Bộ Sticker ({packName.trim().length}/50)</label>
                    <input
                        type="text"
                        maxLength={50}
                        value={packName}
                        disabled={submitting}
                        onChange={(e) => setPackName(e.target.value)}
                        placeholder="Ví dụ: Cún Con Đáng Yêu"
                        className={cx("input")}
                    />
                </div>

                <div className={cx("field")}>
                    <label className={cx("label")}>
                        Giá Bộ (0 - {MAX_STICKER_PRICE.toLocaleString()})
                    </label>
                    <input
                        type="number"
                        min={0}
                        max={MAX_STICKER_PRICE}
                        step={1}
                        value={isFree ? "0" : price}
                        disabled={submitting || isFree}
                        onChange={(e) => setPrice(e.target.value)}
                        className={cx("input")}
                    />
                </div>
            </div>

            <label className={cx("freeToggle")}>
                <input
                    type="checkbox"
                    checked={isFree}
                    disabled={submitting}
                    onChange={(e) => handleToggleFree(e.target.checked)}
                />
                <span>
                    Miễn phí mặc định cho tất cả người dùng
                </span>
            </label>

            <div className={cx("field")}>
                <label className={cx("label")}>Mô tả bộ ({description.trim().length}/200)</label>
                <input
                    type="text"
                    maxLength={200}
                    value={description}
                    disabled={submitting}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả ngắn về bộ sticker..."
                    className={cx("input")}
                />
            </div>

            {/* Danh sách các tấm trong bộ */}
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
                                onChange={(e) => updateItemName(item.id, e.target.value)}
                                placeholder="Tên tấm (2-50 ký tự)"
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
                        ? `Đang tải ảnh lên (${progress.current}/${progress.total})...`
                        : isFree
                            ? `Đăng Bộ Sticker Miễn Phí (${items.length} tấm)`
                            : `Đăng Bộ Sticker (${items.length} tấm)`}
                </button>
            )}
        </form>
    );
}

export default StickerUploadForm;