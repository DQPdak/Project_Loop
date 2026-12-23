const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const createFreeStickerPack = async (packData) => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/shop/create-free-pack`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(packData),
        });
        return await res.json();
    } catch (err) {
        console.error("Lỗi khi tạo bộ sticker miễn phí:", err);
        return { success: false, message: "Lỗi kết nối server" };
    }
};