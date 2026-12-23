import { useEffect, useState } from "react";
import { getActiveEmojis } from "../services/emoji/getActiveEmojis";

// Cache dùng chung cho toàn bộ ứng dụng
let cachedData = null; // lưu dữ liệu emojis sau khi tải
let inFlightPromise = null; // lưu thông tin của lân gọi API đang chạy, tránh việc 1 API được gọi ở nhiều nói 1 lúc
const listeners = new Set(); // danh sách các hàm dùng hook này

// vòng lập chạy từng hàm trong listeners và truyền dữ liệu mới nhất vâo
function notifyAll(data) {
  listeners.forEach((cb) => cb(data));
}
// dọn dẹp cache khi đăng xuất
export function invalidateEmojiCache() {
  cachedData = null;
  inFlightPromise = null;
}
// gọi API lấy danh sách và xử lý dữ liệu và lưu vào cache
async function fetchAndCacheEmojis() {
  // kiểm tra xem đã có dữ liệu được tải về chưa nếu có rồi thì trả về dữ liệu đó
  if (cachedData) return cachedData;
  // Kiểm tra xem API đó có đang được gọi ở nơi nào khác không nếu không thì gọi API để lấy danh sách
  if (!inFlightPromise) {
    inFlightPromise = getActiveEmojis()
    //sau khi lấy được danh sách tính hành xữ lý dữ liệu
      .then((res) => {
        if (res?.success) {
          const packs = res.packs || [];
          const emojis = packs.flatMap((pack) =>
            (pack.emojis || []).map((e) => ({
              _id: e._id,
              type: e.code, // Khớp với data-emoji="[emoji-xxx]"
              name: e.name,
              icon: e.imageUrl,
              packId: pack._id,
            }))
          );
          cachedData = {
            packs,
            emojis,
            emojiMap: res.emojiMap || {},
          };
          notifyAll(cachedData);
        }
        return cachedData;
      })
      .finally(() => {
        inFlightPromise = null;
      });
  }
  return inFlightPromise;
}
//  hàm chính
export const useCustomEmojis = () => {
  const [data, setData] = useState(
    () => cachedData || { packs: [], emojis: [], emojiMap: {} }
  );
  const [loading, setLoading] = useState(!cachedData);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    const onUpdate = (nextData) => {
      if (nextData) setData(nextData);
    };
    // thêm onupdate vào listeners
    listeners.add(onUpdate);

    // kiểm tra xem có cachedData chưa nếu chưa gọi hàm phụ fetchAndCacheEmojis nếu rồi setData là cachedData
    if (!cachedData) {
      setLoading(true);
      fetchAndCacheEmojis().finally(() => setLoading(false));
    } else {
      setData(cachedData);
      setLoading(false);
    }
    // giải phóng listeners
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  return {
    packs: data.packs,
    emojis: data.emojis,
    emojiMap: data.emojiMap,
    loading,
  };
};