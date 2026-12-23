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

    if (!currentUser) return <Navigate to="/" replace />;
    if (currentUser.role !== "admin") return <Navigate to="/home" replace />;

    return (
        <div style={{ background: "#f9f9f9", minHeight: "100vh" }}>
            <AdminHeader />

            <div style={{ padding: "30px", maxWidth: "1200px", margin: "0 auto" }}>
                <Routes>
                    {/* Chỉ redirect sang accounts khi URL là /admin hoặc /admin/ */}
                    <Route index element={<Navigate to="accounts" replace />} />

                    <Route path="reports" element={<ReportDashboard />} />
                    <Route path="accounts" element={<UserManagement />} />
                    <Route path="chat" element={<ChatManagement />} />
                    <Route path="stickers" element={<StickerManagement />} />
                    <Route path="stickers/:packId" element={<StickerPackDetailPage isAdmin />} />
                    <Route path="emojis" element={<EmojiManagement />} />
                </Routes>
            </div>
        </div>
    );
}

export default AdminRoutes;