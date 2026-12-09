import { useNavigate } from "react-router-dom";

const Icon = {
  Store: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1-5h16l1 5M4 9h16v11H4V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-6h6v6" />
    </svg>
  ),
  PlusSquare: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M8 12h8" />
    </svg>
  ),
  ShieldCheck: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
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
  ArrowLeft: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  ),
  Sun: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  ),
  Moon: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" />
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
};

const NAV_TABS = [
  {
    id: "daily-entry",
    title: "กรอกยอดรายวัน",
    subtitle: "(Admin)",
    icon: Icon.PlusSquare,
  },
  {
    id: "admin-summary",
    title: "หน้ารวมยอด",
    subtitle: "(Admin)",
    icon: Icon.ShieldCheck,
  },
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

export default function Navbar_adminPX({
  activeTab = "daily-entry",
  setActiveTab,
  onSync,
  isSyncing = false,
  isDark = false,
  onToggleTheme,
}) {
  const navigate = useNavigate();

  const handleBackToPxHome = () => {
    navigate("/home-px");
  };

  const handleSwitchRoleOrLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full max-w-full overflow-x-hidden border-b backdrop-blur-md transition-colors duration-300 ${
        isDark
          ? "bg-[#090d16]/95 border-slate-800/90 text-slate-100"
          : "bg-white/95 border-slate-200/90 text-slate-800 shadow-2xs"
      }`}
    >
      <div className="max-w-7xl mx-auto w-full px-2.5 sm:px-6 py-2 sm:py-2.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2 sm:gap-2.5">
        {/* 1. โลโก้และชื่อระบบ */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
            <Icon.Store className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h1
              style={{ fontSize: "clamp(0.82rem, 3.2vw, 1.15rem)" }}
              className={`font-extrabold tracking-tight leading-tight truncate ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              ระบบค่าซื้อของ &amp; จ่ายเงิน (PX)
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span
                style={{ fontSize: "clamp(0.625rem, 2.2vw, 0.75rem)" }}
                className={`font-medium truncate ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                ซิงก์ข้อมูลเรียลไทม์ผ่านฐานข้อมูล
              </span>
            </div>
          </div>
        </div>

        {/* 2. แท็บนำทางหลัก (4 แท็บ — ห่อบรรทัดพอดีจอไม่ล้น) */}
        <nav
          aria-label="เมนูหลักระบบ PX"
          className={`grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1 rounded-2xl border w-full xl:w-auto ${
            isDark
              ? "bg-[#111827] border-slate-800/90"
              : "bg-slate-100/90 border-slate-200/80"
          }`}
        >
          {NAV_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab && setActiveTab(tab.id)}
                className={`flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-left transition-all cursor-pointer min-w-0 flex-1 sm:flex-initial ${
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
                  <div
                    style={{ fontSize: "clamp(0.68rem, 2.5vw, 0.8125rem)" }}
                    className="font-bold truncate"
                  >
                    {tab.title}
                  </div>
                  <div
                    style={{ fontSize: "clamp(0.58rem, 2vw, 0.6875rem)" }}
                    className={`truncate ${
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

        {/* 3. กลุ่มปุ่มการทำงานด้านขวา (ห่อบรรทัดพอดีจอไม่ล้น) */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2 w-full xl:w-auto shrink-0">
          <button
            type="button"
            onClick={handleBackToPxHome}
            style={{ fontSize: "clamp(0.68rem, 2.5vw, 0.75rem)" }}
            className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border font-semibold transition cursor-pointer flex-1 sm:flex-initial ${
              isDark
                ? "bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 border-emerald-700/60"
                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
            }`}
            title="กลับหน้าหลัก PX"
          >
            <Icon.ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">กลับหน้าที่ px</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            title={isDark ? "โหมดสว่าง" : "โหมดมืด"}
            className={`p-1.5 sm:p-2 rounded-xl border transition cursor-pointer shrink-0 ${
              isDark
                ? "bg-slate-800/90 hover:bg-slate-700 text-amber-300 border-slate-700"
                : "bg-slate-100 hover:bg-slate-200 text-amber-600 border-slate-200"
            }`}
          >
            {isDark ? (
              <Icon.Sun className="w-4 h-4" />
            ) : (
              <Icon.Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSwitchRoleOrLogout}
            style={{ fontSize: "clamp(0.68rem, 2.5vw, 0.75rem)" }}
            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-md shadow-blue-600/25 transition cursor-pointer flex-1 sm:flex-initial"
          >
            <Icon.KeyRound className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">สลับสิทธิ์ / ออก</span>
          </button>

          <button
            type="button"
            onClick={onSync}
            disabled={isSyncing}
            style={{ fontSize: "clamp(0.68rem, 2.5vw, 0.75rem)" }}
            className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border font-bold transition cursor-pointer flex-1 sm:flex-initial ${
              isDark
                ? "bg-[#0f2922] hover:bg-[#14382e] text-emerald-400 border-emerald-500/40"
                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300"
            }`}
          >
            <Icon.Refresh
              className={`w-3.5 h-3.5 shrink-0 ${isSyncing ? "animate-spin" : ""}`}
            />
            <span className="truncate">{isSyncing ? "กำลังซิงก์..." : "ซิงก์ข้อมูล"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}