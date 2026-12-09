import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import MainAdmin from "./pages/home-admin/MainAdmin";
import MainUser from "./pages/home-user/MainUser";
import Px_Admin from "./px/admin/Px_Admin";
import Px_User from "./px/users/Px_User";

// ตรวจสอบสิทธิ์จาก localStorage ก่อนอนุญาตให้เข้าแต่ละหน้า
function ProtectedRoute({ allowedRoles, children }) {
  try {
    const saved = localStorage.getItem("user");
    if (!saved) return <Navigate to="/" replace />;

    const user = JSON.parse(saved);
    const role = String(user?.type_user || user?.user_type || "")
      .trim()
      .toLowerCase();

    if (!allowedRoles.includes(role)) {
      if (role === "admin") return <Navigate to="/home-admin" replace />;
      if (role === "admin_px") return <Navigate to="/px-admin" replace />;
      return <Navigate to="/home-user" replace />;
    }

    return children;
  } catch {
    return <Navigate to="/" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* หน้าเข้าสู่ระบบ */}
        <Route path="/" element={<Login />} />

        {/* 1. user_type = admin -> หน้าหลัก MainAdmin */}
        <Route
          path="/home-admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <MainAdmin />
            </ProtectedRoute>
          }
        />

        {/* 2. user_type = user -> หน้าหลัก MainUser */}
        <Route
          path="/home-user"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <MainUser />
            </ProtectedRoute>
          }
        />

        {/* 3. user_type = admin_px (และ admin) -> หน้า Px_Admin */}
        <Route
          path="/px-admin"
          element={
            <ProtectedRoute allowedRoles={["admin_px", "admin"]}>
              <Px_Admin />
            </ProtectedRoute>
          }
        />

        {/* หน้า Px_User สำหรับ user ทั่วไป */}
        <Route
          path="/px-user"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Px_User />
            </ProtectedRoute>
          }
        />

        {/* เส้นทางอื่นๆ กลับไปหน้า Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}