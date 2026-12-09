import { useState, useEffect } from "react";
import Navbar_UserPX from "../../navbar/home-px/Navbar_UserPX";
import UserPayment from "./UserPayment";
import UserSummary from "./UserSummary";

const FLUID_FONT_CSS = `
  .px-user-root {
    --px-fluid-xs: clamp(0.6875rem, 0.58rem + 0.35vw, 0.8125rem);
    --px-fluid-sm: clamp(0.75rem, 0.64rem + 0.4vw, 0.9rem);
    --px-fluid-md: clamp(0.875rem, 0.75rem + 0.45vw, 1.05rem);
    --px-fluid-lg: clamp(1rem, 0.85rem + 0.6vw, 1.25rem);
    --px-fluid-xl: clamp(1.25rem, 1rem + 0.9vw, 1.75rem);
  }
  .px-user-root .px-fluid-xs { font-size: var(--px-fluid-xs); line-height: 1.35; }
  .px-user-root .px-fluid-sm { font-size: var(--px-fluid-sm); line-height: 1.4; }
  .px-user-root .px-fluid-md { font-size: var(--px-fluid-md); line-height: 1.4; }
  .px-user-root .px-fluid-lg { font-size: var(--px-fluid-lg); line-height: 1.3; }
  .px-user-root .px-fluid-xl { font-size: var(--px-fluid-xl); line-height: 1.2; }
`;

const getStoredUserName = () => {
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw);
      return (
        parsed.fullname ||
        parsed.full_name ||
        parsed.name ||
        parsed.username ||
        "ผู้ใช้งาน"
      );
    }
  } catch {}
  return "ผู้ใช้งาน";
};

const getInitialDark = () => {
  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode === "true") return true;
    if (savedDarkMode === "false") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
};

export default function Px_User() {
  const [activeTab, setActiveTab] = useState("user-payment");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncTrigger, setSyncTrigger] = useState(0);
  const [isDark, setIsDark] = useState(getInitialDark);

  const currentUserName = getStoredUserName();

  useEffect(() => {
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
      localStorage.setItem("darkMode", String(isDark));
      document.documentElement.classList.toggle("dark", isDark);
    } catch {}
  }, [isDark]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemTheme = () => {
      if (!localStorage.getItem("theme") && !localStorage.getItem("darkMode")) {
        setIsDark(mq.matches);
      }
    };
    const handleStorageTheme = () => {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") setIsDark(true);
      else if (savedTheme === "light") setIsDark(false);
    };

    mq.addEventListener("change", handleSystemTheme);
    window.addEventListener("storage", handleStorageTheme);
    return () => {
      mq.removeEventListener("change", handleSystemTheme);
      window.removeEventListener("storage", handleStorageTheme);
    };
  }, []);

  const handleToggleDark = (nextVal) => {
    setIsDark((prev) => (typeof nextVal === "boolean" ? nextVal : !prev));
  };

  const handleSync = () => {
    setIsSyncing(true);
    setSyncTrigger((prev) => prev + 1);
    setTimeout(() => {
      setIsSyncing(false);
    }, 500);
  };

  return (
    <div
      className={`px-user-root min-h-screen w-full transition-colors duration-300 ${
        isDark ? "bg-[#060911] text-slate-100" : "bg-[#f4f6f9] text-slate-800"
      }`}
    >
      <style>{FLUID_FONT_CSS}</style>

      <div className="fixed top-0 left-0 right-0 z-40">
        <Navbar_UserPX
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUserName={currentUserName}
          onSync={handleSync}
          isSyncing={isSyncing}
          isDark={isDark}
          setIsDark={handleToggleDark}
          onToggleTheme={() => handleToggleDark()}
        />
      </div>

      <main className="max-w-7xl mx-auto w-full overflow-x-hidden pt-20 sm:pt-24 px-2 sm:px-6 pb-4 sm:pb-6">
        {activeTab === "user-payment" && (
          <UserPayment
            currentUserName={currentUserName}
            onNavigateTab={setActiveTab}
            syncTrigger={syncTrigger}
            isDark={isDark}
            showNavbar={false}
          />
        )}

        {activeTab === "user-summary" && (
          <UserSummary
            currentUserName={currentUserName}
            onGoToPayment={() => setActiveTab("user-payment")}
            onNavigateTab={setActiveTab}
            syncTrigger={syncTrigger}
            isDark={isDark}
            showNavbar={false}
          />
        )}
      </main>
    </div>
  );
}