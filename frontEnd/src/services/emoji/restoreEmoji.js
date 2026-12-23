const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api"

export const restoreEmoji = async (id) => {
    try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${API_URL}/emojis/${id}/restore`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            }
        })
        return await res.json();
    } catch (err) {
        console.error("Khôi phục emojis:", err);
        return {
            success: false,
            message: "Lỗi kết nối server"
        }
    }
}