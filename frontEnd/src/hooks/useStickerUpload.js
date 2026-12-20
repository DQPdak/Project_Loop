import { useEffect, useRef, useState } from "react";
import uploadImage from "../services/Post/uploadImage";
import { createSticker } from "../services/shop/createSticker";
import { createFreeStickerPack } from "../services/shop/createFreeStickerPack";
import { useToast } from "../context/ToastContext";

export const ALLOWED_STICKER_TYPES = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
];
export const MAX_STICKER_SIZE = 2 * 1024 * 1024; // 2MB / tấm
export const MAX_PACK_STICKERS = 50; // Khớp giới hạn BE (1-50 tấm/bộ)
export const MAX_STICKER_PRICE = 100000;

function formatFileNameToTitle(fileName) {
    const raw = fileName.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim();
    const formatted = raw.replace(/\b\w/g, (c) => c.toUpperCase());
    return formatted.slice(0, 50);
}

export function useStickerUpload({ onCreated, folder = "LOOP_STICKERS" }) {
    const [packName, setPackName] = useState("");
    const [price, setPrice] = useState("100");
    const [description, setDescription] = useState("");
    const [coverIndex, setCoverIndex] = useState(0);
    const [items, setItems] = useState([]); // [{ id, file, preview, name, error }]
    const [submitting, setSubmitting] = useState(false);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [isFree, setIsFree] = useState(false);
    const filesInputRef = useRef(null);
    const folderInputRef = useRef(null);
    const toast = useToast();

    useEffect(() => {
        return () => {
            items.forEach((item) => URL.revokeObjectURL(item.preview));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleToggleFree = (checked) => {
        setIsFree(checked);
        if (checked) {
            setPrice("0");
        } else if (price === "0") {
            setPrice("100");
        }
    };

    const handleFilesSelected = (fileList) => {
        const rawFiles = Array.from(fileList || []);
        if (rawFiles.length === 0) return;

        const validItems = [];
        let skippedCount = 0;

        for (const file of rawFiles) {
            if (!ALLOWED_STICKER_TYPES.includes(file.type) || file.size > MAX_STICKER_SIZE) {
                skippedCount++;
                continue;
            }
            if (items.length + validItems.length >= MAX_PACK_STICKERS) {
                toast.error(`Mỗi bộ chỉ chứa tối đa ${MAX_PACK_STICKERS} sticker!`);
                break;
            }

            validItems.push({
                id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
                file,
                preview: URL.createObjectURL(file),
                name: formatFileNameToTitle(file.name),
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

    const updateItemName = (id, value) => {
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, name: value, error: "" } : item))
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
        const parsedPrice = Number(price);

        if (cleanPackName.length < 2 || cleanPackName.length > 50) {
            toast.error("Tên bộ Sticker phải từ 2 đến 50 ký tự!");
            return;
        }
        if (
            !isFree &&
            (price === "" ||
                !Number.isFinite(parsedPrice) ||
                !Number.isInteger(parsedPrice) ||
                parsedPrice < 0 ||
                parsedPrice > MAX_STICKER_PRICE)
        ) {
            toast.error(`Giá bộ phải là số nguyên từ 0 đến ${MAX_STICKER_PRICE.toLocaleString()}!`);
            return;
        }
        if (cleanDesc.length > 200) {
            toast.error("Mô tả tối đa 200 ký tự!");
            return;
        }
        if (items.length < 1 || items.length > MAX_PACK_STICKERS) {
            toast.error(`Bộ sticker phải có từ 1 đến ${MAX_PACK_STICKERS} tấm ảnh!`);
            return;
        }

        let hasInvalidItem = false;
        const checkedItems = items.map((item) => {
            const n = item.name.trim();
            if (n.length < 2 || n.length > 50) {
                hasInvalidItem = true;
                return { ...item, error: "Tên phải từ 2 đến 50 ký tự" };
            }
            return { ...item, error: "" };
        });

        if (hasInvalidItem) {
            setItems(checkedItems);
            toast.error("Có tấm sticker chưa hợp lệ, vui lòng kiểm tra lại!");
            return;
        }

        setSubmitting(true);
        setProgress({ current: 0, total: checkedItems.length });

        try {
            // 1. Upload từng ảnh trong bộ lên Cloudinary
            const uploadedStickers = [];
            for (let i = 0; i < checkedItems.length; i++) {
                setProgress({ current: i + 1, total: checkedItems.length });
                const uploadRes = await uploadImage(checkedItems[i].file, folder);
                const imageUrl = uploadRes?.data?.url;

                if (!imageUrl) {
                    toast.error(`Tải ảnh "${checkedItems[i].name}" thất bại!`);
                    return;
                }
                uploadedStickers.push({ name: checkedItems[i].name.trim(), imageUrl });
            }

            // 2. Gửi tạo Bộ Sticker
            const coverImage =
                uploadedStickers[coverIndex]?.imageUrl || uploadedStickers[0].imageUrl;

            const res = isFree
                ? await createFreeStickerPack({
                    name: cleanPackName,
                    description: cleanDesc,
                    coverImage,
                    stickers: uploadedStickers,
                })
                : await createSticker({
                    name: cleanPackName,
                    price: parsedPrice,
                    description: cleanDesc,
                    coverImage,
                    stickers: uploadedStickers,
                });

            if (res.success) {
                toast.success(
                    res.message ||
                    (isFree
                        ? "Tạo bộ sticker miễn phí thành công!"
                        : "Tạo bộ sticker thành công!")
                );
                items.forEach((item) => URL.revokeObjectURL(item.preview));
                setPackName("");
                setPrice("100");
                setIsFree(false);
                setDescription("");
                setCoverIndex(0);
                setItems([]);
                if (onCreated) onCreated(res.pack);
            } else {
                toast.error(res.message || "Không thể tạo bộ sticker");
            }
        } catch (err) {
            toast.error("Có lỗi xảy ra khi đăng bộ sticker");
        } finally {
            setSubmitting(false);
            setProgress({ current: 0, total: 0 });
        }
    };

    return {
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
    };
}