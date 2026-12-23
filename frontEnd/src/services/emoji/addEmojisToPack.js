const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const addEmojisToPack = async (packId, emojis) => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/emojis/pack/${packId}/emojis`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ emojis }),
        });
        return await res.json();
    } catch (err) {
        console.error("Lỗi khi thêm emoji vào gói:", err);
        return { success: false, message: "Lỗi kết nối server" };
    }
};