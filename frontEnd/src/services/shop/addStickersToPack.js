const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const addStickersToPack = async (packId, stickers) => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/shop/packs/${packId}/stickers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ stickers }),
        });
        return await res.json();
    } catch (err) {
        console.error("Lỗi khi thêm sticker vào bộ:", err);
        return { success: false, message: "Lỗi kết nối server" };
    }
};