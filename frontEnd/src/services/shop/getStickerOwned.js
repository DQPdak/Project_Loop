const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api"

export const getStickerOwned = async () => {
    try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/shop/my-sticker`,{
            method:"GET",
            headers:{
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            }

        })
        return await res.json();
    } catch (err) {
        console.error("Lỗi lấy danh sách Sticker đã mua:", err);
        return {
            success: false,
            message: "Lỗi kết nối server"
        }
    }
}