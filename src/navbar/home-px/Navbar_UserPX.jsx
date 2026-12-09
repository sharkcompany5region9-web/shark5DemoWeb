import { useNavigate } from "react-router-dom";

const Icon = {
  ArrowLeft: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  ),
  Store: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1-5h16l1 5M4 9h16v11H4V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-6h6v6" />
    </svg>
  ),
  LayoutGrid: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  BarChart: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 20V10M12 20V4M6 20v-6" />
    </svg>
  ),
  UserCheck: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 11l2 2 4-4" />
    </svg>
  ),
  KeyRound: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" />
    </svg>
  ),
  Refresh: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 00-15-6.7L3 8m0-5v5h5M3 12a9 9 0 0015 6.7l3-2.7m0 5v-5h-5" />
    </svg>
  ),
  Sun: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ),
  Moon: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  ),
};

const USER_TABS = [
  {
    id: "user-payment",
    title: "หน้าจ่ายเงิน",
    subtitle: "(User)",
    icon: Icon.LayoutGrid,
  },
  {
    id: "user-summary",
    title: "สรุปของผู้ใช้",
    subtitle: "(User)",
    icon: Icon.BarChart,
  },
];

export default function Navbar_UserPX({
  activeTab = "user-payment",
  setActiveTab,
  currentUserName = "นภาวรรณ ศรีสุข",
  onSync,
  isSyncing = false,
  isDark = false,
  setIsDark,
  onToggleTheme,
  onBack,
  backPath = "/",
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (typeof onBack === "function") {
      onBack();
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(backPath);
    }
  };

  const handleSwitchRoleOrLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleToggleDarkMode = () => {
    const nextDark = !isDark;
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
      localStorage.setItem("darkMode", String(nextDark));
      document.documentElement.classList.toggle("dark", nextDark);
    } catch {}

    if (typeof setIsDark === "function") {
      setIsDark(nextDark);
    } else if (typeof onToggleTheme === "function") {
      onToggleTheme(nextDark);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full max-w-full overflow-x-hidden border-b backdrop-blur-md transition-colors duration-300 ${
        isDark
          ? "bg-[#090d16]/95 border-slate-800/90 text-slate-100"
          : "bg-white/95 border-slate-200/90 text-slate-800 shadow-2xs"
      }`}
    >
      <div className="max-w-7xl mx-auto w-full px-2.5 sm:px-6 py-2 sm:py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 sm:gap-2.5">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          {/* ปุ่มกลับหน้าหลัก */}
          <button
            type="button"
            onClick={handleBack}
            title="กลับหน้าหลัก"
            aria-label="กลับหน้าหลัก"
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-10 rounded-xl border px-fluid-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0 ${
              isDark
                ? "bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700"
                : "bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200"
            }`}
          >
            <Icon.ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">กลับ</span>
          </button>

          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
            <Icon.Store className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1
              className={`px-fluid-lg font-extrabold tracking-tight leading-tight truncate ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              ระบบค่าซื้อของ &amp; จ่ายเงิน (PX)
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span
                className={`px-fluid-xs font-medium truncate ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                ซิงก์ข้อมูลเรียลไทม์ผ่านเบราว์เซอร์
              </span>
            </div>
          </div>
        </div>

        <nav
          aria-label="เมนูผู้ใช้งานระบบ PX"
          className={`grid grid-cols-2 sm:flex items-center gap-1 p-1 rounded-2xl border w-full lg:w-auto ${
            isDark
              ? "bg-[#111827] border-slate-800/90"
              : "bg-slate-100/90 border-slate-200/80"
          }`}
        >
          {USER_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab && setActiveTab(tab.id)}
                className={`flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-left transition-all cursor-pointer min-w-0 flex-1 sm:flex-initial ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                    : isDark
                    ? "text-slate-300 hover:text-white hover:bg-slate-800/70"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
                }`}
              >
                <TabIcon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                    isActive
                      ? "text-white"
                      : isDark
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                />
                <div className="leading-tight min-w-0 truncate">
                  <div className="px-fluid-sm font-bold truncate">{tab.title}</div>
                  <div
                    className={`px-fluid-xs truncate ${
                      isActive
                        ? "text-blue-100"
                        : isDark
                        ? "text-slate-400"
                        : "text-slate-500"
                    }`}
                  >
                    {tab.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full lg:w-auto shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border px-fluid-xs font-bold min-w-0 ${
              isDark
                ? "bg-slate-800/90 text-slate-200 border-slate-700"
                : "bg-slate-100/90 text-slate-800 border-slate-200"
            }`}
            title={`ผู้ใช้งาน: ${currentUserName}`}
          >
            <Icon.UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
            <span className="truncate max-w-[130px] sm:max-w-[180px]">
              User: {currentUserName}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSwitchRoleOrLogout}
            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-fluid-xs font-bold shadow-md shadow-blue-600/25 transition cursor-pointer"
          >
            <Icon.KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span>สลับสิทธิ์ / ออก</span>
          </button>

          <button
            type="button"
            onClick={onSync}
            disabled={isSyncing}
            className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border px-fluid-xs font-bold transition cursor-pointer ${
              isDark
                ? "bg-[#0f2922] hover:bg-[#14382e] text-emerald-400 border-emerald-500/40"
                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300"
            }`}
          >
            <Icon.Refresh
              className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? "animate-spin" : ""}`}
            />
            <span>{isSyncing ? "กำลังซิงก์..." : "ซิงก์ข้อมูล"}</span>
          </button>

          {/* ปุ่มสลับโหมดสว่าง / มืด */}
          <button
            type="button"
            onClick={handleToggleDarkMode}
            title={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            aria-label={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border px-fluid-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0 ${
              isDark
                ? "bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-400/30"
                : "bg-slate-900 hover:bg-slate-800 text-white border-slate-900"
            }`}
          >
            {isDark ? (
              <>
                <Icon.Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline">สว่าง</span>
              </>
            ) : (
              <>
                <Icon.Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline">มืด</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}