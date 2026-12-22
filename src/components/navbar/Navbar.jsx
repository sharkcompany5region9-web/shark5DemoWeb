import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  User,
  ShieldCheck,
  IdCard,
  Droplets,
  Phone,
  Briefcase,
  ChevronRight,
} from 'lucide-react';

// หากเก็บไฟล์รูปไว้ที่ public/ ให้เปลี่ยนเป็น '/logo-shark5.png' และ '/logoHeader.png' ได้เลย
import logoShark5 from '/logo-shark5.png';
import logoHeader from '/logoHeader.png';

const NAV_ITEMS = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'directory', label: 'ทำเนียบ' },
  { id: 'activities', label: 'กิจกรรม' },
  { id: 'px', label: 'PX' },
  { id: 'missions', label: 'ภาระกิจนสต' },
];

function getUserAvatarUrl(user) {
  const candidates = [
    user?.user_img,
    user?.avatar,
    user?.photo_url,
    user?.profile_img,
    user?.image_url,
  ];
  const found = candidates.find(
    (v) => typeof v === 'string' && v.trim() !== ''
  );
  return found ? found.trim() : '';
}

function AvatarBadge({
  src,
  alt,
  isAdmin,
  sizeClass = 'h-6 w-6',
  iconClass = 'h-3.5 w-3.5',
  roundedClass = 'rounded-full',
  ringClass = '',
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setImgError(true)}
        className={`${sizeClass} shrink-0 ${roundedClass} object-cover ${ringClass}`}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} shrink-0 items-center justify-center ${roundedClass} ${ringClass} ${
        isAdmin
          ? 'bg-sky-500/20 text-sky-300'
          : 'bg-blue-500/20 text-blue-200'
      }`}
    >
      {isAdmin ? (
        <ShieldCheck className={iconClass} />
      ) : (
        <User className={iconClass} />
      )}
    </span>
  );
}

export default function Navbar({
  user,
  activeTab = 'home',
  onSelectTab,
  darkMode = false,
  onToggleDarkMode,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = user?.fullname || user?.username || 'ผู้ใช้งาน';
  const isAdmin = user?.type_user === 'admin';
  const avatarUrl = getUserAvatarUrl(user);

  useEffect(() => {
    if (!profileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profileOpen]);

  const handleNavClick = (tabId) => {
    if (onSelectTab) onSelectTab(tabId);
    setMobileMenuOpen(false);
  };

  const openProfileModal = () => {
    setMobileMenuOpen(false);
    setProfileOpen(true);
  };

  const profileFields = [
    { label: 'ชื่อ-นามสกุล', value: user?.fullname, icon: User },
    { label: 'ชื่อผู้ใช้งาน', value: user?.username, icon: IdCard },
    { label: 'สิทธิ์การใช้งาน', value: user?.type_user, icon: ShieldCheck },
    { label: 'เลขประจำตัว นสต.', value: user?.cadet_no, icon: IdCard },
    { label: 'ตำแหน่ง', value: user?.position, icon: Briefcase },
    { label: 'หมู่เลือด', value: user?.blood_type, icon: Droplets },
    { label: 'เบอร์โทรศัพท์', value: user?.phone, icon: Phone },
  ].filter(
    (item) =>
      item.value !== undefined &&
      item.value !== null &&
      String(item.value).trim() !== ''
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-all duration-200 ${
          darkMode
            ? 'border-slate-800/90 bg-slate-950/90 text-white shadow-lg shadow-black/25'
            : 'border-blue-800/50 bg-gradient-to-r from-[#071326] via-[#0a1d3a] to-[#0d2852] text-white shadow-md shadow-blue-950/20'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          {/* โลโก้คู่ติดกันฝั่งซ้าย */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="group flex shrink-0 items-center gap-2 rounded-xl py-1 pr-2 transition-transform active:scale-[0.98] focus:outline-none cursor-pointer"
          >
            <img
              src={logoShark5}
              alt="Logo Shark 5"
              className="h-9 w-auto object-contain sm:h-10 lg:h-11 transition-transform duration-200 group-hover:scale-105"
            />
            <img
              src={logoHeader}
              alt="Logo Header"
              className="h-8 w-auto object-contain sm:h-9 lg:h-10 transition-transform duration-200 group-hover:scale-105"
            />
          </button>

          {/* แถบเมนูหลัก (Desktop & Tablet แนวนอน) */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeTab === item.id ||
                (item.id === 'missions' && activeTab === 'cadets');
              const isCombinedTab = item.id === 'missions';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  style={{ fontSize: 'clamp(0.84rem, 0.35vw + 0.76rem, 0.98rem)' }}
                  className={`relative rounded-xl py-2 font-medium whitespace-nowrap transition-all cursor-pointer ${
                    isCombinedTab ? 'mx-1 px-4' : 'px-3'
                  } ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm shadow-blue-500/40'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* ฝั่งขวา: ป้ายชื่อโปรไฟล์ (กดดูโปรไฟล์ได้) + โหมดมืด/สว่าง + ออกจากระบบ */}
          <div className="hidden md:flex items-center gap-2 lg:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openProfileModal}
              title="คลิกเพื่อดูข้อมูลโปรไฟล์"
              style={{ fontSize: 'clamp(0.8rem, 0.3vw + 0.74rem, 0.94rem)' }}
              className={`group flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 font-medium transition-all cursor-pointer ${
                darkMode
                  ? 'border-slate-700/90 bg-slate-900/90 text-slate-100 hover:border-sky-400/70 hover:bg-slate-800'
                  : 'border-blue-400/30 bg-blue-950/75 text-white hover:border-sky-300/70 hover:bg-blue-900/90'
              }`}
            >
              <AvatarBadge
                src={avatarUrl}
                alt={displayName}
                isAdmin={isAdmin}
                sizeClass="h-7 w-7"
                iconClass="h-3.5 w-3.5"
                roundedClass="rounded-full"
                ringClass="ring-1 ring-white/25"
              />

              <span className="max-w-[140px] lg:max-w-[180px] truncate">
                {displayName}
              </span>

              {user?.type_user && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/30'
                      : 'bg-blue-400/20 text-blue-100 ring-1 ring-blue-300/30'
                  }`}
                >
                  {user.type_user}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
              aria-label="สลับโหมดมืดและสว่าง"
              className={`rounded-xl border p-2 transition-all cursor-pointer ${
                darkMode
                  ? 'border-slate-700 bg-slate-900 text-amber-300 hover:border-amber-400/50 hover:bg-slate-800'
                  : 'border-blue-400/30 bg-blue-900/50 text-sky-200 hover:bg-blue-800/80'
              }`}
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="ออกจากระบบ"
                style={{ fontSize: 'clamp(0.78rem, 0.25vw + 0.72rem, 0.88rem)' }}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600/90 px-3 py-2 font-medium text-white shadow-xs transition-all hover:bg-rose-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">ออก</span>
              </button>
            )}
          </div>

          {/* ปุ่มฝั่งขวาบนหน้าจอมือถือ */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="สลับโหมดมืดและสว่าง"
              className="rounded-xl border border-blue-400/30 bg-blue-900/50 p-2 text-sky-200 hover:bg-blue-800 cursor-pointer"
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="เปิดเมนู"
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-100 hover:bg-white/10 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* เมนู Dropdown บนมือถือ */}
        {mobileMenuOpen && (
          <div
            className={`border-t px-4 pt-3 pb-4 md:hidden ${
              darkMode
                ? 'border-slate-800 bg-slate-950'
                : 'border-blue-800/60 bg-[#08172e]'
            }`}
          >
            <button
              type="button"
              onClick={openProfileModal}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-sky-400/20 bg-white/5 px-3.5 py-2.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <AvatarBadge
                  src={avatarUrl}
                  alt={displayName}
                  isAdmin={isAdmin}
                  sizeClass="h-9 w-9"
                  iconClass="h-4 w-4"
                  roundedClass="rounded-full"
                  ringClass="ring-1 ring-sky-300/30"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">
                    {displayName}
                  </p>
                  <p className="text-xs uppercase text-sky-300">
                    {user?.type_user || 'member'} · แตะเพื่อดูโปรไฟล์
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  activeTab === item.id ||
                  (item.id === 'missions' && activeTab === 'cadets');
                const isCombinedTab = item.id === 'missions';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`rounded-xl px-4 py-2.5 text-left font-medium transition-all cursor-pointer ${
                      isCombinedTab ? 'col-span-2 my-0.5' : ''
                    } ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-xs'
                        : 'bg-white/[0.03] text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 font-medium text-white transition-colors hover:bg-rose-700 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>ออกจากระบบ</span>
              </button>
            )}
          </div>
        )}
      </header>

      {/* Modal แสดงรายละเอียดโปรไฟล์ */}
      {profileOpen && (
        <div
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl transition-all ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-blue-100 bg-white text-slate-900'
            }`}
          >
            {/* แถบสีด้านบน Modal */}
            <div className="h-2 w-full bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400" />

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b pb-4 border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <AvatarBadge
                    src={avatarUrl}
                    alt={displayName}
                    isAdmin={isAdmin}
                    sizeClass="h-14 w-14"
                    iconClass="h-6 w-6"
                    roundedClass="rounded-2xl"
                    ringClass={
                      isAdmin
                        ? 'ring-2 ring-sky-400/40'
                        : 'ring-2 ring-blue-500/35'
                    }
                  />
                  <div>
                    <h2 className="font-bold leading-snug">{displayName}</h2>
                    <span
                      className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        isAdmin
                          ? 'bg-sky-500/15 text-sky-400'
                          : 'bg-blue-500/15 text-blue-500'
                      }`}
                    >
                      {user?.type_user || 'member'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  aria-label="ปิดหน้าต่างโปรไฟล์"
                  className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-2">
                {profileFields.map((field) => {
                  const IconComponent = field.icon;
                  return (
                    <div
                      key={field.label}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 ${
                        darkMode
                          ? 'bg-slate-800/75 ring-1 ring-white/5'
                          : 'bg-slate-50 ring-1 ring-slate-200/70'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <IconComponent className="h-4 w-4 shrink-0 text-blue-500" />
                        {field.label}
                      </span>
                      <span className="text-right text-sm font-semibold">
                        {field.value}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>ออกจากระบบ</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 cursor-pointer"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}