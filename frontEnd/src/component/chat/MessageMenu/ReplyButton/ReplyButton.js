import { useDispatch } from "react-redux";
import { setReplyMessage } from "../../../../redux/chatSlice";

const ReplyButton = ({ message, closeMenu }) => {
  const dispatch = useDispatch();

  const handleReply = () => {
    dispatch(
      setReplyMessage({
        _id: message._id,
        text: message.text,
        name: message.senderId?.name || "Người dùng", // Lấy tên người gửi
      }),
    );
    closeMenu(); // Đóng menu sau khi click
  };

  return (
    <button onClick={handleReply}>
      Trả lời
    </button>
  );
};

export default ReplyButton;
