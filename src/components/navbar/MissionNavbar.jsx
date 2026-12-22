import React, { useState } from 'react';
import {
  ArrowLeft,
  Shield,
  ClipboardList,
  CalendarClock,
  Users,
  Printer,
  Lock,
  Unlock,
  Sun,
  Moon,
  LogOut,
  UserCircle2,
  X,
  BadgeCheck,
  Hash,
  Phone,
  Droplets,
  Menu,
} from 'lucide-react';

const SUB_TABS = [
  {
    id: 'standby',
    label: '1. ตารางเตรียมการณ์',
    icon: ClipboardList,
  },
  {
    id: 'daily-duty',
    label: '2. ตารางเวรยามประจำวัน',
    icon: CalendarClock,
  },
  {
    id: 'roster',
    label: '3. รายชื่อและเลขที่ (1-133)',
    icon: Users,
  },
];

export default function MissionNavbar({
  user,
  activeSubTab = 'standby',
  onSelectSubTab,
  isAdminEditMode = false,
  onToggleAdminEditMode,
  onPrint,
  darkMode = false,
  onToggleDarkMode,
  onBackHome,
  onLogout,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const isAdmin = String(user?.type_user || '').toLowerCase() === 'admin';
  const displayName =
    user?.full_name ||
    user?.name ||
    (isAdmin ? 'ผู้ดูแลระบบ กองร้อยที่ ๕' : 'นสต. กองร้อยที่ ๕');
  const roleLabel = isAdmin ? 'ADMIN' : 'USER';

  return (
    <>
      <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip border-b border-amber-400/30 bg-gradient-to-r from-[#050f20] via-[#0a1d3a] to-[#071832] text-white shadow-[0_10px_30px_-10px_rgba(2,8,23,0.85)] print:hidden">
        {/* แถวบน */}
        <div className="mx-auto flex w-full max-w-[1600px] min-w-0 flex-col gap-2.5 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3">
          {/* ฝั่งซ้าย: ปุ่มกลับหน้าหลัก + โลโก้ logo-shark5.png + ชื่อระบบ */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-2 text-xs font-semibold text-slate-200 shadow-xs transition hover:border-amber-400/40 hover:bg-white/12 hover:text-white sm:px-3 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-sky-300" />
                <span className="hidden md:inline">กลับหน้าหลัก</span>
              </button>
            )}

            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
              {/* กรอบโลโก้ logo-shark5.png */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-amber-400/45 bg-gradient-to-b from-[#132f5e] to-[#071326] p-1 shadow-[0_0_20px_rgba(251,191,36,0.14)] ring-1 ring-white/10 sm:h-12 sm:w-12">
                {!logoError ? (
                  <img
                    src="/logo-shark5.png"
                    alt="Logo Shark 5"
                    onError={() => setLogoError(true)}
                    className="h-full w-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
                  />
                ) : (
                  <Shield className="h-5 w-5 text-amber-400 sm:h-6 sm:w-6" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
                    ภารกิจ นสต.
                  </span>
                  <span className="hidden shrink-0 rounded-full border border-amber-400/35 bg-gradient-to-r from-amber-400/20 to-amber-500/10 px-2.5 py-0.5 text-[0.68rem] font-bold tracking-wide text-amber-300 shadow-2xs lg:inline-flex">
                    ระบบจัดการตารางปฏิบัติหน้าที่
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[0.7rem] font-medium text-sky-200/80 sm:text-xs">
                  กองร้อยที่ 5 ฝปค.ศฝร.ภ.9
                </p>
              </div>
            </div>
          </div>

          {/* ฝั่งขวา: ปุ่มดูโปรไฟล์ + เปลี่ยนโหมดสว่าง/มืด + ออกจากระบบ + เมนูมือถือ */}
          <div className="flex w-full min-w-0 items-center justify-between gap-1.5 border-t border-white/10 pt-2 sm:w-auto sm:justify-end sm:gap-2.5 sm:border-t-0 sm:pt-0">
            {/* ปุ่มดูโปรไฟล์ */}
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              title="ดูข้อมูลโปรไฟล์"
              className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-sky-400/35 bg-gradient-to-r from-sky-500/15 to-blue-600/10 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:border-amber-400/55 hover:from-sky-500/25 hover:to-blue-600/20 sm:flex-initial sm:gap-2 sm:px-3.5 cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5 shrink-0 text-sky-300 sm:h-4 sm:w-4" />
              <span className="truncate sm:max-w-[190px]">{displayName}</span>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold tracking-wider sm:text-[0.65rem] ${
                  isAdmin
                    ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-300/40'
                    : 'bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-300/40'
                }`}
              >
                {roleLabel}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* ปุ่มเปลี่ยนโหมด Dark / Light */}
              {onToggleDarkMode && (
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  title={darkMode ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
                  aria-label="เปลี่ยนโหมดแสดงผล"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-amber-300 shadow-xs transition hover:border-amber-400/40 hover:bg-white/15 cursor-pointer"
                >
                  {darkMode ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4 text-sky-200" />
                  )}
                </button>
              )}

              {/* ปุ่มออกจากระบบ */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-3 py-2 text-xs font-bold text-white shadow-md shadow-rose-950/40 transition hover:from-rose-500 hover:to-pink-500 sm:gap-1.5 sm:px-3.5 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>ออก</span>
                </button>
              )}

              {/* ปุ่มเปิดเมนูย่อยบนมือถือ */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="เมนูตารางภารกิจ"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white transition hover:bg-white/15 lg:hidden cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* แถวล่าง: แท็บเมนูย่อยของหน้าภารกิจ นสต + เครื่องมือจัดการตาราง */}
        <div
          className={`border-t border-white/10 bg-[#050e1e]/90 px-3 py-2.5 backdrop-blur-xs sm:px-6 ${
            mobileMenuOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-2.5">
            {/* แท็บหลัก 3 เมนู */}
            <nav className="flex flex-wrap items-center gap-2">
              {SUB_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onSelectSubTab?.(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-950/60 ring-1 ring-sky-300/40'
                        : 'border border-white/15 bg-white/[0.05] text-slate-200 hover:border-white/25 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* ชุดปุ่มเครื่องมือขวา: พิมพ์ + โหมด Admin */}
            <div className="flex flex-wrap items-center gap-2">
              {onPrint && (
                <button
                  type="button"
                  onClick={onPrint}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:from-emerald-500 hover:to-teal-500 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>พิมพ์</span>
                </button>
              )}

              {isAdmin && onToggleAdminEditMode && (
                <button
                  type="button"
                  onClick={onToggleAdminEditMode}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-xs transition cursor-pointer ${
                    isAdminEditMode
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400'
                      : 'border border-amber-400/40 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25'
                  }`}
                >
                  {isAdminEditMode ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" />
                      <span>โหมด Admin (แก้ไขได้)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>โหมด Admin (ดูอย่างเดียว)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Modal ดูโปรไฟล์ผู้ใช้ */}
      {profileOpen && (
        <div
          onClick={() => setProfileOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            {/* หัวการ์ดโปรไฟล์ */}
            <div className="relative bg-gradient-to-r from-[#071326] via-[#0a1d3a] to-[#123263] px-6 py-6 text-white">
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="absolute right-4 top-4 rounded-xl bg-white/10 p-1.5 text-slate-200 hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-4">
                {user?.avatar_url || user?.photo_url ? (
                  <img
                    src={user.avatar_url || user.photo_url}
                    alt={displayName}
                    className="h-16 w-16 rounded-2xl border-2 border-amber-400/60 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/40 bg-white/10 text-amber-300">
                    <UserCircle2 className="h-9 w-9" />
                  </div>
                )}

                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[0.7rem] font-bold text-amber-300">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    <span>สิทธิ์การใช้งาน: {roleLabel}</span>
                  </span>
                  <h3 className="mt-1.5 truncate text-lg font-extrabold">
                    {displayName}
                  </h3>
                  <p className="text-xs text-slate-300">
                    นสต.รุ่น ๑๗ กองร้อยที่ ๕ ศฝร.ภ.๙
                  </p>
                </div>
              </div>
            </div>

            {/* รายละเอียดข้อมูลโปรไฟล์ */}
            <div className="space-y-3 p-6 text-sm">
              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Hash className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                  เลขประจำตัว / เลขที่
                </span>
                <span className="font-bold">
                  {user?.cadet_number || user?.number || user?.username || '-'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Shield className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                  ตำแหน่ง / หน้าที่
                </span>
                <span className="font-bold">
                  {user?.position ||
                    (isAdmin ? 'ผู้ดูแลระบบกองร้อย' : 'นักเรียนนายสิบตำรวจ')}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Phone className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                  เบอร์โทรศัพท์
                </span>
                <span className="font-bold">{user?.phone || '-'}</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 dark:border-slate-800">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Droplets className="h-4 w-4 text-rose-500" />
                  หมู่เลือด
                </span>
                <span className="font-bold">{user?.blood_group || '-'}</span>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="w-full rounded-xl bg-[#0a1d3a] py-2.5 text-xs font-bold text-white hover:bg-blue-700 dark:bg-sky-500 dark:text-slate-950 cursor-pointer"
                >
                  ปิดหน้าต่างโปรไฟล์
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}