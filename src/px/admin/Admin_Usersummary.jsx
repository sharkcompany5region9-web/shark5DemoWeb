import { useState, useEffect } from "react";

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
  Image: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
    </svg>
  ),
};

const DAYS = [
  { key: "mon", label: "วันจันทร์", short: "จ." },
  { key: "tue", label: "วันอังคาร", short: "อ." },
  { key: "wed", label: "วันพุธ", short: "พ." },
  { key: "thu", label: "วันพฤหัสบดี", short: "พฤ." },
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

const DEFAULT_SLIP_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" viewBox="0 0 240 320">
      <rect width="240" height="320" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="120" cy="46" r="18" fill="#10b981"/>
      <path d="M112 46l6 6 11-12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <text x="120" y="84" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="bold" fill="#0f172a">โอนเงินสำเร็จ</text>
      <line x1="28" y1="104" x2="212" y2="104" stroke="#e2e8f0" stroke-dasharray="4 4"/>
      <rect x="32" y="122" width="176" height="14" rx="4" fill="#e2e8f0"/>
      <rect x="32" y="148" width="120" height="12" rx="4" fill="#e2e8f0"/>
      <rect x="32" y="180" width="176" height="44" rx="8" fill="#eff6ff" stroke="#bfdbfe"/>
      <text x="120" y="207" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#2563eb">E-SLIP VERIFIED</text>
      <rect x="65" y="245" width="110" height="40" rx="6" fill="#f1f5f9"/>
    </svg>
  `);

export default function Admin_Usersummary({
  syncTrigger = 0,
  isDark = false,
}) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [selectedBuyerId, setSelectedBuyerId] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [payments, setPayments] = useState([]);

  const [scopeMode, setScopeMode] = useState("selected");
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());
  const [viewSlipModal, setViewSlipModal] = useState(null);

  const cardCls = isDark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-800";
  const subTextCls = isDark ? "text-slate-400" : "text-slate-500";
  const headingCls = isDark ? "text-white" : "text-slate-900";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100"
    : "bg-slate-50/70 border-slate-200 text-slate-800";

  const fetchData = async () => {
    try {
      const res = await fetch("/api/px/data");
      if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
      const data = await res.json();

      const loadedWeeks = Array.isArray(data.weeks) ? data.weeks : [];
      const loadedBuyers = Array.isArray(data.buyers) ? data.buyers : [];

      setWeeks(loadedWeeks);
      setBuyers(loadedBuyers);
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      setPayments(Array.isArray(data.payments) ? data.payments : []);
      setLastUpdated(getNowTimeStr());

      setSelectedWeekId((prev) => {
        if (prev && loadedWeeks.some((w) => w.id === prev)) return prev;
        return loadedWeeks[0]?.id ?? null;
      });

      setSelectedBuyerId((prev) => {
        if (prev && loadedBuyers.some((b) => b.id === prev)) return prev;
        return loadedBuyers[0]?.id ?? null;
      });
    } catch (err) {
      console.error("Error loading Admin_Usersummary data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [syncTrigger]);

  const currentWeek =
    weeks.find((w) => w.id === selectedWeekId) ||
    weeks[0] || { id: null, label: "-" };

  const currentBuyer =
    buyers.find((b) => b.id === selectedBuyerId) || buyers[0] || null;

  const weekSummaries = weeks.map((w) => {
    const wTxs = transactions.filter(
      (t) => t.weekId === w.id && t.buyerId === currentBuyer?.id
    );
    const dayAmounts = DAYS.reduce((acc, d) => {
      acc[d.key] = wTxs
        .filter((t) => t.day === d.key)
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      return acc;
    }, {});
    const total = DAYS.reduce((s, d) => s + dayAmounts[d.key], 0);
    const payment = payments.find(
      (p) => p.weekId === w.id && p.buyerId === currentBuyer?.id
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
    acc[d.key] = activeSummaries.reduce((s, ws) => s + Number(ws[d.key] || 0), 0);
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

  const outstandingAmount = Math.max(0, totalPurchase - paidAmount - pendingAmount);
  const paidPercent =
    totalPurchase > 0 ? Math.round((paidAmount / totalPurchase) * 100) : 0;

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return {
          label: "จ่ายแล้ว",
          cls: isDark
            ? "bg-emerald-950 text-emerald-300 border-emerald-700"
            : "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      case "pending":
        return {
          label: "รอตรวจสอบ",
          cls: isDark
            ? "bg-amber-950 text-amber-300 border-amber-700"
            : "bg-amber-50 text-amber-700 border-amber-200",
        };
      case "rejected":
        return {
          label: "ต้องแก้ไข",
          cls: isDark
            ? "bg-rose-950 text-rose-300 border-rose-700"
            : "bg-rose-50 text-rose-600 border-rose-200",
        };
      default:
        return {
          label: "ยังไม่จ่าย",
          cls: isDark
            ? "bg-slate-800 text-slate-300 border-slate-700"
            : "bg-slate-100 text-slate-600 border-slate-200",
        };
    }
  };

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
        <div className={`h-64 rounded-2xl border ${cardCls}`} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
      {/* 1. แถบเลือกรอบสัปดาห์และเวลาอัปเดตล่าสุด */}
      <div
        className={`rounded-2xl border shadow-xs p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-colors ${cardCls}`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDark ? "bg-blue-950/80 text-blue-400" : "bg-blue-50 text-blue-600"
            }`}
          >
            <Icon.Calendar className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`text-[11px] font-medium ${subTextCls}`}>
              รอบสัปดาห์ที่กำลังแสดงผล (จ.–พฤ.)
            </div>
            <div className="mt-1">
              <select
                value={selectedWeekId || ""}
                onChange={(e) => setSelectedWeekId(Number(e.target.value))}
                className={`w-full sm:w-auto min-w-0 max-w-full px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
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
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium ${
            isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon.Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>อัปเดตล่าสุด:</span>
          <span className={`font-bold ${headingCls}`}>{lastUpdated}</span>
        </div>
      </div>

      {/* 2. แถบเลือกผู้ใช้งานเพื่อดูสรุปส่วนตัว + ปุ่มสลับโหมดสัปดาห์ */}
      <div
        className={`rounded-2xl border shadow-xs p-3.5 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-colors ${cardCls}`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDark
                ? "bg-indigo-950/80 text-indigo-400"
                : "bg-indigo-50 text-indigo-600"
            }`}
          >
            <Icon.UserCircle className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`text-[11px] font-medium ${subTextCls}`}>
              เลือกผู้ใช้งานเพื่อดูสรุปส่วนตัว
            </div>
            <div className="mt-1">
              <select
                value={selectedBuyerId || ""}
                onChange={(e) => setSelectedBuyerId(Number(e.target.value))}
                className={`w-full sm:w-auto min-w-0 max-w-full px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
              >
                {buyers.length === 0 && <option value="">ยังไม่มีรายชื่อผู้ซื้อ</option>}
                {buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScopeMode("selected")}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              scopeMode === "selected"
                ? "bg-blue-600 text-white shadow-sm"
                : isDark
                ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
            }`}
          >
            เฉพาะสัปดาห์ที่เลือก
          </button>

          <button
            type="button"
            onClick={() => setScopeMode("all")}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              scopeMode === "all"
                ? "bg-blue-600 text-white shadow-sm"
                : isDark
                ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                : "bg-slate-100 hover:bg-slate-200/80 text-slate-700"
            }`}
          >
            สรุปสะสมทุกสัปดาห์
          </button>
        </div>
      </div>

      {/* 3. การ์ดสรุป 4 ช่อง */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            ยอดค่าซื้อของรวม (จ.–พฤ.)
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className={`text-lg sm:text-3xl font-extrabold break-all ${headingCls}`}>
              {formatMoney(totalPurchase)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs truncate ${subTextCls}`}>
            {scopeMode === "all" ? "สะสมทุกสัปดาห์" : currentWeek.label}
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            ยอดที่อนุมัติจ่ายแล้ว
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-lg sm:text-3xl font-extrabold text-emerald-500 break-all">
              {formatMoney(paidAmount)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs ${subTextCls}`}>
            คิดเป็น {paidPercent}% ของยอดรวม
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            รอแอดมินตรวจสอบ
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-lg sm:text-3xl font-extrabold text-amber-500 break-all">
              {formatMoney(pendingAmount)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs ${subTextCls}`}>
            ส่งสลิปเรียบร้อยแล้ว
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            ยอดค้างชำระ
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-lg sm:text-3xl font-extrabold text-rose-500 break-all">
              {formatMoney(outstandingAmount)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs ${subTextCls}`}>
            โหมดดูข้อมูล (Admin)
          </div>
        </div>
      </div>

      {/* 4. สัดส่วนยอดค่าซื้อของรายวัน (ซ้าย) และ ประวัติรายการและสลิปการชำระเงิน (ขวา) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div
          className={`lg:col-span-5 rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}
        >
          <h3 className={`text-sm sm:text-base font-bold ${headingCls}`}>
            สัดส่วนยอดค่าซื้อของรายวัน (จ.–พฤ.)
          </h3>

          <div className="space-y-3.5 sm:space-y-4">
            {DAYS.map((d) => {
              const val = dayBreakdown[d.key] || 0;
              const widthPct =
                maxDayAmount > 0 ? Math.max(2, (val / maxDayAmount) * 100) : 0;

              return (
                <div key={d.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                    <span className={isDark ? "text-slate-300" : "text-slate-700"}>
                      {d.label}
                    </span>
                    <span className={`font-bold whitespace-nowrap ${headingCls}`}>
                      {formatMoney(val)} บาท
                    </span>
                  </div>

                  <div
                    className={`w-full h-2.5 rounded-full overflow-hidden ${
                      isDark ? "bg-slate-800" : "bg-slate-100"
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
          <h3 className={`text-sm sm:text-base font-bold ${headingCls}`}>
            ประวัติรายการและสลิปการชำระเงิน
          </h3>

          <div className="space-y-3">
            {activeSummaries.length === 0 ? (
              <div
                className={`py-8 text-center text-xs rounded-2xl border border-dashed ${
                  isDark
                    ? "border-slate-800 text-slate-500"
                    : "border-slate-200 text-slate-400"
                }`}
              >
                ไม่พบประวัติรายการของผู้ใช้งานที่เลือก
              </div>
            ) : (
              activeSummaries.map((ws) => {
                const badge = getStatusBadge(ws.payment.status);
                const hasSlip = Boolean(ws.payment.slipUrl);

                return (
                  <div
                    key={ws.weekId}
                    className={`rounded-2xl border p-3.5 sm:p-4 space-y-1.5 transition ${
                      isDark
                        ? "border-slate-800 bg-slate-800/40"
                        : "border-slate-200/90 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs sm:text-sm font-bold ${headingCls}`}>
                          {ws.weekLabel}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      {hasSlip && (
                        <button
                          type="button"
                          onClick={() =>
                            setViewSlipModal({
                              buyerName: currentBuyer?.name || "-",
                              weekLabel: ws.weekLabel,
                              amount: ws.total,
                              slipUrl: ws.payment.slipUrl || DEFAULT_SLIP_SVG,
                              userNote: ws.payment.userNote,
                              adminNote: ws.payment.adminNote,
                            })
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                            isDark
                              ? "bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-300 border-indigo-700"
                              : "bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-200"
                          }`}
                        >
                          <Icon.Image className="w-3.5 h-3.5" />
                          <span>ดูสลิป</span>
                        </button>
                      )}
                    </div>

                    <div className={`text-[11px] sm:text-xs break-words ${subTextCls}`}>
                      จ. {formatMoney(ws.mon)} | อ. {formatMoney(ws.tue)} | พ.{" "}
                      {formatMoney(ws.wed)} | พฤ. {formatMoney(ws.thu)}{" "}
                      <span className="font-bold text-blue-500 ml-1 whitespace-nowrap">
                        รวม {formatMoney(ws.total)} บาท
                      </span>
                    </div>

                    <div className={`text-[11px] ${subTextCls}`}>
                      อัปเดต: {ws.weekLabel.split("(")[0].trim()}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Modal ดูสลิป */}
      {viewSlipModal && (
        <div
          onClick={() => setViewSlipModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl max-w-sm w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-5 py-3.5 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="min-w-0">
                <h3 className={`font-bold text-sm truncate ${headingCls}`}>
                  สลิปการโอนเงิน — {viewSlipModal.buyerName}
                </h3>
                <p className="text-xs font-bold text-blue-500 truncate">
                  {viewSlipModal.weekLabel} • {formatMoney(viewSlipModal.amount)} บาท
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewSlipModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`p-4 sm:p-5 flex flex-col items-center ${
                isDark ? "bg-slate-950/50" : "bg-slate-50"
              }`}
            >
              <img
                src={viewSlipModal.slipUrl}
                alt="Slip"
                className="max-h-72 sm:max-h-80 rounded-xl border border-slate-500/30 object-contain bg-white shadow-sm"
              />
              {viewSlipModal.userNote && (
                <p className={`text-xs mt-3 text-center ${subTextCls}`}>
                  <strong>หมายเหตุผู้โอน:</strong> {viewSlipModal.userNote}
                </p>
              )}
              {viewSlipModal.adminNote && (
                <p className="text-xs font-semibold text-rose-500 mt-1 text-center">
                  <strong>แจ้งจากแอดมิน:</strong> {viewSlipModal.adminNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}