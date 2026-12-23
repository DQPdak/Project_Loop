const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

export const createEmojiPack = async(Data) => {
    try{
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_URL}/emojis/create-pack`, {
            method:"POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(Data),
        });
        return await res.json();
    } catch(err){
        console.error("Lỗi khi tạo gói emojis:", err);
        return {
            success: false,
            message: "Lỗi kết nối server"
        }
    }
}