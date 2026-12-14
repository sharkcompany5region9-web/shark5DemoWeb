import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Plus,
  Download,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  ListChecks,
  UserPlus,
  Table2,
  FileSpreadsheet,
  Wallet,
  Calculator,
  Trash2,
  Clock,
  X,
  CheckCircle2,
} from 'lucide-react';

const DAYS = [
  { key: 'mon', label: 'วันจันทร์', short: 'จันทร์' },
  { key: 'tue', label: 'วันอังคาร', short: 'อังคาร' },
  { key: 'wed', label: 'วันพุธ', short: 'พุธ' },
  { key: 'thu', label: 'วันพฤหัสบดี', short: 'พฤหัสบดี' },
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

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const updateTimestamp = () => {
    const now = new Date();
    setLastUpdated(
      now.toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  const loadDailyData = async (targetWeekId = null) => {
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
  };

  useEffect(() => {
    loadDailyData(activeWeekId);
  }, [refreshTrigger]);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) || weeks[0] || null,
    [weeks, activeWeekId]
  );

  const selectedBuyer = useMemo(
    () => buyers.find((b) => b.id === selectedBuyerId) || buyers[0] || null,
    [buyers, selectedBuyerId]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!buyers.length || !selectedBuyer) return;

      const idx = buyers.findIndex((b) => b.id === selectedBuyer.id);
      if (e.key === 'n' || e.key === 'N') {
        const next = buyers[(idx + 1) % buyers.length];
        setSelectedBuyerId(next.id);
        setSeqInput(String(next.seq_no));
      } else if (e.key === 'p' || e.key === 'P') {
        const prev = buyers[(idx - 1 + buyers.length) % buyers.length];
        setSelectedBuyerId(prev.id);
        setSeqInput(String(prev.seq_no));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [buyers, selectedBuyer]);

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
      amountInputRef.current?.focus();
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

  const cardBase = darkMode
    ? 'border-slate-800 bg-slate-900 text-slate-100'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-2xs';

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-3 py-5 sm:px-6 lg:px-8">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* แถบสรุปสัปดาห์ + ปุ่มซ่อน/แสดงแถบควบคุมด้านบน */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 ${cardBase}`}
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          <span className="font-bold">
            {activeWeek?.label || 'ยังไม่มีรอบสัปดาห์'}
          </span>
          {!showTopControls && (
            <span className="text-slate-400">
              (ซ่อนแถบควบคุมด้านบน 3 ส่วนอยู่)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowTopControls((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
            darkMode
              ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          {showTopControls ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>ซ่อนแถบควบคุมด้านบน (3 ส่วน)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>แสดงแถบควบคุมด้านบน (3 ส่วน)</span>
            </>
          )}
        </button>
      </div>

      {/* แถบควบคุมด้านบน 3 ส่วน */}
      {showTopControls && (
        <div className="space-y-4">
          {/* ส่วนที่ 1 */}
          <div
            className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center ${cardBase}`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                <Calendar className="h-5 w-5" />
              </div>

              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  รอบสัปดาห์ที่กำลังแสดงผล (จ.–พฤ.)
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <select
                    value={activeWeekId || ''}
                    onChange={(e) => {
                      const nextId = Number(e.target.value);
                      setActiveWeekId(nextId);
                      loadDailyData(nextId);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-sm font-bold outline-none cursor-pointer ${
                      darkMode
                        ? 'border-slate-700 bg-slate-800 text-white'
                        : 'border-slate-300 bg-white text-slate-900'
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
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600/10 px-3 py-1.5 text-xs font-bold text-blue-600 transition hover:bg-blue-600/20 dark:bg-sky-500/15 dark:text-sky-300 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>เพิ่มสัปดาห์</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-500/10 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5" />
                <span>อัปเดตล่าสุด: {lastUpdated}</span>
              </span>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-300 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={() => loadDailyData(activeWeekId)}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>รีโหลดข้อมูลล่าสุด</span>
              </button>
            </div>
          </div>

          {/* ส่วนที่ 2 */}
          <div
            className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 lg:flex-row lg:items-center ${cardBase}`}
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-md shadow-blue-600/25">
                <ListChecks className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-0.5 text-[11px] font-bold text-blue-600 dark:bg-sky-500/15 dark:text-sky-300">
                  ซิงก์อัตโนมัติไปหน้ารวมยอด Admin &amp; หน้าจ่ายเงิน User
                </span>
                <h2 className="mt-1 text-lg font-extrabold sm:text-xl">
                  บันทึกยอดค่าซื้อของรายวัน — {activeWeek?.label || ''} (จันทร์ –
                  พฤหัสบดี)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  สามารถเพิ่มรายการซื้อได้หลายครั้งต่อวัน
                  ระบบนับจำนวนครั้งและรวมยอดแต่ละวันให้อัตโนมัติ
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setBuyerModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-600/10 px-3.5 py-2 text-xs font-bold text-blue-600 transition hover:bg-blue-600/20 dark:text-sky-300 cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>เพิ่มรายชื่อผู้ซื้อใหม่</span>
                </button>
              )}

              {onGoToSummaryTable && (
                <button
                  type="button"
                  onClick={onGoToSummaryTable}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 cursor-pointer"
                >
                  <Table2 className="h-4 w-4" />
                  <span>ดูตารางหน้ารวมยอด</span>
                </button>
              )}
            </div>
          </div>

          {/* ส่วนที่ 3 */}
          <div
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
            className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center ${
              darkMode
                ? 'border-emerald-500/30 bg-emerald-950/20'
                : 'border-emerald-200 bg-emerald-50/60'
            }`}
          >
            <div
              className={`flex flex-1 flex-col justify-between gap-3 rounded-xl border-2 border-dashed p-3.5 sm:flex-row sm:items-center ${
                dragOver
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-emerald-400/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">
                    ลากไฟล์ CSV มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์ (.csv)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ดึงข้อมูลอัตโนมัติทั้งแบบรายครั้ง (ลำดับ + วัน + ยอดเงิน +
                    รายละเอียด) และแบบตารางรายสัปดาห์ (จ.–พฤ.)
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
                className="shrink-0 rounded-xl border border-emerald-500 bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 dark:bg-slate-900 dark:text-emerald-300 cursor-pointer"
              >
                เลือกไฟล์ CSV
              </button>
            </div>

            <div className="flex flex-col items-start gap-1 lg:items-end">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/10 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600/20 dark:text-emerald-300 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>ดาวน์โหลดเทมเพลต CSV รายครั้ง</span>
              </button>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                รองรับการซื้อซ้ำหลายครั้งต่อวันในไฟล์เดียว
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ส่วนกลาง: ฟอร์มเพิ่มรายการซื้อ | สรุปรายบุคคล */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <form
          onSubmit={handleAddEntry}
          className={`space-y-4 rounded-2xl border p-5 lg:col-span-5 ${cardBase}`}
        >
          <div className="flex items-center gap-3 border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                เพิ่มรายการซื้อของ (ครั้งใหม่)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                เลือกผู้ซื้อ วัน และระบุจำนวนเงินของครั้งนั้น
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold">
              1. เลือกรายชื่อผู้ซื้อ (เลือกจากลำดับ หรือ ชื่อ){' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-12 gap-2">
              <div className="relative col-span-4">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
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
                      if (!buyers.length || !selectedBuyer) return;
                      const idx = buyers.findIndex(
                        (b) => b.id === selectedBuyer.id
                      );
                      const next = buyers[(idx + 1) % buyers.length];
                      setSelectedBuyerId(next.id);
                      setSeqInput(String(next.seq_no));
                    }
                  }}
                  className={`w-full rounded-xl border py-2 pl-7 pr-2 text-center text-sm font-extrabold outline-none ${
                    darkMode
                      ? 'border-slate-700 bg-slate-800 text-white'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                />
              </div>

              <select
                value={selectedBuyer?.id || ''}
                onChange={(e) => handleSelectBuyerDropdown(e.target.value)}
                className={`col-span-8 rounded-xl border px-3 py-2 text-sm font-bold outline-none cursor-pointer ${
                  darkMode
                    ? 'border-slate-700 bg-slate-800 text-white'
                    : 'border-slate-300 bg-white text-slate-900'
                }`}
              >
                {buyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.seq_no}. {b.full_name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-slate-400">
              พิมพ์เลขลำดับ หรือกดปุ่ม N เพื่อเลื่อนไปลำดับถัดไป (1→2) และ P
              เพื่อย้อนกลับ (2→1)
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold">
              2. เลือกวันในสัปดาห์ (จ.–พฤ.){' '}
              <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DAYS.map((d) => {
                const active = selectedDay === d.key;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setSelectedDay(d.key)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/30'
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
                3. ยอดเงินครั้งนี้ (บาท / พิมพ์ + - * / ได้){' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  ref={amountInputRef}
                  type="text"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="0.00 หรือ 120+45*2"
                  className={`w-full rounded-xl border px-3 py-2 text-sm font-bold outline-none ${
                    darkMode
                      ? 'border-slate-700 bg-slate-800 text-white focus:border-sky-400'
                      : 'border-slate-300 bg-white text-slate-900 focus:border-blue-600'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setCalcOpen((prev) => !prev)}
                  title="เปิดปุ่มกดเครื่องคิดเลข"
                  className="shrink-0 rounded-xl border border-blue-500/30 bg-blue-600/10 p-2.5 text-blue-600 hover:bg-blue-600/20 dark:text-sky-300 cursor-pointer"
                >
                  <Calculator className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-blue-600/10 px-3 py-1.5 text-xs font-bold text-blue-600 dark:bg-sky-500/15 dark:text-sky-300">
                <span>ผลลัพธ์จากสูตร</span>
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
                className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${
                  darkMode
                    ? 'border-slate-700 bg-slate-800 text-white focus:border-sky-400'
                    : 'border-slate-300 bg-white text-slate-900 focus:border-blue-600'
                }`}
              />
            </div>
          </div>

          {calcOpen && (
            <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-slate-300/60 bg-slate-500/5 p-2.5">
              {[
                '7',
                '8',
                '9',
                '/',
                '4',
                '5',
                '6',
                '*',
                '1',
                '2',
                '3',
                '-',
                'C',
                '0',
                '.',
                '+',
              ].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    if (k === 'C') setAmountInput('');
                    else setAmountInput((prev) => `${prev}${k}`);
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold cursor-pointer ${
                    k === 'C'
                      ? 'bg-rose-500/15 text-rose-500'
                      : darkMode
                        ? 'bg-slate-800 text-white hover:bg-slate-700'
                        : 'bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={submittingEntry || !canEdit}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-extrabold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>
              {submittingEntry ? 'กำลังบันทึก...' : 'บันทึกรายการซื้อครั้งนี้'}
            </span>
          </button>
        </form>

        {/* ขวา: รายละเอียดรายบุคคล */}
        <div
          className={`flex flex-col rounded-2xl border p-5 lg:col-span-7 ${cardBase}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3.5 dark:border-slate-800">
            <div>
              <h3 className="text-base font-extrabold sm:text-lg">
                ลำดับ #{selectedBuyer?.seq_no || '-'} —{' '}
                {selectedBuyer?.full_name || 'ยังไม่มีรายชื่อ'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                แสดงจำนวนครั้งที่ซื้อและยอดเงินแต่ละครั้ง (ลบหรือเพิ่มได้ทันที)
              </p>
            </div>

            <div className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-extrabold text-white shadow-sm">
              รวมทั้งสัปดาห์: {formatMoney(selectedBuyerWeekTotal)} บาท
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-600/10 ring-1 ring-blue-500/40'
                      : darkMode
                        ? 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">{d.label}</span>
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      {list.length} ครั้ง
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-extrabold">
                    {formatMoney(sum)}{' '}
                    <span className="text-[11px] font-medium text-slate-500">
                      บาท
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto pr-1">
            {DAYS.map((d) => {
              const list = selectedBuyerEntriesByDay[d.key] || [];
              const sum = list.reduce(
                (acc, item) => acc + Number(item.amount || 0),
                0
              );

              return (
                <div
                  key={d.key}
                  className={`rounded-xl border p-3.5 ${
                    darkMode
                      ? 'border-slate-800 bg-slate-950/40'
                      : 'border-slate-200/80 bg-slate-50/40'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold">{d.label}</span>
                      <span className="rounded-full bg-blue-600/15 px-2 py-0.5 text-[11px] font-bold text-blue-600 dark:text-sky-300">
                        {list.length} ครั้ง
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-blue-600 dark:text-sky-400">
                      รวม {formatMoney(sum)} บาท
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
                          className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ${
                            darkMode ? 'bg-slate-900' : 'bg-white shadow-2xs'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="font-bold">
                              ครั้งที่ {index + 1}:
                            </span>{' '}
                            <span>{entry.note || 'ไม่ระบุรายละเอียด'}</span>
                            {entry.time_label && (
                              <span className="ml-1.5 text-[11px] text-slate-400">
                                ({entry.time_label})
                              </span>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            <span className="font-extrabold">
                              {formatMoney(entry.amount)} บาท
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

      {/* ตารางภาพรวมทุกคนในสัปดาห์นี้ */}
      <div className={`overflow-hidden rounded-2xl border ${cardBase}`}>
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200/80 p-5 dark:border-slate-800 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold sm:text-lg">
              ภาพรวมจำนวนครั้งและยอดซื้อทุกคนในสัปดาห์นี้
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              คลิกที่ช่องวันของแต่ละคนเพื่อเลือกกรอกเพิ่มหรือดูรายการย่อยทันที
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-blue-600/10 px-3 py-1 text-xs font-bold text-blue-600 dark:bg-sky-500/15 dark:text-sky-300">
            ข้อมูลซิงก์ตรงกันหน้ารวมยอดและหน้าจ่ายเงิน
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr
                className={`border-b text-xs font-bold ${
                  darkMode
                    ? 'border-slate-800 bg-slate-950/70 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <th className="px-4 py-3 text-center w-16">ลำดับ</th>
                <th className="px-4 py-3">รายชื่อผู้ซื้อ</th>
                {DAYS.map((d) => (
                  <th key={d.key} className="px-4 py-3 text-right">
                    {d.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-blue-600 dark:text-sky-400">
                  ยอดรวมสุทธิ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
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
                            ? 'bg-blue-950/30'
                            : 'bg-blue-50/70'
                          : darkMode
                            ? 'hover:bg-slate-800/40'
                            : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3.5 text-center font-bold">
                        {buyer.seq_no}
                      </td>
                      <td className="px-4 py-3.5 font-bold">
                        <button
                          type="button"
                          onClick={() => handleSelectBuyerDropdown(buyer.id)}
                          className="text-left hover:text-blue-600 dark:hover:text-sky-400 cursor-pointer"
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
                                    ? 'text-blue-600 dark:text-sky-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {cell.count} ครั้ง
                              </span>
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-4 py-3.5 text-right text-base font-extrabold text-blue-600 dark:text-sky-400">
                        {formatMoney(grandTotal)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal เพิ่มสัปดาห์ใหม่ */}
      {weekModalOpen && (
        <div
          onClick={() => setWeekModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateWeek}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardBase}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">เพิ่มรอบสัปดาห์ใหม่</h3>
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
                <label className="mb-1 block text-xs font-bold">สัปดาห์ที่</label>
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
                  ชื่อรอบสัปดาห์ (เว้นว่างได้ ระบบจะสร้างให้อัตโนมัติ)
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    วันจันทร์ (เริ่มต้น)
                  </label>
                  <input
                    type="date"
                    required
                    value={weekForm.start_date}
                    onChange={(e) =>
                      setWeekForm((f) => ({ ...f, start_date: e.target.value }))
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
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateBuyer}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardBase}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">เพิ่มรายชื่อผู้ซื้อใหม่</h3>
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
                  ลำดับที่ (เว้นว่างเพื่อรันลำดับถัดไปอัตโนมัติ)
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
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 cursor-pointer"
              >
                บันทึกรายชื่อ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}