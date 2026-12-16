import React, { useState } from "react";
import classNames from "classnames/bind";
import modalStyles from "../../common/EditModal/EditModal.module.css";
import EditModalShell from "../../common/EditModal/EditModalShell";
import ImagePickerSection from "../../common/EditModal/ImagePickerSection";
import CoverQuickPick from "../../common/EditModal/CoverQuickPick";
import { useImagePreviewField } from "../../../hooks/useImagePreviewField";
import uploadImage from "../../../services/Post/uploadImage.js";
import { updateEmojiPack } from "../../../services/emoji/updateEmojiPack.js";
import { ALLOWED_EMOJI_TYPES, MAX_EMOJI_SIZE } from "../../../hooks/useEmojiUpload.js.js";

const cx = classNames.bind(modalStyles);

function validatePackFields(name, description) {
    if (name.length < 2 || name.length > 50) {
        return "Tên gói Emoji phải từ 2 đến 50 ký tự";
    }
    if (description.length > 200) {
        return "Mô tả gói Emoji tối đa 200 ký tự";
    }
    return "";
}

function EditEmojiPackModal({ pack, onClose, onUpdated, toast }) {
    const [name, setName] = useState(pack?.name || "");
    const [description, setDescription] = useState(pack?.description || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const cover = useImagePreviewField({
        initialUrl: pack?.coverImage || "",
        allowedTypes: ALLOWED_EMOJI_TYPES,
        maxSize: MAX_EMOJI_SIZE,
        onError: setError,
    });

    if (!pack) return null;

    const activeEmojis = (pack.emojis || []).filter((e) => !e.isDeleted);

    const resolveCoverUrl = async () => {
        if (!cover.file) return cover.selectedUrl;
        const uploadRes = await uploadImage(cover.file, "LOOP_EMOJIS");
        if (!uploadRes?.data?.url) {
            throw new Error(uploadRes?.message || "Tải ảnh bìa lên thất bại");
        }
        return uploadRes.data.url;
    };

    const buildPayload = (cleanName, cleanDesc, nextCoverImage) => {
        const payload = {};
        if (cleanName !== (pack.name || "")) payload.name = cleanName;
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
        const validationError = validatePackFields(cleanName, cleanDesc);
        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setSaving(true);
        try {
            const nextCoverImage = await resolveCoverUrl();
            const payload = buildPayload(cleanName, cleanDesc, nextCoverImage);

            if (Object.keys(payload).length === 0) {
                toast.info("Không có thay đổi nào để cập nhật");
                onClose();
                return;
            }

            const res = await updateEmojiPack(pack._id, payload);
            if (res?.success) {
                toast.success(res.message || "Cập nhật gói Emoji thành công!");
                onUpdated(res.pack);
                onClose();
            } else {
                setError(res?.message || "Cập nhật gói Emoji thất bại");
            }
        } catch (err) {
            setError(err.message || "Có lỗi xảy ra khi cập nhật gói Emoji");
        } finally {
            setSaving(false);
        }
    };

    return (
        <EditModalShell
            title="Chỉnh sửa gói Emoji"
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
                label="Hoặc chọn nhanh từ emoji trong gói"
                items={activeEmojis}
                selectedUrl={!cover.file ? cover.selectedUrl : ""}
                disabled={saving}
                onSelect={cover.selectExistingUrl}
            />

            <div className={cx("field")}>
                <label className={cx("label")}>
                    Tên gói Emoji ({name.trim().length}/50)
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
                    placeholder="Nhập tên gói emoji..."
                    className={cx("input")}
                />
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
                    placeholder="Mô tả ngắn về gói emoji..."
                    className={cx("textarea")}
                />
            </div>
        </EditModalShell>
    );
}

export default EditEmojiPackModal;