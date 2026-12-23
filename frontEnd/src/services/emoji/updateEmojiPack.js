const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const updateEmojiPack = async (id, data) => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/emojis/pack/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });
        return await res.json();
    } catch (err) {
        console.error("Lỗi cập nhật gói emoji:", err);
        return { success: false, message: "Lỗi kết nối server" };
    }
};