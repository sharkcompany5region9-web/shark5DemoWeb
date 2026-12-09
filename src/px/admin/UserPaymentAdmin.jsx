import { useState, useEffect } from "react";
import { uploadImageToR2 } from "../../utils/r2Upload";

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
  Refresh: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 00-15-6.7L3 8m0-5v5h5M3 12a9 9 0 0015 6.7l3-2.7m0 5v-5h-5" />
    </svg>
  ),
  Sparkles: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
  Search: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  ),
  CheckCircle: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
    </svg>
  ),
  Image: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
    </svg>
  ),
  Wallet: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 12h8m0 0l-3-3m3 3l-3 3" />
    </svg>
  ),
  QrCode: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2" />
    </svg>
  ),
  Upload: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 3v12M8 7l4-4 4 4" />
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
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

export default function UserPaymentAdmin({ syncTrigger = 0, isDark = false }) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [payments, setPayments] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [detailModal, setDetailModal] = useState(null);
  const [viewSlipModal, setViewSlipModal] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [slipUrl, setSlipUrl] = useState("");
  const [slipUploadStatus, setSlipUploadStatus] = useState("");
  const [isUploadingSlip, setIsUploadingSlip] = useState(false);
  const [userNote, setUserNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cardCls = isDark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-800";
  const subTextCls = isDark ? "text-slate-400" : "text-slate-500";
  const headingCls = isDark ? "text-white" : "text-slate-900";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
    : "bg-slate-50/70 border-slate-200 text-slate-800 placeholder-slate-400";

  const fetchData = async () => {
    try {
      const res = await fetch("/api/px/data");
      if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");
      const data = await res.json();

      const loadedWeeks = Array.isArray(data.weeks) ? data.weeks : [];
      setWeeks(loadedWeeks);
      setBuyers(Array.isArray(data.buyers) ? data.buyers : []);
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      setQrCodes(Array.isArray(data.qrCodes) ? data.qrCodes : []);
      setPayments(Array.isArray(data.payments) ? data.payments : []);
      setLastUpdated(getNowTimeStr());

      setSelectedWeekId((prev) => {
        if (prev && loadedWeeks.some((w) => w.id === prev)) return prev;
        return loadedWeeks[0]?.id ?? null;
      });
    } catch (err) {
      console.error("Error loading user payment data:", err);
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

  const selectedQr = qrCodes.find((q) => q.isSelected) || qrCodes[0] || null;

  const rows = buyers.map((buyer) => {
    const buyerTxs = transactions.filter(
      (t) => t.weekId === selectedWeekId && t.buyerId === buyer.id
    );

    const dayInfo = DAYS.reduce((acc, d) => {
      const list = buyerTxs.filter((t) => t.day === d.key);
      acc[d.key] = {
        amount: list.reduce((s, t) => s + Number(t.amount || 0), 0),
        count: list.length,
        items: list,
      };
      return acc;
    }, {});

    const total = DAYS.reduce((s, d) => s + dayInfo[d.key].amount, 0);

    const payment = payments.find(
      (p) => p.weekId === selectedWeekId && p.buyerId === buyer.id
    ) || {
      status: "unpaid",
      slipUrl: "",
      userNote: "",
      adminNote: "",
    };

    return { ...buyer, dayInfo, total, payment };
  });

  const filteredRows = rows.filter((r) => {
    const matchName = r.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchStatus =
      statusFilter === "all" ? true : r.payment.status === statusFilter;
    return matchName && matchStatus;
  });

  const openPayModal = (row) => {
    setPayModal(row);
    setSlipUrl(row.payment.slipUrl || "");
    setSlipUploadStatus("");
    setUserNote(row.payment.userNote || "");
  };

  const handleSlipFileChange = async (file) => {
    if (!file) return;
    setIsUploadingSlip(true);
    setSlipUploadStatus("กำลังบีบขนาดและอัปโหลดสลิปขึ้น R2...");
    try {
      const { url, compressedSize } = await uploadImageToR2(file, "px/slips", {
        maxWidth: 1280,
        maxHeight: 1280,
        quality: 0.82,
      });
      setSlipUrl(url);
      setSlipUploadStatus(
        `อัปโหลดสลิปขึ้น R2 แล้ว (${(compressedSize / 1024).toFixed(0)} KB)`
      );
    } catch (err) {
      console.error(err);
      setSlipUploadStatus("");
      alert(err.message || "อัปโหลดสลิปขึ้น R2 ไม่สำเร็จ");
    } finally {
      setIsUploadingSlip(false);
    }
  };

  const handleSubmitSlip = async (e) => {
    e.preventDefault();
    if (!payModal || !selectedWeekId) return;
    if (isUploadingSlip) {
      alert("กรุณารอให้อัปโหลดสลิปขึ้น R2 เสร็จก่อนครับ");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/px/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_id: selectedWeekId,
          buyer_id: payModal.id,
          status: "pending",
          slip_url: slipUrl || DEFAULT_SLIP_SVG,
          user_note: userNote.trim(),
          admin_note: "",
        }),
      });

      if (res.ok) {
        await fetchData();
        setPayModal(null);
        setSlipUrl("");
        setSlipUploadStatus("");
        setUserNote("");
      } else {
        alert("ส่งหลักฐานสลิปไม่สำเร็จ");
      }
    } catch (err) {
      console.error(err);
      alert("เชื่อมต่อฐานข้อมูลไม่สำเร็จ");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse w-full overflow-x-hidden">
        <div className={`h-16 rounded-2xl border ${cardCls}`} />
        <div className={`h-96 rounded-2xl border ${cardCls}`} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
      {/* 1. แถบเลือกสัปดาห์ */}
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

        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-500/10">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium ${
              isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
            }`}
          >
            <Icon.Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>อัปเดตล่าสุด:</span>
            <span className={`font-bold ${headingCls}`}>{lastUpdated}</span>
          </div>

          <button
            type="button"
            onClick={fetchData}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              isDark
                ? "text-blue-400 hover:bg-slate-800"
                : "text-blue-600 hover:bg-blue-50"
            }`}
          >
            <Icon.Refresh className="w-3.5 h-3.5" />
            <span>รีเฟรชข้อมูล</span>
          </button>
        </div>
      </div>

      {/* 2. การ์ดตารางรายการค่าซื้อของ */}
      <div
        className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}
      >
        <div
          className={`p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 border-b ${
            isDark
              ? "border-slate-800 bg-gradient-to-r from-slate-900 to-blue-950/30"
              : "border-slate-100 bg-gradient-to-r from-white to-blue-50/30"
          }`}
        >
          <div className="space-y-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold ${
                isDark
                  ? "bg-blue-950 text-blue-300 border border-blue-800/60"
                  : "bg-blue-100/80 text-blue-700"
              }`}
            >
              <Icon.Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>มุมมองผู้ใช้งาน — ชำระค่าซื้อของ</span>
            </span>

            <h2 className={`text-base sm:text-xl font-extrabold break-words ${headingCls}`}>
              รายการค่าซื้อของ — {currentWeek.label} (จันทร์ – พฤหัสบดี)
            </h2>

            <p className={`text-xs sm:text-sm ${subTextCls}`}>
              คลิกที่{" "}
              <span className="font-bold text-blue-500">ตัวเลขยอดรายวัน</span>{" "}
              เพื่อดูรายละเอียดว่าซื้อกี่ครั้ง ครั้งละกี่บาท หรือกด{" "}
              <span className="font-bold text-blue-500">"กดจ่ายเงิน"</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon.Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อของคุณ..."
                className={`w-full sm:w-52 pl-9 pr-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`w-full sm:w-auto px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
            >
              <option value="all">ทุกสถานะ</option>
              <option value="unpaid">ยังไม่จ่าย</option>
              <option value="pending">รอตรวจสอบ</option>
              <option value="paid">จ่ายแล้ว</option>
              <option value="rejected">ต้องแก้ไข</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[820px] text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-xs font-bold ${
                  isDark
                    ? "bg-slate-800/60 border-slate-800 text-slate-400"
                    : "bg-slate-50/80 border-slate-200/80 text-slate-500"
                }`}
              >
                <th className="py-3 px-4 w-16">ลำดับ</th>
                <th className="py-3 px-4 min-w-40">รายชื่อผู้ซื้อ</th>
                <th className="py-3 px-3 text-right">วันจันทร์</th>
                <th className="py-3 px-3 text-right">วันอังคาร</th>
                <th className="py-3 px-3 text-right">วันพุธ</th>
                <th className="py-3 px-3 text-right">วันพฤหัสบดี</th>
                <th className="py-3 px-4 text-right text-blue-500">ยอดรวม</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-4 text-center min-w-36">ดำเนินการ</th>
              </tr>
            </thead>

            <tbody
              className={`divide-y text-xs sm:text-sm ${
                isDark ? "divide-slate-800" : "divide-slate-100"
              }`}
            >
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan="9" className={`py-10 text-center text-xs ${subTextCls}`}>
                    ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const st = row.payment.status;
                  const hasSlip =
                    st === "pending" || st === "paid" || st === "rejected";

                  const badgeMap = {
                    unpaid: {
                      label: "ยังไม่จ่าย",
                      cls: isDark
                        ? "bg-slate-800 text-slate-300 border-slate-700"
                        : "bg-slate-100 text-slate-600 border-slate-200",
                    },
                    pending: {
                      label: "รอตรวจสอบ",
                      cls: isDark
                        ? "bg-amber-950 text-amber-300 border-amber-700"
                        : "bg-amber-100 text-amber-700 border-amber-200",
                    },
                    paid: {
                      label: "จ่ายแล้ว",
                      cls: isDark
                        ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                        : "bg-emerald-100 text-emerald-700 border-emerald-200",
                    },
                    rejected: {
                      label: "ต้องแก้ไข",
                      cls: isDark
                        ? "bg-rose-950 text-rose-300 border-rose-700"
                        : "bg-rose-100 text-rose-600 border-rose-200",
                    },
                  }[st] || {
                    label: "ยังไม่จ่าย",
                    cls: "bg-slate-100 text-slate-600 border-slate-200",
                  };

                  return (
                    <tr
                      key={row.id}
                      className={`transition ${
                        isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50/70"
                      }`}
                    >
                      <td className={`py-3.5 px-4 font-semibold ${subTextCls}`}>
                        {row.seq}
                      </td>
                      <td className={`py-3.5 px-4 font-bold whitespace-nowrap ${headingCls}`}>
                        {row.name}
                      </td>

                      {DAYS.map((d) => {
                        const info = row.dayInfo[d.key];
                        return (
                          <td
                            key={d.key}
                            onClick={() =>
                              setDetailModal({
                                buyerName: row.name,
                                dayLabel: d.label,
                                amount: info.amount,
                                count: info.count,
                                items: info.items,
                              })
                            }
                            className={`py-3.5 px-3 text-right cursor-pointer transition group whitespace-nowrap ${
                              isDark
                                ? "hover:bg-blue-950/40"
                                : "hover:bg-blue-50/70"
                            }`}
                            title={`ดูรายละเอียดการซื้อของ ${row.name} (${d.label})`}
                          >
                            <div
                              className={`font-bold group-hover:text-blue-500 ${headingCls}`}
                            >
                              {formatMoney(info.amount)}
                            </div>
                            <div className="text-[11px] font-semibold mt-0.5">
                              {info.count > 0 ? (
                                <span className="text-blue-500">
                                  ({info.count} ครั้ง)
                                </span>
                              ) : (
                                <span className="text-slate-400">-</span>
                              )}
                            </div>
                          </td>
                        );
                      })}

                      <td
                        className={`py-3.5 px-4 text-right font-extrabold text-blue-500 whitespace-nowrap ${
                          isDark ? "bg-slate-800/30" : "bg-blue-50/20"
                        }`}
                      >
                        {formatMoney(row.total)}
                      </td>

                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full border text-xs font-bold ${badgeMap.cls}`}
                        >
                          {badgeMap.label}
                        </span>
                        {st === "rejected" && row.payment.adminNote && (
                          <div className="text-[11px] font-semibold text-rose-500 mt-1">
                            {row.payment.adminNote}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col items-center gap-1.5">
                          {hasSlip ? (
                            <>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                                <Icon.CheckCircle className="w-3.5 h-3.5" />
                                <span>ส่งสลิปแล้ว</span>
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewSlipModal({
                                      buyerName: row.name,
                                      amount: row.total,
                                      status: st,
                                      userNote: row.payment.userNote,
                                      adminNote: row.payment.adminNote,
                                      slipUrl:
                                        row.payment.slipUrl || DEFAULT_SLIP_SVG,
                                    })
                                  }
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                    isDark
                                      ? "bg-indigo-950/60 hover:bg-indigo-900/70 text-indigo-300 border-indigo-700/70"
                                      : "bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-200"
                                  }`}
                                >
                                  <Icon.Image className="w-3.5 h-3.5" />
                                  <span>ดูรูปสลิป</span>
                                </button>

                                {st === "rejected" && (
                                  <button
                                    type="button"
                                    onClick={() => openPayModal(row)}
                                    className="px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer"
                                  >
                                    ส่งใหม่
                                  </button>
                                )}
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  isDark
                                    ? "bg-slate-800 text-slate-400"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                <Icon.Clock className="w-3 h-3" />
                                <span>ยังไม่ส่งสลิป</span>
                              </span>

                              {row.total > 0 && (
                                <button
                                  type="button"
                                  onClick={() => openPayModal(row)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer"
                                >
                                  <Icon.Wallet className="w-3.5 h-3.5" />
                                  <span>กดจ่ายเงิน</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal รายละเอียดการซื้อรายวัน */}
      {detailModal && (
        <div
          onClick={() => setDetailModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="min-w-0">
                <h3 className={`font-bold text-sm sm:text-base truncate ${headingCls}`}>
                  {detailModal.buyerName} — {detailModal.dayLabel}
                </h3>
                <p className={`text-xs ${subTextCls}`}>
                  ซื้อทั้งหมด {detailModal.count} ครั้ง • รวม{" "}
                  <strong className="text-blue-500">
                    {formatMoney(detailModal.amount)}
                  </strong>{" "}
                  บาท
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-2.5 max-h-80 overflow-y-auto">
              {detailModal.items.length === 0 ? (
                <div className={`text-center py-6 text-xs ${subTextCls}`}>
                  ไม่มีรายการซื้อในวันนี้
                </div>
              ) : (
                detailModal.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      isDark
                        ? "bg-slate-800/60 border-slate-700"
                        : "bg-slate-50 border-slate-200/80"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`text-xs sm:text-sm font-bold break-words ${headingCls}`}>
                        ครั้งที่ {idx + 1}: {item.note || "รายการซื้อของ"}
                      </div>
                      {item.time && (
                        <div className={`text-[11px] ${subTextCls}`}>
                          เวลา {item.time}
                        </div>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-blue-500 whitespace-nowrap">
                      {formatMoney(item.amount)} บาท
                    </div>
                  </div>
                ))
              )}
            </div>

            <div
              className={`px-4 sm:px-6 py-3.5 border-t flex justify-end ${
                isDark
                  ? "bg-slate-800/60 border-slate-800"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <button
                type="button"
                onClick={() => setDetailModal(null)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal ดูรูปสลิป */}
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
              <div>
                <h3 className={`font-bold text-sm ${headingCls}`}>
                  สลิปการโอนเงิน — {viewSlipModal.buyerName}
                </h3>
                <p className="text-xs font-bold text-blue-500">
                  ยอดรวม {formatMoney(viewSlipModal.amount)} บาท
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
                  <strong>หมายเหตุ:</strong> {viewSlipModal.userNote}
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

      {/* Modal กดจ่ายเงิน / แนบสลิป (อัปโหลดขึ้น R2) */}
      {payModal && (
        <div
          onClick={() => setPayModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmitSlip}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <div className="min-w-0">
                <h3 className={`font-bold text-sm sm:text-base truncate ${headingCls}`}>
                  ชำระค่าซื้อของ — {payModal.name}
                </h3>
                <p className="text-xs font-bold text-blue-500">
                  ยอดที่ต้องชำระ: {formatMoney(payModal.total)} บาท
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {selectedQr && (
                <div
                  className={`rounded-2xl border p-3 sm:p-3.5 flex items-center gap-3 ${
                    isDark
                      ? "bg-blue-950/30 border-blue-800/60"
                      : "bg-blue-50/70 border-blue-200"
                  }`}
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                    {selectedQr.qrImageUrl ? (
                      <img
                        src={selectedQr.qrImageUrl}
                        alt={selectedQr.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Icon.QrCode className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
                    )}
                  </div>
                  <div className="min-w-0 text-xs">
                    <div className={`font-bold text-xs sm:text-sm truncate ${headingCls}`}>
                      {selectedQr.title}
                    </div>
                    <div className={`truncate ${subTextCls}`}>{selectedQr.accountName}</div>
                    <div className="font-bold text-blue-500 mt-0.5 truncate">
                      บัญชี/พร้อมเพย์: {selectedQr.accountNo}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  แนบรูปภาพสลิปการโอนเงิน (อัปโหลดขึ้น R2)
                </label>
                <label
                  className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition ${
                    isDark
                      ? "border-slate-700 hover:border-blue-500 bg-slate-800/40"
                      : "border-slate-300 hover:border-blue-500 bg-slate-50/60"
                  }`}
                >
                  {slipUrl ? (
                    <img
                      src={slipUrl}
                      alt="Preview"
                      className="max-h-48 rounded-xl object-contain"
                    />
                  ) : (
                    <>
                      <Icon.Upload className="w-6 h-6 text-blue-500" />
                      <span className="text-xs font-semibold text-center">
                        {isUploadingSlip
                          ? "กำลังบีบขนาดและอัปโหลดขึ้น R2..."
                          : "คลิกเพื่อเลือกรูปสลิป"}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingSlip}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleSlipFileChange(f);
                      e.target.value = "";
                    }}
                  />
                </label>
                {slipUploadStatus && (
                  <p className="text-xs text-emerald-500 font-semibold mt-1.5">
                    {slipUploadStatus}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">
                  หมายเหตุเพิ่มเติม (ถ้ามี)
                </label>
                <input
                  type="text"
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                  placeholder="เช่น โอนครบแล้วครับ"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                />
              </div>
            </div>

            <div
              className={`px-4 sm:px-6 py-3.5 border-t flex justify-end gap-2 ${
                isDark
                  ? "bg-slate-800/60 border-slate-800"
                  : "bg-slate-50 border-slate-100"
              }`}
            >
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isUploadingSlip}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                {isSubmitting ? "กำลังส่ง..." : "ยืนยันส่งสลิป"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}