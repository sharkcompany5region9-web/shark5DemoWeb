import { useState, useEffect } from "react";
import NavbarPx from "../../navbar/home-px/Navbar_adminPX";
import DailyExpenseForm from "./DailyExpenseForm";
import AdminSummary from "./AdminSummary";
import UserPaymentAdmin from "./UserPaymentAdmin";
import Admin_Usersummary from "./Admin_Usersummary";

export default function Px_Admin() {
    const [activeTab, setActiveTab] = useState("daily-entry");
    const [syncTrigger, setSyncTrigger] = useState(0);
    const [isSyncing, setIsSyncing] = useState(false);

    // อ่านค่าโหมดสีเริ่มต้นจาก localStorage (ซิงก์กับหน้า Login)
    const [isDark, setIsDark] = useState(() => {
        const savedTheme = localStorage.getItem("theme");
        return savedTheme === "dark";
    });

    useEffect(() => {
        localStorage.setItem("theme", isDark ? "dark" : "light");
        if (isDark) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, [isDark]);

    const handleToggleTheme = () => {
        setIsDark((prev) => !prev);
    };

    const handleSync = () => {
        setIsSyncing(true);
        setSyncTrigger((prev) => prev + 1);
        setTimeout(() => setIsSyncing(false), 500);
    };

    return (
        <div
            className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100/80 text-slate-800"
                }`}
        >
            <NavbarPx
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onSync={handleSync}
                isSyncing={isSyncing}
                isDark={isDark}
                onToggleTheme={handleToggleTheme}
            />

            <main className="max-w-7xl mx-auto p-4 sm:p-6">
                {activeTab === "daily-entry" && (
                    <DailyExpenseForm
                        isDark={isDark}
                        syncTrigger={syncTrigger}
                        onViewSummary={() => setActiveTab("admin-summary")}
                    />
                )}

                {activeTab === "admin-summary" && (
                    <AdminSummary isDark={isDark} syncTrigger={syncTrigger} />
                )}

                {activeTab === "user-payment" && (
                    <UserPaymentAdmin isDark={isDark} syncTrigger={syncTrigger} />
                )}

                {activeTab === "user-summary" && (
                    <div
                        className={`p-6 rounded-2xl border transition-colors ${isDark
                                ? "bg-slate-900 border-slate-800 text-slate-200"
                                : "bg-white border-slate-200 text-slate-700"
                            }`}
                    >
                        สรุปของผู้ใช้
                    </div>

                )}
                {activeTab === "user-summary" && (
                    <Admin_Usersummary isDark={isDark} syncTrigger={syncTrigger} />
                )}
            </main>
        </div>
    );
}