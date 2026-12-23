import React from "react";
import classNames from "classnames/bind";
import styles from "./EditModal.module.css";

const cx = classNames.bind(styles);

function CoverQuickPick({ label, items, selectedUrl, disabled, onSelect }) {
    if (!items || items.length === 0) return null;

    return (
        <div className={cx("field")}>
            <label className={cx("label")}>{label}</label>
            <div className={cx("quickPickGrid")}>
                {items.map((item) => (
                    <button
                        key={item._id}
                        type="button"
                        title={item.name}
                        disabled={disabled}
                        onClick={() => onSelect(item.imageUrl)}
                        className={cx("quickPickItem", {
                            quickPickActive: selectedUrl === item.imageUrl,
                        })}
                    >
                        <img
                            src={item.imageUrl}
                            alt={item.name}
                            className={cx("quickPickImg")}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

export default CoverQuickPick;