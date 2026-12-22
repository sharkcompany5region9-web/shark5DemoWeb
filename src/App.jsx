import React, { useState, useEffect, useCallback } from 'react';
import {
  Wrench,
  Sparkles,
  ArrowLeft,
  Users,
  CalendarRange,
  ShieldCheck,
  Clock,
  ClipboardCheck,
} from 'lucide-react';
import Navbar from './components/navbar/Navbar';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import PxPage from './components/Px/PxPage';

const PATH_TO_TAB = {
  '/': 'home',
  '/home': 'home',
  '/directory': 'directory',
  '/activities': 'activities',
  '/px': 'px',
  '/missions': 'missions',
  '/cadets': 'missions',
};

const TAB_TO_PATH = {
  home: '/',
  directory: '/directory',
  activities: '/activities',
  px: '/px',
  missions: '/missions',
};

function getTabFromLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_TAB[pathname] || 'home';
}

function isPxOnlyRole(currentUser) {
  return String(currentUser?.type_user || '').toLowerCase() === 'adminpx';
}

function UnderDevelopmentCard({
  title,
  subtitle,
  badgeText,
  highlights = [],
  icon: FeatureIcon = Wrench,
  darkMode = false,
  onBackHome,
}) {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-4xl items-center justify-center px-4 py-10 sm:px-6">
      <div
        className={`relative w-full overflow-hidden rounded-3xl border shadow-2xl transition-colors ${
          darkMode
            ? 'border-slate-800 bg-slate-900/95 text-white'
            : 'border-slate-200/90 bg-white text-slate-900'
        }`}
      >
        {/* แถบหัวการ์ดโทนน้ำเงินเข้ม-ทอง */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#071326] via-[#0a1d3a] to-[#0f2952] px-6 py-7 text-white sm:px-10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-10 h-36 w-36 rounded-full bg-sky-400/15 blur-2xl" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-bold tracking-wide text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{badgeText}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200">
              <Clock className="h-3.5 w-3.5" />
              <span>อยู่ระหว่างปรับปรุงระบบ</span>
            </span>
          </div>

          <div className="relative z-10 mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-400/35 bg-white/10 text-amber-300 shadow-inner backdrop-blur-xs">
              <FeatureIcon className="h-8 w-8" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                {title}
              </h1>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">{subtitle}</p>
            </div>
          </div>
        </div>

        {/* เนื้อหาการ์ด */}
        <div className="space-y-6 p-6 sm:p-10">
          <div
            className={`rounded-2xl border p-5 ${
              darkMode
                ? 'border-slate-800 bg-slate-950/70'
                : 'border-blue-100 bg-slate-50/90'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-500 dark:text-amber-300">
                <Wrench className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base font-bold sm:text-lg">
                  ระบบส่วนนี้กำลังอยู่ระหว่างการพัฒนา
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                  ทีมผู้พัฒนากำลังจัดเตรียมโครงสร้างข้อมูลและเชื่อมต่อฐานข้อมูลสำหรับกองร้อยที่ ๕
                  เพื่อให้พร้อมใช้งานได้อย่างสมบูรณ์และแม่นยำที่สุด
                </p>
              </div>
            </div>

            {/* แถบแสดงความคืบหน้า */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500 dark:text-slate-400">
                  สถานะการดำเนินการ
                </span>
                <span className="text-blue-600 dark:text-sky-300">
                  กำลังพัฒนาโครงสร้างและ UI
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-[#0a1d3a] via-blue-600 to-amber-400" />
              </div>
            </div>
          </div>

          {highlights.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ฟีเจอร์ที่กำลังเตรียมเปิดใช้งาน
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {highlights.map((item) => (
                  <div
                    key={item}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50 text-slate-200'
                        : 'border-slate-200 bg-white text-slate-700 shadow-2xs'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-blue-600 dark:text-sky-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              นสต.รุ่น ๑๗ กองร้อยที่ ๕ ศฝร.ภ.๙ · Shark 5 Complex
            </span>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0a1d3a] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-blue-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:text-sm cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>กลับหน้าแรก</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState(() => getTabFromLocation());
  const [darkMode, setDarkMode] = useState(false);

  const navigateToTab = useCallback(
    (tabId, { replace = false } = {}) => {
      const targetTab = isPxOnlyRole(user) ? 'px' : tabId;
      const nextPath = TAB_TO_PATH[targetTab] || '/';

      if (window.location.pathname !== nextPath) {
        if (replace) {
          window.history.replaceState({ tab: targetTab }, '', nextPath);
        } else {
          window.history.pushState({ tab: targetTab }, '', nextPath);
        }
      }
      setActiveTab(targetTab);
    },
    [user]
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handlePopState = () => {
      const nextTab = getTabFromLocation();
      setActiveTab(isPxOnlyRole(user) ? 'px' : nextTab);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [user]);

  useEffect(() => {
    if (isPxOnlyRole(user) && (activeTab !== 'px' || window.location.pathname !== '/px')) {
      navigateToTab('px', { replace: true });
    }
  }, [user, activeTab, navigateToTab]);

  const handleLogout = () => {
    setUser(null);
    setActiveTab('home');
    if (window.location.pathname !== '/') {
      window.history.replaceState({ tab: 'home' }, '', '/');
    }
  };

  if (!user) {
    return (
      <div className="w-full max-w-full overflow-x-clip">
        <LoginPage
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            const initialTab = isPxOnlyRole(loggedInUser) ? 'px' : getTabFromLocation();
            const nextPath = TAB_TO_PATH[initialTab] || '/';
            if (window.location.pathname !== nextPath) {
              window.history.replaceState({ tab: initialTab }, '', nextPath);
            }
            setActiveTab(initialTab);
          }}
        />
      </div>
    );
  }

  const pxOnly = isPxOnlyRole(user);
  const currentTab = pxOnly ? 'px' : activeTab;
  const showMainNavbar = !pxOnly && currentTab !== 'px';

  return (
    <div
      className={
        darkMode
          ? 'min-h-screen w-full max-w-full overflow-x-clip bg-slate-950 text-white'
          : 'min-h-screen w-full max-w-full overflow-x-clip bg-[#eef2f7] text-slate-900'
      }
    >
      {showMainNavbar && (
        <Navbar
          user={user}
          activeTab={currentTab}
          onSelectTab={(tabId) => navigateToTab(tabId)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          onLogout={handleLogout}
        />
      )}

      <main className="w-full max-w-full overflow-x-clip">
        {currentTab === 'home' && !pxOnly && (
          <HomePage
            user={user}
            darkMode={darkMode}
            onNavigateTab={(tabId) => navigateToTab(tabId)}
          />
        )}

        {currentTab === 'directory' && !pxOnly && (
          <UnderDevelopmentCard
            badgeText="กำลังพัฒนา · DIRECTORY"
            title="ทำเนียบผู้บังคับบัญชาและคณะกรรมการ"
            subtitle="โครงสร้างสายการบังคับบัญชา ทำเนียบกำลังพล และข้อมูลติดต่อภายในกองร้อยที่ ๕"
            icon={Users}
            highlights={[
              'แผนผังผู้บังคับบัญชา',
              'ข้อมูลติดต่อและหมู่เลือด',
              'นำเข้า/ส่งออกข้อมูล Excel',
            ]}
            darkMode={darkMode}
            onBackHome={() => navigateToTab('home')}
          />
        )}

        {currentTab === 'activities' && !pxOnly && (
          <UnderDevelopmentCard
            badgeText="กำลังพัฒนา · ACTIVITIES"
            title="ประชาสัมพันธ์และภาพกิจกรรมกองร้อย"
            subtitle="คลังภาพกิจกรรม การฝึกภาคสนาม และช่องทางติดตามข่าวสารของหน่วย"
            icon={CalendarRange}
            highlights={[
              'อัลบั้มภาพกิจกรรมชุดใหญ่',
              'ลิงก์โซเชียลมีเดียของหน่วย',
              'บันทึกภารกิจประจำเดือน',
            ]}
            darkMode={darkMode}
            onBackHome={() => navigateToTab('home')}
          />
        )}

        {currentTab === 'px' && (
          <PxPage
            user={user}
            darkMode={darkMode}
            onBackHome={pxOnly ? undefined : () => navigateToTab('home')}
            onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            onLogout={handleLogout}
          />
        )}

        {currentTab === 'missions' && !pxOnly && (
          <UnderDevelopmentCard
            badgeText="กำลังพัฒนา · MISSIONS / CADETS"
            title="ภาระกิจนสต และตารางเตรียมการณ์"
            subtitle="ระบบจัดการตารางเตรียมการณ์ เวรยามประจำวัน และรายชื่อกำลังพล นสต.รุ่น ๑๗"
            icon={ClipboardCheck}
            highlights={[
              'ตารางเตรียมการณ์และกำหนดการ',
              'เวรยามประจำวันและจุดปฏิบัติงาน',
              'รายชื่อและเลขประจำตัว นสต.',
            ]}
            darkMode={darkMode}
            onBackHome={() => navigateToTab('home')}
          />
        )}
      </main>
    </div>
  );
}