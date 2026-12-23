import { useEffect, useRef, useState } from "react";

function validateImageFile(file, allowedTypes, maxSize) {
    if (!file) return "Vui lòng chọn file ảnh";
    if (!allowedTypes.includes(file.type)) {
        return "Chỉ hỗ trợ ảnh PNG, JPG, WEBP hoặc GIF";
    }
    if (file.size > maxSize) {
        return "Dung lượng ảnh tối đa 2MB";
    }
    return "";
}

export function useImagePreviewField({ initialUrl = "", allowedTypes, maxSize, onError }) {
    const [selectedUrl, setSelectedUrl] = useState(initialUrl);
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const previewRef = useRef("");

    const clearPreviewObjectUrl = () => {
        if (previewRef.current) {
            URL.revokeObjectURL(previewRef.current);
            previewRef.current = "";
        }
    };

    useEffect(() => {
        return clearPreviewObjectUrl;
    }, []);

    const selectFile = (nextFile) => {
        if (!nextFile) return false;
        const fileError = validateImageFile(nextFile, allowedTypes, maxSize);
        if (fileError) {
            if (onError) onError(fileError);
            return false;
        }

        clearPreviewObjectUrl();
        const nextPreview = URL.createObjectURL(nextFile);
        previewRef.current = nextPreview;
        setFile(nextFile);
        setPreviewUrl(nextPreview);
        if (onError) onError("");
        return true;
    };

    const selectExistingUrl = (url) => {
        clearPreviewObjectUrl();
        setFile(null);
        setPreviewUrl("");
        setSelectedUrl(url);
        if (onError) onError("");
    };

    return {
        file,
        selectedUrl,
        displayedUrl: previewUrl || selectedUrl,
        selectFile,
        selectExistingUrl,
    };
}