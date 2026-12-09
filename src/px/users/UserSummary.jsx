import { useState, useEffect } from "react";
import Navbar_UserPX from "../../navbar/home-px/Navbar_UserPX";

const Icon = {
  Calendar: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  Clock: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
    </svg>
  ),
  UserCircle: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 18.2a7 7 0 0111 0" />
    </svg>
  ),
};

const DAYS = [
  { key: "mon", label: "วันจันทร์" },
  { key: "tue", label: "วันอังคาร" },
  { key: "wed", label: "วันพุธ" },
  { key: "thu", label: "วันพฤหัสบดี" },
];

const formatMoney = (num) =>
  Number(num || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getNowTimeStr = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
};

const normalizeName = (str = "") =>
  String(str).trim().replace(/\s+/g, " ").toLowerCase();

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const resolveCurrentUserName = (propName, storedUser) => {
  const candidates = [
    propName,
    storedUser?.fullname,
    storedUser?.full_name,
    storedUser?.name,
    storedUser?.username,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim();
  }
  return "ผู้ใช้งาน";
};

const findSelfBuyer = (buyers = [], targetName = "", storedUser = null) => {
  const candidates = [
    targetName,
    storedUser?.fullname,
    storedUser?.full_name,
    storedUser?.name,
    storedUser?.username,
  ]
    .map(normalizeName)
    .filter(Boolean);

  const exactMatch = buyers.find((b) =>
    candidates.includes(normalizeName(b?.name))
  );
  if (exactMatch) {
    return { ...exactMatch, name: targetName || exactMatch.name };
  }

  const partialMatch = buyers.find((b) => {
    const bName = normalizeName(b?.name);
    return (
      bName &&
      candidates.some(
        (c) => c.length >= 2 && (bName.includes(c) || c.includes(bName))
      )
    );
  });
  if (partialMatch) {
    return { ...partialMatch, name: targetName || partialMatch.name };
  }

  return {
    id: storedUser?.id ?? `user:${normalizeName(targetName)}`,
    name: targetName || "ผู้ใช้งาน",
  };
};

export default function UserSummary({
  currentUserName,
  onGoToPayment,
  onNavigateTab,
  syncTrigger = 0,
  isDark,
  showNavbar = true,
}) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);

  const [scopeMode, setScopeMode] = useState("selected");
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [localSyncCount, setLocalSyncCount] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());

  const [localDark, setLocalDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    if (isDark !== undefined) return;
    const syncThemeFromStorage = () => {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") setLocalDark(true);
      else if (savedTheme === "light") setLocalDark(false);
      else setLocalDark(localStorage.getItem("darkMode") === "true");
    };

    const observer = new MutationObserver(() => {
      setLocalDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("storage", syncThemeFromStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", syncThemeFromStorage);
    };
  }, [isDark]);

  const darkMode = isDark !== undefined ? isDark : localDark;
  const storedUser = getStoredUser();
  const effectiveUserName = resolveCurrentUserName(currentUserName, storedUser);

  const cardCls = darkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-800";
  const subTextCls = darkMode ? "text-slate-400" : "text-slate-500";
  const headingCls = darkMode ? "text-white" : "text-slate-900";
  const inputCls = darkMode
    ? "bg-slate-800 border-slate-700 text-slate-100"
    : "bg-slate-50/70 border-slate-200 text-slate-800";

  const fetchData = async () => {
    try {
      const res = await fetch("/api/px/data");
      if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
      const data = await res.json();

      const loadedWeeks = Array.isArray(data.weeks) ? data.weeks : [];
      setWeeks(loadedWeeks);
      setBuyers(Array.isArray(data.buyers) ? data.buyers : []);
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      setPayments(Array.isArray(data.payments) ? data.payments : []);
      setLastUpdated(getNowTimeStr());

      setSelectedWeekId((prev) => {
        if (prev && loadedWeeks.some((w) => w.id === prev)) return prev;
        return loadedWeeks[0]?.id ?? null;
      });
    } catch (err) {
      console.error("Error loading UserSummary data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [syncTrigger, localSyncCount]);

  const handleNavbarSync = () => {
    setIsSyncing(true);
    setLocalSyncCount((c) => c + 1);
    setTimeout(() => setIsSyncing(false), 500);
  };

  const handleTabChange = (tab) => {
    if (typeof onNavigateTab === "function") {
      onNavigateTab(tab);
    } else if (tab === "user-payment" && typeof onGoToPayment === "function") {
      onGoToPayment();
    }
  };

  const currentWeek =
    weeks.find((w) => w.id === selectedWeekId) ||
    weeks[0] || { id: null, label: "-" };

  const selfBuyer = findSelfBuyer(buyers, effectiveUserName, storedUser);

  const weekSummaries = weeks.map((w) => {
    const wTxs = transactions.filter(
      (t) => t.weekId === w.id && t.buyerId === selfBuyer.id
    );
    const dayAmounts = DAYS.reduce((acc, d) => {
      acc[d.key] = wTxs
        .filter((t) => t.day === d.key)
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      return acc;
    }, {});
    const total = DAYS.reduce((s, d) => s + dayAmounts[d.key], 0);
    const payment = payments.find(
      (p) => p.weekId === w.id && p.buyerId === selfBuyer.id
    ) || {
      status: "unpaid",
      slipUrl: "",
      userNote: "",
      adminNote: "",
    };

    return {
      weekId: w.id,
      weekLabel: w.label,
      ...dayAmounts,
      total,
      payment,
    };
  });

  const activeSummaries =
    scopeMode === "all"
      ? weekSummaries
      : weekSummaries.filter((ws) => ws.weekId === selectedWeekId);

  const dayBreakdown = DAYS.reduce((acc, d) => {
    acc[d.key] = activeSummaries.reduce(
      (s, ws) => s + Number(ws[d.key] || 0),
      0
    );
    return acc;
  }, {});

  const totalPurchase = DAYS.reduce((s, d) => s + dayBreakdown[d.key], 0);
  const maxDayAmount = Math.max(...Object.values(dayBreakdown), 0);

  const paidAmount = activeSummaries
    .filter((ws) => ws.payment.status === "paid")
    .reduce((s, ws) => s + ws.total, 0);

  const pendingAmount = activeSummaries
    .filter((ws) => ws.payment.status === "pending")
    .reduce((s, ws) => s + ws.total, 0);

  const outstandingAmount = Math.max(
    0,
    totalPurchase - paidAmount - pendingAmount
  );
  const paidPercent =
    totalPurchase > 0 ? Math.round((paidAmount / totalPurchase) * 100) : 0;

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return {
          label: "จ่ายแล้ว",
          cls: darkMode
            ? "bg-emerald-950 text-emerald-300 border-emerald-700"
            : "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      case "pending":
        return {
          label: "รอตรวจสอบ",
          cls: darkMode
            ? "bg-amber-950 text-amber-300 border-amber-700"
            : "bg-amber-50 text-amber-700 border-amber-200",
        };
      case "rejected":
        return {
          label: "ต้องแก้ไข",
          cls: darkMode
            ? "bg-rose-950 text-rose-300 border-rose-700"
            : "bg-rose-50 text-rose-600 border-rose-200",
        };
      default:
        return {
          label: "ยังไม่จ่าย",
          cls: darkMode
            ? "bg-slate-800 text-slate-300 border-slate-700"
            : "bg-slate-100 text-slate-600 border-slate-200",
        };
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 animate-pulse w-full overflow-x-hidden">
          <div className={`h-16 rounded-2xl border ${cardCls}`} />
          <div className={`h-20 rounded-2xl border ${cardCls}`} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`h-28 rounded-2xl border ${cardCls}`} />
            <div className={`h-28 rounded-2xl border ${cardCls}`} />
            <div className={`h-28 rounded-2xl border ${cardCls}`} />
            <div className={`h-28 rounded-2xl border ${cardCls}`} />
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
        <div
          className={`rounded-2xl border shadow-xs p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-colors ${cardCls}`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                darkMode
                  ? "bg-blue-950/80 text-blue-400"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              <Icon.Calendar className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className={`px-fluid-xs font-medium ${subTextCls}`}>
                รอบสัปดาห์ที่กำลังแสดงผล (จ.–พฤ.)
              </div>
              <div className="mt-1">
                <select
                  value={selectedWeekId || ""}
                  onChange={(e) => setSelectedWeekId(Number(e.target.value))}
                  className={`w-full sm:w-auto min-w-0 max-w-full px-3 py-1.5 rounded-xl border px-fluid-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
                >
                  {weeks.length === 0 && <option value="">ยังไม่มีรอบสัปดาห์</option>}
                  {weeks.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full px-fluid-xs font-medium ${
              darkMode
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <Icon.Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>อัปเดตล่าสุด:</span>
            <span className={`font-bold ${headingCls}`}>{lastUpdated}</span>
          </div>
        </div>

        <div
          className={`rounded-2xl border shadow-xs p-3.5 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-colors ${cardCls}`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                darkMode
                  ? "bg-indigo-950/80 text-indigo-400"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              <Icon.UserCircle className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className={`px-fluid-xs font-medium ${subTextCls}`}>
                สรุปส่วนตัวของผู้ใช้งาน
              </div>
              <div className={`px-fluid-md font-bold mt-0.5 truncate ${headingCls}`}>
                {selfBuyer.name}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScopeMode("selected")}
              className={`px-3 sm:px-4 py-2 rounded-xl px-fluid-xs font-bold transition cursor-pointer ${
                scopeMode === "selected"
                  ? "bg-blue-600 text-white shadow-sm"
                  : darkMode
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                  : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
              }`}
            >
              เฉพาะสัปดาห์ที่เลือก
            </button>

            <button
              type="button"
              onClick={() => setScopeMode("all")}
              className={`px-3 sm:px-4 py-2 rounded-xl px-fluid-xs font-bold transition cursor-pointer ${
                scopeMode === "all"
                  ? "bg-blue-600 text-white shadow-sm"
                  : darkMode
                  ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                  : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
              }`}
            >
              สรุปสะสมทุกสัปดาห์
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
            <div className={`px-fluid-xs font-semibold ${subTextCls}`}>
              ยอดค่าซื้อของรวม (จ.–พฤ.)
            </div>
            <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
              <span className={`px-fluid-xl font-extrabold break-all ${headingCls}`}>
                {formatMoney(totalPurchase)}
              </span>
              <span className={`px-fluid-xs font-semibold ${subTextCls}`}>บาท</span>
            </div>
            <div className={`mt-1.5 px-fluid-xs truncate ${subTextCls}`}>
              {scopeMode === "all" ? "สะสมทุกสัปดาห์" : currentWeek.label}
            </div>
          </div>

          <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
            <div className={`px-fluid-xs font-semibold ${subTextCls}`}>
              ยอดที่อนุมัติจ่ายแล้ว
            </div>
            <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
              <span className="px-fluid-xl font-extrabold text-emerald-600 break-all">
                {formatMoney(paidAmount)}
              </span>
              <span className={`px-fluid-xs font-semibold ${subTextCls}`}>บาท</span>
            </div>
            <div className={`mt-1.5 px-fluid-xs ${subTextCls}`}>
              คิดเป็น {paidPercent}% ของยอดรวม
            </div>
          </div>

          <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
            <div className={`px-fluid-xs font-semibold ${subTextCls}`}>
              รอแอดมินตรวจสอบ
            </div>
            <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
              <span className="px-fluid-xl font-extrabold text-amber-500 break-all">
                {formatMoney(pendingAmount)}
              </span>
              <span className={`px-fluid-xs font-semibold ${subTextCls}`}>บาท</span>
            </div>
            <div className={`mt-1.5 px-fluid-xs ${subTextCls}`}>
              ส่งสลิปเรียบร้อยแล้ว
            </div>
          </div>

          <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
            <div className={`px-fluid-xs font-semibold ${subTextCls}`}>
              ยอดค้างชำระ
            </div>
            <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
              <span className="px-fluid-xl font-extrabold text-rose-600 break-all">
                {formatMoney(outstandingAmount)}
              </span>
              <span className={`px-fluid-xs font-semibold ${subTextCls}`}>บาท</span>
            </div>
            {outstandingAmount > 0 && onGoToPayment ? (
              <button
                type="button"
                onClick={onGoToPayment}
                className="mt-1.5 px-fluid-xs font-bold text-blue-600 hover:underline cursor-pointer"
              >
                ไปหน้าจ่ายเงินเพื่อชำระยอดค้าง →
              </button>
            ) : (
              <div className={`mt-1.5 px-fluid-xs ${subTextCls}`}>
                ไม่มียอดค้างชำระ
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          <div
            className={`lg:col-span-5 rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}
          >
            <h3 className={`px-fluid-md font-bold ${headingCls}`}>
              สัดส่วนยอดค่าซื้อของรายวัน (จ.–พฤ.)
            </h3>

            <div className="space-y-3.5 sm:space-y-4">
              {DAYS.map((d) => {
                const val = dayBreakdown[d.key] || 0;
                const widthPct =
                  maxDayAmount > 0 ? Math.max(2, (val / maxDayAmount) * 100) : 0;

                return (
                  <div key={d.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 px-fluid-sm">
                      <span className={darkMode ? "text-slate-300" : "text-slate-700"}>
                        {d.label}
                      </span>
                      <span className={`font-bold whitespace-nowrap ${headingCls}`}>
                        {formatMoney(val)} บาท
                      </span>
                    </div>

                    <div
                      className={`w-full h-2.5 rounded-full overflow-hidden ${
                        darkMode ? "bg-slate-800" : "bg-slate-100"
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${val > 0 ? widthPct : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className={`lg:col-span-7 rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}
          >
            <h3 className={`px-fluid-md font-bold ${headingCls}`}>
              ประวัติรายการและสลิปการชำระเงิน
            </h3>

            <div className="space-y-3">
              {activeSummaries.length === 0 ? (
                <div
                  className={`py-8 text-center px-fluid-xs rounded-2xl border border-dashed ${
                    darkMode
                      ? "border-slate-800 text-slate-500"
                      : "border-slate-200 text-slate-400"
                  }`}
                >
                  ไม่พบประวัติรายการ
                </div>
              ) : (
                activeSummaries.map((ws) => {
                  const badge = getStatusBadge(ws.payment.status);

                  return (
                    <div
                      key={ws.weekId}
                      className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                        darkMode
                          ? "border-slate-800 bg-slate-800/40"
                          : "border-slate-200/90 bg-white"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-fluid-sm font-bold ${headingCls}`}>
                            {ws.weekLabel}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border px-fluid-xs font-bold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        <div className={`px-fluid-xs break-words ${subTextCls}`}>
                          จ. {formatMoney(ws.mon)} | อ. {formatMoney(ws.tue)} | พ.{" "}
                          {formatMoney(ws.wed)} | พฤ. {formatMoney(ws.thu)}{" "}
                          <span className="font-bold text-blue-600 ml-1 whitespace-nowrap">
                            รวม {formatMoney(ws.total)} บาท
                          </span>
                        </div>

                        <div className={`px-fluid-xs ${subTextCls}`}>
                          อัปเดต: {ws.weekLabel.split("(")[0].trim()}
                        </div>
                      </div>

                      {ws.payment.status !== "paid" && onGoToPayment && (
                        <button
                          type="button"
                          onClick={onGoToPayment}
                          className="self-start sm:self-center px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-fluid-xs font-bold shadow-xs transition shrink-0 cursor-pointer"
                        >
                          จ่ายเงิน / แนบสลิป
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!showNavbar) return renderContent();

  return (
    <div
      className={`px-user-root min-h-screen w-full max-w-full overflow-x-hidden transition-colors duration-300 ${
        darkMode ? "bg-[#060911] text-slate-100" : "bg-[#f4f6f9] text-slate-800"
      }`}
    >
      <Navbar_UserPX
        activeTab="user-summary"
        setActiveTab={handleTabChange}
        currentUserName={effectiveUserName}
        onSync={handleNavbarSync}
        isSyncing={isSyncing}
        isDark={darkMode}
      />
      <main className="max-w-7xl mx-auto w-full px-2 sm:px-6 py-4 sm:py-6">
        {renderContent()}
      </main>
    </div>
  );
}