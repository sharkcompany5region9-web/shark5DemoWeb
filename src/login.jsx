import { useState } from "react";
import logo from "./assets/logo.png";
import logSharkcomplex from "./assets/logoSharkh1.png";

export default function Login() {
  const [isDark, setIsDark] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }

      if (data?.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      const nameToShow =
        data.user?.fullname || data.user?.full_name || data.user?.username || "";
      setSuccessMsg(`ยินดีต้อนรับ ${nameToShow}`);

      // เช็คประเภทผู้ใช้งาน (รองรับทั้งคอลัมน์ type_user และ user_type)
      const userType = String(
        data.user?.type_user || data.user?.user_type || ""
      )
        .trim()
        .toLowerCase();

      if (userType === "admin") {
        window.location.href = "/home-admin";
      } else if (userType === "admin_px") {
        window.location.href = "/px-admin";
      } else {
        window.location.href = "/home-user";
      }
    } catch (err) {
      setErrorMsg("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-screen p-6 grid grid-cols-1 md:grid-cols-2 gap-8 place-items-center transition-all duration-500 ${
        isDark
          ? "bg-linear-to-br from-slate-950 via-blue-950 to-indigo-950 text-white"
          : "bg-linear-to-br from-sky-50 via-white to-indigo-100 text-slate-800"
      }`}
    >
      {/* ปุ่มสลับพื้นหลัง */}
      <button
        type="button"
        onClick={() => setIsDark(!isDark)}
        className={`fixed top-4 right-4 px-4 py-2 rounded-full text-sm font-medium shadow-md transition-all cursor-pointer ${
          isDark
            ? "bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md"
            : "bg-slate-900 hover:bg-slate-800 text-white"
        }`}
      >
        {isDark ? "☀️ โหมดสว่าง" : "🌙 โหมดกรมเข้ม"}
      </button>

      {/* โลโก้ฝั่งซ้าย */}
      <div className="flex justify-center w-full">
        <img
          src={logo}
          alt="logo"
          className="w-60 md:w-96 object-contain drop-shadow-2xl"
        />
      </div>

      {/* การ์ดฟอร์ม Login */}
      <div
        className={`w-full max-w-md p-8 sm:p-10 rounded-2xl shadow-2xl transition-all duration-500 ${
          isDark
            ? "bg-slate-900/70 border border-white/10 backdrop-blur-xl text-white"
            : "bg-white/90 border border-slate-200 backdrop-blur-xl text-slate-800"
        }`}
      >
        <div className="flex justify-center mb-3">
          <img
            src={logSharkcomplex}
            alt="logoSharkcomplex"
            className="h-12 w-auto object-contain"
          />
        </div>

        <p
          className={`text-sm mb-8 text-center ${
            isDark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          กรุณากรอกข้อมูลเพื่อเข้าใช้งานระบบ
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              ชื่อผู้ใช้งาน
            </label>
            <div className="relative">
              <span
                className={`absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="กรุณาใส่ Username (เช่น admin)"
                required
                className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  isDark
                    ? "bg-slate-800/80 border-slate-700 text-white placeholder-slate-400"
                    : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              รหัสผ่าน
            </label>
            <div className="relative">
              <span
                className={`absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </span>

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  isDark
                    ? "bg-slate-800/80 border-slate-700 text-white placeholder-slate-400"
                    : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute inset-y-0 right-0 flex items-center pr-3.5 cursor-pointer transition-colors ${
                  isDark
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              >
                {showPassword ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="text-sm text-rose-400 text-center">{errorMsg}</p>
          )}

          {successMsg && (
            <p className="text-sm text-emerald-400 text-center">{successMsg}</p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:opacity-60 active:scale-[0.99] text-white font-semibold shadow-lg shadow-sky-500/25 transition-all cursor-pointer"
            >
              {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}