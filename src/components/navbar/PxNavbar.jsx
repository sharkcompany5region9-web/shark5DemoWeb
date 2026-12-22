import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Wallet,
  PlusCircle,
  ShieldCheck,
  QrCode,
  UserCheck,
  RefreshCw,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  User,
  IdCard,
  Droplets,
  Phone,
  Briefcase,
  ChevronRight,
} from 'lucide-react';

const PX_TABS = [
  {
    id: 'daily-entry',
    label: 'กรอกยอดรายวัน',
    badge: 'Admin',
    adminOnly: true,
    icon: PlusCircle,
  },
  {
    id: 'summary-admin',
    label: 'หน้ารวมยอด',
    badge: 'Admin',
    adminOnly: true,
    icon: ShieldCheck,
  },
  {
    id: 'pay-user',
    label: 'หน้าจ่ายเงิน',
    badge: 'User',
    adminOnly: false,
    icon: QrCode,
  },
  {
    id: 'summary-user',
    label: 'สรุปของผู้ใช้',
    badge: null,
    adminOnly: false,
    icon: UserCheck,
  },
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

export default function PxNavbar({
  user,
  activePxTab = 'daily-entry',
  onSelectPxTab,
  onBackHome,
  onSync,
  syncing = false,
  darkMode = false,
  onToggleDarkMode,
  onLogout,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const normalizedRole = String(user?.type_user || '').toLowerCase();
  const isPxOnlyAdmin = normalizedRole === 'adminpx';
  const isAdmin = normalizedRole === 'admin' || isPxOnlyAdmin;
  const canGoBack = Boolean(onBackHome && !isPxOnlyAdmin);
  const displayName = user?.fullname || user?.username || 'ผู้ใช้งาน';
  const avatarUrl = getUserAvatarUrl(user);
  const visibleTabs = PX_TABS.filter((tab) => !tab.adminOnly || isAdmin);

  useEffect(() => {
    if (!profileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [profileOpen]);

  const handleSelectTab = (tabId) => {
    onSelectPxTab?.(tabId);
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
        className={`sticky top-0 z-40 w-full overflow-x-clip border-b backdrop-blur-md transition-all duration-200 ${
          darkMode
            ? 'border-slate-800/90 bg-slate-950/95 text-white shadow-lg shadow-black/30'
            : 'border-blue-800/50 bg-gradient-to-r from-[#071326] via-[#0a1d3a] to-[#0d2852] text-white shadow-md shadow-blue-950/20'
        }`}
      >
        <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-sky-400 to-amber-300/80" />

        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:px-5 lg:px-8">
          {/* ซ้าย: ปุ่มกลับหน้าหลัก + โลโก้และชื่อระบบ PX */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            {canGoBack && (
              <button
                type="button"
                onClick={onBackHome}
                title="กลับไปหน้าแรก"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20 active:scale-[0.98] sm:px-3 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-sky-300" />
                <span className="hidden sm:inline">กลับหน้าหลัก</span>
              </button>
            )}

            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-600/30 ring-1 ring-white/20 sm:h-10 sm:w-10">
                <Wallet className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>

              <div className="min-w-0">
                <h1
                  style={{
                    fontSize: 'clamp(0.88rem, 0.55vw + 0.72rem, 1.08rem)',
                  }}
                  className="truncate font-extrabold leading-tight tracking-tight text-white"
                >
                  ระบบสวัสดิการ (PX)
                </h1>
                <div className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-slate-300">
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                  <span className="truncate">ซิงก์ข้อมูลเรียลไทม์</span>
                </div>
              </div>
            </div>
          </div>

          {/* กลาง: เมนูย่อย PX (Desktop >= xl) */}
          <nav
            aria-label="เมนูระบบ PX"
            className="hidden xl:flex items-center gap-1 rounded-2xl border border-white/10 bg-slate-950/45 p-1"
          >
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePxTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm shadow-blue-500/40'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-white' : 'text-sky-300'
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[0.62rem] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-white/10 text-sky-200'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* ขวา: ซิงก์ + ดูโปรไฟล์ + โหมดมืด/สว่าง + ออกจากระบบ */}
          <div className="hidden md:flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={() => onSync?.()}
              title="ซิงก์ข้อมูลล่าสุด"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-2 text-xs font-semibold text-emerald-300 whitespace-nowrap transition hover:border-emerald-400/60 hover:bg-emerald-500/20 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 ${syncing ? 'animate-spin' : ''}`}
              />
              <span className="hidden lg:inline">
                {syncing ? 'กำลังซิงก์...' : 'ซิงก์ข้อมูล'}
              </span>
            </button>

            <button
              type="button"
              onClick={openProfileModal}
              title="คลิกเพื่อดูข้อมูลโปรไฟล์"
              className={`group flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-xs font-medium transition-all cursor-pointer ${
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

              <span className="max-w-[120px] lg:max-w-[160px] truncate">
                {displayName}
              </span>

              {user?.type_user && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide ${
                    isAdmin
                      ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/30'
                      : 'bg-blue-400/20 text-blue-100 ring-1 ring-blue-300/30'
                  }`}
                >
                  {user.type_user}
                </span>
              )}
            </button>

            {onToggleDarkMode && (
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
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="ออกจากระบบ"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/90 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap shadow-xs transition hover:bg-rose-600 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">ออก</span>
              </button>
            )}
          </div>

          {/* ขวาบนมือถือ */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <button
              type="button"
              disabled={syncing}
              onClick={() => onSync?.()}
              aria-label="ซิงก์ข้อมูล"
              className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-2 text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`}
              />
            </button>

            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="สลับโหมดมืดและสว่าง"
                className="rounded-xl border border-blue-400/30 bg-blue-900/50 p-2 text-sky-200 hover:bg-blue-800"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="เปิดเมนู PX"
              className="rounded-xl border border-white/15 bg-white/10 p-2 text-white hover:bg-white/15"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* แถบเมนูแท็บย่อยสำหรับจอ md ถึง xl */}
        <div className="hidden md:flex xl:hidden w-full overflow-x-auto border-t border-white/10 bg-slate-950/35 px-5 py-2">
          <div className="mx-auto flex items-center gap-1.5">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activePxTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="rounded bg-white/15 px-1.5 py-0.5 text-[0.62rem]">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* เมนูพับเก็บสำหรับมือถือ */}
        {mobileMenuOpen && (
          <div
            className={`border-t px-3.5 pt-3 pb-4 md:hidden ${
              darkMode
                ? 'border-slate-800 bg-slate-950'
                : 'border-blue-800/60 bg-[#08172e]'
            }`}
          >
            <button
              type="button"
              onClick={openProfileModal}
              className="mb-3 flex w-full items-center justify-between rounded-xl border border-sky-400/20 bg-white/5 px-3.5 py-2.5 text-left transition-colors hover:bg-white/10"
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
                  <p className="truncate text-sm font-semibold text-white">
                    {displayName}
                  </p>
                  <p className="text-xs uppercase text-sky-300">
                    {user?.type_user || 'member'} · แตะเพื่อดูโปรไฟล์
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </button>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {visibleTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activePxTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-xs'
                        : 'bg-white/[0.04] text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {tab.badge && (
                      <span className="ml-2 shrink-0 rounded-md bg-black/25 px-1.5 py-0.5 text-[0.68rem]">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {onLogout && (
              <div
                className={`mt-3 grid gap-2 ${
                  canGoBack ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {canGoBack && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onBackHome();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>กลับหน้าหลัก</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>ออกจากระบบ</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Modal โปรไฟล์ */}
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
            <div className="h-2 w-full bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400" />

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800">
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