const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const restoreSticker = async (id) => {
    try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_URL}/shop/stickers/${id}/restore`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            }
        })
        return await res.json();
    } catch (err) {
        console.error("Lỗi khôi phục Sticker:", err);
        return {
            success: false,
            message: "Lỗi kết nối server"
        }
    }
}