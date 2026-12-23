import { useEffect, useRef, useState } from "react";
import uploadImage from "../services/Post/uploadImage";
import { createEmojiPack } from "../services/emoji/createEmojiPack";
import { invalidateEmojiCache } from "./useCustomEmojis";
import { useToast } from "../context/ToastContext";

export const ALLOWED_EMOJI_TYPES = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
];
export const MAX_EMOJI_SIZE = 2 * 1024 * 1024; // 2MB
export const MAX_EMOJIS_PER_PACK =100;
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;

// Chuyển "emoji-haha.png" -> code: "emoji-haha", name: "Haha"
// Chuyển "like.png" -> code: "emoji-like", name: "Like"
function parseFileName(fileName) {
    const base = fileName.replace(/\.[^/.]+$/, "").trim();
    const slug = base
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();

    const code = slug.startsWith("emoji-") ? slug : `emoji-${slug || "icon"}`;
    const cleanName = base.replace(/^emoji[-_]?/i, "").replace(/[_-]+/g, " ").trim() || base;
    const formattedName = cleanName.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 50);

    return { code, name: formattedName };
}

export function useEmojiUpload({ onCreated, folder = "LOOP_EMOJIS" }) {
    const [packName, setPackName] = useState("");
    const [description, setDescription] = useState("");
    const [coverIndex, setCoverIndex] = useState(0);
    const [items, setItems] = useState([]); // [{ id, file, preview, name, code, error }]
    const [submitting, setSubmitting] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });

    const filesInputRef = useRef(null);
    const folderInputRef = useRef(null);
    const toast = useToast();

    useEffect(() => {
        return () => {
            items.forEach((item) => URL.revokeObjectURL(item.preview));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFilesSelected = (fileList) => {
        const rawFiles = Array.from(fileList || []);
        if (rawFiles.length === 0) return;

        const validItems = [];
        let skippedCount = 0;

        for (const file of rawFiles) {
            if (!ALLOWED_EMOJI_TYPES.includes(file.type) || file.size > MAX_EMOJI_SIZE) {
                skippedCount++;
                continue;
            }
            if (items.length + validItems.length >= MAX_EMOJIS_PER_PACK) {
                toast.error(`Mỗi gói tối đa ${MAX_EMOJIS_PER_PACK} emoji!`);
                break;
            }

            const { code, name } = parseFileName(file.name);
            validItems.push({
                id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
                file,
                preview: URL.createObjectURL(file),
                name,
                code,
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
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value, error: "" } : item))
        );
    };

    const removeItem = (indexToRemove) => {
        setItems((prev) => {
            const target = prev[indexToRemove];
            if (target) URL.revokeObjectURL(target.preview);
            const next = prev.filter((_, idx) => idx !== indexToRemove);
            if (coverIndex >= next.length) setCoverIndex(0);
            return next;
        });
    };

    const handleSubmitPack = async (e) => {
        e.preventDefault();

        const cleanPackName = packName.trim();
        const cleanDesc = description.trim();

        if (cleanPackName.length < 2 || cleanPackName.length > 50) {
            toast.error("Tên gói Emoji phải từ 2 đến 50 ký tự!");
            return;
        }
        if (cleanDesc.length > 200) {
            toast.error("Mô tả gói Emoji tối đa 200 ký tự!");
            return;
        }
        if (items.length < 1 || items.length > MAX_EMOJIS_PER_PACK) {
            toast.error(`Gói Emoji phải có từ 1 đến ${MAX_EMOJIS_PER_PACK} ảnh!`);
            return;
        }

        let hasInvalid = false;
        const seenCodes = new Set();
        const checkedItems = items.map((item) => {
            const n = item.name.trim();
            const c = item.code.trim();
            if (n.length < 1 || n.length > 50) {
                hasInvalid = true;
                return { ...item, error: "Tên phải từ 1 đến 50 ký tự" };
            }
            if (!EMOJI_CODE_REGEX.test(c)) {
                hasInvalid = true;
                return { ...item, error: "Mã phải có dạng emoji-ten (không dấu)" };
            }
            if (seenCodes.has(c)) {
                hasInvalid = true;
                return { ...item, error: "Mã bị trùng trong gói" };
            }
            seenCodes.add(c);
            return { ...item, error: "" };
        });

        if (hasInvalid) {
            setItems(checkedItems);
            toast.error("Có emoji chưa hợp lệ, vui lòng kiểm tra lại!");
            return;
        }

        setSubmitting(true);
        setProgress({ current: 0, total: checkedItems.length });

        try {
            const uploadedEmojis = [];
            for (let i = 0; i < checkedItems.length; i++) {
                setProgress({ current: i + 1, total: checkedItems.length });
                const uploadRes = await uploadImage(checkedItems[i].file, folder);
                const imageUrl = uploadRes?.data?.url;

                if (!imageUrl) {
                    toast.error(`Tải ảnh "${checkedItems[i].name}" thất bại!`);
                    return;
                }
                uploadedEmojis.push({
                    name: checkedItems[i].name.trim(),
                    code: checkedItems[i].code.trim(),
                    imageUrl,
                });
            }

            const coverImage =
                uploadedEmojis[coverIndex]?.imageUrl || uploadedEmojis[0].imageUrl;

            const res = await createEmojiPack({
                name: cleanPackName,
                description: cleanDesc,
                coverImage,
                emojis: uploadedEmojis,
            });

            if (res.success) {
                toast.success("Tạo gói Emoji thành công!");
                invalidateEmojiCache();
                items.forEach((item) => URL.revokeObjectURL(item.preview));
                setPackName("");
                setDescription("");
                setCoverIndex(0);
                setItems([]);
                if (onCreated) onCreated(res.pack);
            } else {
                toast.error(res.message || "Không thể tạo gói Emoji");
            }
        } catch (err) {
            toast.error("Có lỗi xảy ra khi đăng gói Emoji");
        } finally {
            setSubmitting(false);
            setProgress({ current: 0, total: 0 });
        }
    };

    return {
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
    };
}