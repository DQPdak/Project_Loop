import { useState } from "react";
import styles from "./MessageList.module.css";
import classNames from "classnames/bind";
import ReactionStatus from "../ReactionStatus/ReactionStatus";
import ReactionPicker from "../ReactionPicker/ReactionPicker";
import { MoreVertical } from "lucide-react";
import MessageMenu from "../MessageMenu/MessageMenu";
import { useEmojiParser } from "../../../hooks/useEmojiParser";

const cx = classNames.bind(styles);

function MessageItem({
  msg,
  isMyMessage,
  isLastInSequence,
  showStatus,
  myReaction,
  formatTime,
  handleMsgClick,
  activeReceiver,
  isTopMessage,
  isMiniChat,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const hasText = Boolean(msg.text && msg.text.trim().length > 0);
  const hasImage = Boolean(msg.imageUrl) && !msg.isrevoked;
  const isSticker = hasImage && msg.messageType === "sticker"; // dùng cho Phương án B
  const hasMeta = Boolean(msg.isForwarded || msg.replyTo);
  const isMediaOnly = hasImage && !hasText && !hasMeta;

  const { parseEmojis } = useEmojiParser();

  return (
    <div className={cx("messageRow", isMyMessage ? "myMsg" : "otherMsg")}>
      {!isMyMessage && (
        <img
          src={
            msg.senderId?.avatar ||
            "https://res.cloudinary.com/dpym64zg9/image/upload/v1755614090/raw_cq4nqn.png"
          }
          alt="avatar"
          className={cx("msgAvatar")}
          style={{ visibility: isLastInSequence ? "visible" : "hidden" }}
        />
      )}

      <div
        className={cx("messageContent")}
        onClick={() => isMyMessage && !msg.isrevoked && handleMsgClick(msg._id)}
        style={{
          position: "relative",
          cursor: isMyMessage && !msg.isrevoked ? "pointer" : "default",
          display: "flex",
          flexDirection: "column",
          alignItems: isMyMessage ? "flex-end" : "flex-start",
          marginBottom:
            msg.reactions && msg.reactions.length > 0 && !msg.isrevoked
              ? "16px"
              : "4px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isMyMessage ? "row-reverse" : "row",
            alignItems: "center",
            gap: "8px",
            maxWidth: "100%",
          }}
        >
          <div className={cx("messageStack", { myStack: isMyMessage })}>
            {/* Nếu là tin thu hồi */}
            {msg.isrevoked ? (
              <div
                className={cx("bubble")}
                style={{
                  border: "1px solid #ccc",
                  backgroundColor: "transparent",
                  color: "gray",
                  fontStyle: "italic",
                }}
              >
                <span className={cx("msgText")}>Tin nhắn đã bị thu hồi</span>
                {isLastInSequence && (
                  <span className={cx("msgTimeInside")}>
                    {formatTime(msg.createdAt || msg.updatedAt)}
                  </span>
                )}
              </div>
            ) : isMediaOnly ? (
              /* Ảnh đơn hoặc Sticker đơn: KHÔNG có bubble nền/viền */
              <div className={cx("mediaOnlyWrapper")}>
                <div className={cx("mediaBox", { stickerBox: isSticker })}>
                  <img
                    src={msg.imageUrl}
                    alt={isSticker ? "sticker" : "sent"}
                    className={cx(isSticker ? "msgSticker" : "msgImageStandalone")}
                    loading="lazy"
                  />
                  <div className={cx("status-wrapper", "mediaStatusWrapper")}>
                    <ReactionStatus
                      allReactions={msg.reactions}
                      isMine={isMyMessage}
                    />
                  </div>
                </div>

                {isLastInSequence && (
                  <span className={cx("msgTimeOutside")}>
                    {formatTime(msg.createdAt || msg.updatedAt)}
                  </span>
                )}
              </div>
            ) : (
              /* Tin nhắn chữ, hoặc ảnh có kèm chữ / reply / forward */
              <div className={cx("mixedWrapper")}>
                {/* Ảnh tách ra ngoài bubble nếu có cả ảnh và chữ */}
                {hasImage && (
                  <div className={cx("mediaBox", { stickerBox: isSticker })}>
                    <img
                      src={msg.imageUrl}
                      alt={isSticker ? "sticker" : "sent"}
                      className={cx(isSticker ? "msgSticker" : "msgImageStandalone")}
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Phần chữ / reply / forwarded vẫn nằm gọn trong bubble */}
                <div className={cx("bubble")}>
                  {msg.isForwarded && (
                    <div
                      style={{
                        fontSize: "12px",
                        color: isMyMessage ? "#fff" : "#61b5dd",
                        fontStyle: "italic",
                        marginBottom: "6px",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        borderBottom: isMyMessage
                          ? "1px solid rgba(255,255,255,0.2)"
                          : "1px solid rgba(0,0,0,0.1)",
                        paddingBottom: "4px",
                        fontWeight: "bold",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="15 10 20 15 15 20"></polyline>
                        <path d="M4 4v7a4 4 0 0 0 4 4h12"></path>
                      </svg>
                      Đã chuyển tiếp
                    </div>
                  )}
                  {msg.replyTo && (
                    <div className={cx("replyQuote")}>
                      <span className={cx("replyQuoteName")}>
                        {msg.replyTo.senderId?.name}
                      </span>
                      <p className={cx("replyQuoteText")}>
                        {parseEmojis(msg.replyTo.text, false)}
                      </p>
                    </div>
                  )}
                  {hasText && (
                    <span className={cx("msgText")}>
                      {parseEmojis(msg.text, false)}
                    </span>
                  )}

                  <div className={cx("status-wrapper")}>
                    <ReactionStatus
                      allReactions={msg.reactions}
                      isMine={isMyMessage}
                    />
                  </div>

                  {isLastInSequence && (
                    <span className={cx("msgTimeInside")}>
                      {formatTime(msg.createdAt || msg.updatedAt)}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Ẩn Menu và Picker thả cảm xúc nếu tin nhắn đã bị thu hồi */}
          {!msg.isrevoked && (
            <div
              style={{
                flexDirection: isMyMessage ? "row" : "row-reverse",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                // Đã gỡ bỏ position: "relative" ở đây để menu bám vào thẻ cha cao hơn
              }}
              className={cx("reactionPickerContainer")}
            >
              <div className={cx("picker-wrapper")}>
                <ReactionPicker
                  messageId={msg._id}
                  currentReaction={myReaction}
                  isMine={isMyMessage}
                  isMiniChat={isMiniChat}
                />
              </div>

              {/* Bọc nút 3 chấm và menu của nó trong một thẻ có position: relative */}
              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                <button
                  className={cx("menuOpenBtn")}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen(!isMenuOpen);
                  }}
                  title="Thêm"
                >
                  <MoreVertical size={16} />
                </button>
                {isMenuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: isTopMessage ? "100%" : "auto",
                      bottom: isTopMessage ? "auto" : "100%",
                      right: isMyMessage ? "0" : "auto",
                      left: isMyMessage ? "auto" : "0",
                      zIndex: 50,
                      marginTop: isTopMessage ? "4px" : "0",
                      marginBottom: isTopMessage ? "0" : "4px",
                    }}
                  >
                    <MessageMenu
                      message={msg}
                      onClose={() => setIsMenuOpen(false)}
                      activeReceiver={activeReceiver}
                      isOwnMessage={isMyMessage}
                      isMiniChat={isMiniChat}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {isMyMessage && showStatus && (
          <div className={cx("messageStatus")}>
            {msg.status === "sent" && (
              <img
                title="Đã gửi"
                src="https://res.cloudinary.com/dpym64zg9/image/upload/v1755614090/raw_cq4nqn.png"
                alt="sent"
                className={cx("avatarStatus", "sent")}
              />
            )}
            {msg.status === "delivered" && (
              <img
                title="Đã nhận"
                src={
                  activeReceiver?.avatar ||
                  "https://res.cloudinary.com/dpym64zg9/image/upload/v1755614090/raw_cq4nqn.png"
                }
                alt="delivered"
                className={cx("avatarStatus", "delivered")}
              />
            )}
            {msg.status === "read" && (
              <img
                title="Đã xem"
                src={
                  activeReceiver?.avatar ||
                  "https://res.cloudinary.com/dpym64zg9/image/upload/v1755614090/raw_cq4nqn.png"
                }
                alt="read"
                className={cx("avatarStatus", "read")}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageItem;