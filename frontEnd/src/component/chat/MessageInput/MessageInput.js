import React, { useEffect, useState } from "react";
import styles from "./MessageInput.module.css";
import classNames from "classnames/bind";
import { Send, Smile, X, Ban } from "lucide-react"; // Import thêm icon X
import { useSelector, useDispatch } from "react-redux";
import socket from "../../../socker";

import { sendMessage } from "../../../services/chat/sendMessage";
import {
  addMessage,
  updateLastMessage,
  markConversationAsRead,
  clearReplyMessage,
} from "../../../redux/chatSlice";
import { updateChatInFilteredFriends } from "../../../redux/friendSlice";
import { markAsRead } from "../../../services/chat/markAsRead";

// IMPORT COMPONENT VÀ SERVICE
import ImageUpload from "./ImageUpload";
import uploadImage from "../../../services/Post/uploadImage";
import EmojiStickerPicker from "./EmojiStickerPicker";
import { useRichTextEditor } from "../../../hooks/useRichTextEditor";
import { useToast } from "../../../context/ToastContext";
import { setMiniChatMessages } from "../../../redux/chatSlice";
import { useStartAdminChat } from "../../../hooks/admin/Chat/useStartAdminChat";
const cx = classNames.bind(styles);
let typingTimeout = null;

function MessageInput({ receiverId, conversationIdProp, isMiniChat = false }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const dispatch = useDispatch();
  const stateUser = useSelector((state) => state.user);
  const currentUser = stateUser?.user;
  const toast = useToast();

  const { isStarting, executeStartChat } = useStartAdminChat();

  const { activeConversationId, currentMessages, replyMessage, ConversationList, miniChat } = useSelector(
    (state) => state.chat,
  );

  const targetConversationId = conversationIdProp || activeConversationId;

  const activeConversation = ConversationList.find(c => String(c._id) === String(targetConversationId));

  const isClosedAdminChat = activeConversation?.type === "admin_direct" && activeConversation?.status === "closed" && currentUser?.role !== "admin";


  const handleFocus = async () => {
    if (
      !activeConversationId ||
      !currentMessages ||
      currentMessages.length === 0
    )
      return;
    const lastMsg = currentMessages[currentMessages.length - 1];
    const senderId = lastMsg.senderId?._id || lastMsg.senderId;
    if (
      String(senderId) !== String(currentUser?._id) &&
      lastMsg.status !== "read"
    ) {
      try {
        await markAsRead(activeConversationId);
        dispatch(
          markConversationAsRead({ conversationId: activeConversationId }),
        );
      } catch (error) {
        console.error("Lỗi cập nhật trạng thái:", error);
      }
    }
  };

  const blockStatus = useSelector((state) => state.chat.blockStatus) || {};
  const { isBlockedByMe, isBlockedByThem } = blockStatus;
  const isChatDisabled = isBlockedByMe || isBlockedByThem || isClosedAdminChat;

  let placeholderText = "Nhập tin nhắn...";
  if (isBlockedByMe) {
    placeholderText = "Bạn đã chặn đối phương.";
  } else if (isBlockedByThem) {
    placeholderText = "Bạn đã bị chặn bởi đối phương.";
  } else if (isClosedAdminChat) {
    placeholderText = "Quản trị viên đã kết thúc cuộc trò chuyện này. Bạn không thể trả lời.";
  }

  const handleSend = async (e) => {
    e.preventDefault();
    if (isChatDisabled) return; // Không cho gửi khi bị block

    const textToSend = getParsedText();
    if ((!textToSend.trim() && !selectedImage) || !receiverId) return;

    setIsUploading(true);
    try {
      let uploadedImageUrl = null;
      if (selectedImage) {
        const imageRes = await uploadImage(selectedImage, "LOOP_CHAT");
        if (imageRes.data?.url) {
          uploadedImageUrl = imageRes.data.url;
        } else {
          toast.error("Tải ảnh thất bại!");
          setIsUploading(false);
          return;
        }
      }

      let currentConvId = targetConversationId;

      if (currentUser?.role === "admin") {
        if (!activeConversation || activeConversation.status === "closed") {
          const startRes = await executeStartChat(receiverId);
          if (startRes?.success) {
            currentConvId = startRes.conversation._id;
            // Update conversationId in MiniChat if it was missing
            const miniChatObj = miniChat?.find(c => String(c.receiver._id) === String(receiverId));
            dispatch(setMiniChatMessages({
              receiverId,
              messages: miniChatObj ? miniChatObj.message : [],
              conversationId: currentConvId
            }));

          } else {
            toast.error(startRes.message || "Không thể khởi tạo cuộc trò chuyện");
            setIsUploading(false);
            return;
          }
        }
      }

      const payload = {
        receiverId,
        text: textToSend,
        replyTo: replyMessage ? replyMessage._id : null,
        imageUrl: uploadedImageUrl,
        messageType: uploadedImageUrl ? "image" : "text",
      };

      const res = await sendMessage(payload);
      if (res?.success) {
        const newMessage = res.message;
        const actualConvId = newMessage.conversationId?._id || newMessage.conversationId || currentConvId;

        dispatch(
          addMessage({
            conversationId: actualConvId,
            message: newMessage,
          }),
        );
        dispatch(
          updateLastMessage({
            conversationId: actualConvId,
            message: newMessage,
          }),
        );
        dispatch(
          updateChatInFilteredFriends({
            friendId: receiverId,
            conversationId: actualConvId,
          }),
        );


        clearEditor();
        setSelectedImage(null);
        setImagePreview(null);
        setShowPicker(false);
        if (typingTimeout) clearTimeout(typingTimeout);
        socket.emit("stopTyping", {
          senderId: currentUser._id,
          receiverId,
          conversationId: activeConversationId,
        });
        if (replyMessage) dispatch(clearReplyMessage());
      }
    } catch (err) {
      console.log("Lỗi khi gửi tin:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendSticker = async (sticker) => {
    if (isChatDisabled || !receiverId || !sticker?.imageUrl) return;
    try {
      const payload = {
        receiverId,
        text: "",
        replyTo: replyMessage ? replyMessage._id : null,
        imageUrl: sticker.imageUrl,
        messageType: "image",
      };

      const res = await sendMessage(payload);
      if (res?.success) {
        const newMessage = res.message;
        const actualConvId =
          newMessage.conversationId?._id || newMessage.conversationId || targetConversationId;

        dispatch(addMessage({ conversationId: actualConvId, message: newMessage }));
        dispatch(updateLastMessage({ conversationId: actualConvId, message: newMessage }));
        dispatch(updateChatInFilteredFriends({ friendId: receiverId, conversationId: actualConvId }));
        if (replyMessage) dispatch(clearReplyMessage());
      }
    } catch (err) {
      console.error("Lỗi khi gửi sticker:", err);
      toast.error("Gửi sticker thất bại!");
    }
  };

  const { editorRef, insertTextAtcursor, getParsedText, clearEditor } =
    useRichTextEditor();
  const focusEditor = () => {
    if (!editorRef.current || isChatDisabled) return;
    editorRef.current.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(editorRef.current);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const handleTyping = () => {
    if (!receiverId || !activeConversationId) return;
    socket.emit("typing", {
      senderId: currentUser._id,
      receiverId,
      conversationId: activeConversationId,
    });
    if (typingTimeout) clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      socket.emit("stopTyping", {
        senderId: currentUser._id,
        receiverId,
        conversationId: activeConversationId,
      });
    }, 2500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  useEffect(() => {
    clearEditor(); // Quét sạch chữ/icon trong ô nhập
    setSelectedImage(null); // Xóa ảnh đang chọn (nếu có)
    setImagePreview(null);
    if (replyMessage) {
      dispatch(clearReplyMessage()); // Xóa luôn trạng thái "Đang trả lời"
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversationId]);

  useEffect(() => {
    if (!receiverId || isChatDisabled || isUploading) return;
    focusEditor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetConversationId, receiverId, isChatDisabled, isUploading]);

  const handleInputEvent = (e) => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      // Trình duyệt thường để lại <br> hoặc <div><br></div> khi xóa hết text
      if (
        html === "<br>" ||
        html === "<div><br></div>" ||
        html === "<br><br>"
      ) {
        editorRef.current.innerHTML = ""; // Xóa trắng tuyệt đối để CSS :empty hoạt động
      }
    }
    // Sau khi dọn rác xong, vẫn gọi hàm handleTyping cũ của bạn để báo đang gõ
    handleTyping();
  };

  return (
    <div
      className={cx("messageInputContainer")}
      style={{ width: "100%", display: "flex", flexDirection: "column" }}
    >
      {replyMessage && (
        <div className={cx("reply-preview-box")}>
          <div className={cx("reply-info")}>
            <span className={cx("reply-name")}>
              Đang trả lời {replyMessage.name}
            </span>
            <p className={cx("reply-text")}>{replyMessage.text}</p>
          </div>
          <button
            className={cx("close-reply-btn")}
            onClick={() => dispatch(clearReplyMessage())}
          >
            X
          </button>
        </div>
      )}

      <form className={cx("inputArea", { "inputArea-mini": isMiniChat })} onSubmit={handleSend}>
        <ImageUpload
          isUploading={isUploading}
          onImageSelect={(file, preview) => {
            setSelectedImage(file);
            setImagePreview(preview);
            focusEditor();
          }}
        />

        {!isChatDisabled && (
          <div
            className={cx("sticker-action-wrapper")}
          >
            <button
              type="button"
              className={cx("actionBtn")}
              onClick={() => setShowPicker(!showPicker)}
            >
              <Smile size={22} />
            </button>
            {showPicker && (
              <EmojiStickerPicker
                isMiniChat={isMiniChat}
                onSelectMyIcon={(icon) =>
                  insertTextAtcursor(icon, handleTyping)
                }
                onSelectSticker={handleSendSticker}
                onClose={() => setShowPicker(false)}
              />
            )}
          </div>
        )}

        {/* --- CHÍNH LÀ CHỖ NÀY: BỌC CẢ PREVIEW VÀ TEXT VÀO CHUNG 1 Ô --- */}
        <div
          className={cx("inputWrapper")}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              focusEditor();
            }
          }}
        >
          {imagePreview && (
            <div className={cx("image-preview-container")}>
              <img
                src={imagePreview}
                alt="Preview"
                className={cx("image-preview-item")}
              />
              <button
                type="button"
                className={cx("remove-image-btn")}
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreview(null);
                }}
              >
                <X size={14} />
              </button>
              {isUploading && <div className={cx("upload-overlay")}>...</div>}
            </div>
          )}

          <div
            className={cx("textInput", "editableInput")}
            contentEditable={!isUploading && !isChatDisabled} // Khóa ô nhập
            ref={editorRef}
            onInput={handleInputEvent}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            data-placeholder={placeholderText} // Text động theo trạng thái block
            style={{
              cursor: isChatDisabled ? "not-allowed" : "text",
              color: isChatDisabled ? "#999" : "inherit",
            }}
          ></div>
        </div>

        <button
          type="submit"
          className={cx("sendBtn")}
          disabled={isUploading || isChatDisabled || isStarting}
          onMouseDown={(e) => e.preventDefault()}
        >
          {isChatDisabled ? (
            <Ban size={22} color="#bcc0c4" />
          ) : (
            <Send size={22} />
          )}
        </button>
      </form>
    </div>
  );
}

export default MessageInput;
