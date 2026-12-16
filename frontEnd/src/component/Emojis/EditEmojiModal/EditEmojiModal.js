import React, { useState } from "react";
import classNames from "classnames/bind";
import modalStyles from "../../common/EditModal/EditModal.module.css";
import EditModalShell from "../../common/EditModal/EditModalShell";
import ImagePickerSection from "../../common/EditModal/ImagePickerSection";
import { useImagePreviewField } from "../../../hooks/useImagePreviewField";
import uploadImage from "../../../services/Post/uploadImage.js";
import { updateEmoji } from "../../../services/emoji/updateEmoji.js";
import { ALLOWED_EMOJI_TYPES, MAX_EMOJI_SIZE } from "../../../hooks/useEmojiUpload.js.js";

const cx = classNames.bind(modalStyles);
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;

function validateEmojiFields(name, code) {
    if (name.length < 1 || name.length > 50) {
        return "Tên emoji phải từ 1 đến 50 ký tự";
    }
    if (!EMOJI_CODE_REGEX.test(code)) {
        return "Mã emoji phải có dạng emoji-ten (không dấu, không khoảng trắng)";
    }
    return "";
}

function EditEmojiModal({ emoji, packId, onClose, onUpdated, toast }) {
    const [name, setName] = useState(emoji?.name || "");
    const [code, setCode] = useState(emoji?.code || "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const image = useImagePreviewField({
        initialUrl: emoji?.imageUrl || "",
        allowedTypes: ALLOWED_EMOJI_TYPES,
        maxSize: MAX_EMOJI_SIZE,
        onError: setError,
    });

    if (!emoji) return null;

    const resolveImageUrl = async () => {
        if (!image.file) return emoji.imageUrl;
        const uploadRes = await uploadImage(image.file, "LOOP_EMOJIS");
        if (!uploadRes?.data?.url) {
            throw new Error(uploadRes?.message || "Tải ảnh emoji lên thất bại");
        }
        return uploadRes.data.url;
    };

    const buildPayload = (cleanName, cleanCode, nextImageUrl) => {
        const payload = {};
        if (cleanName !== (emoji.name || "")) payload.name = cleanName;
        if (cleanCode !== (emoji.code || "")) payload.code = cleanCode;
        if (image.file && nextImageUrl !== emoji.imageUrl) {
            payload.imageUrl = nextImageUrl;
        }
        return payload;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        const cleanCode = code.trim();
        const validationError = validateEmojiFields(cleanName, cleanCode);
        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setSaving(true);
        try {
            const nextImageUrl = await resolveImageUrl();
            const payload = buildPayload(cleanName, cleanCode, nextImageUrl);

            if (Object.keys(payload).length === 0) {
                toast.info("Không có thay đổi nào để cập nhật");
                onClose();
                return;
            }

            const res = await updateEmoji(emoji._id, payload);
            if (res?.success) {
                toast.success(res.message || "Cập nhật emoji thành công!");
                onUpdated(packId, res.emoji);
                onClose();
            } else {
                setError(res?.message || "Cập nhật emoji thất bại");
            }
        } catch (err) {
            setError(err.message || "Có lỗi xảy ra khi cập nhật emoji");
        } finally {
            setSaving(false);
        }
    };

    return (
        <EditModalShell
            title="Chỉnh sửa Emoji"
            saving={saving}
            error={error}
            onClose={onClose}
            onSubmit={handleSubmit}
        >
            <ImagePickerSection
                previewSrc={image.displayedUrl}
                alt={name || emoji.name}
                buttonLabel="Đổi ảnh emoji"
                saving={saving}
                onFileSelect={image.selectFile}
            />

            <div className={cx("field")}>
                <label className={cx("label")}>
                    Tên emoji ({name.trim().length}/50)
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
                    placeholder="Ví dụ: Haha"
                    className={cx("input")}
                />
            </div>

            <div className={cx("field")}>
                <label className={cx("label")}>Mã emoji (dạng emoji-ten)</label>
                <input
                    type="text"
                    value={code}
                    disabled={saving}
                    onChange={(e) => {
                        setCode(e.target.value);
                        setError("");
                    }}
                    placeholder="Ví dụ: emoji-haha"
                    className={cx("input")}
                />
            </div>
        </EditModalShell>
    );
}

export default EditEmojiModal;