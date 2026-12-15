import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Routes, Route } from "react-router-dom";
import AdminHeader from "../component/Header/AdminHeader/AdminHeader";
import UserManagement from "../pages/Admin/UserManagementPage/UserManagement";
import ReportDashboard from "../pages/Admin/ReportDashboard/ReportDashboard";
import ChatManagement from "../pages/Admin/ChatManagementPage/ChatManagement";
import StickerManagement from "../pages/StickerManagementPage/StickerManagement";
import StickerPackDetailPage from "../pages/StickerPackDetailPage/StickerPackDetailPage";
import EmojiManagement from "../pages/Admin/EmojiManagementPage/EmojiManagementPage";
function AdminRoutes() {
    const currentUser = useSelector((state) => state.user.user);

    if (!currentUser) return <Navigate to="/" />;
    if (currentUser.role !== "admin") return <Navigate to="/home" />;

    return (
        <div style={{ background: "#f9f9f9", minHeight: "100vh" }}>
            <AdminHeader />

            <div style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto" }}>
                <Routes>
                    {/* Route mặc định của Admin: tự động chuyển hướng sang /admin/accounts */}
                    <Route path="/" element={<Navigate to="/admin/accounts" replace />} />

                    {/* Các component này bạn sẽ tạo tương ứng với quyền hạn */}
                    <Route path="/reports" element={<ReportDashboard />} />
                    <Route path="/accounts" element={<UserManagement />} />
                    <Route path="/chat" element={<ChatManagement />} />
                    <Route path="/stickers" element={<StickerManagement />} />
                    <Route path="/stickers/:packId" element={<StickerPackDetailPage isAdmin />} />
                    <Route path="/emojis" element={<EmojiManagement />} />
                </Routes>
            </div>
        </div>
    );
}

export default AdminRoutes;