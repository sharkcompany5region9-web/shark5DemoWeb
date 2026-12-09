import { useState, useEffect, useRef } from "react";
import { exportPxWeeklyExcel } from "../../utils/exportPxExcel";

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
  ListPlus: ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M3 12h12M3 18h10M18 15v6M15 18h6" />
    </svg>
  ),
  Link: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
    </svg>
  ),
  UserPlus: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="9" cy="7" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2M19 8v6M16 11h6" />
    </svg>
  ),
  Table: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9h18M3 15h18M9 9v12" />
    </svg>
  ),
  FileSpreadsheet: ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 2v6h6M8 13h8M8 17h8M12 11v8" />
    </svg>
  ),
  Receipt: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 3h16v18l-3-2-2.5 2L12 19l-2.5 2L7 19l-3 2V3z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),
  PlusCircle: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M8 12h8" />
    </svg>
  ),
  Trash: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6h12z" />
    </svg>
  ),
  Calculator: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
    </svg>
  ),
};

const DAYS = [
  { key: "mon", label: "วันจันทร์", short: "จันทร์" },
  { key: "tue", label: "วันอังคาร", short: "อังคาร" },
  { key: "wed", label: "วันพุธ", short: "พุธ" },
  { key: "thu", label: "วันพฤหัสบดี", short: "พฤหัส" },
];

const CALC_KEYS = [
  { label: "C", type: "clear" },
  { label: "⌫", type: "backspace" },
  { label: "÷", value: "/", type: "op" },
  { label: "×", value: "*", type: "op" },
  { label: "7", value: "7", type: "num" },
  { label: "8", value: "8", type: "num" },
  { label: "9", value: "9", type: "num" },
  { label: "-", value: "-", type: "op" },
  { label: "4", value: "4", type: "num" },
  { label: "5", value: "5", type: "num" },
  { label: "6", value: "6", type: "num" },
  { label: "+", value: "+", type: "op" },
  { label: "1", value: "1", type: "num" },
  { label: "2", value: "2", type: "num" },
  { label: "3", value: "3", type: "num" },
  { label: "=", type: "equals", spanRow: true },
  { label: "0", value: "0", type: "num" },
  { label: "00", value: "00", type: "num" },
  { label: ".", value: ".", type: "num" },
];

const formatMoney = (num) =>
  Number(num || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const evaluateMathExpr = (rawExpr = "") => {
  const cleaned = String(rawExpr)
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/,/g, "")
    .trim();

  if (!cleaned) return { ok: false, value: null };
  if (!/^[0-9+\-*/().\s]+$/.test(cleaned)) {
    return { ok: false, value: null };
  }

  const trimmedEnd = cleaned.replace(/[+\-*/.]+$/, "");
  if (!trimmedEnd) return { ok: false, value: null };

  try {
    const result = Function(`"use strict"; return (${trimmedEnd});`)();
    if (typeof result !== "number" || !Number.isFinite(result)) {
      return { ok: false, value: null };
    }
    const rounded = Math.round(result * 100) / 100;
    return { ok: true, value: rounded };
  } catch {
    return { ok: false, value: null };
  }
};

const formatCalcNumber = (num) => {
  if (typeof num !== "number" || !Number.isFinite(num)) return "";
  return String(Math.round(num * 100) / 100);
};

const getNowTimeStr = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
};

const getShortTimeStr = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
};

export default function DailyExpenseForm({
  onViewSummary,
  syncTrigger = 0,
  isDark = false,
}) {
  const [weeks, setWeeks] = useState([]);
  const [selectedWeekId, setSelectedWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(() => getNowTimeStr());

  const [selectedBuyerId, setSelectedBuyerId] = useState(null);
  const [seqInput, setSeqInput] = useState("");
  const [selectedDay, setSelectedDay] = useState("mon");
  const [amountInput, setAmountInput] = useState("");
  const [calcOpen, setCalcOpen] = useState(true);
  const [calcError, setCalcError] = useState("");
  const [noteInput, setNoteInput] = useState("");

  const [weekModalOpen, setWeekModalOpen] = useState(false);
  const [newWeekLabel, setNewWeekLabel] = useState("");

  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [newBuyerName, setNewBuyerName] = useState("");

  const fileInputRef = useRef(null);
  const amountInputRef = useRef(null);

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

  const fetchPxData = async () => {
    try {
      const res = await fetch("/api/px/data");
      if (!res.ok) throw new Error("โหลดข้อมูลไม่สำเร็จ");

      const data = await res.json();
      const loadedWeeks = Array.isArray(data.weeks) ? data.weeks : [];
      const loadedBuyers = Array.isArray(data.buyers) ? data.buyers : [];
      const loadedTxs = Array.isArray(data.transactions) ? data.transactions : [];

      setWeeks(loadedWeeks);
      setBuyers(loadedBuyers);
      setTransactions(loadedTxs);
      setLastUpdated(getNowTimeStr());

      setSelectedWeekId((prev) => {
        if (prev && loadedWeeks.some((w) => w.id === prev)) return prev;
        return loadedWeeks[0]?.id ?? null;
      });

      setSelectedBuyerId((prev) => {
        const existing = loadedBuyers.find((b) => b.id === prev);
        if (existing) {
          setSeqInput(String(existing.seq));
          return existing.id;
        }
        const first = loadedBuyers[0];
        if (first) {
          setSeqInput(String(first.seq));
          return first.id;
        }
        return null;
      });
    } catch (err) {
      console.error("Error loading PX data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPxData();
  }, [syncTrigger]);

  const currentWeek =
    weeks.find((w) => w.id === selectedWeekId) ||
    weeks[0] || { id: null, label: "-" };
  const currentBuyer =
    buyers.find((b) => b.id === selectedBuyerId) || buyers[0] || null;

  const selectBuyerById = (buyerId) => {
    const found = buyers.find((b) => b.id === Number(buyerId));
    if (found) {
      setSelectedBuyerId(found.id);
      setSeqInput(String(found.seq));
    }
  };

  const handleSeqChange = (e) => {
    const val = e.target.value;
    setSeqInput(val);
    const num = parseInt(val, 10);
    if (!Number.isNaN(num)) {
      const found = buyers.find((b) => b.seq === num);
      if (found) setSelectedBuyerId(found.id);
    }
  };

  const handleSeqKeyDown = (e) => {
    if (!buyers.length) return;
    const currentIndex = buyers.findIndex((b) => b.id === selectedBuyerId);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = (currentIndex + 1) % buyers.length;
      selectBuyerById(buyers[nextIdx].id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIdx = (currentIndex - 1 + buyers.length) % buyers.length;
      selectBuyerById(buyers[prevIdx].id);
    }
  };

  const handleCalculateEquals = () => {
    const res = evaluateMathExpr(amountInput);
    if (!res.ok || res.value === null) {
      setCalcError("รูปแบบตัวเลขไม่ถูกต้อง");
      return null;
    }
    const formattedVal = formatCalcNumber(res.value);
    setAmountInput(formattedVal);
    setCalcError("");
    return res.value;
  };

  const handleCalcKeyPress = (keyObj) => {
    setCalcError("");
    if (keyObj.type === "clear") {
      setAmountInput("");
      return;
    }
    if (keyObj.type === "backspace") {
      setAmountInput((prev) => String(prev).slice(0, -1));
      return;
    }
    if (keyObj.type === "equals") {
      handleCalculateEquals();
      return;
    }
    if (keyObj.type === "op") {
      setAmountInput((prev) => {
        const s = String(prev).trim();
        if (!s) return keyObj.value === "-" ? "-" : "";
        if (/[+\-*/]$/.test(s)) {
          return s.slice(0, -1) + keyObj.value;
        }
        return s + keyObj.value;
      });
      return;
    }
    setAmountInput((prev) => String(prev) + keyObj.value);
  };

  const handleAmountInputKeyDown = (e) => {
    if (e.key === "Enter" && /[+\-*/×÷]/.test(amountInput)) {
      e.preventDefault();
      handleCalculateEquals();
    }
  };

  const previewCalc = /[+\-*/×÷]/.test(amountInput)
    ? evaluateMathExpr(amountInput)
    : { ok: false, value: null };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    let numericAmount = parseFloat(amountInput);

    if (/[+\-*/×÷]/.test(amountInput)) {
      const calcRes = evaluateMathExpr(amountInput);
      if (!calcRes.ok || calcRes.value === null) {
        setCalcError("กรุณากด = เพื่อคำนวณยอดเงินให้ถูกต้องก่อนบันทึก");
        return;
      }
      numericAmount = calcRes.value;
      setAmountInput(formatCalcNumber(calcRes.value));
    }

    if (
      !selectedWeekId ||
      !currentBuyer ||
      Number.isNaN(numericAmount) ||
      numericAmount <= 0
    ) {
      alert("กรุณาเลือกสัปดาห์ ผู้ซื้อ และระบุยอดเงินให้ถูกต้อง (มากกว่า 0 บาท)");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/px/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_id: selectedWeekId,
          buyer_id: currentBuyer.id,
          day: selectedDay,
          amount: numericAmount,
          note: noteInput.trim() || "รายการซื้อของ",
          time: getShortTimeStr(),
          created_by: getCurrentUsername(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "บันทึกรายการซื้อไม่สำเร็จ");
        return;
      }

      if (data.transaction) {
        setTransactions((prev) => [...prev, data.transaction]);
      } else {
        await fetchPxData();
      }

      setAmountInput("");
      setCalcError("");
      setNoteInput("");
      setLastUpdated(getNowTimeStr());
      amountInputRef.current?.focus();
    } catch (err) {
      console.error(err);
      alert("เชื่อมต่อฐานข้อมูลไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTransaction = async (txId) => {
    if (!window.confirm("ต้องการลบรายการซื้อครั้งนี้ใช่หรือไม่?")) return;

    try {
      const res = await fetch(`/api/px/transactions?id=${txId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("ลบรายการไม่สำเร็จ");
        return;
      }
      setTransactions((prev) => prev.filter((t) => t.id !== txId));
      setLastUpdated(getNowTimeStr());
    } catch (err) {
      console.error(err);
      alert("เชื่อมต่อฐานข้อมูลไม่สำเร็จ");
    }
  };

  const handleAddWeek = async (e) => {
    e.preventDefault();
    if (!newWeekLabel.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/px/weeks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newWeekLabel.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "เพิ่มรอบสัปดาห์ไม่สำเร็จ");
        return;
      }

      await fetchPxData();
      if (data.week?.id) setSelectedWeekId(data.week.id);
      setNewWeekLabel("");
      setWeekModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddBuyer = async (e) => {
    e.preventDefault();
    if (!newBuyerName.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/px/buyers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newBuyerName.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "เพิ่มรายชื่อผู้ซื้อไม่สำเร็จ");
        return;
      }

      await fetchPxData();
      if (data.buyer) {
        setSelectedBuyerId(data.buyer.id);
        setSeqInput(String(data.buyer.seq));
      }
      setNewBuyerName("");
      setBuyerModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportExcel = async () => {
    await exportPxWeeklyExcel({
      weekLabel: currentWeek.label,
      buyers,
      transactions,
      selectedWeekId,
      filePrefix: "ยอดซื้อรายวัน",
    });
  };

  const handleDownloadTemplate = () => {
    const sample = [
      "ชื่อผู้ซื้อ,วัน(จันทร์/อังคาร/พุธ/พฤหัสบดี),ยอดเงิน,รายละเอียด",
      "นภาวรรณ ศรีสุข,วันจันทร์,250,ซื้อของสดรอบเช้า",
      "นภาวรรณ ศรีสุข,วันจันทร์,200,เครื่องดื่มและผลไม้",
      "อานนท์ วัฒนากูล,วันอังคาร,410,เบิกของใช้",
    ].join("\n");

    const blob = new Blob(["\uFEFF" + sample], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "เทมเพลต_บันทึกรายการซื้อรายครั้ง.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (file) => {
    if (!file || !selectedWeekId) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const text = String(ev.target?.result || "");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length <= 1) return;

      const dayMap = {
        จันทร์: "mon",
        วันจันทร์: "mon",
        mon: "mon",
        อังคาร: "tue",
        วันอังคาร: "tue",
        tue: "tue",
        พุธ: "wed",
        วันพุธ: "wed",
        wed: "wed",
        พฤหัสบดี: "thu",
        วันพฤหัสบดี: "thu",
        thu: "thu",
      };

      const itemsToImport = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i]
          .split(",")
          .map((c) => c.replace(/^"|"$/g, "").trim());
        if (cols.length < 3) continue;
        const [rawName, rawDay, rawAmount, rawNote] = cols;
        const dayKey = dayMap[rawDay.toLowerCase()] || dayMap[rawDay];
        const amount = parseFloat(rawAmount);
        if (!rawName || !dayKey || Number.isNaN(amount) || amount <= 0) continue;

        itemsToImport.push({
          buyerName: rawName,
          day: dayKey,
          amount,
          note: rawNote || "นำเข้าจากไฟล์",
          time: getShortTimeStr(),
        });
      }

      if (itemsToImport.length === 0) {
        alert("ไม่สามารถอ่านข้อมูลได้ กรุณาใช้ไฟล์ตามรูปแบบเทมเพลต (.csv)");
        return;
      }

      setIsSaving(true);
      try {
        const res = await fetch("/api/px/transactions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            week_id: selectedWeekId,
            items: itemsToImport,
            created_by: getCurrentUsername(),
          }),
        });
        const data = await res.json();
        if (res.ok) {
          await fetchPxData();
          alert(`นำเข้าข้อมูลลงฐานข้อมูลสำเร็จจำนวน ${data.insertedCount} รายการ`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSaving(false);
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const selectedBuyerWeekTxs = transactions.filter(
    (t) => t.weekId === selectedWeekId && t.buyerId === currentBuyer?.id
  );
  const selectedBuyerTotal = selectedBuyerWeekTxs.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse w-full overflow-x-hidden">
        <div className={`h-16 rounded-2xl border ${cardCls}`} />
        <div className={`h-24 rounded-2xl border ${cardCls}`} />
        <div className={`h-80 rounded-2xl border ${cardCls}`} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 w-full max-w-full overflow-x-hidden">
      {/* 1. แถบเลือกสัปดาห์ */}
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
                {weeks.length === 0 && <option value="">ยังไม่มีรอบสัปดาห์</option>}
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
            <span>ซิงก์ล่าสุด:</span>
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
              onClick={fetchPxData}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                isDark
                  ? "text-blue-400 hover:bg-slate-800"
                  : "text-blue-600 hover:bg-blue-50"
              }`}
            >
              <Icon.Refresh className="w-3.5 h-3.5" />
              <span>รีเฟรช</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. การ์ดหัวข้อหน้าบันทึกยอด */}
      <div
        className={`rounded-2xl border shadow-xs p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${cardCls}`}
      >
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
            <Icon.ListPlus className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold mb-1 ${
                isDark
                  ? "bg-blue-950 text-blue-300"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              <Icon.Link className="w-3 h-3 shrink-0" />
              <span>เชื่อมต่อฐานข้อมูล PostgreSQL แบบเรียลไทม์</span>
            </span>
            <h2 className={`text-base sm:text-xl font-bold break-words ${headingCls}`}>
              บันทึกยอดค่าซื้อของรายวัน — {currentWeek.label} (จันทร์ – พฤหัสบดี)
            </h2>
            <p className={`text-xs sm:text-sm mt-0.5 ${subTextCls}`}>
              สามารถเพิ่มรายการซื้อได้{" "}
              <strong className={isDark ? "text-slate-200" : "text-slate-700"}>
                หลายครั้งต่อวัน
              </strong>{" "}
              ระบบจะนับจำนวนครั้งและรวมยอดแต่ละวันให้อัตโนมัติ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setBuyerModalOpen(true)}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              isDark
                ? "bg-slate-800 hover:bg-slate-700 text-slate-200"
                : "bg-slate-100 hover:bg-slate-200/80 text-slate-800"
            }`}
          >
            <Icon.UserPlus className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="truncate">เพิ่มผู้ซื้อใหม่</span>
          </button>

          <button
            type="button"
            onClick={() => onViewSummary && onViewSummary()}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer ${
              isDark
                ? "bg-blue-600 hover:bg-blue-500 text-white"
                : "bg-slate-900 hover:bg-slate-800 text-white"
            }`}
          >
            <Icon.Table className="w-4 h-4 text-slate-300 shrink-0" />
            <span className="truncate">ดูตารางรวมยอด</span>
          </button>
        </div>
      </div>

      {/* 3. แถบนำเข้าไฟล์ Excel / CSV */}
      <div
        className={`rounded-2xl border shadow-xs p-3.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-center transition-colors ${cardCls}`}
      >
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFileUpload(file);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`lg:col-span-8 border-2 border-dashed rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition ${
            isDark
              ? "border-emerald-700/70 bg-emerald-950/30 hover:bg-emerald-950/50"
              : "border-emerald-300 bg-emerald-50/40 hover:bg-emerald-50/80"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Icon.FileSpreadsheet className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className={`text-xs sm:text-sm font-bold ${headingCls}`}>
                ลากไฟล์ Excel/CSV มาวางที่นี่ หรือคลิกเลือกไฟล์ (.csv)
              </div>
              <div className={`text-[11px] sm:text-xs mt-0.5 ${subTextCls}`}>
                นำเข้าข้อมูลแบบ <strong>รายครั้ง</strong> (ชื่อ + วัน + ยอดเงิน) บันทึกลงฐานข้อมูลทันที
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            className={`w-full sm:w-auto px-4 py-2 rounded-xl border text-xs font-bold shadow-2xs shrink-0 transition cursor-pointer ${
              isDark
                ? "bg-slate-800 border-emerald-700 text-emerald-300 hover:bg-slate-700"
                : "bg-white border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            เลือกไฟล์ Excel
          </button>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center text-center">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className={`w-full py-2.5 sm:py-3 px-4 rounded-2xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
              isDark
                ? "bg-emerald-950/50 hover:bg-emerald-900/60 border-emerald-700/60 text-emerald-300"
                : "bg-emerald-50/70 hover:bg-emerald-100/80 border-emerald-200 text-emerald-700"
            }`}
          >
            <Icon.Download className="w-4 h-4 shrink-0" />
            <span>ดาวน์โหลดเทมเพลต Excel รายครั้ง</span>
          </button>
          <span className={`text-[11px] mt-1.5 ${subTextCls}`}>
            รองรับการซื้อซ้ำหลายครั้งต่อวันในไฟล์เดียว
          </span>
        </div>
      </div>

      {/* 4. ส่วนกรอกรายการซื้อ (ซ้าย) และ รายละเอียดผู้ซื้อที่เลือก (ขวา) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        <form
          onSubmit={handleAddTransaction}
          className={`lg:col-span-5 rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}
        >
          <div
            className={`flex items-center gap-3 pb-3 border-b ${
              isDark ? "border-slate-800" : "border-slate-100"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Icon.Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className={`text-sm sm:text-base font-bold ${headingCls}`}>
                เพิ่มรายการซื้อของ (ครั้งใหม่)
              </h3>
              <p className={`text-xs ${subTextCls}`}>
                เลือกผู้ซื้อ วัน และระบุจำนวนเงินของครั้งนั้น
              </p>
            </div>
          </div>

          <div>
            <label
              className={`block text-xs font-bold mb-1.5 ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              1. เลือกรายชื่อผู้ซื้อ (เลือกจากลำดับ หรือ ชื่อ){" "}
              <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <div className="relative w-20 sm:w-24 shrink-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                  #
                </span>
                <input
                  type="number"
                  min="1"
                  value={seqInput}
                  onChange={handleSeqChange}
                  onKeyDown={handleSeqKeyDown}
                  className={`w-full pl-6 pr-2 py-2.5 rounded-xl border-2 border-blue-500/70 text-center font-bold text-blue-500 text-sm focus:outline-none focus:border-blue-500 ${
                    isDark ? "bg-slate-800" : "bg-white"
                  }`}
                />
              </div>

              <select
                value={selectedBuyerId || ""}
                onChange={(e) => selectBuyerById(e.target.value)}
                className={`min-w-0 flex-1 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer ${inputCls}`}
              >
                {buyers.length === 0 && <option value="">ยังไม่มีรายชื่อผู้ซื้อ</option>}
                {buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.seq}. {b.name}
                  </option>
                ))}
              </select>
            </div>
            <p className={`text-[11px] mt-1.5 ${subTextCls}`}>
              พิมพ์เลขลำดับ หรือกดลูกศร ↓ เพื่อเลื่อนถัดไป (1→2) และ ↑ เพื่อย้อนกลับ (2→1)
            </p>
          </div>

          <div>
            <label
              className={`block text-xs font-bold mb-1.5 ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              2. เลือกวันในสัปดาห์ (จ.-พฤ.) <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DAYS.map((d) => {
                const isActive = selectedDay === d.key;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setSelectedDay(d.key)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                        : isDark
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
                        : "bg-slate-100/80 hover:bg-slate-200/70 text-slate-600"
                    }`}
                  >
                    <span className="sm:hidden">{d.short}</span>
                    <span className="hidden sm:inline">{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <label
                  className={`block text-xs font-bold ${
                    isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  3. ยอดเงินครั้งนี้ (บาท) <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setCalcOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    calcOpen
                      ? "bg-blue-600/15 text-blue-400"
                      : isDark
                      ? "bg-slate-800 text-slate-400 hover:text-slate-200"
                      : "bg-slate-100 text-slate-600 hover:text-slate-800"
                  }`}
                >
                  <Icon.Calculator className="w-3 h-3" />
                  <span>{calcOpen ? "ซ่อนแป้นคิดเลข" : "แป้นคิดเลข"}</span>
                </button>
              </div>

              <input
                ref={amountInputRef}
                type="text"
                inputMode="decimal"
                required
                value={amountInput}
                onChange={(e) => {
                  setCalcError("");
                  setAmountInput(e.target.value);
                }}
                onKeyDown={handleAmountInputKeyDown}
                placeholder="0.00 หรือ 10+10+10"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-right font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
              />

              {previewCalc.ok && previewCalc.value !== null && (
                <div className="mt-1 flex items-center justify-between text-[11px] text-sky-400 font-semibold">
                  <span>ผลลัพธ์เมื่อกด =</span>
                  <button
                    type="button"
                    onClick={handleCalculateEquals}
                    className="underline font-bold cursor-pointer"
                  >
                    = {formatMoney(previewCalc.value)}
                  </button>
                </div>
              )}
              {calcError && (
                <div className="mt-1 text-[11px] font-semibold text-rose-500">
                  {calcError}
                </div>
              )}
            </div>

            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                รายละเอียด / ร้านค้า (ถ้ามี)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="เช่น ซื้อรอบเช้า, น้ำดื่ม"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
              />
            </div>
          </div>

          {/* แป้นกดเครื่องคิดเลข */}
          {calcOpen && (
            <div
              className={`rounded-2xl border p-2.5 sm:p-3 space-y-2 transition-colors ${
                isDark
                  ? "bg-slate-800/60 border-slate-700/80"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between px-1">
                <span className={`text-[11px] font-semibold ${subTextCls}`}>
                  แป้นเครื่องคิดเลข (พิมพ์เช่น 10+10+10 แล้วกด = จะได้ 30)
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {CALC_KEYS.map((k) => {
                  const isOp = k.type === "op";
                  const isClear = k.type === "clear" || k.type === "backspace";
                  const isEquals = k.type === "equals";

                  return (
                    <button
                      key={k.label}
                      type="button"
                      onClick={() => handleCalcKeyPress(k)}
                      className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 cursor-pointer flex items-center justify-center ${
                        isEquals
                          ? "row-span-2 bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/25"
                          : isOp
                          ? isDark
                            ? "bg-blue-950/90 hover:bg-blue-900 text-blue-300 border border-blue-800/60"
                            : "bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200"
                          : isClear
                          ? isDark
                            ? "bg-rose-950/70 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60"
                            : "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                          : isDark
                          ? "bg-slate-900 hover:bg-slate-700 text-slate-100 border border-slate-700/80"
                          : "bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs"
                      }`}
                    >
                      {k.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 active:scale-[0.99] text-white text-sm font-bold shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Icon.PlusCircle className="w-4 h-4 shrink-0" />
            <span>
              {isSaving ? "กำลังบันทึกลงฐานข้อมูล..." : "บันทึกรายการซื้อครั้งนี้"}
            </span>
          </button>
        </form>

        {/* คอลัมน์ขวา */}
        <div
          className={`lg:col-span-7 rounded-2xl border shadow-xs p-3.5 sm:p-5 space-y-4 transition-colors ${cardCls}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h3 className={`text-sm sm:text-lg font-bold truncate ${headingCls}`}>
                {currentBuyer
                  ? `ลำดับ #${currentBuyer.seq} — ${currentBuyer.name}`
                  : "กรุณาเพิ่มรายชื่อผู้ซื้อ"}
              </h3>
              <p className={`text-xs ${subTextCls}`}>
                แสดงจำนวนครั้งที่ซื้อและยอดเงินแต่ละครั้ง (ลบหรือเพิ่มได้ทันที)
              </p>
            </div>

            <div className="self-start sm:self-auto px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-blue-600 text-white text-xs sm:text-sm font-bold shadow-sm whitespace-nowrap">
              รวมทั้งสัปดาห์ {formatMoney(selectedBuyerTotal)} บาท
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {DAYS.map((d) => {
              const dayTxs = selectedBuyerWeekTxs.filter((t) => t.day === d.key);
              const daySum = dayTxs.reduce((s, t) => s + t.amount, 0);
              const isSelectedDay = selectedDay === d.key;

              return (
                <div
                  key={d.key}
                  onClick={() => setSelectedDay(d.key)}
                  className={`p-3 rounded-2xl border transition cursor-pointer ${
                    isSelectedDay
                      ? isDark
                        ? "border-blue-500 bg-blue-950/40"
                        : "border-blue-400 bg-blue-50/40 shadow-2xs"
                      : isDark
                      ? "border-slate-800 bg-slate-800/40 hover:border-slate-700"
                      : "border-slate-200/80 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-xs font-semibold truncate ${subTextCls}`}>
                      <span className="sm:hidden">{d.short}</span>
                      <span className="hidden sm:inline">{d.label}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        dayTxs.length > 0
                          ? "bg-blue-600 text-white"
                          : isDark
                          ? "bg-slate-800 text-slate-500"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {dayTxs.length} ครั้ง
                    </span>
                  </div>
                  <div className="mt-2 truncate">
                    <span className={`text-sm sm:text-base font-extrabold ${headingCls}`}>
                      {formatMoney(daySum)}
                    </span>{" "}
                    <span className={`text-[11px] ${subTextCls}`}>บาท</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-0.5">
            {DAYS.map((d) => {
              const dayTxs = selectedBuyerWeekTxs.filter((t) => t.day === d.key);
              if (dayTxs.length === 0) return null;
              const daySum = dayTxs.reduce((s, t) => s + t.amount, 0);

              return (
                <div
                  key={d.key}
                  className={`rounded-2xl border p-3 sm:p-3.5 space-y-2.5 ${
                    isDark
                      ? "border-slate-800 bg-slate-800/40"
                      : "border-slate-200/90 bg-slate-50/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs sm:text-sm font-bold ${headingCls}`}>
                        {d.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isDark
                            ? "bg-blue-950 text-blue-300"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        ซื้อ {dayTxs.length} ครั้ง
                      </span>
                    </div>
                    <span className={`text-xs sm:text-sm font-extrabold ${headingCls}`}>
                      รวม {formatMoney(daySum)} บาท
                    </span>
                  </div>

                  <div className="space-y-2">
                    {dayTxs.map((tx, idx) => (
                      <div
                        key={tx.id}
                        className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                          isDark
                            ? "bg-slate-900 border-slate-800"
                            : "bg-white border-slate-200/70"
                        }`}
                      >
                        <div className="text-xs sm:text-sm min-w-0">
                          <span className={`font-bold ${headingCls}`}>
                            ครั้งที่ {idx + 1}:
                          </span>{" "}
                          <span className={`break-words ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                            {tx.note}
                          </span>
                          {tx.time && (
                            <span className="text-slate-400 text-xs ml-1.5">
                              ({tx.time})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className={`text-xs sm:text-sm font-bold whitespace-nowrap ${headingCls}`}>
                            {formatMoney(tx.amount)} บ.
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteTransaction(tx.id)}
                            className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                            title="ลบรายการนี้"
                          >
                            <Icon.Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {selectedBuyerWeekTxs.length === 0 && (
              <div
                className={`text-center py-8 text-xs sm:text-sm border border-dashed rounded-2xl ${
                  isDark
                    ? "border-slate-800 text-slate-500"
                    : "border-slate-200 text-slate-400"
                }`}
              >
                ยังไม่มีรายการซื้อของ {currentBuyer?.name || ""} ในสัปดาห์นี้
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. ตารางภาพรวมจำนวนครั้งและยอดซื้อทุกคน */}
      <div
        className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${cardCls}`}
      >
        <div
          className={`p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b ${
            isDark ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <div>
            <h3 className={`text-sm sm:text-lg font-bold ${headingCls}`}>
              ภาพรวมจำนวนครั้งและยอดซื้อทุกคนในสัปดาห์นี้
            </h3>
            <p className={`text-xs ${subTextCls}`}>
              คลิกที่ช่องวันของแต่ละคนเพื่อเลือกกรอกเพิ่มหรือดูรายการย่อยทันที
            </p>
          </div>

          <span
            className={`self-start sm:self-auto px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold ${
              isDark
                ? "bg-blue-950 text-blue-300"
                : "bg-blue-50 text-blue-600"
            }`}
          >
            ซิงก์ตรงกับฐานข้อมูล PostgreSQL
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr
                className={`border-b text-xs font-bold ${
                  isDark
                    ? "bg-slate-800/60 border-slate-800 text-slate-400"
                    : "bg-slate-50/80 border-slate-200/80 text-slate-500"
                }`}
              >
                <th className="py-3 px-4 w-16">ลำดับ</th>
                <th className="py-3 px-4">รายชื่อผู้ซื้อ</th>
                <th className="py-3 px-3 text-right">วันจันทร์</th>
                <th className="py-3 px-3 text-right">วันอังคาร</th>
                <th className="py-3 px-3 text-right">วันพุธ</th>
                <th className="py-3 px-3 text-right">วันพฤหัสบดี</th>
                <th className="py-3 px-4 text-right">ยอดรวมสุทธิ</th>
              </tr>
            </thead>
            <tbody
              className={`divide-y text-xs sm:text-sm ${
                isDark ? "divide-slate-800" : "divide-slate-100"
              }`}
            >
              {buyers.length === 0 ? (
                <tr>
                  <td colSpan="7" className={`py-8 text-center text-xs ${subTextCls}`}>
                    ยังไม่มีรายชื่อผู้ซื้อในฐานข้อมูล
                  </td>
                </tr>
              ) : (
                buyers.map((buyer) => {
                  const buyerTxs = transactions.filter(
                    (t) => t.weekId === selectedWeekId && t.buyerId === buyer.id
                  );
                  const isSelectedRow = buyer.id === selectedBuyerId;

                  const dayStats = DAYS.reduce((acc, d) => {
                    const list = buyerTxs.filter((t) => t.day === d.key);
                    acc[d.key] = {
                      count: list.length,
                      sum: list.reduce((s, t) => s + t.amount, 0),
                    };
                    return acc;
                  }, {});

                  const totalWeek = Object.values(dayStats).reduce(
                    (s, item) => s + item.sum,
                    0
                  );

                  return (
                    <tr
                      key={buyer.id}
                      className={`transition ${
                        isSelectedRow
                          ? isDark
                            ? "bg-blue-950/30"
                            : "bg-blue-50/35"
                          : isDark
                          ? "hover:bg-slate-800/50"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className={`py-3.5 px-4 font-semibold ${subTextCls}`}>
                        {buyer.seq}
                      </td>
                      <td
                        onClick={() => selectBuyerById(buyer.id)}
                        className={`py-3.5 px-4 font-bold cursor-pointer whitespace-nowrap ${
                          isDark
                            ? "text-slate-100 hover:text-blue-400"
                            : "text-slate-800 hover:text-blue-600"
                        }`}
                      >
                        {buyer.name}
                      </td>

                      {DAYS.map((d) => {
                        const stat = dayStats[d.key];
                        return (
                          <td
                            key={d.key}
                            onClick={() => {
                              selectBuyerById(buyer.id);
                              setSelectedDay(d.key);
                              amountInputRef.current?.focus();
                            }}
                            className={`py-3.5 px-3 text-right cursor-pointer transition whitespace-nowrap ${
                              isDark
                                ? "hover:bg-blue-950/50"
                                : "hover:bg-blue-50/70"
                            }`}
                          >
                            <div className={`font-bold ${headingCls}`}>
                              {formatMoney(stat.sum)}
                            </div>
                            <div
                              className={`text-[11px] font-semibold ${
                                stat.count > 0
                                  ? "text-blue-500"
                                  : "text-slate-400"
                              }`}
                            >
                              {stat.count} ครั้ง
                            </div>
                          </td>
                        );
                      })}

                      <td
                        className={`py-3.5 px-4 text-right font-extrabold text-blue-500 whitespace-nowrap ${
                          isDark ? "bg-slate-800/30" : "bg-slate-50/40"
                        }`}
                      >
                        {formatMoney(totalWeek)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal เพิ่มสัปดาห์ */}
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
            <div className="p-4 sm:p-6 space-y-3">
              <label className="block text-xs font-bold">
                ชื่อรอบสัปดาห์ (จ.-พฤ.)
              </label>
              <input
                type="text"
                required
                value={newWeekLabel}
                onChange={(e) => setNewWeekLabel(e.target.value)}
                placeholder="เช่น สัปดาห์ที่ 3 (16 – 19 พ.ย. 2569)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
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
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                เพิ่มสัปดาห์
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal เพิ่มผู้ซื้อ */}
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
            <div className="p-4 sm:p-6 space-y-3">
              <label className="block text-xs font-bold">
                ชื่อ - นามสกุล ผู้ซื้อ
              </label>
              <input
                type="text"
                required
                value={newBuyerName}
                onChange={(e) => setNewBuyerName(e.target.value)}
                placeholder="เช่น ส.ต.ต. สมชาย ใจดี"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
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
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                เพิ่มรายชื่อ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}