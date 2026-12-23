const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const getStickerByPackId = async (packId) => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/shop/packs/${packId}/stickers`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                }
            }
        )
        return await res.json();
    } catch (err) {
        console.error("Lỗi khi lấy danh sách Sticker theo ID bộ Sticker", err);
        return {
            success: false,
            message: "Lỗi kết nối server",
        }
    }
}