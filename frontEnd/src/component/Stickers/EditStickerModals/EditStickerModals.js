import React, { useState } from "react";
import classNames from "classnames/bind";
import modalStyles from "../../common/EditModal/EditModal.module.css";
import EditModalShell from "../../common/EditModal/EditModalShell";
import ImagePickerSection from "../../common/EditModal/ImagePickerSection";
import { useImagePreviewField } from "../../../hooks/useImagePreviewField";
import uploadImage from "../../../services/Post/uploadImage";
import { updateSticker } from "../../../services/shop/updateSticker";
import { ALLOWED_STICKER_TYPES, MAX_STICKER_SIZE } from "../../../hooks/useStickerUpload";

const cx = classNames.bind(modalStyles);

function EditStickerModal({ sticker, onClose, onUpdated, toast }) {
    const [name, setName] = useState(sticker?.name || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const image = useImagePreviewField({
        initialUrl: sticker?.imageUrl || "",
        allowedTypes: ALLOWED_STICKER_TYPES,
        maxSize: MAX_STICKER_SIZE,
        onError: setError,
    });

    if (!sticker) return null;

    const resolveImageUrl = async () => {
        if (!image.file) return sticker.imageUrl;
        const uploadRes = await uploadImage(image.file, "LOOP_STICKERS");
        if (!uploadRes?.data?.url) {
            throw new Error(uploadRes?.message || "Tải ảnh sticker lên thất bại");
        }
        return uploadRes.data.url;
    };

    const buildPayload = (cleanName, nextImageUrl) => {
        const payload = {};
        if (cleanName !== (sticker.name || "")) payload.name = cleanName;
        if (image.file && nextImageUrl !== sticker.imageUrl) {
            payload.imageUrl = nextImageUrl;
        }
        return payload;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        if (cleanName.length < 2 || cleanName.length > 50) {
            setError("Tên sticker phải từ 2 đến 50 ký tự");
            return;
        }

        setError("");
        setSaving(true);
        try {
            const nextImageUrl = await resolveImageUrl();
            const payload = buildPayload(cleanName, nextImageUrl);

            if (Object.keys(payload).length === 0) {
                toast.info("Không có thay đổi nào để cập nhật");
                onClose();
                return;
            }

            const res = await updateSticker(sticker._id, payload);
            if (res?.success) {
                toast.success(res.message || "Cập nhật sticker thành công!");
                onUpdated(res.sticker);
                onClose();
            } else {
                setError(res?.message || "Cập nhật sticker thất bại");
            }
        } catch (err) {
            setError(err.message || "Có lỗi xảy ra khi cập nhật sticker");
        } finally {
            setSaving(false);
        }
    };

    return (
        <EditModalShell
            title="Chỉnh sửa Sticker"
            saving={saving}
            error={error}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            <ImagePickerSection
                previewSrc={image.displayedUrl}
                alt={name || sticker.name}
                buttonLabel="Đổi ảnh sticker"
                saving={saving}
                onFileSelect={image.selectFile}
            />

            <div className={cx("field")}>
                <label className={cx("label")}>
                    Tên sticker ({name.trim().length}/50)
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
                    placeholder="Nhập tên sticker..."
                    className={cx("input")}
                />
            </div>
        </EditModalShell>
    );
}

export default EditStickerModal;