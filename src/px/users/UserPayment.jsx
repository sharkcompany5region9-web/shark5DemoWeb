import { useState, useEffect, useRef } from "react";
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
  CreditCard: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 10h20" />
    </svg>
  ),
  Lock: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 018 0v4" />
    </svg>
  ),
  ArrowLeft: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  ),
  Info: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4M12 8h.01" />
    </svg>
  ),
  Wrench: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  CheckCircle: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
    </svg>
  ),
  QrCode: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2" />
    </svg>
  ),
  Upload: ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 3v12M8 7l4-4 4 4" />
    </svg>
  ),
  Image: ({ className = "w-7 h-7" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
    </svg>
  ),
  Send: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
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

const maskFullName = (fullName = "") => {
  const parts = fullName.trim().split(/\s+/);
  return parts
    .map((part) => {
      if (part.length <= 2) return part[0] + "*".repeat(Math.max(1, part.length - 1));
      return part.slice(0, 2) + "*".repeat(Math.min(4, part.length - 2));
    })
    .join(" ");
};

const buildQrMatrix = (seedStr = "PX-QR") => {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));
  const drawFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      hash = Math.imul(hash ^ (r * 31 + c), 16777619);
      grid[r][c] = ((hash >>> 0) % 100) < 46;
    }
  }
  return grid;
};

export default function UserPayment({
  currentUserName,
  onNavigateTab,
  syncTrigger = 0,
  isDark,
  showNavbar = true,
}) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [payments, setPayments] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [localSyncCount, setLocalSyncCount] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [payingRow, setPayingRow] = useState(null);
  const [verifyNameInput, setVerifyNameInput] = useState("");
  const [verifyAmountInput, setVerifyAmountInput] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [isVerifiedStep2, setIsVerifiedStep2] = useState(false);

  const [slipFile, setSlipFile] = useState(null);
  const [slipPreview, setSlipPreview] = useState("");
  const [slipError, setSlipError] = useState("");
  const [userNote, setUserNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [detailModal, setDetailModal] = useState(null);
  const slipInputRef = useRef(null);

  const [localDark, setLocalDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    if (isDark !== undefined) return;
    const syncTheme = () => {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") setLocalDark(true);
      else if (savedTheme === "light") setLocalDark(false);
      else setLocalDark(localStorage.getItem("darkMode") === "true");
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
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
  }, [syncTrigger, localSyncCount]);

  const handleNavbarSync = () => {
    setIsSyncing(true);
    setLocalSyncCount((c) => c + 1);
    setTimeout(() => setIsSyncing(false), 500);
  };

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

    const isSelf =
      normalizeName(buyer.name) === normalizeName(effectiveUserName);

    return { ...buyer, dayInfo, total, payment, isSelf };
  });

  const filteredRows = rows.filter((r) => {
    const matchName = r.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchStatus =
      statusFilter === "all" ? true : r.payment.status === statusFilter;
    return matchName && matchStatus;
  });

  const startPaymentFlow = (row) => {
    if (!row || !row.isSelf) return;
    setPayingRow(row);
    setVerifyNameInput("");
    setVerifyAmountInput("");
    setVerifyError("");
    setIsVerifiedStep2(false);
    setSlipFile(null);
    setSlipPreview(row.payment.slipUrl || "");
    setSlipError("");
    setUserNote(row.payment.userNote || "");
  };

  const handleAutoFillTest = () => {
    if (!payingRow || !payingRow.isSelf) return;
    setVerifyNameInput(payingRow.name);
    setVerifyAmountInput(String(payingRow.total));
    setVerifyError("");
  };

  const handleVerifyIdentity = (e) => {
    e.preventDefault();
    if (!payingRow || !payingRow.isSelf) return;

    const cleanInputName = verifyNameInput.trim().replace(/\s+/g, " ");
    const cleanTargetName = payingRow.name.trim().replace(/\s+/g, " ");
    const inputAmt = parseFloat(verifyAmountInput);

    if (!cleanInputName || cleanInputName !== cleanTargetName) {
      setVerifyError("ชื่อ-นามสกุลไม่ตรงกับข้อมูลผู้ซื้อ กรุณาตรวจสอบอีกครั้ง");
      return;
    }

    if (
      Number.isNaN(inputAmt) ||
      Math.abs(inputAmt - Number(payingRow.total)) > 0.009
    ) {
      setVerifyError(
        `ยอดรวมที่กรอกไม่ตรงกับยอดที่ต้องชำระ (${formatMoney(payingRow.total)} บาท)`
      );
      return;
    }

    setVerifyError("");
    setIsVerifiedStep2(true);
  };

  const handleSlipFile = (file) => {
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setSlipError("รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WEBP เท่านั้น");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setSlipError("ขนาดไฟล์รูปภาพต้องไม่เกิน 3MB");
      return;
    }

    setSlipError("");
    setSlipFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSlipPreview(String(ev.target?.result || ""));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitSlip = async (e) => {
    e.preventDefault();
    if (!payingRow || !payingRow.isSelf || !selectedWeekId) return;

    if (!slipPreview && !slipFile) {
      setSlipError("กรุณาอัปโหลดรูปภาพสลิปการโอนเงินก่อนส่งหลักฐาน");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/px/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_id: selectedWeekId,
          buyer_id: payingRow.id,
          status: "pending",
          slip_url: slipPreview,
          user_note: userNote.trim(),
          admin_note: "",
        }),
      });

      if (res.ok) {
        await fetchData();
        setPayingRow(null);
        setIsVerifiedStep2(false);
        setSlipFile(null);
        setSlipPreview("");
        setUserNote("");
      } else {
        setSlipError("ส่งหลักฐานการโอนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      }
    } catch (err) {
      console.error(err);
      setSlipError("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4 animate-pulse w-full overflow-x-hidden">
          <div className={`h-16 rounded-2xl border ${cardCls}`} />
          <div className={`h-96 rounded-2xl border ${cardCls}`} />
        </div>
      );
    }

    if (payingRow && payingRow.isSelf) {
      const qrMatrix = buildQrMatrix(
        `${selectedQr?.id || "qr"}-${selectedQr?.accountNo || "0891234567"}-${payingRow.total}`
      );

      return (
        <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
          <div
            className={`rounded-3xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}
          >
            <div className="bg-[#090d16] text-white px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setPayingRow(null)}
                  aria-label="กลับไปหน้าตาราง"
                  className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition shrink-0 cursor-pointer"
                >
                  <Icon.ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="px-fluid-xs text-slate-400 truncate">
                    {currentWeek.label}
                  </div>
                  <h2 className="px-fluid-lg font-extrabold text-white truncate">
                    ยืนยันตัวตนก่อนชำระเงิน &amp; อัปโหลดสลิป
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPayingRow(null)}
                className="px-fluid-xs text-slate-300 hover:text-white underline underline-offset-4 shrink-0 cursor-pointer"
              >
                กลับไปเลือกรายชื่ออื่น
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="w-7 h-7 rounded-full bg-blue-600 text-white px-fluid-xs font-extrabold flex items-center justify-center">
                    1
                  </span>
                  <span className="px-fluid-sm font-bold text-blue-600">
                    กรอกชื่อและยอดรวมเพื่อยืนยันตัวตน
                  </span>
                </div>

                <div
                  className={`hidden sm:block flex-1 h-px ${
                    isVerifiedStep2 ? "bg-blue-500" : "bg-slate-200"
                  }`}
                />

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`w-7 h-7 rounded-full px-fluid-xs font-extrabold flex items-center justify-center ${
                      isVerifiedStep2
                        ? "bg-blue-600 text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    2
                  </span>
                  <span
                    className={`px-fluid-sm font-semibold ${
                      isVerifiedStep2 ? "text-blue-600 font-bold" : subTextCls
                    }`}
                  >
                    สแกน QR Code และอัปโหลดสลิป
                  </span>
                </div>
              </div>

              <div
                className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  darkMode
                    ? "bg-slate-800/40 border-slate-700"
                    : "bg-slate-50/60 border-slate-200/90"
                }`}
              >
                <div className="space-y-2.5 min-w-0">
                  <div className={`px-fluid-xs ${subTextCls}`}>
                    รายการที่เลือกชำระ (ลำดับที่{" "}
                    <strong className={headingCls}>{payingRow.seq}</strong>)
                  </div>
                  <div className="px-fluid-lg font-extrabold text-blue-600">
                    ผู้ซื้อ: {maskFullName(payingRow.name)}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {DAYS.map((d) => {
                      const info = payingRow.dayInfo[d.key];
                      return (
                        <span
                          key={d.key}
                          className={`px-2.5 py-1 rounded-lg border px-fluid-xs font-semibold ${
                            darkMode
                              ? "bg-slate-900 border-slate-700 text-slate-300"
                              : "bg-white border-slate-200 text-slate-700"
                          }`}
                        >
                          {d.short} {formatMoney(info.amount)}{" "}
                          <span className="text-blue-600 font-bold">
                            ({info.count} ครั้ง)
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border px-4 py-3 text-left md:text-right shrink-0 ${
                    darkMode
                      ? "bg-slate-900 border-slate-700"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className={`px-fluid-xs ${subTextCls}`}>ยอดรวมที่ต้องชำระ</div>
                  <div className="px-fluid-xl font-extrabold text-blue-600 mt-0.5">
                    {formatMoney(payingRow.total)} บาท
                  </div>
                </div>
              </div>

              {!isVerifiedStep2 ? (
                <form onSubmit={handleVerifyIdentity} className="space-y-4">
                  <div
                    className={`rounded-2xl border p-3.5 sm:p-4 flex items-start gap-3 ${
                      darkMode
                        ? "bg-blue-950/30 border-blue-800/60 text-blue-200"
                        : "bg-blue-50/70 border-blue-200/80 text-blue-900"
                    }`}
                  >
                    <Icon.Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="px-fluid-xs leading-relaxed">
                      <div className="font-bold">
                        ขั้นตอนยืนยันความถูกต้อง (ป้องกันการจ่ายผิดคน/ผิดยอด)
                      </div>
                      <div>
                        กรุณากรอก <strong>รายชื่อผู้ซื้อ</strong> และ{" "}
                        <strong>ยอดรวมค่าซื้อของ (บาท)</strong> ให้ตรงกับข้อมูลของท่าน
                        จึงจะปลดล็อก QR Code สำหรับโอนเงิน
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block px-fluid-sm font-bold mb-1.5">
                      1. กรอกรายชื่อผู้ซื้อให้ตรงกัน{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={verifyNameInput}
                      onChange={(e) => setVerifyNameInput(e.target.value)}
                      placeholder="พิมพ์ชื่อ-นามสกุลผู้ซื้อ..."
                      className={`w-full px-4 py-3 rounded-xl border px-fluid-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                    />
                  </div>

                  <div>
                    <label className="block px-fluid-sm font-bold mb-1.5">
                      2. กรอกยอดรวมที่ต้องจ่าย (บาท) ให้ตรงกัน{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={verifyAmountInput}
                      onChange={(e) => setVerifyAmountInput(e.target.value)}
                      placeholder="0.00"
                      className={`w-full px-4 py-3 rounded-xl border text-right font-bold px-fluid-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                    />
                  </div>

                  {verifyError && (
                    <div className="px-fluid-xs font-semibold text-rose-500">
                      {verifyError}
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleAutoFillTest}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border px-fluid-xs font-semibold transition cursor-pointer ${
                        darkMode
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      <Icon.Wrench className="w-3.5 h-3.5" />
                      <span>กรอกข้อมูลอัตโนมัติ (โหมดทดสอบ)</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-fluid-sm font-bold shadow-md shadow-blue-600/25 transition cursor-pointer"
                    >
                      <Icon.CheckCircle className="w-4 h-4" />
                      <span>ยืนยันตัวตน &amp; แสดง QR Code</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div
                    className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
                      darkMode
                        ? "bg-emerald-950/40 border-emerald-700/60 text-emerald-300"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 px-fluid-xs font-bold">
                      <Icon.CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        ยืนยันตัวตนสำเร็จ! ตรวจสอบข้อมูลถูกต้องตรงกับ{" "}
                        <strong>{payingRow.name}</strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsVerifiedStep2(false)}
                      className="px-fluid-xs underline font-semibold cursor-pointer"
                    >
                      แก้ไขข้อมูลยืนยัน
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div
                      className={`lg:col-span-6 rounded-2xl border p-4 sm:p-5 flex flex-col items-center text-center space-y-4 ${
                        darkMode
                          ? "bg-slate-800/30 border-slate-700"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Icon.QrCode className="w-4 h-4 text-blue-600 shrink-0" />
                          <span className={`px-fluid-sm font-bold truncate ${headingCls}`}>
                            {selectedQr?.title || "พร้อมเพย์กองกลางหลัก (Admin 1)"}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full px-fluid-xs font-semibold shrink-0 ${
                            darkMode
                              ? "bg-slate-800 text-slate-400"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          REF: QR-641503
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                        {selectedQr?.qrImageUrl ? (
                          <img
                            src={selectedQr.qrImageUrl}
                            alt="QR Code"
                            className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
                          />
                        ) : (
                          <div
                            className="grid gap-[2px] w-40 h-40 sm:w-44 sm:h-44"
                            style={{
                              gridTemplateColumns: `repeat(${qrMatrix.length}, minmax(0, 1fr))`,
                            }}
                          >
                            {qrMatrix.map((rowArr, r) =>
                              rowArr.map((filled, c) => (
                                <span
                                  key={`${r}-${c}`}
                                  className={filled ? "bg-slate-900" : "bg-white"}
                                />
                              ))
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 px-fluid-xs">
                        <div className={subTextCls}>
                          ชื่อบัญชีผู้รับ:{" "}
                          <strong className={headingCls}>
                            {selectedQr?.accountName ||
                              "กองกลางค่าซื้อของประจำสัปดาห์ (Admin)"}
                          </strong>
                        </div>
                        <div className={subTextCls}>
                          พร้อมเพย์ / เลขที่บัญชี:{" "}
                          <strong className={headingCls}>
                            {selectedQr?.accountNo || "089-123-4567"}
                          </strong>
                        </div>
                      </div>

                      <div className="px-6 py-2.5 rounded-xl bg-blue-600 text-white px-fluid-md font-extrabold shadow-sm">
                        ยอดโอน: {formatMoney(payingRow.total)} บาท
                      </div>

                      <p className={`px-fluid-xs ${subTextCls}`}>
                        หลังโอนเงินเสร็จแล้ว กรุณาแนบสลิปทางด้านขวาเพื่อรอแอดมินตรวจสอบ
                      </p>
                    </div>

                    <form
                      onSubmit={handleSubmitSlip}
                      className={`lg:col-span-6 rounded-2xl border p-4 sm:p-5 space-y-4 ${
                        darkMode
                          ? "bg-slate-800/30 border-slate-700"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            darkMode
                              ? "bg-indigo-950 text-indigo-400"
                              : "bg-indigo-50 text-indigo-600"
                          }`}
                        >
                          <Icon.Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className={`px-fluid-md font-bold ${headingCls}`}>
                            อัปโหลดสลิปการโอนเงิน
                          </h3>
                          <p className={`px-fluid-xs ${subTextCls}`}>
                            รองรับไฟล์รูปภาพ JPG, PNG, WEBP (ขนาดไม่เกิน 3MB)
                          </p>
                        </div>
                      </div>

                      <div
                        onClick={() => slipInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const f = e.dataTransfer.files?.[0];
                          if (f) handleSlipFile(f);
                        }}
                        className={`border-2 border-dashed rounded-2xl p-6 min-h-48 flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition ${
                          darkMode
                            ? "border-slate-700 hover:border-blue-500 bg-slate-900/50"
                            : "border-slate-200 hover:border-blue-400 bg-slate-50/40"
                        }`}
                      >
                        {slipPreview ? (
                          <img
                            src={slipPreview}
                            alt="ตัวอย่างสลิป"
                            className="max-h-48 rounded-xl object-contain"
                          />
                        ) : (
                          <>
                            <Icon.Image className="w-8 h-8 text-slate-400" />
                            <div className={`px-fluid-sm font-bold ${headingCls}`}>
                              คลิกเพื่อเลือกรูปสลิปโอนเงิน
                            </div>
                            <div className={`px-fluid-xs ${subTextCls}`}>
                              หรือลากไฟล์รูปภาพมาวางที่นี่
                            </div>
                          </>
                        )}

                        <input
                          ref={slipInputRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleSlipFile(f);
                            e.target.value = "";
                          }}
                        />
                      </div>

                      {slipError && (
                        <div className="px-fluid-xs font-semibold text-rose-500">
                          {slipError}
                        </div>
                      )}

                      <div>
                        <label className="block px-fluid-xs font-bold mb-1.5">
                          หมายเหตุเพิ่มเติม (ถ้ามี)
                        </label>
                        <input
                          type="text"
                          value={userNote}
                          onChange={(e) => setUserNote(e.target.value)}
                          placeholder="เช่น โอนจากบัญชี KPlus เวลา 10:15 น."
                          className={`w-full px-3.5 py-2.5 rounded-xl border px-fluid-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-fluid-sm font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Icon.Send className="w-4 h-4" />
                        <span>
                          {isSubmitting
                            ? "กำลังส่งหลักฐาน..."
                            : "ส่งหลักฐานการโอน (รอแอดมินตรวจสอบ)"}
                        </span>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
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

          <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-500/10">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full px-fluid-xs font-medium ${
                darkMode
                  ? "bg-slate-800 text-slate-300"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <Icon.Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>อัปเดตล่าสุด:</span>
              <span className={`font-bold ${headingCls}`}>{lastUpdated}</span>
            </div>

            <button
              type="button"
              onClick={fetchData}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl px-fluid-xs font-semibold cursor-pointer ${
                darkMode
                  ? "text-blue-400 hover:bg-slate-800"
                  : "text-blue-600 hover:bg-blue-50"
              }`}
            >
              <Icon.Refresh className="w-3.5 h-3.5" />
              <span>รีเฟรชข้อมูล</span>
            </button>
          </div>
        </div>

        <div
          className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}
        >
          <div
            className={`p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 border-b ${
              darkMode
                ? "border-slate-800 bg-gradient-to-r from-slate-900 to-blue-950/30"
                : "border-slate-100 bg-gradient-to-r from-white to-blue-50/30"
            }`}
          >
            <div className="space-y-1.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full px-fluid-xs font-bold ${
                  darkMode
                    ? "bg-blue-950 text-blue-300 border border-blue-800/60"
                    : "bg-blue-100/80 text-blue-700"
                }`}
              >
                <Icon.Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>มุมมองผู้ใช้งาน — ชำระค่าซื้อของ</span>
              </span>

              <h2 className={`px-fluid-lg font-extrabold break-words ${headingCls}`}>
                รายการค่าซื้อของ — {currentWeek.label} (จันทร์ – พฤหัสบดี)
              </h2>

              <p className={`px-fluid-sm ${subTextCls}`}>
                คลิกที่{" "}
                <span className="font-bold text-blue-600">ตัวเลขยอดรายวัน</span>{" "}
                เพื่อดูรายละเอียดว่าซื้อกี่ครั้ง ครั้งละกี่บาท หรือกด{" "}
                <span className="font-bold text-blue-600">"กดจ่ายเงิน"</span>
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
                  className={`w-full sm:w-52 pl-9 pr-3.5 py-2 rounded-xl border px-fluid-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`w-full sm:w-auto px-3.5 py-2 rounded-xl border px-fluid-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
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
            <table className="w-full min-w-[780px] text-left border-collapse">
              <thead>
                <tr
                  className={`border-b px-fluid-xs font-bold ${
                    darkMode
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
                  <th className="py-3 px-4 text-right text-blue-600">ยอดรวม</th>
                  <th className="py-3 px-3 text-center">สถานะ</th>
                  <th className="py-3 px-4 text-center min-w-32">ดำเนินการ</th>
                </tr>
              </thead>

              <tbody
                className={`divide-y px-fluid-sm ${
                  darkMode ? "divide-slate-800" : "divide-slate-100"
                }`}
              >
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      className={`py-10 text-center px-fluid-xs ${subTextCls}`}
                    >
                      ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => {
                    const st = row.payment.status;

                    const badgeMap = {
                      unpaid: {
                        label: "ยังไม่จ่าย",
                        cls: darkMode
                          ? "bg-slate-800 text-slate-300 border-slate-700"
                          : "bg-slate-100 text-slate-600 border-slate-200",
                      },
                      pending: {
                        label: "รอตรวจสอบ",
                        cls: darkMode
                          ? "bg-amber-950 text-amber-300 border-amber-700"
                          : "bg-amber-100 text-amber-700 border-amber-200",
                      },
                      paid: {
                        label: "จ่ายแล้ว",
                        cls: darkMode
                          ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                          : "bg-emerald-100 text-emerald-700 border-emerald-200",
                      },
                      rejected: {
                        label: "ต้องแก้ไข",
                        cls: darkMode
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
                          darkMode
                            ? "hover:bg-slate-800/40"
                            : "hover:bg-slate-50/70"
                        }`}
                      >
                        <td className={`py-3.5 px-4 font-semibold ${subTextCls}`}>
                          {row.seq}
                        </td>
                        <td
                          className={`py-3.5 px-4 font-bold whitespace-nowrap ${headingCls}`}
                        >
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
                                darkMode
                                  ? "hover:bg-blue-950/40"
                                  : "hover:bg-blue-50/70"
                              }`}
                            >
                              <div
                                className={`font-bold group-hover:text-blue-600 ${headingCls}`}
                              >
                                {formatMoney(info.amount)}
                              </div>
                              <div className="px-fluid-xs font-semibold mt-0.5">
                                {info.count > 0 ? (
                                  <span className="text-blue-600">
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
                          className={`py-3.5 px-4 text-right font-extrabold text-blue-600 whitespace-nowrap ${
                            darkMode ? "bg-slate-800/30" : "bg-blue-50/20"
                          }`}
                        >
                          {formatMoney(row.total)}
                        </td>

                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full border px-fluid-xs font-bold ${badgeMap.cls}`}
                          >
                            {badgeMap.label}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          {row.isSelf ? (
                            st === "paid" ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl px-fluid-xs font-bold text-emerald-600">
                                <Icon.CheckCircle className="w-3.5 h-3.5" />
                                <span>ชำระแล้ว</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => startPaymentFlow(row)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-fluid-xs font-bold shadow-xs transition cursor-pointer"
                              >
                                <Icon.CreditCard className="w-3.5 h-3.5" />
                                <span>
                                  {st === "rejected" ? "แก้ไขสลิป" : "กดจ่ายเงิน"}
                                </span>
                              </button>
                            )
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border px-fluid-xs font-semibold select-none ${
                                darkMode
                                  ? "bg-slate-800/70 border-slate-700 text-slate-500"
                                  : "bg-slate-50 border-slate-200/80 text-slate-400"
                              }`}
                            >
                              <Icon.Lock className="w-3.5 h-3.5" />
                              <span>ของผู้อื่น</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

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
                  darkMode ? "border-slate-800" : "border-slate-100"
                }`}
              >
                <div className="min-w-0">
                  <h3 className={`font-bold px-fluid-md truncate ${headingCls}`}>
                    {detailModal.buyerName} — {detailModal.dayLabel}
                  </h3>
                  <p className={`px-fluid-xs ${subTextCls}`}>
                    ซื้อทั้งหมด {detailModal.count} ครั้ง • รวม{" "}
                    <strong className="text-blue-600">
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
                  <div className={`text-center py-6 px-fluid-xs ${subTextCls}`}>
                    ไม่มีรายการซื้อในวันนี้
                  </div>
                ) : (
                  detailModal.items.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                        darkMode
                          ? "bg-slate-800/60 border-slate-700"
                          : "bg-slate-50 border-slate-200/80"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`px-fluid-sm font-bold break-words ${headingCls}`}>
                          ครั้งที่ {idx + 1}: {item.note || "รายการซื้อของ"}
                        </div>
                        {item.time && (
                          <div className={`px-fluid-xs ${subTextCls}`}>
                            เวลา {item.time}
                          </div>
                        )}
                      </div>
                      <div className="px-fluid-sm font-extrabold text-blue-600 whitespace-nowrap">
                        {formatMoney(item.amount)} บาท
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div
                className={`px-4 sm:px-6 py-3.5 border-t flex justify-end ${
                  darkMode
                    ? "bg-slate-800/60 border-slate-800"
                    : "bg-slate-50 border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDetailModal(null)}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white px-fluid-xs font-bold cursor-pointer"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        )}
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
        activeTab="user-payment"
        setActiveTab={(tab) => onNavigateTab && onNavigateTab(tab)}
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