import React, { useEffect, useRef, useState } from 'react';
import { Shield, Lock, User, Eye, EyeOff, Sun, Moon } from 'lucide-react';

export default function LoginPage({
  onLoginSuccess,
  logoSrc = '/logo-shark5.png',
  headerImgSrc = '/logoHeader.png',
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [logoError, setLogoError] = useState(false);
  const [headerImgError, setHeaderImgError] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const inFlightRef = useRef(false);

  useEffect(() => {
    setLogoError(false);
  }, [logoSrc]);

  useEffect(() => {
    setHeaderImgError(false);
  }, [headerImgSrc]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || loading || cooldown > 0) return;

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError('กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน');
      return;
    }

    inFlightRef.current = true;
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 429) {
        setError(data.error || 'ยิงคำขอถี่เกินไป กรุณารอสักครู่');
        setCooldown(5);
        return;
      }

      if (!res.ok) {
        setError(data.error || 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
        setCooldown(1);
        return;
      }

      if (!data.user) {
        setError('ไม่พบข้อมูลผู้ใช้งาน');
        return;
      }

      onLoginSuccess?.(data.user);
    } catch (err) {
      setError('เชื่อมต่อฐานข้อมูลไม่สำเร็จ');
      setCooldown(2);
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  };

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 py-14 sm:px-6 sm:py-10 transition-colors duration-300 ${
        darkMode ? 'bg-slate-950 text-white' : 'bg-blue-50 text-slate-900'
      }`}
      style={{
        backgroundImage: darkMode
          ? 'radial-gradient(circle at 20% 25%, rgba(29, 78, 216, 0.34), transparent 46%), linear-gradient(135deg, #020617 0%, #0f172a 55%, #172554 100%)'
          : 'radial-gradient(circle at 20% 25%, rgba(147, 197, 253, 0.48), transparent 46%), linear-gradient(135deg, #eff6ff 0%, #ffffff 55%, #dbeafe 100%)',
        paddingTop: 'max(3.75rem, env(safe-area-inset-top))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* ปุ่มสลับโหมดมืด / โหมดสว่าง */}
      <button
        type="button"
        onClick={() => setDarkMode((prev) => !prev)}
        className={`fixed right-3 top-3 z-20 flex min-h-9 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-lg transition active:scale-95 sm:right-5 sm:top-5 ${
          darkMode
            ? 'border border-sky-400/30 bg-slate-900/95 text-sky-300 hover:bg-slate-800'
            : 'border border-blue-200 bg-white/95 text-blue-900 hover:bg-blue-50'
        }`}
      >
        {darkMode ? (
          <Sun className="h-3.5 w-3.5 text-amber-300" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-blue-800" />
        )}
        <span>{darkMode ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
      </button>

      {/* โครงสร้างหลักจัดกึ่งกลางจอ: โลโก้ใหญ่ด้านซ้าย • ฟอร์ม Login ด้านขวา */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-8 md:flex-row md:gap-16 lg:gap-20">
        {/* โลโก้ใหญ่ฝั่งซ้าย (นอกกรอบ) */}
        <div className="flex w-full shrink-0 items-center justify-center md:w-auto">
          {logoSrc && !logoError ? (
            <img
              src={logoSrc}
              alt="Logo"
              onError={() => setLogoError(true)}
              className="mx-auto block h-[clamp(14.5rem,64vw,24rem)] w-[clamp(14.5rem,64vw,24rem)] object-contain drop-shadow-[0_20px_38px_rgba(2,6,23,0.7)] transition-transform duration-300 hover:scale-[1.02]"
            />
          ) : (
            <Shield
              className={`mx-auto block h-[clamp(10rem,44vw,15rem)] w-[clamp(10rem,44vw,15rem)] ${
                darkMode ? 'text-sky-400' : 'text-blue-900'
              }`}
            />
          )}
        </div>

        {/* การ์ดฟอร์ม Login ฝั่งขวา */}
        <div
          className={`w-full max-w-md rounded-3xl p-6 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.65)] transition-colors duration-300 sm:p-8 md:p-10 ${
            darkMode
              ? 'border border-sky-400/20 bg-slate-900/90 text-white'
              : 'border border-blue-200/90 bg-white/95 text-slate-900'
          }`}
        >
          {/* หัวข้อ shark5complex จัดกึ่งกลาง พร้อมเส้นคั่นบางๆ */}
          <div
            className={`mb-6 flex items-center justify-center border-b pb-5 sm:mb-7 sm:pb-6 ${
              darkMode ? 'border-slate-800' : 'border-blue-100'
            }`}
          >
            {headerImgSrc && !headerImgError ? (
              <img
                src={headerImgSrc}
                alt="shark5complex"
                onError={() => setHeaderImgError(true)}
                className="mx-auto block max-h-[clamp(3.5rem,14vw,4.75rem)] w-auto object-contain"
              />
            ) : (
              <div className="text-center">
                <h2 className="text-[clamp(1.6rem,6.8vw,2.1rem)] font-bold tracking-tight">
                  shark<span className={darkMode ? 'text-sky-400' : 'text-blue-700'}>5</span>complex
                </h2>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-username"
                className={`block text-[clamp(0.875rem,3.6vw,0.875rem)] font-medium tracking-wide ${
                  darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                ชื่อผู้ใช้งาน
              </label>
              <div className="relative mt-2">
                <User
                  className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                    darkMode ? 'text-sky-400/75' : 'text-blue-700/75'
                  }`}
                />
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin หรือ Username"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  disabled={loading}
                  className={`min-h-11 w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-[clamp(1rem,4vw,1rem)] transition sm:text-sm focus:outline-none ${
                    darkMode
                      ? 'border-slate-700/90 bg-slate-800/90 text-white placeholder-slate-400 focus:border-sky-400 focus:bg-slate-800'
                      : 'border-slate-300 bg-slate-50/90 text-slate-900 placeholder-slate-400 focus:border-blue-700 focus:bg-white'
                  }`}
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className={`block text-[clamp(0.875rem,3.6vw,0.875rem)] font-medium tracking-wide ${
                  darkMode ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                รหัสผ่าน
              </label>
              <div className="relative mt-2">
                <Lock
                  className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                    darkMode ? 'text-sky-400/75' : 'text-blue-700/75'
                  }`}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••"
                  autoComplete="current-password"
                  enterKeyHint="go"
                  disabled={loading}
                  className={`min-h-11 w-full rounded-xl border py-2.5 pl-10 pr-11 text-[clamp(1rem,4vw,1rem)] transition sm:text-sm focus:outline-none ${
                    darkMode
                      ? 'border-slate-700/90 bg-slate-800/90 text-white placeholder-slate-400 focus:border-sky-400 focus:bg-slate-800'
                      : 'border-slate-300 bg-slate-50/90 text-slate-900 placeholder-slate-400 focus:border-blue-700 focus:bg-white'
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="แสดงหรือซ่อนรหัสผ่าน"
                  className={`absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg transition active:scale-95 ${
                    darkMode
                      ? 'text-slate-400 hover:bg-slate-700 hover:text-sky-300'
                      : 'text-slate-500 hover:bg-slate-200 hover:text-blue-800'
                  }`}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-center text-[clamp(0.8125rem,3.4vw,0.875rem)] font-medium ${
                  darkMode
                    ? 'border border-rose-500/30 bg-rose-950/60 text-rose-300'
                    : 'border border-rose-200 bg-rose-50 text-rose-600'
                }`}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || cooldown > 0}
              className="mt-2 min-h-11 w-full rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 py-2.5 text-[clamp(0.95rem,3.8vw,1rem)] font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
            >
              {loading
                ? 'กำลังตรวจสอบกับฐานข้อมูล...'
                : cooldown > 0
                  ? `กรุณารอ ${cooldown} วินาที`
                  : 'เข้าสู่ระบบ'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}