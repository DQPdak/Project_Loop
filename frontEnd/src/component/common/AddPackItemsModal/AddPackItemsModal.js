import React, { useEffect, useRef, useState } from "react";
import classNames from "classnames/bind";
import { FolderOpen, ImagePlus, X } from "lucide-react";
import styles from "./AddPackItemsModal.module.css";
import uploadImage from "../../../services/Post/uploadImage";
import { useToast } from "../../../context/ToastContext";

const cx = classNames.bind(styles);

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;

function parseItemFromFileName(fileName, hasCode) {
    const base = fileName.replace(/\.[^/.]+$/, "").trim();
    const cleanName =
        (hasCode ? base.replace(/^emoji[-_]?/i, "") : base)
            .replace(/[_-]+/g, " ")
            .trim() || base;
    const name = cleanName.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 50);

    if (!hasCode) return { name };

    const slug = base
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();

    return {
        name,
        code: slug.startsWith("emoji-") ? slug : `emoji-${slug || "icon"}`,
    };
}

function AddPackItemsModal({
    title,
    itemLabel = "item",
    maxTotal,
    currentCount = 0,
    folder,
    hasCode = false,
    minNameLength = 2,
    existingCodes = [],
    onClose,
    onSubmitBatch,
    onSuccess,
}) {
    const [items, setItems] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [error, setError] = useState("");

    const filesInputRef = useRef(null);
    const folderInputRef = useRef(null);
    const itemsRef = useRef([]);
    const uploadedUrlCacheRef = useRef(new Map());
    const toast = useToast();

    const remainingSlots = Math.max(0, maxTotal - currentCount);

    useEffect(() => {
        itemsRef.current = items;
    }, [items]);

    useEffect(() => {
        return () => {
            itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
        };
    }, []);

    const handleFilesSelected = (fileList) => {
        const rawFiles = Array.from(fileList || []);
        if (rawFiles.length === 0) return;

        setError("");
        const validItems = [];
        let skippedCount = 0;

        for (const file of rawFiles) {
            if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE) {
                skippedCount++;
                continue;
            }
            if (items.length + validItems.length >= remainingSlots) {
                toast.error(
                    remainingSlots === 0
                        ? `Gói đã đạt tối đa ${maxTotal} ${itemLabel}!`
                        : `Chỉ có thể thêm tối đa ${remainingSlots} ${itemLabel} nữa!`
                );
                break;
            }

            const parsed = parseItemFromFileName(file.name, hasCode);
            validItems.push({
                id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
                file,
                preview: URL.createObjectURL(file),
                name: parsed.name,
                code: parsed.code || "",
                error: "",
            });
        }

        if (skippedCount > 0) {
            toast.error(`Đã bỏ qua ${skippedCount} file không hợp lệ (sai định dạng hoặc > 2MB).`);
        }

        if (validItems.length > 0) {
            setItems((prev) => [...prev, ...validItems]);
        }

        if (filesInputRef.current) filesInputRef.current.value = "";
        if (folderInputRef.current) folderInputRef.current.value = "";
    };

    const updateItemField = (id, field, value) => {
        setError("");
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value, error: "" } : item))
        );
    };

    const removeItem = (indexToRemove) => {
        setItems((prev) => {
            const target = prev[indexToRemove];
            if (target) {
                URL.revokeObjectURL(target.preview);
                uploadedUrlCacheRef.current.delete(target.id);
            }
            return prev.filter((_, idx) => idx !== indexToRemove);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (items.length === 0) {
            setError(`Vui lòng chọn ít nhất 1 ${itemLabel} để thêm.`);
            return;
        }
        if (items.length > remainingSlots) {
            setError(`Chỉ được thêm tối đa ${remainingSlots} ${itemLabel} nữa.`);
            return;
        }

        let hasInvalid = false;
        const seenCodes = new Set();
        const existingCodeSet = new Set(existingCodes);

        const checkedItems = items.map((item) => {
            const cleanName = item.name.trim();
            if (cleanName.length < minNameLength || cleanName.length > 50) {
                hasInvalid = true;
                return { ...item, error: `Tên phải từ ${minNameLength} đến 50 ký tự` };
            }

            if (hasCode) {
                const cleanCode = item.code.trim();
                if (!EMOJI_CODE_REGEX.test(cleanCode)) {
                    hasInvalid = true;
                    return { ...item, error: "Mã phải có dạng emoji-ten (không dấu)" };
                }
                if (seenCodes.has(cleanCode)) {
                    hasInvalid = true;
                    return { ...item, error: "Mã bị trùng trong danh sách thêm" };
                }
                if (existingCodeSet.has(cleanCode)) {
                    hasInvalid = true;
                    return { ...item, error: "Mã đã tồn tại trong gói này" };
                }
                seenCodes.add(cleanCode);
            }

            return { ...item, error: "" };
        });

        if (hasInvalid) {
            setItems(checkedItems);
            setError(`Có ${itemLabel} chưa hợp lệ, vui lòng kiểm tra lại.`);
            return;
        }

        setSubmitting(true);
        setProgress({ current: 0, total: checkedItems.length });

        try {
            const uploadedItems = [];
            for (let i = 0; i < checkedItems.length; i++) {
                const currentItem = checkedItems[i];
                setProgress({ current: i + 1, total: checkedItems.length });

                let imageUrl = uploadedUrlCacheRef.current.get(currentItem.id);
                if (!imageUrl) {
                    const uploadRes = await uploadImage(currentItem.file, folder);
                    imageUrl = uploadRes?.data?.url;
                    if (!imageUrl) {
                        setError(`Tải ảnh "${currentItem.name}" thất bại!`);
                        return;
                    }
                    uploadedUrlCacheRef.current.set(currentItem.id, imageUrl);
                }

                uploadedItems.push(
                    hasCode
                        ? {
                            name: currentItem.name.trim(),
                            code: currentItem.code.trim(),
                            imageUrl,
                        }
                        : {
                            name: currentItem.name.trim(),
                            imageUrl,
                        }
                );
            }

            const res = await onSubmitBatch(uploadedItems);
            if (!res?.success) {
                setError(res?.message || `Không thể thêm ${itemLabel}`);
                return;
            }

            toast.success(res.message || `Đã thêm ${uploadedItems.length} ${itemLabel}!`);
            itemsRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
            uploadedUrlCacheRef.current.clear();
            onSuccess?.(res);
            onClose();
        } catch (err) {
            setError(`Có lỗi xảy ra khi thêm ${itemLabel}`);
        } finally {
            setSubmitting(false);
            setProgress({ current: 0, total: 0 });
        }
    };

    return (
        <div className={cx("overlay")} onClick={() => !submitting && onClose()}>
            <div className={cx("modal")} onClick={(e) => e.stopPropagation()}>
                <div className={cx("header")}>
                    <div>
                        <h3 className={cx("title")}>{title}</h3>
                        <p className={cx("subtitle")}>
                            Hiện có {currentCount}/{maxTotal} {itemLabel} • Còn thêm được{" "}
                            <strong>{remainingSlots}</strong>
                        </p>
                    </div>
                    <button
                        type="button"
                        className={cx("closeBtn")}
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Đóng"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={cx("body")}>
                    <div className={cx("toolbar")}>
                        <button
                            type="button"
                            disabled={submitting || remainingSlots === 0}
                            onClick={() => filesInputRef.current?.click()}
                            className={cx("btnSecondary")}
                        >
                            <ImagePlus size={16} />
                            Chọn nhiều ảnh
                        </button>

                        <button
                            type="button"
                            disabled={submitting || remainingSlots === 0}
                            onClick={() => folderInputRef.current?.click()}
                            className={cx("btnPrimary")}
                        >
                            <FolderOpen size={16} />
                            Chọn cả thư mục
                        </button>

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

                    {remainingSlots === 0 ? (
                        <div className={cx("emptyBox")}>
                            Gói này đã đạt giới hạn tối đa {maxTotal} {itemLabel}.
                        </div>
                    ) : items.length === 0 ? (
                        <div className={cx("emptyBox")}>
                            Chọn ảnh (.png, .jpg, .webp, .gif, tối đa 2MB/ảnh) để thêm vào gói.
                        </div>
                    ) : (
                        <div className={cx("grid")}>
                            {items.map((item, idx) => (
                                <div
                                    key={item.id}
                                    className={cx("card", { cardError: Boolean(item.error) })}
                                >
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={() => removeItem(idx)}
                                        title="Bỏ ảnh này"
                                        className={cx("removeBtn")}
                                    >
                                        ×
                                    </button>

                                    <div className={cx("previewBox")}>
                                        <img
                                            src={item.preview}
                                            alt={item.name}
                                            className={cx("previewImg")}
                                        />
                                    </div>

                                    <input
                                        type="text"
                                        maxLength={50}
                                        value={item.name}
                                        disabled={submitting}
                                        onChange={(e) =>
                                            updateItemField(item.id, "name", e.target.value)
                                        }
                                        placeholder={`Tên (${minNameLength}-50 ký tự)`}
                                        className={cx("input")}
                                    />

                                    {hasCode && (
                                        <input
                                            type="text"
                                            value={item.code}
                                            disabled={submitting}
                                            onChange={(e) =>
                                                updateItemField(item.id, "code", e.target.value)
                                            }
                                            placeholder="Mã: emoji-haha"
                                            className={cx("input")}
                                        />
                                    )}

                                    {item.error && (
                                        <span className={cx("itemError")}>{item.error}</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {error && <p className={cx("errorText")}>{error}</p>}

                    <div className={cx("footer")}>
                        <button
                            type="button"
                            className={cx("cancelBtn")}
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className={cx("saveBtn")}
                            disabled={submitting || items.length === 0 || remainingSlots === 0}
                        >
                            {submitting
                                ? `Đang tải lên (${progress.current}/${progress.total})...`
                                : `Thêm ${items.length} ${itemLabel}`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AddPackItemsModal;