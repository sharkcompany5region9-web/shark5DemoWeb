import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Plus,
  Download,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  UserPlus,
  Table2,
  FileSpreadsheet,
  Wallet,
  Calculator,
  Delete,
  Trash2,
  Clock,
  X,
  CheckCircle2,
} from 'lucide-react';

const DAYS = [
  { key: 'mon', label: 'วันจันทร์', short: 'จันทร์' },
  { key: 'tue', label: 'วันอังคาร', short: 'อังคาร' },
  { key: 'wed', label: 'วันพุธ', short: 'พุธ' },
  { key: 'thu', label: 'วันพฤหัสบดี', short: 'พฤหัสฯ' },
];

const KEYPAD_ROWS = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
];

function formatMoney(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function evaluateAmountFormula(rawText) {
  const cleaned = String(rawText || '')
    .replace(/,/g, '')
    .replace(/[^0-9+\-*/(). ]/g, '')
    .trim();
  if (!cleaned) return null;
  try {
    const result = Function(`"use strict"; return (${cleaned});`)();
    if (typeof result === 'number' && Number.isFinite(result) && result >= 0) {
      return Number(result.toFixed(2));
    }
    return null;
  } catch {
    return null;
  }
}

const KeypadButton = React.memo(function KeypadButton({
  children,
  title,
  onPress,
  className = '',
}) {
  return (
    <button
      type="button"
      title={title}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onPress();
        }
      }}
      className={`select-none touch-manipulation transition-transform duration-75 active:scale-95 cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
});

const PxKeypad = React.memo(function PxKeypad({
  darkMode,
  onAppend,
  onBackspace,
  onClear,
  onClose,
}) {
  const containerClass = darkMode
    ? 'border-slate-600 bg-slate-900 shadow-lg ring-1 ring-slate-700'
    : 'border-blue-200 bg-slate-200/90 shadow-inner ring-1 ring-slate-300/80';

  const keyClass = darkMode
    ? 'border border-slate-600 bg-slate-800 text-white shadow-sm hover:bg-slate-700'
    : 'border border-slate-300 bg-white text-slate-900 shadow-sm hover:bg-slate-50';

  const opClass = darkMode
    ? 'border border-sky-400/50 bg-sky-600/25 text-sky-200 shadow-sm hover:bg-sky-600/35'
    : 'border border-blue-400 bg-blue-100 text-blue-800 shadow-sm hover:bg-blue-200/80';

  return (
    <div className={`space-y-2.5 rounded-2xl border-2 p-3 ${containerClass}`}>
      <div className="flex items-center justify-between px-1 text-xs">
        <span
          className={`font-bold ${
            darkMode ? 'text-slate-200' : 'text-slate-700'
          }`}
        >
          ปุ่มกดเครื่องคิดเลข (แตะเพื่อพิมพ์สูตร)
        </span>
        <KeypadButton
          onPress={onClose}
          className={`rounded-lg px-3 py-1 text-xs font-extrabold ${
            darkMode
              ? 'bg-sky-500/25 text-sky-200 hover:bg-sky-500/35'
              : 'bg-blue-700 text-white hover:bg-blue-600'
          }`}
        >
          เสร็จสิ้น
        </KeypadButton>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {KEYPAD_ROWS.flat().map((k) => {
          const isOperator = ['/', '*', '-'].includes(k);
          return (
            <KeypadButton
              key={k}
              onPress={() => onAppend(k)}
              className={`flex min-h-[54px] items-center justify-center rounded-xl text-lg font-extrabold ${
                isOperator ? opClass : keyClass
              }`}
            >
              {k}
            </KeypadButton>
          );
        })}
      </div>

      <div className="grid grid-cols-5 gap-2">
        <KeypadButton
          onPress={onClear}
          className={`flex min-h-[54px] items-center justify-center rounded-xl border text-base font-extrabold shadow-sm ${
            darkMode
              ? 'border-rose-400/50 bg-rose-600/25 text-rose-200 hover:bg-rose-600/35'
              : 'border-rose-300 bg-rose-100 text-rose-700 hover:bg-rose-200/80'
          }`}
        >
          C
        </KeypadButton>
        <KeypadButton
          title="ลบทีละตัว"
          onPress={onBackspace}
          className={`flex min-h-[54px] items-center justify-center rounded-xl border text-base font-extrabold shadow-sm ${
            darkMode
              ? 'border-amber-400/50 bg-amber-600/25 text-amber-200 hover:bg-amber-600/35'
              : 'border-amber-300 bg-amber-100 text-amber-800 hover:bg-amber-200/80'
          }`}
        >
          <Delete className="h-5 w-5" />
        </KeypadButton>
        <KeypadButton
          onPress={() => onAppend('0')}
          className={`flex min-h-[54px] items-center justify-center rounded-xl text-lg font-extrabold ${keyClass}`}
        >
          0
        </KeypadButton>
        <KeypadButton
          onPress={() => onAppend('.')}
          className={`flex min-h-[54px] items-center justify-center rounded-xl text-lg font-extrabold ${keyClass}`}
        >
          .
        </KeypadButton>
        <KeypadButton
          onPress={() => onAppend('+')}
          className={`flex min-h-[54px] items-center justify-center rounded-xl text-lg font-extrabold ${opClass}`}
        >
          +
        </KeypadButton>
      </div>
    </div>
  );
});

export default function PxDailyEntry({
  user,
  darkMode = false,
  onGoToSummaryTable,
  refreshTrigger = 0,
}) {
  const role = String(user?.type_user || '').toLowerCase();
  const canEdit = role === 'admin' || role === 'adminpx';

  const [weeks, setWeeks] = useState([]);
  const [activeWeekId, setActiveWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('--:--:--');
  const [showTopControls, setShowTopControls] = useState(true);
  const [toastMsg, setToastMsg] = useState('');

  const [selectedBuyerId, setSelectedBuyerId] = useState(null);
  const [seqInput, setSeqInput] = useState('1');
  const [selectedDay, setSelectedDay] = useState('mon');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [submittingEntry, setSubmittingEntry] = useState(false);

  const [calcOpen, setCalcOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState('');

  const [weekModalOpen, setWeekModalOpen] = useState(false);
  const [weekForm, setWeekForm] = useState({
    week_number: 2,
    label: '',
    start_date: '2026-11-09',
    end_date: '2026-11-12',
  });

  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [buyerForm, setBuyerForm] = useState({
    seq_no: '',
    full_name: '',
    cadet_no: '',
  });

  const fileInputRef = useRef(null);
  const amountInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }, []);

  const updateTimestamp = useCallback(() => {
    const now = new Date();
    setLastUpdated(
      now.toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  }, []);

  const loadDailyData = useCallback(
    async (targetWeekId = null) => {
      setLoading(true);
      try {
        const qs = targetWeekId ? `?weekId=${targetWeekId}` : '';
        const res = await fetch(`/api/px/daily${qs}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'โหลดข้อมูลไม่สำเร็จ');

        setWeeks(data.weeks || []);
        setActiveWeekId(data.activeWeekId || null);
        setBuyers(data.buyers || []);
        setEntries(data.entries || []);

        if (Array.isArray(data.buyers) && data.buyers.length > 0) {
          setSelectedBuyerId((prev) => {
            const exists = data.buyers.some((b) => b.id === prev);
            const chosen = exists ? prev : data.buyers[0].id;
            const foundBuyer = data.buyers.find((b) => b.id === chosen);
            if (foundBuyer) setSeqInput(String(foundBuyer.seq_no));
            return chosen;
          });
        }

        updateTimestamp();
      } catch (err) {
        showToast(err.message || 'ไม่สามารถเชื่อมต่อฐานข้อมูล PX ได้');
      } finally {
        setLoading(false);
      }
    },
    [showToast, updateTimestamp]
  );

  useEffect(() => {
    loadDailyData(activeWeekId);
  }, [refreshTrigger, loadDailyData]);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) || weeks[0] || null,
    [weeks, activeWeekId]
  );

  const selectedBuyer = useMemo(
    () => buyers.find((b) => b.id === selectedBuyerId) || buyers[0] || null,
    [buyers, selectedBuyerId]
  );

  const stepBuyer = useCallback(
    (direction) => {
      if (!buyers.length || !selectedBuyer) return;
      const idx = buyers.findIndex((b) => b.id === selectedBuyer.id);
      const nextIdx =
        direction > 0
          ? (idx + 1) % buyers.length
          : (idx - 1 + buyers.length) % buyers.length;
      const next = buyers[nextIdx];
      setSelectedBuyerId(next.id);
      setSeqInput(String(next.seq_no));
    },
    [buyers, selectedBuyer]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!buyers.length || !selectedBuyer) return;

      if (e.key === 'n' || e.key === 'N') stepBuyer(1);
      else if (e.key === 'p' || e.key === 'P') stepBuyer(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [buyers, selectedBuyer, stepBuyer]);

  const handleKeypadAppend = useCallback((token) => {
    setAmountInput((prev) => `${prev}${token}`);
  }, []);

  const handleKeypadBackspace = useCallback(() => {
    setAmountInput((prev) => prev.slice(0, -1));
  }, []);

  const handleKeypadClear = useCallback(() => {
    setAmountInput('');
  }, []);

  const handleKeypadClose = useCallback(() => {
    setCalcOpen(false);
  }, []);

  const calculatedAmount = useMemo(
    () => evaluateAmountFormula(amountInput),
    [amountInput]
  );

  const selectedBuyerEntriesByDay = useMemo(() => {
    const map = { mon: [], tue: [], wed: [], thu: [] };
    if (!selectedBuyer) return map;
    entries.forEach((e) => {
      if (e.buyer_id === selectedBuyer.id && map[e.day_key]) {
        map[e.day_key].push(e);
      }
    });
    return map;
  }, [entries, selectedBuyer]);

  const selectedBuyerWeekTotal = useMemo(() => {
    if (!selectedBuyer) return 0;
    return entries
      .filter((e) => e.buyer_id === selectedBuyer.id)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [entries, selectedBuyer]);

  const overviewRows = useMemo(() => {
    return buyers.map((b) => {
      const byDay = {
        mon: { count: 0, total: 0 },
        tue: { count: 0, total: 0 },
        wed: { count: 0, total: 0 },
        thu: { count: 0, total: 0 },
      };
      let grandTotal = 0;

      entries.forEach((e) => {
        if (e.buyer_id === b.id && byDay[e.day_key]) {
          const amt = Number(e.amount || 0);
          byDay[e.day_key].count += 1;
          byDay[e.day_key].total += amt;
          grandTotal += amt;
        }
      });

      return { buyer: b, byDay, grandTotal };
    });
  }, [buyers, entries]);

  const filteredMobileRows = useMemo(() => {
    const q = mobileSearch.trim().toLowerCase();
    if (!q) return overviewRows;
    return overviewRows.filter(
      ({ buyer }) =>
        String(buyer.seq_no).includes(q) ||
        String(buyer.full_name || '').toLowerCase().includes(q)
    );
  }, [overviewRows, mobileSearch]);

  const handleSeqChange = (val) => {
    setSeqInput(val);
    const num = Number(val);
    if (!num) return;
    const found = buyers.find((b) => Number(b.seq_no) === num);
    if (found) setSelectedBuyerId(found.id);
  };

  const handleSelectBuyerDropdown = (buyerId) => {
    const id = Number(buyerId);
    setSelectedBuyerId(id);
    const found = buyers.find((b) => b.id === id);
    if (found) setSeqInput(String(found.seq_no));
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    if (!canEdit || !activeWeek || !selectedBuyer) return;

    if (calculatedAmount === null || calculatedAmount <= 0) {
      showToast('กรุณาระบุยอดเงินหรือสูตรคณิตศาสตร์ที่ถูกต้อง (มากกว่า 0)');
      return;
    }

    setSubmittingEntry(true);
    try {
      const nowTime = new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const res = await fetch('/api/px/entries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          week_id: activeWeek.id,
          buyer_id: selectedBuyer.id,
          day_key: selectedDay,
          amount: calculatedAmount,
          note: noteInput.trim(),
          time_label: nowTime,
          created_by: user?.id || null,
          type_user: user?.type_user || '',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'บันทึกไม่สำเร็จ');

      setEntries((prev) => [...prev, data.entry]);
      setAmountInput('');
      setNoteInput('');
      updateTimestamp();
      showToast(
        `บันทึกรายการ ${formatMoney(calculatedAmount)} บาท ให้ #${selectedBuyer.seq_no} ${selectedBuyer.full_name} แล้ว`
      );
      if (window.innerWidth >= 768) {
        amountInputRef.current?.focus();
      }
    } catch (err) {
      showToast(err.message || 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSubmittingEntry(false);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!canEdit) return;
    try {
      const res = await fetch(`/api/px/entries/${entryId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      if (!res.ok) throw new Error('ลบรายการไม่สำเร็จ');

      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      updateTimestamp();
      showToast('ลบรายการซื้อเรียบร้อยแล้ว');
    } catch (err) {
      showToast(err.message || 'ลบรายการไม่สำเร็จ');
    }
  };

  const handleCreateWeek = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    try {
      const res = await fetch('/api/px/weeks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          ...weekForm,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เพิ่มสัปดาห์ไม่สำเร็จ');

      setWeeks((prev) => [...prev, data.week]);
      setActiveWeekId(data.week.id);
      setEntries([]);
      setWeekModalOpen(false);
      updateTimestamp();
      showToast(`เพิ่ม "${data.week.label}" เรียบร้อยแล้ว`);
    } catch (err) {
      showToast(err.message || 'เพิ่มสัปดาห์ไม่สำเร็จ');
    }
  };

  const handleCreateBuyer = async (e) => {
    e.preventDefault();
    if (!canEdit || !buyerForm.full_name.trim()) return;
    try {
      const res = await fetch('/api/px/buyers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          seq_no: buyerForm.seq_no ? Number(buyerForm.seq_no) : null,
          full_name: buyerForm.full_name.trim(),
          cadet_no: buyerForm.cadet_no.trim() || null,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เพิ่มรายชื่อไม่สำเร็จ');

      await loadDailyData(activeWeekId);
      setSelectedBuyerId(data.buyer.id);
      setSeqInput(String(data.buyer.seq_no));
      setBuyerForm({ seq_no: '', full_name: '', cadet_no: '' });
      setBuyerModalOpen(false);
      showToast(`เพิ่มรายชื่อ #${data.buyer.seq_no} ${data.buyer.full_name} แล้ว`);
    } catch (err) {
      showToast(err.message || 'เพิ่มรายชื่อไม่สำเร็จ');
    }
  };

  const handleExportCsv = () => {
    const header = [
      'ลำดับ',
      'รายชื่อผู้ซื้อ',
      'วันจันทร์ (บาท)',
      'จำนวนครั้งจันทร์',
      'วันอังคาร (บาท)',
      'จำนวนครั้งอังคาร',
      'วันพุธ (บาท)',
      'จำนวนครั้งพุธ',
      'วันพฤหัสบดี (บาท)',
      'จำนวนครั้งพฤหัสบดี',
      'ยอดรวมสุทธิ (บาท)',
    ];
    const rows = overviewRows.map((r) => [
      r.buyer.seq_no,
      `"${r.buyer.full_name}"`,
      r.byDay.mon.total.toFixed(2),
      r.byDay.mon.count,
      r.byDay.tue.total.toFixed(2),
      r.byDay.tue.count,
      r.byDay.wed.total.toFixed(2),
      r.byDay.wed.count,
      r.byDay.thu.total.toFixed(2),
      r.byDay.thu.count,
      r.grandTotal.toFixed(2),
    ]);

    const csv =
      '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `px-weekly-${activeWeek?.week_number || 1}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTemplate = () => {
    const sample = [
      'ลำดับ,วัน(mon/tue/wed/thu),ยอดเงิน,รายละเอียด',
      '1,mon,250,ซื้อของสดรอบเช้า',
      '1,mon,200,เครื่องดื่มและผลไม้',
      '2,tue,320,วัตถุดิบทำอาหาร',
    ].join('\n');
    const blob = new Blob(['\uFEFF' + sample], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'px-template-entries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file) => {
    if (!file || !activeWeek) return;
    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        showToast('ไม่พบข้อมูลในไฟล์');
        return;
      }

      const dayAlias = {
        mon: 'mon',
        จันทร์: 'mon',
        วันจันทร์: 'mon',
        tue: 'tue',
        อังคาร: 'tue',
        วันอังคาร: 'tue',
        wed: 'wed',
        พุธ: 'wed',
        วันพุธ: 'wed',
        thu: 'thu',
        พฤหัสบดี: 'thu',
        วันพฤหัสบดี: 'thu',
      };

      const parsedItems = [];
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i]
          .split(',')
          .map((c) => c.replace(/^"|"$/g, '').trim());
        const seq = Number(cols[0]);
        const buyer = buyers.find((b) => Number(b.seq_no) === seq);
        if (!buyer) continue;

        const maybeDay = dayAlias[String(cols[1] || '').toLowerCase()];
        if (maybeDay) {
          const amt = Number(cols[2]);
          if (amt > 0) {
            parsedItems.push({
              buyer_id: buyer.id,
              day_key: maybeDay,
              amount: amt,
              note: cols[3] || '',
            });
          }
        } else {
          const weekCols = [
            { key: 'mon', val: Number(cols[2]) },
            { key: 'tue', val: Number(cols[3]) },
            { key: 'wed', val: Number(cols[4]) },
            { key: 'thu', val: Number(cols[5]) },
          ];
          weekCols.forEach((wc) => {
            if (wc.val > 0) {
              parsedItems.push({
                buyer_id: buyer.id,
                day_key: wc.key,
                amount: wc.val,
                note: 'นำเข้าจากไฟล์',
              });
            }
          });
        }
      }

      if (!parsedItems.length) {
        showToast('ไม่พบแถวที่ตรงกับลำดับผู้ซื้อในระบบ');
        return;
      }

      const res = await fetch('/api/px/entries/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          week_id: activeWeek.id,
          items: parsedItems,
          type_user: user?.type_user || '',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'นำเข้าไม่สำเร็จ');

      setEntries((prev) => [...prev, ...(data.entries || [])]);
      updateTimestamp();
      showToast(`นำเข้าข้อมูลสำเร็จ ${data.count || parsedItems.length} รายการ`);
    } catch (err) {
      showToast(
        err.message || 'นำเข้าไฟล์ไม่สำเร็จ (แนะนำใช้ไฟล์ .csv ตามเทมเพลต)'
      );
    }
  };

  // แบ่งพื้นหลังตามสัดส่วนโซน
  const pageBackdrop = darkMode
    ? 'bg-slate-950 text-slate-100'
    : 'bg-slate-100 text-slate-900';

  const contextBand = darkMode
    ? 'border-sky-500/25 bg-gradient-to-r from-[#09162b] via-slate-900 to-[#0c2344] text-slate-100 shadow-sm'
    : 'border-blue-200/90 bg-gradient-to-r from-[#e8f0fc] via-[#f4f8fe] to-[#e4eefc] text-slate-900 shadow-2xs';

  const cardBase = darkMode
    ? 'border-slate-800 bg-slate-900 text-slate-100 shadow-md'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-xs';

  const importBand = darkMode
    ? 'border-emerald-500/35 border-l-4 border-l-emerald-400 bg-emerald-950/25 shadow-sm'
    : 'border-emerald-200 border-l-4 border-l-emerald-600 bg-[#eef9f3] shadow-2xs';

  return (
    <div className={`min-h-screen w-full ${pageBackdrop}`}>
      <div className="mx-auto max-w-[1440px] space-y-4 px-3 py-4 tabular-nums sm:space-y-5 sm:px-6 sm:py-5 lg:px-8">
        {toastMsg && (
          <div className="fixed bottom-4 left-3 right-3 z-50 flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xl sm:bottom-5 sm:left-auto sm:right-5 sm:justify-start sm:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="truncate">{toastMsg}</span>
          </div>
        )}

        {/* โซนที่ 1: แถบสรุปสัปดาห์ + ปุ่มซ่อน/แสดงแถบควบคุมด้านบน */}
        <section
          aria-label="แถบสถานะสัปดาห์"
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 sm:px-4 ${contextBand}`}
        >
          <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-700 dark:bg-sky-400" />
            <span className="truncate font-extrabold">
              {activeWeek?.label || 'ยังไม่มีรอบสัปดาห์'}
            </span>
            {!showTopControls && (
              <span className="hidden text-slate-500 dark:text-slate-400 sm:inline">
                (ซ่อนแถบควบคุมด้านบน)
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowTopControls((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              darkMode
                ? 'border-slate-700 bg-slate-900/90 text-slate-200 hover:bg-slate-800'
                : 'border-blue-200 bg-white/90 text-blue-950 hover:bg-white'
            }`}
          >
            {showTopControls ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>ซ่อนแถบควบคุม</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>แสดงแถบควบคุม</span>
              </>
            )}
          </button>
        </section>

        {/* แถบควบคุมด้านบน */}
        {showTopControls && (
          <div className="space-y-3 sm:space-y-4">
            {/* รอบสัปดาห์ & แอคชัน */}
            <section
              aria-label="รอบสัปดาห์และการส่งออก"
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 lg:flex-row lg:items-center ${cardBase}`}
            >
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-700/10 text-blue-700 dark:bg-sky-500/15 dark:text-sky-400 sm:h-10 sm:w-10">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      รอบสัปดาห์ (จ.–พฤ.)
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <select
                        value={activeWeekId || ''}
                        onChange={(e) => {
                          const nextId = Number(e.target.value);
                          setActiveWeekId(nextId);
                          loadDailyData(nextId);
                        }}
                        className={`min-w-0 flex-1 rounded-xl border px-3 py-1.5 text-xs font-bold outline-none cursor-pointer sm:flex-initial sm:text-sm ${
                          darkMode
                            ? 'border-slate-700 bg-slate-800 text-white'
                            : 'border-slate-300 bg-slate-50 text-slate-900'
                        }`}
                      >
                        {weeks.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.label}
                          </option>
                        ))}
                      </select>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            setWeekForm({
                              week_number: weeks.length + 1,
                              label: '',
                              start_date: '2026-11-09',
                              end_date: '2026-11-12',
                            });
                            setWeekModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-blue-700/10 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-700/20 dark:bg-sky-500/15 dark:text-sky-300 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>เพิ่มสัปดาห์</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <span className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 sm:col-span-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>อัปเดต: {lastUpdated}</span>
                </span>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300 cursor-pointer sm:py-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => loadDailyData(activeWeekId)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-500/20 px-2.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 cursor-pointer sm:border-transparent sm:py-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>รีโหลด</span>
                </button>
              </div>
            </section>

            {/* หัวข้อ + ปุ่มจัดการ */}
            <section
              aria-label="หัวข้อและการจัดการ"
              className={`flex flex-col justify-between gap-3.5 rounded-2xl border p-4 sm:p-5 lg:flex-row lg:items-center ${cardBase}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-sky-500 text-white shadow-md shadow-blue-600/20 sm:h-12 sm:w-12">
                  <ListChecks className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-700/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-sky-500/15 dark:text-sky-300 sm:text-[11px]">
                    ซิงก์อัตโนมัติไปหน้ารวมยอด &amp; หน้าจ่ายเงิน
                  </span>
                  <h2 className="mt-1 text-base font-extrabold leading-snug sm:text-xl">
                    บันทึกยอดค่าซื้อของรายวัน — {activeWeek?.label || ''}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    เพิ่มรายการซื้อได้หลายครั้งต่อวัน ระบบนับจำนวนครั้งและรวมยอดให้อัตโนมัติ
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setBuyerModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-600/10 px-3.5 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-600/20 dark:text-sky-300 cursor-pointer sm:py-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>เพิ่มรายชื่อผู้ซื้อใหม่</span>
                  </button>
                )}

                {onGoToSummaryTable && (
                  <button
                    type="button"
                    onClick={onGoToSummaryTable}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-600 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 cursor-pointer sm:py-2"
                  >
                    <Table2 className="h-4 w-4" />
                    <span>ดูตารางหน้ารวมยอด</span>
                  </button>
                )}
              </div>
            </section>

            {/* โซนที่ 2: นำเข้า CSV */}
            <section
              aria-label="นำเข้าไฟล์ CSV"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) handleImportFile(f);
              }}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 lg:flex-row lg:items-center ${importBand}`}
            >
              <div
                className={`flex flex-1 flex-col justify-between gap-3 rounded-xl border-2 border-dashed p-3 sm:flex-row sm:items-center sm:p-3.5 ${
                  dragOver
                    ? 'border-emerald-600 bg-emerald-500/15'
                    : 'border-emerald-400/60 bg-white/60 dark:bg-slate-950/30'
                }`}
              >
                <div className="flex items-start gap-3 sm:items-center">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white sm:h-10 sm:w-10">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold sm:text-sm">
                      นำเข้าไฟล์ CSV (ลากวางหรือกดเลือกไฟล์)
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
                      รองรับทั้งแบบรายครั้งและแบบตารางรายสัปดาห์ (จ.–พฤ.)
                    </p>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFile(f);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full shrink-0 rounded-xl border border-emerald-500 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 dark:bg-slate-900 dark:text-emerald-300 cursor-pointer sm:w-auto"
                >
                  เลือกไฟล์ CSV
                </button>
              </div>

              <div className="flex flex-col items-stretch gap-1 sm:items-start lg:items-end">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/15 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-600/25 dark:text-emerald-300 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>ดาวน์โหลดเทมเพลต CSV</span>
                </button>
                <span className="text-center text-[11px] text-slate-600 dark:text-slate-400 sm:text-left lg:text-right">
                  รองรับการซื้อซ้ำหลายครั้งต่อวันในไฟล์เดียว
                </span>
              </div>
            </section>
          </div>
        )}

        {/* โซนที่ 3: ฟอร์มเพิ่มรายการซื้อ | สรุปรายบุคคล */}
        <section
          aria-label="บันทึกและสรุปรายบุคคล"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
        >
          <form
            onSubmit={handleAddEntry}
            className={`overflow-hidden rounded-2xl border lg:col-span-5 ${cardBase}`}
          >
            <div
              className={`flex items-center gap-3 border-b px-4 py-3.5 sm:px-5 ${
                darkMode
                  ? 'border-slate-800 bg-[#09162b]'
                  : 'border-blue-100 bg-[#f3f7fd]'
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold sm:text-base">
                  เพิ่มรายการซื้อของ (ครั้งใหม่)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เลือกผู้ซื้อ วัน และระบุจำนวนเงิน
                </p>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold">
                    1. เลือกรายชื่อผู้ซื้อ <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepBuyer(-1)}
                      title="ผู้ซื้อก่อนหน้า (P)"
                      className="rounded-lg border border-slate-200 bg-slate-50 p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepBuyer(1)}
                      title="ผู้ซื้อถัดไป (N)"
                      className="rounded-lg border border-slate-200 bg-slate-50 p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-2">
                  <div className="relative col-span-4 sm:col-span-3">
                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      #
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={seqInput}
                      onChange={(e) => handleSeqChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          stepBuyer(1);
                        }
                      }}
                      className={`w-full rounded-xl border py-2.5 pl-6 pr-1.5 text-center text-sm font-extrabold outline-none ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-white'
                          : 'border-slate-300 bg-slate-50/70 text-slate-900'
                      }`}
                    />
                  </div>

                  <select
                    value={selectedBuyer?.id || ''}
                    onChange={(e) => handleSelectBuyerDropdown(e.target.value)}
                    className={`col-span-8 rounded-xl border px-3 py-2.5 text-sm font-bold outline-none cursor-pointer sm:col-span-9 ${
                      darkMode
                        ? 'border-slate-700 bg-slate-800 text-white'
                        : 'border-slate-300 bg-slate-50/70 text-slate-900'
                    }`}
                  >
                    {buyers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.seq_no}. {b.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="hidden text-[11px] text-slate-400 sm:block">
                  พิมพ์เลขลำดับ หรือกดปุ่ม N / P เพื่อเลื่อนลำดับผู้ซื้อ
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold">
                  2. เลือกวันในสัปดาห์ (จ.–พฤ.){' '}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {DAYS.map((d) => {
                    const active = selectedDay === d.key;
                    return (
                      <button
                        key={d.key}
                        type="button"
                        onClick={() => setSelectedDay(d.key)}
                        className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition cursor-pointer ${
                          active
                            ? 'border-blue-700 bg-blue-700 text-white shadow-sm shadow-blue-700/25'
                            : darkMode
                              ? 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold">
                    3. ยอดเงินครั้งนี้ (พิมพ์ + - * / ได้){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={amountInputRef}
                      type="text"
                      inputMode="decimal"
                      value={amountInput}
                      onFocus={() => {
                        if (window.innerWidth < 768) setCalcOpen(true);
                      }}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="0.00 หรือ 120+45*2"
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm font-bold outline-none ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-white focus:border-sky-400'
                          : 'border-slate-300 bg-white text-slate-900 focus:border-blue-700'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setCalcOpen((prev) => !prev)}
                      title="เปิด/ปิดปุ่มกดเครื่องคิดเลข"
                      className={`shrink-0 rounded-xl border p-2.5 transition cursor-pointer ${
                        calcOpen
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-blue-500/30 bg-blue-600/10 text-blue-700 hover:bg-blue-600/20 dark:text-sky-300'
                      }`}
                    >
                      <Calculator className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-blue-200/80 bg-[#edf3fc] px-3 py-1.5 text-xs font-bold text-blue-800 dark:border-sky-500/25 dark:bg-sky-500/15 dark:text-sky-300">
                    <span>ผลลัพธ์</span>
                    <span>
                      {calculatedAmount !== null
                        ? `${formatMoney(calculatedAmount)} บาท`
                        : '0.00 บาท'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold">
                    รายละเอียด / ร้านค้า (ถ้ามี)
                  </label>
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="เช่น ซื้อของรอบเช้า, น้ำดื่ม"
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${
                      darkMode
                        ? 'border-slate-700 bg-slate-800 text-white focus:border-sky-400'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-blue-700'
                    }`}
                  />
                </div>
              </div>

              {calcOpen && (
                <PxKeypad
                  darkMode={darkMode}
                  onAppend={handleKeypadAppend}
                  onBackspace={handleKeypadBackspace}
                  onClear={handleKeypadClear}
                  onClose={handleKeypadClose}
                />
              )}

              <button
                type="submit"
                disabled={submittingEntry || !canEdit}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-sm font-extrabold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-600 disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {submittingEntry ? 'กำลังบันทึก...' : 'บันทึกรายการซื้อครั้งนี้'}
                </span>
              </button>
            </div>
          </form>

          {/* ขวา: รายละเอียดรายบุคคล */}
          <div
            className={`flex flex-col overflow-hidden rounded-2xl border lg:col-span-7 ${cardBase}`}
          >
            <div
              className={`flex flex-col gap-2.5 border-b px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5 ${
                darkMode
                  ? 'border-slate-800 bg-slate-950/60'
                  : 'border-slate-200 bg-[#fbfcfe]'
              }`}
            >
              <div className="min-w-0">
                <h3 className="truncate text-sm font-extrabold sm:text-lg">
                  ลำดับ #{selectedBuyer?.seq_no || '-'} —{' '}
                  {selectedBuyer?.full_name || 'ยังไม่มีรายชื่อ'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  จำนวนครั้งที่ซื้อและยอดเงินแต่ละครั้ง
                </p>
              </div>

              <div className="w-fit rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm sm:px-4 sm:text-sm">
                รวมสัปดาห์: {formatMoney(selectedBuyerWeekTotal)} บาท
              </div>
            </div>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                {DAYS.map((d) => {
                  const list = selectedBuyerEntriesByDay[d.key] || [];
                  const sum = list.reduce(
                    (acc, item) => acc + Number(item.amount || 0),
                    0
                  );
                  const isSelected = selectedDay === d.key;

                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => setSelectedDay(d.key)}
                      className={`rounded-xl border p-2.5 text-left transition cursor-pointer sm:p-3 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/90 ring-1 ring-blue-600/40 dark:bg-blue-950/40'
                          : darkMode
                            ? 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                            : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold sm:text-xs">
                          {d.short}
                        </span>
                        <span className="rounded-full bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {list.length}x
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-extrabold sm:mt-1.5 sm:text-sm">
                        {formatMoney(sum)}{' '}
                        <span className="text-[10px] font-medium text-slate-500">
                          ฿
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 max-h-[360px] space-y-2.5 overflow-y-auto pr-0.5 sm:mt-4 sm:space-y-3 sm:pr-1">
                {DAYS.map((d) => {
                  const list = selectedBuyerEntriesByDay[d.key] || [];
                  const sum = list.reduce(
                    (acc, item) => acc + Number(item.amount || 0),
                    0
                  );
                  const isCurrentDay = selectedDay === d.key;

                  return (
                    <div
                      key={d.key}
                      className={`rounded-xl border p-3 sm:p-3.5 ${
                        isCurrentDay
                          ? 'border-blue-300 bg-[#f3f7fd] dark:border-sky-500/40 dark:bg-sky-950/25'
                          : darkMode
                            ? 'border-slate-800 bg-slate-950/50'
                            : 'border-slate-200/90 bg-slate-50/70'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold">
                            {d.label}
                          </span>
                          <span className="rounded-full bg-blue-700/15 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-sky-500/20 dark:text-sky-300 sm:text-[11px]">
                            {list.length} ครั้ง
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-blue-700 dark:text-sky-400">
                          {formatMoney(sum)} บาท
                        </span>
                      </div>

                      {list.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          ยังไม่มีรายการซื้อในวันนี้
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {list.map((entry, index) => (
                            <div
                              key={entry.id}
                              className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs sm:items-center ${
                                darkMode
                                  ? 'border-slate-800 bg-slate-900'
                                  : 'border-slate-200/80 bg-white shadow-2xs'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="font-bold">
                                  ครั้งที่ {index + 1}:
                                </span>{' '}
                                <span className="break-words">
                                  {entry.note || 'ไม่ระบุรายละเอียด'}
                                </span>
                                {entry.time_label && (
                                  <span className="ml-1.5 text-[11px] text-slate-400">
                                    ({entry.time_label})
                                  </span>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <span className="font-extrabold">
                                  {formatMoney(entry.amount)} ฿
                                </span>
                                {canEdit && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteEntry(entry.id)}
                                    title="ลบรายการนี้"
                                    className="rounded p-1 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* โซนที่ 4: ภาพรวมทุกคนในสัปดาห์นี้ */}
        <section
          aria-label="ภาพรวมทุกคนในสัปดาห์นี้"
          className={`overflow-hidden rounded-2xl border ${cardBase}`}
        >
          <div
            className={`flex flex-col justify-between gap-2.5 border-b p-4 sm:flex-row sm:items-center sm:p-5 ${
              darkMode
                ? 'border-slate-800 bg-slate-950/60'
                : 'border-slate-200 bg-[#fbfcfe]'
            }`}
          >
            <div>
              <h3 className="text-sm font-extrabold sm:text-lg">
                ภาพรวมจำนวนครั้งและยอดซื้อทุกคนในสัปดาห์นี้
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                แตะที่ชื่อหรือช่องวันเพื่อเลือกกรอกเพิ่มทันที
              </p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-blue-700/10 px-3 py-1 text-[11px] font-bold text-blue-700 dark:bg-sky-500/15 dark:text-sky-300 sm:text-xs">
              ซิงก์ตรงกันหน้ารวมยอดและหน้าจ่ายเงิน
            </span>
          </div>

          {/* มุมมองการ์ดสำหรับมือถือ */}
          <div className="space-y-2.5 p-3 md:hidden">
            <input
              type="text"
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              placeholder="ค้นหาลำดับหรือชื่อผู้ซื้อ..."
              className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${
                darkMode
                  ? 'border-slate-700 bg-slate-800 text-white'
                  : 'border-slate-300 bg-slate-50 text-slate-900'
              }`}
            />

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">
                กำลังโหลดข้อมูลจากฐานข้อมูล...
              </div>
            ) : filteredMobileRows.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                ไม่พบรายชื่อผู้ซื้อ
              </div>
            ) : (
              filteredMobileRows.map(({ buyer, byDay, grandTotal }) => {
                const isSelected = selectedBuyer?.id === buyer.id;
                return (
                  <div
                    key={buyer.id}
                    className={`rounded-xl border p-3 transition ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/35'
                        : darkMode
                          ? 'border-slate-800 bg-slate-950/50'
                          : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectBuyerDropdown(buyer.id)}
                        className="min-w-0 text-left cursor-pointer"
                      >
                        <span className="mr-1.5 inline-flex rounded-md bg-blue-700 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                          #{buyer.seq_no}
                        </span>
                        <span className="text-xs font-extrabold">
                          {buyer.full_name}
                        </span>
                      </button>
                      <span className="shrink-0 text-xs font-extrabold text-blue-700 dark:text-sky-400">
                        {formatMoney(grandTotal)} ฿
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                      {DAYS.map((d) => {
                        const cell = byDay[d.key];
                        return (
                          <button
                            key={d.key}
                            type="button"
                            onClick={() => {
                              handleSelectBuyerDropdown(buyer.id);
                              setSelectedDay(d.key);
                              amountInputRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'center',
                              });
                            }}
                            className={`rounded-lg border px-1.5 py-1.5 text-center cursor-pointer ${
                              darkMode
                                ? 'border-slate-800 bg-slate-900'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="text-[10px] font-semibold text-slate-500">
                              {d.short}
                            </div>
                            <div className="text-[11px] font-extrabold">
                              {formatMoney(cell.total)}
                            </div>
                            <div className="text-[9px] text-blue-600 dark:text-sky-400">
                              {cell.count} ครั้ง
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* มุมมองตารางสำหรับ PC / แท็บเล็ต */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr
                  className={`border-b text-xs font-bold ${
                    darkMode
                      ? 'border-slate-800 bg-[#09162b] text-slate-200'
                      : 'border-blue-200/80 bg-[#edf3fc] text-blue-950'
                  }`}
                >
                  <th className="w-16 px-4 py-3 text-center">ลำดับ</th>
                  <th className="px-4 py-3">รายชื่อผู้ซื้อ</th>
                  {DAYS.map((d) => (
                    <th key={d.key} className="px-4 py-3 text-right">
                      {d.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-blue-700 dark:text-sky-400">
                    ยอดรวมสุทธิ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-sm text-slate-400"
                    >
                      กำลังโหลดข้อมูลจากฐานข้อมูล...
                    </td>
                  </tr>
                ) : overviewRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-sm text-slate-400"
                    >
                      ยังไม่มีรายชื่อผู้ซื้อ กดปุ่ม &quot;เพิ่มรายชื่อผู้ซื้อใหม่&quot;
                      ด้านบนเพื่อเริ่มต้น
                    </td>
                  </tr>
                ) : (
                  overviewRows.map(({ buyer, byDay, grandTotal }) => {
                    const isRowSelected = selectedBuyer?.id === buyer.id;
                    return (
                      <tr
                        key={buyer.id}
                        className={`transition ${
                          isRowSelected
                            ? darkMode
                              ? 'bg-blue-950/35'
                              : 'bg-blue-50/80'
                            : darkMode
                              ? 'hover:bg-slate-800/45'
                              : 'hover:bg-slate-50/90'
                        }`}
                      >
                        <td className="px-4 py-3.5 text-center font-bold">
                          {buyer.seq_no}
                        </td>
                        <td className="px-4 py-3.5 font-bold">
                          <button
                            type="button"
                            onClick={() => handleSelectBuyerDropdown(buyer.id)}
                            className="text-left hover:text-blue-700 dark:hover:text-sky-400 cursor-pointer"
                          >
                            {buyer.full_name}
                          </button>
                        </td>
                        {DAYS.map((d) => {
                          const cell = byDay[d.key];
                          return (
                            <td key={d.key} className="px-4 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectBuyerDropdown(buyer.id);
                                  setSelectedDay(d.key);
                                }}
                                className="inline-flex flex-col items-end rounded-lg px-2 py-1 transition hover:bg-blue-600/10 cursor-pointer"
                              >
                                <span className="font-bold">
                                  {formatMoney(cell.total)}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    cell.count > 0
                                      ? 'text-blue-700 dark:text-sky-400'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {cell.count} ครั้ง
                                </span>
                              </button>
                            </td>
                          );
                        })}
                        <td className="px-4 py-3.5 text-right text-base font-extrabold text-blue-700 dark:text-sky-400">
                          {formatMoney(grandTotal)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Modal เพิ่มสัปดาห์ใหม่ */}
        {weekModalOpen && (
          <div
            onClick={() => setWeekModalOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <form
              onSubmit={handleCreateWeek}
              onClick={(e) => e.stopPropagation()}
              className={`max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-2xl border p-5 shadow-2xl sm:rounded-2xl sm:p-6 ${cardBase}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold sm:text-lg">
                  เพิ่มรอบสัปดาห์ใหม่
                </h3>
                <button
                  type="button"
                  onClick={() => setWeekModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    สัปดาห์ที่
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={weekForm.week_number}
                    onChange={(e) =>
                      setWeekForm((f) => ({
                        ...f,
                        week_number: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    ชื่อรอบสัปดาห์ (เว้นว่างได้)
                  </label>
                  <input
                    type="text"
                    value={weekForm.label}
                    onChange={(e) =>
                      setWeekForm((f) => ({ ...f, label: e.target.value }))
                    }
                    placeholder="เช่น สัปดาห์ที่ 2 (9 - 12 พ.ย. 2569)"
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      วันจันทร์ (เริ่มต้น)
                    </label>
                    <input
                      type="date"
                      required
                      value={weekForm.start_date}
                      onChange={(e) =>
                        setWeekForm((f) => ({
                          ...f,
                          start_date: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      วันพฤหัสบดี (สิ้นสุด)
                    </label>
                    <input
                      type="date"
                      required
                      value={weekForm.end_date}
                      onChange={(e) =>
                        setWeekForm((f) => ({ ...f, end_date: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWeekModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold dark:border-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 cursor-pointer"
                >
                  สร้างรอบสัปดาห์
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal เพิ่มรายชื่อผู้ซื้อใหม่ */}
        {buyerModalOpen && (
          <div
            onClick={() => setBuyerModalOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <form
              onSubmit={handleCreateBuyer}
              onClick={(e) => e.stopPropagation()}
              className={`max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-2xl border p-5 shadow-2xl sm:rounded-2xl sm:p-6 ${cardBase}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold sm:text-lg">
                  เพิ่มรายชื่อผู้ซื้อใหม่
                </h3>
                <button
                  type="button"
                  onClick={() => setBuyerModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    ลำดับที่ (เว้นว่างเพื่อรันอัตโนมัติ)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={buyerForm.seq_no}
                    onChange={(e) =>
                      setBuyerForm((f) => ({ ...f, seq_no: e.target.value }))
                    }
                    placeholder={String(buyers.length + 1)}
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    ชื่อ-นามสกุลผู้ซื้อ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerForm.full_name}
                    onChange={(e) =>
                      setBuyerForm((f) => ({ ...f, full_name: e.target.value }))
                    }
                    placeholder="เช่น นสต.สมชาย ใจดี"
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    เลขประจำตัว นสต. (ถ้ามี)
                  </label>
                  <input
                    type="text"
                    value={buyerForm.cadet_no}
                    onChange={(e) =>
                      setBuyerForm((f) => ({ ...f, cadet_no: e.target.value }))
                    }
                    placeholder="เช่น 012"
                    className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBuyerModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold dark:border-slate-700 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 cursor-pointer"
                >
                  บันทึกรายชื่อ
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}