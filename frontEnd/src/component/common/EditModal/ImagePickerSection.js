import React, { useRef } from "react";
import classNames from "classnames/bind";
import { Upload } from "lucide-react";
import styles from "./EditModal.module.css";

const cx = classNames.bind(styles);

function ImagePickerSection({ previewSrc, alt, buttonLabel, saving, onFileSelect }) {
    const fileInputRef = useRef(null);

    const handleChange = (e) => {
        const file = e.target.files?.[0];
        if (fileInputRef.current) fileInputRef.current.value = "";
        if (file) onFileSelect(file);
    };

    return (
        <div className={cx("coverSection")}>
            <img src={previewSrc} alt={alt} className={cx("previewImage")} />

            <div className={cx("coverControls")}>
                <button
                    type="button"
                    className={cx("uploadBtn")}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                >
                    <Upload size={15} />
                    {buttonLabel}
                </button>
                <span className={cx("hint")}>PNG, JPG, WEBP, GIF • Tối đa 2MB</span>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.gif,image/png,image/jpeg,image/webp,image/gif"
                    className={cx("hiddenInput")}
                    onChange={handleChange}
                />
            </div>
        </div>
    );
}

export default ImagePickerSection;