import React, { useState } from "react";
import classNames from "classnames/bind";
import modalStyles from "../../common/EditModal/EditModal.module.css";
import EditModalShell from "../../common/EditModal/EditModalShell";
import ImagePickerSection from "../../common/EditModal/ImagePickerSection";
import CoverQuickPick from "../../common/EditModal/CoverQuickPick";
import { useImagePreviewField } from "../../../hooks/useImagePreviewField";
import uploadImage from "../../../services/Post/uploadImage";
import { updateStickerPack } from "../../../services/shop/updateStickerPack";
import {
    ALLOWED_STICKER_TYPES,
    MAX_STICKER_PRICE,
    MAX_STICKER_SIZE,
} from "../../../hooks/useStickerUpload";

const cx = classNames.bind(modalStyles);

function validateStickerPackFields(name, price, description) {
    if (name.length < 2 || name.length > 50) {
        return "Tên bộ Sticker phải từ 2 đến 50 ký tự";
    }
    const parsedPrice = Number(price);
    if (
        price === "" ||
        !Number.isFinite(parsedPrice) ||
        !Number.isInteger(parsedPrice) ||
        parsedPrice < 0 ||
        parsedPrice > MAX_STICKER_PRICE
    ) {
        return `Giá phải là số nguyên từ 0 đến ${MAX_STICKER_PRICE.toLocaleString()}`;
    }
    if (description.length > 200) {
        return "Mô tả tối đa 200 ký tự";
    }
    return "";
}

function EditStickerPackModal({ pack, onClose, onUpdated, toast }) {
    const [name, setName] = useState(pack?.name || "");
    const [price, setPrice] = useState(String(pack?.price ?? 0));
    const [description, setDescription] = useState(pack?.description || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const cover = useImagePreviewField({
        initialUrl: pack?.coverImage || "",
        allowedTypes: ALLOWED_STICKER_TYPES,
        maxSize: MAX_STICKER_SIZE,
        onError: setError,
    });

    if (!pack) return null;

    const activeStickers = (pack.stickers || []).filter((s) => !s.isDeleted);

    const resolveCoverUrl = async () => {
        if (!cover.file) return cover.selectedUrl;
        const uploadRes = await uploadImage(cover.file, "LOOP_STICKERS");
        if (!uploadRes?.data?.url) {
            throw new Error(uploadRes?.message || "Tải ảnh bìa lên thất bại");
        }
        return uploadRes.data.url;
    };

    const buildPayload = (cleanName, parsedPrice, cleanDesc, nextCoverImage) => {
        const payload = {};
        if (cleanName !== (pack.name || "")) payload.name = cleanName;
        if (parsedPrice !== Number(pack.price ?? 0)) payload.price = parsedPrice;
        if (cleanDesc !== (pack.description || "")) payload.description = cleanDesc;
        if (nextCoverImage && nextCoverImage !== pack.coverImage) {
            payload.coverImage = nextCoverImage;
        }
        return payload;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        const cleanDesc = description.trim();
        const validationError = validateStickerPackFields(cleanName, price, cleanDesc);
        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setSaving(true);
        try {
            const nextCoverImage = await resolveCoverUrl();
            const payload = buildPayload(cleanName, Number(price), cleanDesc, nextCoverImage);

            if (Object.keys(payload).length === 0) {
                toast.info("Không có thay đổi nào để cập nhật");
                onClose();
                return;
            }

            const res = await updateStickerPack(pack._id, payload);
            if (res?.success) {
                toast.success(res.message || "Cập nhật bộ sticker thành công!");
                onUpdated(res.pack);
                onClose();
            } else {
                setError(res?.message || "Cập nhật bộ sticker thất bại");
            }
        } catch (err) {
            setError(err.message || "Có lỗi xảy ra khi cập nhật bộ sticker");
        } finally {
            setSaving(false);
        }
    };

    return (
        <EditModalShell
            title="Chỉnh sửa bộ Sticker"
            saving={saving}
            error={error}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            <ImagePickerSection
                previewSrc={cover.displayedUrl}
                alt={name || pack.name}
                buttonLabel="Đổi ảnh bìa"
                saving={saving}
                onFileSelect={cover.selectFile}
            />

            <CoverQuickPick
                label="Hoặc chọn nhanh từ sticker trong bộ"
                items={activeStickers}
                selectedUrl={!cover.file ? cover.selectedUrl : ""}
                disabled={saving}
                onSelect={cover.selectExistingUrl}
            />

            <div className={cx("fieldRow")}>
                <div className={cx("field")}>
                    <label className={cx("label")}>
                        Tên bộ Sticker ({name.trim().length}/50)
                    </label>
                    <input
                        type="text"
                        maxLength={50}
                        value={name}
                        disabled={saving}
                        onChange={(e) => {
                            setName(e.target.value);
                            setError("");
                        }}
                        placeholder="Nhập tên bộ sticker..."
                        className={cx("input")}
                    />
                </div>

                <div className={cx("field")}>
                    <label className={cx("label")}>Giá (Ngân khố)</label>
                    <input
                        type="number"
                        min={0}
                        max={MAX_STICKER_PRICE}
                        value={price}
                        disabled={saving}
                        onChange={(e) => {
                            setPrice(e.target.value);
                            setError("");
                        }}
                        placeholder="0 - 100000"
                        className={cx("input")}
                    />
                </div>
            </div>

            <div className={cx("field")}>
                <label className={cx("label")}>
                    Mô tả ({description.trim().length}/200)
                </label>
                <textarea
                    rows={3}
                    maxLength={200}
                    value={description}
                    disabled={saving}
                    onChange={(e) => {
                        setDescription(e.target.value);
                        setError("");
                    }}
                    placeholder="Mô tả ngắn về bộ sticker..."
                    className={cx("textarea")}
                />
            </div>
        </EditModalShell>
    );
}

export default EditStickerPackModal;