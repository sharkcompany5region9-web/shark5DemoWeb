import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import logSharkcomplex from "../../assets/logoSharkh1.png";
import logo from "../../assets/logo.png";

const NAV_ITEMS = [
  { label: "หน้าแรก", href: "#" },
  { label: "ทำเนียบ", href: "#", isComingSoon: true },
  { label: "กิจกรรม", href: "#", isComingSoon: true },
  { label: "PX", href: "/px-user", isPxUser: true },
  { label: "ภาระกิจ นสต", href: "#", isComingSoon: true },
];

export default function Navbar_userhome({
  isDark,
  setIsDark,
  user,
  onProfileClick,
  onPxClick,
}) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [devModal, setDevModal] = useState(null);
  const dropdownRef = useRef(null);

  const [localDark, setLocalDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme ? savedTheme === "dark" : true;
  });
  const darkMode = isDark !== undefined ? isDark : localDark;

  const toggleDark = () => {
    const nextDark = !darkMode;
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    if (typeof setIsDark === "function") {
      setIsDark(nextDark);
    } else {
      setLocalDark(nextDark);
    }
  };

  let parsedUser = user;
  if (!parsedUser) {
    try {
      const saved = localStorage.getItem("user");
      if (saved) parsedUser = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
  }

  const displayName =
    parsedUser?.fullname || parsedUser?.username || "ผู้ใช้งาน";
  const subText =
    parsedUser?.email || (parsedUser?.username ? `@${parsedUser.username}` : "");

  const handleNavItemClick = (e, item) => {
    if (item?.isPxUser) {
      e.preventDefault();
      setMenuOpen(false);
      setProfileOpen(false);

      if (typeof onPxClick === "function") {
        onPxClick(parsedUser);
        return;
      }

      if (typeof navigate === "function") {
        navigate(item.href || "/px-user", {
          state: { user: parsedUser, targetPage: "Px_User" },
        });
      } else {
        window.location.href = item.href || "/px-user";
      }
      return;
    }

    if (item?.isComingSoon) {
      e.preventDefault();
      setMenuOpen(false);
      setProfileOpen(false);
      setDevModal({
        title: item.label,
        subtitle: "กำลังพัฒนาฟีเจอร์ใหม่",
        description: `โมดูล "${item.label}" อยู่ระหว่างการออกแบบและพัฒนาเพื่อให้พร้อมใช้งานอย่างสมบูรณ์ เร็วๆ นี้`,
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setDevModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || devModal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, devModal]);

  const handleSignOut = () => {
    localStorage.removeItem("user");
    setProfileOpen(false);
    setMenuOpen(false);
    window.location.href = "/";
  };

  const handleProfile = () => {
    setProfileOpen(false);
    setMenuOpen(false);
    if (onProfileClick) {
      onProfileClick();
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 flex items-center justify-between gap-2 px-3.5 sm:px-6 py-3.5 shadow-lg rounded-b-2xl transition-all duration-500 ${
          darkMode
            ? "bg-slate-900/85 border-b border-white/10 text-white backdrop-blur-xl"
            : "bg-white/95 border-b border-slate-200 text-slate-800 backdrop-blur-xl"
        }`}
      >
        {/* โลโก้ */}
        <a href="/" className="flex items-center gap-2 shrink-0 min-w-0">
          <img
            src={logo}
            alt="logo"
            className="h-10 sm:h-11 md:h-12 w-auto object-contain shrink-0"
          />
          <img
            src={logSharkcomplex}
            alt="logo"
            className="h-7 sm:h-8 md:h-9 w-auto object-contain shrink-0"
          />
        </a>

        {/* เมนูนำทางบน Desktop */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => handleNavItemClick(e, item)}
              className="whitespace-nowrap hover:text-sky-400 transition-colors cursor-pointer"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* ขวาสุด: Profile Dropdown (Desktop) -> ปุ่มเปลี่ยนโหมด -> ปุ่มเมนูมือถือ */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative hidden md:block" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium border transition-colors cursor-pointer ${
                darkMode
                  ? "bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-slate-100"
                  : "bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-800"
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-36 truncate">{displayName}</span>
            </button>

            {profileOpen && (
              <div
                className={`absolute right-0 mt-2.5 w-64 rounded-2xl shadow-xl border z-50 overflow-hidden transition-all ${
                  darkMode
                    ? "bg-slate-900 border-white/10 text-white"
                    : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                <div
                  className={`px-4 py-3.5 border-b ${
                    darkMode ? "border-white/10" : "border-slate-100"
                  }`}
                >
                  <p className="text-sm font-semibold truncate">{displayName}</p>
                  {subText && (
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        darkMode ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {subText}
                    </p>
                  )}
                </div>

                <div className="py-1.5">
                  <button
                    type="button"
                    onClick={handleProfile}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors cursor-pointer ${
                      darkMode
                        ? "text-slate-200 hover:bg-white/10"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <svg
                      className="w-4 h-4 opacity-75"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span>โปรไฟล์</span>
                  </button>
                </div>

                <div
                  className={`py-1.5 border-t ${
                    darkMode ? "border-white/10" : "border-slate-100"
                  }`}
                >
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-left text-rose-500 transition-colors cursor-pointer ${
                      darkMode ? "hover:bg-rose-500/10" : "hover:bg-rose-50"
                    }`}
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ปุ่มเปลี่ยนโหมด */}
          <button
            type="button"
            onClick={toggleDark}
            title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดกรมเข้ม"}
            aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดกรมเข้ม"}
            className={`size-10 sm:size-9 flex items-center justify-center rounded-full border text-base sm:text-sm transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shrink-0 ${
              darkMode
                ? "bg-white/10 hover:bg-white/20 text-amber-300 border-white/15 shadow-sm shadow-amber-400/10"
                : "bg-slate-900 hover:bg-slate-800 text-white border-slate-900"
            }`}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

          {/* ปุ่มเปิดเมนูบนมือถือ */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="เปิดเมนู"
            className={`md:hidden size-10 flex items-center justify-center rounded-xl border transition-all duration-300 active:scale-95 cursor-pointer shrink-0 ${
              darkMode
                ? "bg-white/10 hover:bg-white/20 border-white/15 text-white"
                : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800"
            }`}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Backdrop มืดพร้อมเบลอเวลาเปิดเมนูมือถือ */}
      <div
        onClick={() => setMenuOpen(false)}
        className={`md:hidden fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-sm transition-opacity duration-300 ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* เมนู Drawer บนมือถือ พร้อมเอฟเฟกต์สไลด์และเรืองแสง */}
      <nav
        id="menu"
        className={`md:hidden fixed top-0 left-0 bottom-0 z-50 w-80 max-w-[85vw] p-6 flex flex-col justify-between overflow-y-auto transition-transform duration-300 ease-out shadow-2xl ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          darkMode
            ? "bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950/90 border-r border-white/10 text-slate-100 backdrop-blur-2xl"
            : "bg-gradient-to-b from-white via-white to-sky-50/80 border-r border-slate-200 text-slate-800 backdrop-blur-2xl"
        }`}
      >
        <div>
          {/* หัว Drawer: โลโก้ + ปุ่มปิด */}
          <div
            className={`flex items-center justify-between pb-5 mb-5 border-b ${
              darkMode ? "border-white/10" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={logo}
                alt="logo"
                className="h-10 w-auto object-contain shrink-0 drop-shadow"
              />
              <img
                src={logSharkcomplex}
                alt="logo"
                className="h-8 w-auto object-contain truncate"
              />
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="ปิดเมนู"
              className={`size-10 flex items-center justify-center rounded-xl border transition-all duration-200 hover:rotate-90 active:scale-95 cursor-pointer shrink-0 ${
                darkMode
                  ? "bg-white/5 hover:bg-white/15 border-white/10 text-slate-200"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
              }`}
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* รายการเมนูพร้อมเอฟเฟกต์แถบเรืองแสงและขยับ */}
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavItemClick(e, item)}
                className={`group relative flex items-center px-4 py-3.5 rounded-2xl text-base font-semibold transition-all duration-200 overflow-hidden cursor-pointer ${
                  darkMode
                    ? "hover:bg-sky-500/15 hover:text-sky-300 text-slate-100 hover:shadow-md hover:shadow-sky-500/10"
                    : "hover:bg-sky-50 hover:text-sky-600 text-slate-800 hover:shadow-sm"
                }`}
              >
                {/* แถบเรืองแสงด้านซ้าย */}
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-0 w-1 rounded-r-full bg-gradient-to-b from-sky-400 to-blue-600 transition-all duration-200 group-hover:h-7" />

                <span className="transition-transform duration-200 group-hover:translate-x-1.5">
                  {item.label}
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* ท้าย Drawer: การ์ดโปรไฟล์ + ปุ่มโปรไฟล์ + Sign Out */}
        <div
          className={`pt-4 mt-6 border-t flex flex-col gap-3 ${
            darkMode ? "border-white/10" : "border-slate-200"
          }`}
        >
          <div
            className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
              darkMode
                ? "bg-white/5 border-white/10 shadow-inner"
                : "bg-slate-50 border-slate-200/80"
            }`}
          >
            <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-500 via-blue-500 to-indigo-500 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-md shadow-sky-500/30 ring-2 ring-sky-400/30">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              {subText && (
                <p
                  className={`text-xs truncate ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {subText}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleProfile}
              className={`group w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium border transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                darkMode
                  ? "text-slate-200 bg-white/5 hover:bg-sky-500/15 hover:border-sky-400/30 border-white/10"
                  : "text-slate-700 bg-slate-100 hover:bg-sky-50 hover:border-sky-200 border-slate-200"
              }`}
            >
              <svg
                className="w-4 h-4 opacity-75 transition-transform duration-200 group-hover:scale-110 text-sky-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>โปรไฟล์</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className={`group w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-500 border transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                darkMode
                  ? "bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/20 hover:shadow-md hover:shadow-rose-500/10"
                  : "bg-rose-50 hover:bg-rose-100 border-rose-200"
              }`}
            >
              <svg
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* การ์ดแจ้งเตือน "กำลังพัฒนา" */}
      {devModal && (
        <div
          onClick={() => setDevModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md transition-opacity duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-3xl border overflow-hidden shadow-2xl transition-all duration-300 ${
              darkMode
                ? "bg-gradient-to-b from-slate-900 via-slate-900 to-blue-950/80 border-white/15 text-white shadow-sky-950/60"
                : "bg-gradient-to-b from-white via-white to-sky-50/70 border-slate-200 text-slate-800 shadow-slate-900/15"
            }`}
          >
            {/* แถบไล่สีด้านบนการ์ด */}
            <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500" />

            <div className="p-6 sm:p-7 text-center space-y-4">
              {/* ปุ่มปิดมุมขวาบน */}
              <button
                type="button"
                onClick={() => setDevModal(null)}
                aria-label="ปิดการ์ด"
                className={`absolute top-4 right-4 size-9 flex items-center justify-center rounded-full border transition cursor-pointer ${
                  darkMode
                    ? "bg-white/5 hover:bg-white/15 border-white/10 text-slate-300"
                    : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600"
                }`}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              {/* ไอคอนเรืองแสง */}
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 border border-sky-400/30 flex items-center justify-center shadow-lg shadow-sky-500/15">
                <svg
                  className="w-8 h-8 text-sky-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"
                  />
                </svg>
              </div>

              {/* ป้ายสถานะกำลังพัฒนา */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-sky-500/15 text-sky-400 border border-sky-400/30">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                <span>COMING SOON • กำลังพัฒนา</span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {devModal.title}
                </h3>
                <p
                  className={`text-sm leading-relaxed ${
                    darkMode ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {devModal.description}
                </p>
              </div>

              {/* แถบความคืบหน้าตกแต่ง */}
              <div
                className={`p-3.5 rounded-2xl border text-left space-y-2 ${
                  darkMode
                    ? "bg-white/5 border-white/10"
                    : "bg-slate-50 border-slate-200/80"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className={darkMode ? "text-slate-400" : "text-slate-500"}>
                    สถานะการเตรียมระบบ
                  </span>
                  <span className="text-sky-400 font-bold">อยู่ระหว่างจัดทำ</span>
                </div>
                <div
                  className={`w-full h-2 rounded-full overflow-hidden ${
                    darkMode ? "bg-slate-800" : "bg-slate-200"
                  }`}
                >
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDevModal(null)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-sm font-bold shadow-lg shadow-sky-500/25 transition-all active:scale-[0.98] cursor-pointer"
              >
                รับทราบและกลับสู่หน้าหลัก
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}