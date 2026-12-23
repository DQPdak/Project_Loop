import React, { useEffect, useRef } from "react";
import classNames from "classnames/bind";
import styles from "./MessageInput.module.css";
import { useCustomEmojis } from "../../../hooks/useCustomEmojis";
import { useMyStickerPacks } from "../../../hooks/useMyStickerPacks";
import { Smile } from "lucide-react";

const cx = classNames.bind(styles);

function EmojiStickerPicker({ onSelectMyIcon, onSelectSticker, onClose, isMiniChat = false }) {
  const pickerRef = useRef(null);
  const { emojis: myIcons } = useCustomEmojis();
  const {
    ownedPacks,
    activeTab,
    activeStickers,
    loadingPacks,
    loadingStickers,
    selectTab,
  } = useMyStickerPacks();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div ref={pickerRef} className={cx("picker-container", { "picker-mini": isMiniChat })}>
      {/* Thanh Tab ngang: Emoji + từng Bộ Sticker đã mua */}
      <div
        className={cx("picker-header")}
        style={{
          padding: "8px 10px",
          borderBottom: "1px solid #ddd",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          overflowX: "auto",
        }}
      >
        <button
          type="button"
          onClick={() => selectTab("emoji")}
          title="Emoji"
          style={{
            border: "none",
            borderRadius: "8px",
            padding: "6px",
            cursor: "pointer",
            background: activeTab === "emoji" ? "#ede7ff" : "transparent",
            color: activeTab === "emoji" ? "#7c4dff" : "#555",
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <Smile size={22} />
        </button>

        {ownedPacks.map((pack) => (
          <button
            key={pack._id}
            type="button"
            onClick={() => selectTab(pack._id)}
            title={pack.name}
            style={{
              border: activeTab === pack._id ? "2px solid #8a64ff" : "2px solid transparent",
              borderRadius: "8px",
              padding: "2px",
              cursor: "pointer",
              background: activeTab === pack._id ? "#f5f2ff" : "transparent",
              display: "flex",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            <img
              src={pack.coverImage}
              alt={pack.name}
              style={{ width: "28px", height: "28px", objectFit: "contain" }}
            />
          </button>
        ))}

        {loadingPacks && <span style={{ fontSize: "12px", color: "#888" }}>...</span>}
      </div>

      {/* Nội dung theo Tab đang chọn */}
      <div className={cx("picker-body", { "picker-body-mini": isMiniChat })}>
        {activeTab === "emoji" ? (
          <div className={cx("emoji-grid")}>
            {myIcons.map((iconObj, index) => (
              <img
                key={index}
                src={iconObj.icon}
                alt={iconObj.type}
                title={iconObj.type}
                className={cx("sticker-item")}
                onClick={() => onSelectMyIcon(iconObj)}
              />
            ))}
          </div>
        ) : loadingStickers ? (
          <p style={{ textAlign: "center", color: "#888", margin: "20px 0" }}>
            Đang tải sticker...
          </p>
        ) : activeStickers.length === 0 ? (
          <p style={{ textAlign: "center", color: "#888", margin: "20px 0" }}>
            Bộ này chưa có sticker nào.
          </p>
        ) : (
          <div className={cx("sticker-pack-grid", {
            "sticker-pack-grid-mini": isMiniChat,
          })}>
            {activeStickers.map((sticker) => (
              <img
                key={sticker._id}
                src={sticker.imageUrl}
                alt={sticker.name}
                title={sticker.name}
                className={cx("sticker-pack-item", { "sticker-pack-item-mini": isMiniChat, })}
                onClick={() => {
                  if (onSelectSticker) onSelectSticker(sticker);
                  onClose();
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EmojiStickerPicker;