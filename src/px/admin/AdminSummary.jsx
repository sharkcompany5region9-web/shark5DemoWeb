import { useState, useEffect, useRef } from "react";
import { exportPxWeeklyExcel } from "../../utils/exportPxExcel";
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
  Download: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
    </svg>
  ),
  Refresh: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 00-15-6.7L3 8m0-5v5h5M3 12a9 9 0 0015 6.7l3-2.7m0 5v-5h-5" />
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
  PlusCircle: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M8 12h8" />
    </svg>
  ),
  CheckCircle: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
    </svg>
  ),
  Check: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  Trash: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6h12z" />
    </svg>
  ),
  FileText: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
    </svg>
  ),
  Image: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
    </svg>
  ),
  Search: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  ),
  UserPlus: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="9" cy="7" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2M19 8v6M16 11h6" />
    </svg>
  ),
  Upload: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 3v12M8 7l4-4 4 4" />
    </svg>
  ),
  Keyboard: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8" />
    </svg>
  ),
  Edit: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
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

export default function AdminSummary({ syncTrigger = 0, isDark = false }) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [payments, setPayments] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());
  const [searchQuery, setSearchQuery] = useState("");

  const [activeCell, setActiveCell] = useState({ row: 0, col: 0 });
  const [editingCell, setEditingCell] = useState(null);
  const cellRefs = useRef({});
  const excelInputRef = useRef(null);

  const [weekModalOpen, setWeekModalOpen] = useState(false);
  const [newWeekLabel, setNewWeekLabel] = useState("");

  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [newBuyerName, setNewBuyerName] = useState("");

  const [editBuyerModal, setEditBuyerModal] = useState(null);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [qrUploadStatus, setQrUploadStatus] = useState("");
  const [newQr, setNewQr] = useState({
    title: "",
    accountName: "",
    accountNo: "",
    qrImageUrl: "",
  });

  const [rejectModal, setRejectModal] = useState(null);
  const [viewSlipModal, setViewSlipModal] = useState(null);

  const cardCls = isDark
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200/90 text-slate-800";
  const subTextCls = isDark ? "text-slate-400" : "text-slate-500";
  const headingCls = isDark ? "text-white" : "text-slate-900";
  const inputCls = isDark
    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
    : "bg-slate-50/70 border-slate-200 text-slate-800 placeholder-slate-400";

  const getCurrentUsername = () => {
    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        const u = JSON.parse(saved);
        return u.username || u.fullname || "admin_px";
      }
    } catch {}
    return "admin_px";
  };

  const fetchAllData = async () => {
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
      console.error("Fetch PX data error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [syncTrigger]);

  const currentWeek =
    weeks.find((w) => w.id === selectedWeekId) ||
    weeks[0] || { id: null, label: "-" };

  const buyerRows = buyers.map((buyer) => {
    const buyerTxs = transactions.filter(
      (t) => t.weekId === selectedWeekId && t.buyerId === buyer.id
    );
    const mon = buyerTxs
      .filter((t) => t.day === "mon")
      .reduce((s, t) => s + t.amount, 0);
    const tue = buyerTxs
      .filter((t) => t.day === "tue")
      .reduce((s, t) => s + t.amount, 0);
    const wed = buyerTxs
      .filter((t) => t.day === "wed")
      .reduce((s, t) => s + t.amount, 0);
    const thu = buyerTxs
      .filter((t) => t.day === "thu")
      .reduce((s, t) => s + t.amount, 0);
    const total = mon + tue + wed + thu;

    const payment = payments.find(
      (p) => p.weekId === selectedWeekId && p.buyerId === buyer.id
    ) || {
      status: "unpaid",
      slipUrl: "",
      userNote: "",
      adminNote: "",
    };

    return { ...buyer, mon, tue, wed, thu, total, payment };
  });

  const grandTotal = buyerRows.reduce((s, b) => s + b.total, 0);
  const pendingSlips = buyerRows.filter((b) => b.payment.status === "pending");
  const reviewQueueSlips = buyerRows.filter(
    (b) => b.payment.status === "pending" || b.payment.status === "rejected"
  );
  const approvedSlips = buyerRows.filter((b) => b.payment.status === "paid");

  const paidTotal = approvedSlips.reduce((s, b) => s + b.total, 0);
  const unpaidTotal = grandTotal - paidTotal;

  const dayTotals = {
    mon: buyerRows.reduce((s, b) => s + b.mon, 0),
    tue: buyerRows.reduce((s, b) => s + b.tue, 0),
    wed: buyerRows.reduce((s, b) => s + b.wed, 0),
    thu: buyerRows.reduce((s, b) => s + b.thu, 0),
  };
  const highestDayObj = DAYS.reduce(
    (max, d) =>
      dayTotals[d.key] > max.amount
        ? { label: d.label, amount: dayTotals[d.key] }
        : max,
    { label: "วันจันทร์", amount: dayTotals.mon }
  );

  const filteredRows = buyerRows.filter((b) =>
    b.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleSelectQr = async (qrId) => {
    try {
      const res = await fetch("/api/px/qr", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: qrId }),
      });
      if (res.ok) {
        setQrCodes((prev) =>
          prev.map((q) => ({ ...q, isSelected: q.id === qrId }))
        );
        setLastUpdated(getNowTimeStr());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadQrImage = async (file) => {
    if (!file) return;
    setIsUploadingQr(true);
    setQrUploadStatus("กำลังบีบขนาดและอัปโหลดขึ้น R2...");
    try {
      const { url, compressedSize } = await uploadImageToR2(file, "px/qr", {
        maxWidth: 1000,
        maxHeight: 1000,
        quality: 0.85,
      });
      setNewQr((prev) => ({ ...prev, qrImageUrl: url }));
      setQrUploadStatus(
        `อัปโหลดขึ้น R2 แล้ว (${(compressedSize / 1024).toFixed(0)} KB)`
      );
    } catch (err) {
      console.error(err);
      setQrUploadStatus("");
      alert(err.message || "อัปโหลดรูป QR Code ไม่สำเร็จ");
    } finally {
      setIsUploadingQr(false);
    }
  };

  const handleAddQr = async (e) => {
    e.preventDefault();
    if (isUploadingQr) {
      alert("กรุณารอให้อัปโหลดรูป QR Code ขึ้น R2 เสร็จก่อนครับ");
      return;
    }
    try {
      const res = await fetch("/api/px/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newQr.title,
          account_name: newQr.accountName,
          account_no: newQr.accountNo,
          qr_image_url: newQr.qrImageUrl,
        }),
      });
      if (res.ok) {
        await fetchAllData();
        setNewQr({ title: "", accountName: "", accountNo: "", qrImageUrl: "" });
        setQrUploadStatus("");
        setQrModalOpen(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteQr = async (e, qrId) => {
    e.stopPropagation();
    if (!window.confirm("ต้องการลบ QR Code บัญชีนี้ใช่หรือไม่?")) return;
    try {
      const res = await fetch(`/api/px/qr?id=${qrId}`, { method: "DELETE" });
      if (res.ok) {
        setQrCodes((prev) => prev.filter((q) => q.id !== qrId));
        setLastUpdated(getNowTimeStr());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updatePaymentStatus = async (buyerId, status, adminNote = "") => {
    if (!selectedWeekId) return;
    try {
      const res = await fetch("/api/px/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_id: selectedWeekId,
          buyer_id: buyerId,
          status,
          admin_note: adminNote,
        }),
      });
      if (res.ok) await fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const commitCellEdit = async (buyerId, day, rawVal) => {
    setEditingCell(null);
    const numVal = parseFloat(rawVal);
    const cleanAmount = Number.isNaN(numVal) || numVal < 0 ? 0 : numVal;

    try {
      const res = await fetch("/api/px/transactions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_id: selectedWeekId,
          buyer_id: buyerId,
          day,
          amount: cleanAmount,
          created_by: getCurrentUsername(),
        }),
      });
      if (res.ok) await fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCellKeyDown = (e, rIdx, cIdx, row) => {
    const dayKey = DAYS[cIdx].key;

    if (editingCell) {
      if (e.key === "Enter") {
        e.preventDefault();
        commitCellEdit(row.id, dayKey, editingCell.value);
        const nextRow = Math.min(rIdx + 1, filteredRows.length - 1);
        setActiveCell({ row: nextRow, col: cIdx });
        setTimeout(() => cellRefs.current[`${nextRow}-${cIdx}`]?.focus(), 20);
      } else if (e.key === "Escape") {
        e.preventDefault();
        setEditingCell(null);
      }
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      const nextCol = Math.min(cIdx + 1, DAYS.length - 1);
      setActiveCell({ row: rIdx, col: nextCol });
      cellRefs.current[`${rIdx}-${nextCol}`]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prevCol = Math.max(cIdx - 1, 0);
      setActiveCell({ row: rIdx, col: prevCol });
      cellRefs.current[`${rIdx}-${prevCol}`]?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextRow = Math.min(rIdx + 1, filteredRows.length - 1);
      setActiveCell({ row: nextRow, col: cIdx });
      cellRefs.current[`${nextRow}-${cIdx}`]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevRow = Math.max(rIdx - 1, 0);
      setActiveCell({ row: prevRow, col: cIdx });
      cellRefs.current[`${prevRow}-${cIdx}`]?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      setEditingCell({
        buyerId: row.id,
        day: dayKey,
        value: String(row[dayKey] || ""),
      });
    } else if (/^[0-9.]$/.test(e.key)) {
      e.preventDefault();
      setEditingCell({
        buyerId: row.id,
        day: dayKey,
        value: e.key,
      });
    }
  };

  const handleExportExcel = async () => {
    await exportPxWeeklyExcel({
      weekLabel: currentWeek.label,
      buyers,
      transactions,
      selectedWeekId,
      filePrefix: "หน้ารวมยอด",
    });
  };

  const handleDownloadTemplate = () => {
    const sample = [
      "ชื่อผู้ซื้อ,วันจันทร์,วันอังคาร,วันพุธ,วันพฤหัสบดี",
      "นภาวรรณ ศรีสุข,450,320,580,250",
      "อานนท์ วัฒนากูล,600,410,0,590",
    ].join("\n");
    const blob = new Blob(["\uFEFF" + sample], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "เทมเพลต_ตารางรายสัปดาห์.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportWeeklyCSV = (file) => {
    if (!file || !selectedWeekId) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = String(ev.target?.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length <= 1) return;

      const items = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
        const [name, mon, tue, wed, thu] = cols;
        if (!name) continue;
        const mapDays = [
          { day: "mon", val: parseFloat(mon) },
          { day: "tue", val: parseFloat(tue) },
          { day: "wed", val: parseFloat(wed) },
          { day: "thu", val: parseFloat(thu) },
        ];
        for (const d of mapDays) {
          if (!Number.isNaN(d.val) && d.val > 0) {
            items.push({
              buyerName: name,
              day: d.day,
              amount: d.val,
              note: "นำเข้าตารางรายสัปดาห์",
            });
          }
        }
      }

      if (items.length > 0) {
        const res = await fetch("/api/px/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            week_id: selectedWeekId,
            items,
            created_by: getCurrentUsername(),
          }),
        });
        if (res.ok) {
          await fetchAllData();
          alert("นำเข้าตารางรายสัปดาห์สำเร็จ");
        }
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleAddWeek = async (e) => {
    e.preventDefault();
    if (!newWeekLabel.trim()) return;
    const res = await fetch("/api/px/weeks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: newWeekLabel.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllData();
      if (data.week?.id) setSelectedWeekId(data.week.id);
      setNewWeekLabel("");
      setWeekModalOpen(false);
    }
  };

  const handleAddBuyer = async (e) => {
    e.preventDefault();
    if (!newBuyerName.trim()) return;
    const res = await fetch("/api/px/buyers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newBuyerName.trim() }),
    });
    if (res.ok) {
      await fetchAllData();
      setNewBuyerName("");
      setBuyerModalOpen(false);
    }
  };

  const handleSaveEditBuyer = async (e) => {
    e.preventDefault();
    if (!editBuyerModal?.name?.trim()) return;
    const res = await fetch("/api/px/buyers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editBuyerModal.id,
        name: editBuyerModal.name.trim(),
      }),
    });
    if (res.ok) {
      await fetchAllData();
      setEditBuyerModal(null);
    }
  };

  const handleDeleteBuyer = async (buyer) => {
    if (!window.confirm(`ต้องการลบรายชื่อ "${buyer.name}" ใช่หรือไม่?`)) return;
    const res = await fetch(`/api/px/buyers?id=${buyer.id}`, {
      method: "DELETE",
    });
    if (res.ok) await fetchAllData();
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse w-full overflow-x-hidden">
        <div className={`h-16 rounded-2xl border ${cardCls}`} />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className={`h-28 rounded-2xl border ${cardCls}`} />
          <div className={`h-28 rounded-2xl border ${cardCls}`} />
          <div className={`h-28 rounded-2xl border ${cardCls}`} />
          <div className={`h-28 rounded-2xl border ${cardCls}`} />
        </div>
        <div className={`h-72 rounded-2xl border ${cardCls}`} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
      {/* 1. แถบเลือกสัปดาห์ด้านบนสุด */}
      <div
        className={`rounded-2xl border shadow-xs p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4 transition-colors ${cardCls}`}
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
              รอบสัปดาห์ที่กำลังแสดงผล (จ.-พฤ.)
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <select
                value={selectedWeekId || ""}
                onChange={(e) => setSelectedWeekId(Number(e.target.value))}
                className={`w-full sm:w-auto min-w-0 max-w-full px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
              >
                {weeks.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setWeekModalOpen(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isDark
                    ? "bg-blue-950 hover:bg-blue-900 text-blue-300"
                    : "bg-blue-50 hover:bg-blue-100 text-blue-600"
                }`}
              >
                <Icon.Calendar className="w-3.5 h-3.5" />
                <span>เพิ่มสัปดาห์</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-500/10">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium ${
              isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
            }`}
          >
            <Icon.Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>อัปเดต:</span>
            <span className={`font-bold ${headingCls}`}>{lastUpdated}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                isDark
                  ? "bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-700/60"
                  : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
              }`}
            >
              <Icon.Download className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>

            <button
              type="button"
              onClick={fetchAllData}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                isDark
                  ? "text-blue-400 hover:bg-slate-800"
                  : "text-blue-600 hover:bg-blue-50"
              }`}
            >
              <Icon.Refresh className="w-3.5 h-3.5" />
              <span>ซิงก์</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. การ์ดสรุปตัวเลข 4 กล่อง */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            ยอดค่าซื้อของรวมทั้งสัปดาห์
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className={`text-lg sm:text-3xl font-extrabold break-all ${headingCls}`}>
              {formatMoney(grandTotal)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs ${subTextCls}`}>
            ผู้ซื้อทั้งหมด {buyers.length} คน
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            รอตรวจสอบสลิป
          </div>
          <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-3xl font-extrabold text-amber-500">
              {pendingSlips.length}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>รายการ</span>
          </div>
          <div className="mt-1.5 text-[11px] sm:text-xs font-semibold text-amber-500">
            ตรวจสอบสลิปด้านล่าง
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            อนุมัติจ่ายแล้ว
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-lg sm:text-3xl font-extrabold text-emerald-500 break-all">
              {formatMoney(paidTotal)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs ${subTextCls}`}>
            {approvedSlips.length} รายการอนุมัติแล้ว
          </div>
        </div>

        <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 transition-colors ${cardCls}`}>
          <div className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>
            ค้างจ่าย / ยังไม่จ่าย / แก้ไข
          </div>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-1">
            <span className="text-lg sm:text-3xl font-extrabold text-rose-500 break-all">
              {formatMoney(unpaidTotal)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold ${subTextCls}`}>บาท</span>
          </div>
          <div className={`mt-1.5 text-[11px] sm:text-xs truncate ${subTextCls}`}>
            สูงสุด: {highestDayObj.label} ({formatMoney(highestDayObj.amount)} บ.)
          </div>
        </div>
      </div>

      {/* 3. จัดการ QR Code รับเงินประจำสัปดาห์ */}
      <div className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
              <Icon.QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className={`text-sm sm:text-lg font-bold ${headingCls}`}>
                จัดการ QR Code รับเงินประจำสัปดาห์ (Admin เลือกใช้งาน 1 อัน/สัปดาห์)
              </h2>
              <p className={`text-xs ${subTextCls}`}>
                เพิ่มรายการ QR Code ได้หลายบัญชี และเลือก <strong>1 QR Code</strong> เพื่อแสดงให้ User โอนเงินในสัปดาห์นี้
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setQrUploadStatus("");
              setQrModalOpen(true);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition shrink-0 cursor-pointer"
          >
            <Icon.PlusCircle className="w-4 h-4" />
            <span>เพิ่ม QR Code ใหม่</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {qrCodes.map((qr) => (
            <div
              key={qr.id}
              onClick={() => handleSelectQr(qr.id)}
              className={`rounded-2xl p-3.5 sm:p-4 border-2 transition cursor-pointer flex flex-col justify-between gap-3.5 ${
                qr.isSelected
                  ? isDark
                    ? "border-blue-500 bg-blue-950/30"
                    : "border-blue-600 bg-blue-50/15 shadow-xs"
                  : isDark
                  ? "border-slate-800 bg-slate-800/40 hover:border-slate-700"
                  : "border-slate-200/90 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 overflow-hidden ${
                      isDark
                        ? "border-slate-700 bg-slate-800"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    {qr.qrImageUrl ? (
                      <img
                        src={qr.qrImageUrl}
                        alt={qr.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Icon.QrCode
                        className={`w-6 h-6 sm:w-7 sm:h-7 ${isDark ? "text-slate-200" : "text-slate-700"}`}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs sm:text-sm font-bold truncate ${headingCls}`}>
                      {qr.title}
                    </div>
                    <div className={`text-xs truncate mt-0.5 ${subTextCls}`}>
                      {qr.accountName}
                    </div>
                    <div
                      className={`text-xs font-semibold mt-0.5 truncate ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {qr.accountNo}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDeleteQr(e, qr.id)}
                  className="text-slate-400 hover:text-rose-500 transition p-1 shrink-0 cursor-pointer"
                  title="ลบ QR Code นี้"
                >
                  <Icon.Trash className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`pt-2 border-t flex items-center justify-between gap-2 text-xs ${
                  isDark ? "border-slate-800" : "border-slate-100"
                }`}
              >
                {qr.isSelected ? (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-bold ${
                        isDark
                          ? "bg-emerald-950/70 text-emerald-300 border-emerald-700/60"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      <Icon.CheckCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>ใช้งานสัปดาห์นี้</span>
                    </span>
                    <span className="font-bold text-blue-500 whitespace-nowrap">เลือกอยู่ (1/1)</span>
                  </>
                ) : (
                  <>
                    <span className={`truncate ${subTextCls}`}>คลิกเพื่อเลือกใช้</span>
                    <span className="font-bold text-blue-500 whitespace-nowrap">เลือกอันนี้</span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. รายการรอตรวจสอบสลิป & ยืนยันการจ่ายเงิน */}
      <div className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}>
        <div className="bg-[#0f172a] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Icon.FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-white">
                รายการรอตรวจสอบสลิป & ยืนยันการจ่ายเงิน
              </h2>
              <p className="text-xs text-slate-400">
                แยกกรอบชัดเจนระหว่างสลิปที่รอตรวจสอบและยืนยัน กับสลิปที่ยืนยันอนุมัติแล้ว
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950">
              {reviewQueueSlips.length} รายการรอตรวจ
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500 text-slate-950">
              {approvedSlips.length} ยืนยันแล้ว
            </span>
          </div>
        </div>

        <div className="p-3.5 sm:p-5 space-y-5">
          {/* ส่วนที่ 1: รอตรวจสอบ */}
          <div
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-4 ${
              isDark
                ? "border-amber-700/50 bg-amber-950/15"
                : "border-amber-300 bg-amber-50/20"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isDark ? "border-amber-800/40" : "border-amber-200/70"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
                <h3
                  className={`text-xs sm:text-base font-bold ${
                    isDark ? "text-amber-300" : "text-amber-950"
                  }`}
                >
                  1. สลิปที่รอตรวจสอบและยืนยัน
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full border text-xs font-bold shrink-0 ${
                  isDark
                    ? "bg-amber-950 text-amber-300 border-amber-700"
                    : "bg-amber-100 text-amber-800 border-amber-300"
                }`}
              >
                {reviewQueueSlips.length} รายการ
              </span>
            </div>

            {reviewQueueSlips.length === 0 ? (
              <div className={`py-6 text-center text-xs ${subTextCls}`}>
                ไม่มีรายการสลิปรอตรวจสอบในขณะนี้
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {reviewQueueSlips.map((item) => {
                  const isRejected = item.payment.status === "rejected";
                  const slipImg = item.payment.slipUrl || DEFAULT_SLIP_SVG;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 shadow-2xs ${
                        isDark ? "bg-slate-900" : "bg-white"
                      } ${
                        isRejected
                          ? isDark
                            ? "border-rose-700/70"
                            : "border-rose-300"
                          : isDark
                          ? "border-amber-700/70"
                          : "border-amber-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-sm font-bold ${headingCls}`}>
                              {item.name}
                            </span>
                            {isRejected ? (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  isDark
                                    ? "bg-rose-950 text-rose-300"
                                    : "bg-rose-100 text-rose-600"
                                }`}
                              >
                                ต้องแก้ไข
                              </span>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  isDark
                                    ? "bg-amber-950 text-amber-300"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                              >
                                รอตรวจสอบ
                              </span>
                            )}
                          </div>

                          <div className="text-xs sm:text-sm font-bold text-blue-500 mt-1">
                            ยอดรวม: {formatMoney(item.total)} บาท
                          </div>

                          <div className={`text-xs mt-1 break-words ${subTextCls}`}>
                            หมายเหตุ: {item.payment.userNote || "-"}
                          </div>

                          {isRejected ? (
                            <div className="text-xs font-semibold text-rose-500 mt-0.5 break-words">
                              แอดมินแจ้ง: {item.payment.adminNote || "กรุณาตรวจสอบยอดโอน"}
                            </div>
                          ) : (
                            <div className={`text-xs mt-0.5 ${subTextCls}`}>
                              ส่งสลิปแล้ว
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setViewSlipModal({
                              buyerName: item.name,
                              amount: item.total,
                              status: item.payment.status,
                              userNote: item.payment.userNote,
                              adminNote: item.payment.adminNote,
                              slipUrl: slipImg,
                            })
                          }
                          className="w-12 h-14 rounded-xl border border-slate-500/30 overflow-hidden shrink-0 hover:scale-105 transition cursor-pointer"
                        >
                          <img
                            src={slipImg}
                            alt="slip"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      </div>

                      <div
                        className={`pt-2.5 border-t flex flex-wrap sm:flex-nowrap items-center gap-2 ${
                          isDark ? "border-slate-800" : "border-slate-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => updatePaymentStatus(item.id, "paid", "")}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Icon.Check className="w-3.5 h-3.5 shrink-0" />
                          <span>อนุมัติจ่ายแล้ว</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRejectModal({
                              buyerId: item.id,
                              buyerName: item.name,
                              note: item.payment.adminNote || "ยอดโอนไม่ครบ",
                            })
                          }
                          className={`py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer ${
                            isDark
                              ? "bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border-rose-800"
                              : "bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200"
                          }`}
                        >
                          <Icon.Refresh className="w-3.5 h-3.5 shrink-0" />
                          <span>ต้องแก้ไข</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* เส้นคั่นกลาง */}
          <div className="relative flex items-center justify-center">
            <div
              className={`w-full border-t border-dashed ${
                isDark ? "border-slate-800" : "border-slate-200"
              }`}
            />
            <span
              className={`px-3 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap mx-2 ${
                isDark
                  ? "bg-slate-800 border-slate-700 text-slate-400"
                  : "bg-slate-50 border-slate-200 text-slate-500"
              }`}
            >
              แยกส่วนรายการที่ยืนยันแล้วด้านล่าง
            </span>
            <div
              className={`w-full border-t border-dashed ${
                isDark ? "border-slate-800" : "border-slate-200"
              }`}
            />
          </div>

          {/* ส่วนที่ 2: ยืนยันแล้ว */}
          <div
            className={`rounded-2xl border p-3.5 sm:p-4 space-y-4 ${
              isDark
                ? "border-emerald-700/50 bg-emerald-950/15"
                : "border-emerald-300 bg-emerald-50/20"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isDark ? "border-emerald-800/40" : "border-emerald-200/70"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                <h3
                  className={`text-xs sm:text-base font-bold ${
                    isDark ? "text-emerald-300" : "text-emerald-950"
                  }`}
                >
                  2. สลิปที่ยืนยันแล้ว (อนุมัติจ่ายแล้ว)
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full border text-xs font-bold shrink-0 ${
                  isDark
                    ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                    : "bg-emerald-100 text-emerald-700 border-emerald-300"
                }`}
              >
                {approvedSlips.length} รายการ
              </span>
            </div>

            {approvedSlips.length === 0 ? (
              <div className={`py-6 text-center text-xs ${subTextCls}`}>
                ยังไม่มีรายการที่อนุมัติจ่ายแล้วในสัปดาห์นี้
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                {approvedSlips.map((item) => {
                  const slipImg = item.payment.slipUrl || DEFAULT_SLIP_SVG;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 shadow-2xs ${
                        isDark
                          ? "bg-slate-900 border-emerald-700/70"
                          : "bg-white border-emerald-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-sm font-bold ${headingCls}`}>
                              {item.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                isDark
                                  ? "bg-emerald-950 text-emerald-300"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              จ่ายแล้ว
                            </span>
                          </div>

                          <div className="text-xs sm:text-sm font-bold text-emerald-500 mt-1">
                            ยอดรวม: {formatMoney(item.total)} บาท
                          </div>

                          <div className={`text-xs mt-1 break-words ${subTextCls}`}>
                            หมายเหตุ: {item.payment.userNote || "-"}
                          </div>
                          <div className={`text-xs mt-0.5 ${subTextCls}`}>
                            อนุมัติแล้ว
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setViewSlipModal({
                              buyerName: item.name,
                              amount: item.total,
                              status: "paid",
                              userNote: item.payment.userNote,
                              adminNote: "",
                              slipUrl: slipImg,
                            })
                          }
                          className="w-12 h-14 rounded-xl border border-emerald-500/30 overflow-hidden shrink-0 hover:scale-105 transition cursor-pointer"
                        >
                          <img
                            src={slipImg}
                            alt="slip"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      </div>

                      <div
                        className={`pt-2.5 border-t flex items-center justify-between gap-2 ${
                          isDark ? "border-slate-800" : "border-slate-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setViewSlipModal({
                              buyerName: item.name,
                              amount: item.total,
                              status: "paid",
                              userNote: item.payment.userNote,
                              adminNote: "",
                              slipUrl: slipImg,
                            })
                          }
                          className={`py-1.5 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                            isDark
                              ? "bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-700"
                              : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          <Icon.Image className="w-3.5 h-3.5" />
                          <span>ดูสลิปที่ยืนยัน</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => updatePaymentStatus(item.id, "pending", "")}
                          className={`text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer ${
                            isDark
                              ? "text-slate-400 hover:text-rose-400"
                              : "text-slate-500 hover:text-rose-600"
                          }`}
                        >
                          <Icon.Refresh className="w-3.5 h-3.5" />
                          <span>ยกเลิกยืนยัน</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. ตารางค่าซื้อของรายสัปดาห์ */}
      <div className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}>
        <div
          className={`p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b ${
            isDark ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <div>
            <h2 className={`text-sm sm:text-lg font-bold ${headingCls}`}>
              ตารางค่าซื้อของ — {currentWeek.label} (จันทร์ – พฤหัสบดี)
            </h2>
            <p className={`text-xs ${subTextCls}`}>
              แก้ตัวเลขรายวันในตารางได้ทันที ยอดรวมและหน้าผู้ใช้จะอัปเดตอัตโนมัติ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon.Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารายชื่อผู้ซื้อ..."
                className={`w-full sm:w-56 pl-9 pr-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${
                isDark
                  ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200"
                  : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <Icon.Download className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>เทมเพลต Excel</span>
            </button>

            <button
              type="button"
              onClick={() => setBuyerModalOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
            >
              <Icon.UserPlus className="w-4 h-4 shrink-0" />
              <span>เพิ่มผู้ซื้อ</span>
            </button>
          </div>
        </div>

        {/* แถบอัปโหลด + โหมดเลื่อนลูกศร */}
        <div
          className={`p-3.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 border-b ${
            isDark ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <div
            onClick={() => excelInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleImportWeeklyCSV(f);
            }}
            className={`lg:col-span-7 border-2 border-dashed rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer transition ${
              isDark
                ? "border-emerald-700/70 bg-emerald-950/30 hover:bg-emerald-950/50"
                : "border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/80"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isDark
                    ? "bg-emerald-900/70 text-emerald-300"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <Icon.Upload className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className={`text-xs sm:text-sm font-bold ${headingCls}`}>
                  วางไฟล์ Excel ที่นี่ หรือคลิกเลือกไฟล์ (.xlsx, .xls, .csv)
                </div>
                <div className={`text-[11px] ${subTextCls}`}>
                  กรอกข้อมูลใน Excel แล้วบันทึกไฟล์ ลากมาวางเพื่อดึงเข้าตารางสัปดาห์นี้ทันที
                </div>
              </div>
            </div>

            <input
              ref={excelInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportWeeklyCSV(f);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              className={`w-full sm:w-auto px-3.5 py-1.5 rounded-xl border text-xs font-bold shadow-2xs shrink-0 cursor-pointer ${
                isDark
                  ? "bg-slate-800 border-slate-700 text-blue-400"
                  : "bg-white border-slate-200 text-blue-600"
              }`}
            >
              เลือกไฟล์
            </button>
          </div>

          <div
            className={`lg:col-span-5 rounded-2xl border p-3 sm:p-3.5 flex flex-col justify-between ${
              isDark
                ? "border-indigo-800/60 bg-indigo-950/30"
                : "border-indigo-200 bg-indigo-50/40"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`flex items-center gap-1.5 text-xs font-bold ${
                  isDark ? "text-indigo-300" : "text-indigo-900"
                }`}
              >
                <Icon.Keyboard className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>โหมดเลื่อนลูกศร ↑ ↓ ← → พร้อมใช้งาน</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${
                  isDark
                    ? "bg-slate-800 border-indigo-700 text-indigo-300"
                    : "bg-white border-indigo-200 text-indigo-600"
                }`}
              >
                แถว {activeCell.row + 1} • คอลัมน์ {activeCell.col + 1}
              </span>
            </div>
            <p className={`text-[11px] mt-1.5 ${subTextCls}`}>
              ใช้ปุ่ม ↑ ↓ ← → เลื่อนช่องกรอก • กด Enter ลงแถวถัดไป • พิมพ์ทับตัวเลขได้ทันที
            </p>
          </div>
        </div>

        {/* ตารางข้อมูล */}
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
                <th className="py-3 px-4 text-right">ยอดรวม</th>
                <th className="py-3 px-3 text-center">สถานะจ่าย</th>
                <th className="py-3 px-4 text-center">จัดการ</th>
              </tr>
            </thead>

            <tbody
              className={`divide-y text-xs sm:text-sm ${
                isDark ? "divide-slate-800" : "divide-slate-100"
              }`}
            >
              {filteredRows.map((row, rIdx) => {
                const st = row.payment.status;
                const hasSlip = st === "pending" || st === "paid" || st === "rejected";

                const statusBadgeStyle = {
                  unpaid: isDark
                    ? "bg-slate-800 text-slate-300 border-slate-700"
                    : "bg-slate-100 text-slate-600 border-slate-200",
                  pending: isDark
                    ? "bg-amber-950 text-amber-300 border-amber-700"
                    : "bg-amber-50 text-amber-700 border-amber-300",
                  paid: isDark
                    ? "bg-emerald-950 text-emerald-300 border-emerald-700"
                    : "bg-emerald-50 text-emerald-700 border-emerald-300",
                  rejected: isDark
                    ? "bg-rose-950 text-rose-300 border-rose-700"
                    : "bg-rose-50 text-rose-600 border-rose-300",
                }[st];

                return (
                  <tr
                    key={row.id}
                    className={`transition ${
                      isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50/70"
                    }`}
                  >
                    <td className={`py-3 px-4 font-semibold ${subTextCls}`}>
                      {row.seq}
                    </td>
                    <td className={`py-3 px-4 font-bold whitespace-nowrap ${headingCls}`}>
                      {row.name}
                    </td>

                    {DAYS.map((d, cIdx) => {
                      const isEditing =
                        editingCell?.buyerId === row.id &&
                        editingCell?.day === d.key;
                      const isFocused =
                        activeCell.row === rIdx && activeCell.col === cIdx;

                      return (
                        <td
                          key={d.key}
                          ref={(el) => {
                            cellRefs.current[`${rIdx}-${cIdx}`] = el;
                          }}
                          tabIndex={0}
                          onFocus={() => setActiveCell({ row: rIdx, col: cIdx })}
                          onClick={() => {
                            setActiveCell({ row: rIdx, col: cIdx });
                            setEditingCell({
                              buyerId: row.id,
                              day: d.key,
                              value: String(row[d.key] || ""),
                            });
                          }}
                          onKeyDown={(e) => handleCellKeyDown(e, rIdx, cIdx, row)}
                          className={`py-3 px-3 text-right font-semibold cursor-pointer outline-none transition whitespace-nowrap ${headingCls} ${
                            isFocused
                              ? isDark
                                ? "ring-2 ring-inset ring-blue-500 bg-blue-950/40"
                                : "ring-2 ring-inset ring-blue-500 bg-blue-50/40"
                              : isDark
                              ? "hover:bg-slate-800/70"
                              : "hover:bg-slate-100/70"
                          }`}
                        >
                          {isEditing ? (
                            <input
                              type="number"
                              step="0.01"
                              autoFocus
                              value={editingCell.value}
                              onChange={(e) =>
                                setEditingCell({
                                  ...editingCell,
                                  value: e.target.value,
                                })
                              }
                              onBlur={() =>
                                commitCellEdit(row.id, d.key, editingCell.value)
                              }
                              className={`w-20 px-2 py-1 text-right font-bold text-blue-500 border border-blue-500 rounded-lg focus:outline-none ${
                                isDark ? "bg-slate-900" : "bg-white"
                              }`}
                            />
                          ) : (
                            formatMoney(row[d.key])
                          )}
                        </td>
                      );
                    })}

                    <td
                      className={`py-3 px-4 text-right font-extrabold text-blue-500 whitespace-nowrap ${
                        isDark ? "bg-slate-800/30" : "bg-slate-50/40"
                      }`}
                    >
                      {formatMoney(row.total)}
                    </td>

                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <select
                        value={st}
                        onChange={(e) => {
                          const nextSt = e.target.value;
                          if (nextSt === "rejected") {
                            setRejectModal({
                              buyerId: row.id,
                              buyerName: row.name,
                              note: row.payment.adminNote || "ยอดโอนไม่ครบ",
                            });
                          } else {
                            updatePaymentStatus(row.id, nextSt, "");
                          }
                        }}
                        className={`px-2.5 py-1 rounded-full border text-xs font-bold focus:outline-none cursor-pointer ${statusBadgeStyle}`}
                      >
                        <option value="unpaid">ยังไม่จ่าย</option>
                        <option value="pending">รอตรวจสอบ</option>
                        <option value="paid">จ่ายแล้ว</option>
                        <option value="rejected">ต้องแก้ไข</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        {hasSlip && (
                          <button
                            type="button"
                            onClick={() =>
                              setViewSlipModal({
                                buyerName: row.name,
                                amount: row.total,
                                status: st,
                                userNote: row.payment.userNote,
                                adminNote: row.payment.adminNote,
                                slipUrl: row.payment.slipUrl || DEFAULT_SLIP_SVG,
                              })
                            }
                            className="text-indigo-400 hover:text-indigo-500 transition cursor-pointer"
                            title="ดูหลักฐานสลิป"
                          >
                            <Icon.Image className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setEditBuyerModal({ id: row.id, name: row.name })
                          }
                          className="text-slate-400 hover:text-blue-500 transition cursor-pointer"
                          title="แก้ไขชื่อผู้ซื้อ"
                        >
                          <Icon.Edit className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBuyer(row)}
                          className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                          title="ลบรายชื่อ"
                        >
                          <Icon.Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="bg-[#0f172a] text-white font-bold text-xs sm:text-sm">
                <td colSpan="2" className="py-3.5 px-4 whitespace-nowrap">
                  รวมยอดสุทธิ ({buyers.length} คน)
                </td>
                <td className="py-3.5 px-3 text-right whitespace-nowrap">{formatMoney(dayTotals.mon)}</td>
                <td className="py-3.5 px-3 text-right whitespace-nowrap">{formatMoney(dayTotals.tue)}</td>
                <td className="py-3.5 px-3 text-right whitespace-nowrap">{formatMoney(dayTotals.wed)}</td>
                <td className="py-3.5 px-3 text-right whitespace-nowrap">{formatMoney(dayTotals.thu)}</td>
                <td className="py-3.5 px-4 text-right text-amber-400 text-sm sm:text-base font-extrabold whitespace-nowrap">
                  {formatMoney(grandTotal)}
                </td>
                <td colSpan="2" className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">
                  บาท
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Modal เพิ่ม QR Code (อัปโหลดขึ้น R2) */}
      {qrModalOpen && (
        <div
          onClick={() => setQrModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddQr}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <h3 className={`font-bold text-sm sm:text-base ${headingCls}`}>
                เพิ่ม QR Code รับเงินใหม่
              </h3>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-3.5 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold mb-1">
                  ชื่อบัญชี / หัวข้อ QR *
                </label>
                <input
                  type="text"
                  required
                  value={newQr.title}
                  onChange={(e) => setNewQr({ ...newQr, title: e.target.value })}
                  placeholder="เช่น พร้อมเพย์กองกลางหลัก (Admin 1)"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  ชื่อเจ้าของบัญชี *
                </label>
                <input
                  type="text"
                  required
                  value={newQr.accountName}
                  onChange={(e) =>
                    setNewQr({ ...newQr, accountName: e.target.value })
                  }
                  placeholder="เช่น กองกลางค่าซื้อของประจำสัปดาห์"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  เบอร์พร้อมเพย์ / เลขที่บัญชี *
                </label>
                <input
                  type="text"
                  required
                  value={newQr.accountNo}
                  onChange={(e) =>
                    setNewQr({ ...newQr, accountNo: e.target.value })
                  }
                  placeholder="เช่น 089-123-4567"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  รูปภาพ QR Code (อัปโหลดขึ้น R2 หรือวางลิงก์)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newQr.qrImageUrl}
                    onChange={(e) =>
                      setNewQr({ ...newQr, qrImageUrl: e.target.value })
                    }
                    placeholder="https://... หรือกดเลือกรูป"
                    className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shrink-0">
                    <Icon.Upload className="w-4 h-4" />
                    <span>{isUploadingQr ? "กำลังอัปโหลด..." : "เลือกรูป"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingQr}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadQrImage(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                {qrUploadStatus && (
                  <p className="text-xs text-emerald-500 font-semibold mt-1">
                    {qrUploadStatus}
                  </p>
                )}
                {newQr.qrImageUrl && (
                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src={newQr.qrImageUrl}
                      alt="ตัวอย่าง QR Code"
                      className="h-24 w-24 object-contain rounded-xl border border-slate-500/30 bg-white p-1"
                    />
                  </div>
                )}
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
                onClick={() => setQrModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={isUploadingQr}
                className="px-5 py-2 rounded-xl bg-blue-600 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
              >
                บันทึก QR Code
              </button>
            </div>
          </form>
        </div>
      )}

      {rejectModal && (
        <div
          onClick={() => setRejectModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              await updatePaymentStatus(
                rejectModal.buyerId,
                "rejected",
                rejectModal.note
              );
              setRejectModal(null);
            }}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <h3 className="font-bold text-sm sm:text-base text-rose-500">
                แจ้งแก้ไขสลิป — {rejectModal.buyerName}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 space-y-3">
              <label className="block text-xs font-bold">
                ระบุสาเหตุที่ต้องแก้ไข (จะแสดงให้ผู้ใช้เห็น)
              </label>
              <input
                type="text"
                required
                value={rejectModal.note}
                onChange={(e) =>
                  setRejectModal({ ...rejectModal, note: e.target.value })
                }
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
              />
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
                onClick={() => setRejectModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                ยืนยันส่งแก้ไข
              </button>
            </div>
          </form>
        </div>
      )}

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
                  หลักฐานการโอน — {viewSlipModal.buyerName}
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
                alt="Slip Full"
                className="max-h-72 sm:max-h-80 rounded-xl border border-slate-500/30 shadow-sm object-contain bg-white"
              />
              {viewSlipModal.userNote && (
                <p className={`text-xs mt-3 text-center ${subTextCls}`}>
                  <strong>หมายเหตุผู้โอน:</strong> {viewSlipModal.userNote}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {weekModalOpen && (
        <div
          onClick={() => setWeekModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddWeek}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <h3 className={`font-bold text-sm sm:text-base ${headingCls}`}>
                เพิ่มรอบสัปดาห์ใหม่
              </h3>
              <button
                type="button"
                onClick={() => setWeekModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              <input
                type="text"
                required
                value={newWeekLabel}
                onChange={(e) => setNewWeekLabel(e.target.value)}
                placeholder="เช่น สัปดาห์ที่ 3 (16 – 19 พ.ย. 2569)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
              />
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
                onClick={() => setWeekModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                เพิ่มสัปดาห์
              </button>
            </div>
          </form>
        </div>
      )}

      {buyerModalOpen && (
        <div
          onClick={() => setBuyerModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddBuyer}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <h3 className={`font-bold text-sm sm:text-base ${headingCls}`}>
                เพิ่มรายชื่อผู้ซื้อใหม่
              </h3>
              <button
                type="button"
                onClick={() => setBuyerModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              <input
                type="text"
                required
                value={newBuyerName}
                onChange={(e) => setNewBuyerName(e.target.value)}
                placeholder="ชื่อ - นามสกุล ผู้ซื้อ"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
              />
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
                onClick={() => setBuyerModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                เพิ่มรายชื่อ
              </button>
            </div>
          </form>
        </div>
      )}

      {editBuyerModal && (
        <div
          onClick={() => setEditBuyerModal(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditBuyer}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${cardCls}`}
          >
            <div
              className={`px-4 sm:px-6 py-3.5 sm:py-4 border-b flex items-center justify-between ${
                isDark ? "border-slate-800" : "border-slate-100"
              }`}
            >
              <h3 className={`font-bold text-sm sm:text-base ${headingCls}`}>
                แก้ไขรายชื่อผู้ซื้อ
              </h3>
              <button
                type="button"
                onClick={() => setEditBuyerModal(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6">
              <input
                type="text"
                required
                value={editBuyerModal.name}
                onChange={(e) =>
                  setEditBuyerModal({ ...editBuyerModal, name: e.target.value })
                }
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputCls}`}
              />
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
                onClick={() => setEditBuyerModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-600/40 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                บันทึกการแก้ไข
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}