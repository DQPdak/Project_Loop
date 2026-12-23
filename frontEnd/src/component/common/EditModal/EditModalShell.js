import React from "react";
import classNames from "classnames/bind";
import { X } from "lucide-react";
import styles from "./EditModal.module.css";

const cx = classNames.bind(styles);

function EditModalShell({ title, saving, error, onClose, onSubmit, children }) {
    return (
        <div className={cx("overlay")} onClick={() => !saving && onClose()}>
            <div className={cx("modal")} onClick={(e) => e.stopPropagation()}>
                <div className={cx("header")}>
                    <h3 className={cx("title")}>{title}</h3>
                    <button
                        type="button"
                        className={cx("closeBtn")}
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Đóng"
                    >
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={onSubmit} className={cx("body")}>
                    {children}

                    {error && <p className={cx("errorText")}>{error}</p>}

                    <div className={cx("footer")}>
                        <button
                            type="button"
                            className={cx("cancelBtn")}
                            onClick={onClose}
                            disabled={saving}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className={cx("saveBtn")}
                            disabled={saving}
                        >
                            {saving ? "Đang lưu..." : "Lưu thay đổi"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default EditModalShell;