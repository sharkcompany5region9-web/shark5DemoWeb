import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Calendar,
  Plus,
  Download,
  RotateCcw,
  Clock,
  QrCode,
  Trash2,
  CheckCircle2,
  FileSpreadsheet,
  Search,
  UserPlus,
  Keyboard,
  Image as ImageIcon,
  Pencil,
  X,
  Eye,
  AlertCircle,
  Wallet,
  UploadCloud,
  Sparkles,
  CreditCard,
  FileText,
} from 'lucide-react';
import {
  compressAndUploadToCloudflare,
  formatImageBytes,
} from '../../../utils/cloudflareImageUpload';

const DAYS = [
  { key: 'mon', label: 'วันจันทร์' },
  { key: 'tue', label: 'วันอังคาร' },
  { key: 'wed', label: 'วันพุธ' },
  { key: 'thu', label: 'วันพฤหัสบดี' },
];

const STATUS_OPTIONS = [
  { value: 'unpaid', label: 'ยังไม่จ่าย' },
  { value: 'pending_review', label: 'รอตรวจสอบ' },
  { value: 'needs_fix', label: 'ต้องแก้ไข' },
  { value: 'paid', label: 'จ่ายแล้ว' },
];

function formatMoney(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function PxSummaryAdmin({
  user,
  darkMode = false,
  refreshTrigger = 0,
}) {
  const role = String(user?.type_user || '').toLowerCase();
  const canEdit = role === 'admin' || role === 'adminpx';

  const [weeks, setWeeks] = useState([]);
  const [activeWeekId, setActiveWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [entries, setEntries] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('--:--:--');
  const [toastMsg, setToastMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [focusedCell, setFocusedCell] = useState({ rowIdx: 0, dayIdx: 0 });
  const [draftAmounts, setDraftAmounts] = useState({});
  const cellRefs = useRef({});

  const [weekModalOpen, setWeekModalOpen] = useState(false);
  const [weekForm, setWeekForm] = useState({
    week_number: 2,
    label: '',
    start_date: '2026-11-09',
    end_date: '2026-11-12',
  });

  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [editingBuyer, setEditingBuyer] = useState(null);
  const [buyerForm, setBuyerForm] = useState({
    seq_no: '',
    full_name: '',
    cadet_no: '',
  });

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrUploading, setQrUploading] = useState(false);
  const [qrDropActive, setQrDropActive] = useState(false);
  const [qrCompressInfo, setQrCompressInfo] = useState(null);
  const [qrForm, setQrForm] = useState({
    title: '',
    account_detail: '',
    promptpay_or_account: '',
    qr_image_url: '',
  });
  const qrFileInputRef = useRef(null);

  const [slipModalItem, setSlipModalItem] = useState(null);
  const fileInputRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const updateTimestamp = () => {
    setLastUpdated(
      new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    );
  };

  const loadSummaryData = async (targetWeekId = null) => {
    setLoading(true);
    try {
      const qs = targetWeekId ? `?weekId=${targetWeekId}` : '';
      const res = await fetch(`/api/px/summary${qs}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'โหลดข้อมูลหน้ารวมยอดไม่สำเร็จ');

      setWeeks(data.weeks || []);
      setActiveWeekId(data.activeWeekId || null);
      setBuyers(data.buyers || []);
      setEntries(data.entries || []);
      setQrCodes(data.qrCodes || []);
      setSubmissions(data.submissions || []);

      const nextDraft = {};
      (data.buyers || []).forEach((b) => {
        DAYS.forEach((d) => {
          const sum = (data.entries || [])
            .filter((e) => e.buyer_id === b.id && e.day_key === d.key)
            .reduce((acc, item) => acc + Number(item.amount || 0), 0);
          nextDraft[`${b.id}:${d.key}`] = sum.toFixed(2);
        });
      });
      setDraftAmounts(nextDraft);
      updateTimestamp();
    } catch (err) {
      showToast(err.message || 'เชื่อมต่อฐานข้อมูล PX ไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummaryData(activeWeekId);
  }, [refreshTrigger]);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) || weeks[0] || null,
    [weeks, activeWeekId]
  );

  const submissionByBuyerId = useMemo(() => {
    const map = {};
    submissions.forEach((s) => {
      map[s.buyer_id] = s;
    });
    return map;
  }, [submissions]);

  const tableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return buyers
      .filter((b) => {
        if (!q) return true;
        return (
          String(b.full_name || '').toLowerCase().includes(q) ||
          String(b.seq_no || '').includes(q)
        );
      })
      .map((b) => {
        const byDay = {};
        let totalAmount = 0;

        DAYS.forEach((d) => {
          const dayEntries = entries.filter(
            (e) => e.buyer_id === b.id && e.day_key === d.key
          );
          const sum = dayEntries.reduce(
            (acc, item) => acc + Number(item.amount || 0),
            0
          );
          byDay[d.key] = {
            sum,
            count: dayEntries.length,
          };
          totalAmount += sum;
        });

        const sub = submissionByBuyerId[b.id] || {
          buyer_id: b.id,
          payment_status: 'unpaid',
          slip_url: '',
          note: '',
        };

        return {
          buyer: b,
          byDay,
          totalAmount,
          submission: sub,
        };
      });
  }, [buyers, entries, searchQuery, submissionByBuyerId]);

  const kpiStats = useMemo(() => {
    const weekTotal = entries.reduce((sum, e) => sum + Number(e.amount || 0), 0);

    const dayTotals = { mon: 0, tue: 0, wed: 0, thu: 0 };
    entries.forEach((e) => {
      if (dayTotals[e.day_key] !== undefined) {
        dayTotals[e.day_key] += Number(e.amount || 0);
      }
    });

    const peakEntry = DAYS.reduce(
      (best, d) =>
        dayTotals[d.key] > best.amount
          ? { label: d.label, amount: dayTotals[d.key] }
          : best,
      { label: 'วันจันทร์', amount: dayTotals.mon }
    );

    let pendingCount = 0;
    let paidTotal = 0;
    let paidCount = 0;
    let unpaidTotal = 0;

    tableRows.forEach((row) => {
      const st = row.submission?.payment_status || 'unpaid';
      if (st === 'pending_review') {
        pendingCount += 1;
      }
      if (st === 'paid') {
        paidTotal += row.totalAmount;
        paidCount += 1;
      } else {
        unpaidTotal += row.totalAmount;
      }
    });

    return {
      weekTotal,
      buyerCount: buyers.length,
      pendingCount,
      paidTotal,
      paidCount,
      unpaidTotal,
      peakDayLabel: peakEntry.label,
      peakDayAmount: peakEntry.amount,
    };
  }, [entries, buyers, tableRows]);

  const columnTotals = useMemo(() => {
    const daySums = { mon: 0, tue: 0, wed: 0, thu: 0 };
    let grandTotal = 0;
    tableRows.forEach((r) => {
      DAYS.forEach((d) => {
        daySums[d.key] += r.byDay[d.key]?.sum || 0;
      });
      grandTotal += r.totalAmount;
    });
    return { daySums, grandTotal };
  }, [tableRows]);

  const pendingItems = useMemo(
    () =>
      tableRows.filter(
        (r) =>
          r.submission?.payment_status === 'pending_review' ||
          r.submission?.payment_status === 'needs_fix'
      ),
    [tableRows]
  );

  const approvedItems = useMemo(
    () => tableRows.filter((r) => r.submission?.payment_status === 'paid'),
    [tableRows]
  );

  const focusCellAt = (rIdx, dIdx) => {
    const safeRow = Math.max(0, Math.min(tableRows.length - 1, rIdx));
    const safeDay = Math.max(0, Math.min(DAYS.length - 1, dIdx));
    setFocusedCell({ rowIdx: safeRow, dayIdx: safeDay });
    const target = cellRefs.current[`${safeRow}-${safeDay}`];
    if (target) {
      target.focus();
      target.select?.();
    }
  };

  const handleCommitDayCell = async (buyerId, dayKey, rawValue) => {
    if (!canEdit || !activeWeek) return;
    const targetAmount = Number(String(rawValue || 0).replace(/,/g, ''));
    if (!Number.isFinite(targetAmount) || targetAmount < 0) {
      showToast('ยอดเงินต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป');
      return;
    }

    const currentSum = entries
      .filter((e) => e.buyer_id === buyerId && e.day_key === dayKey)
      .reduce((acc, item) => acc + Number(item.amount || 0), 0);

    if (Math.abs(currentSum - targetAmount) < 0.01) {
      setDraftAmounts((prev) => ({
        ...prev,
        [`${buyerId}:${dayKey}`]: targetAmount.toFixed(2),
      }));
      return;
    }

    try {
      const res = await fetch('/api/px/summary/cell', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          week_id: activeWeek.id,
          buyer_id: buyerId,
          day_key: dayKey,
          amount: targetAmount,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'อัปเดตยอดไม่สำเร็จ');

      await loadSummaryData(activeWeek.id);
      showToast('อัปเดตยอดรายวันและรวมยอดใหม่เรียบร้อยแล้ว');
    } catch (err) {
      showToast(err.message || 'อัปเดตยอดไม่สำเร็จ');
    }
  };

  const handleUpdatePaymentStatus = async (buyerId, nextStatus, note = '') => {
    if (!canEdit || !activeWeek) return;
    try {
      const currentSub = submissionByBuyerId[buyerId] || {};
      const res = await fetch('/api/px/payment-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          week_id: activeWeek.id,
          buyer_id: buyerId,
          payment_status: nextStatus,
          slip_url: currentSub.slip_url || '',
          note: note || currentSub.note || '',
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'อัปเดตสถานะไม่สำเร็จ');

      setSubmissions((prev) => {
        const idx = prev.findIndex(
          (s) => s.week_id === activeWeek.id && s.buyer_id === buyerId
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = data.submission;
          return copy;
        }
        return [...prev, data.submission];
      });
      updateTimestamp();
      showToast('อัปเดตสถานะการจ่ายเงินแล้ว');
    } catch (err) {
      showToast(err.message || 'อัปเดตสถานะไม่สำเร็จ');
    }
  };

  const handleSelectQrCode = async (qrId) => {
    if (!canEdit) return;
    try {
      const res = await fetch(`/api/px/qr-codes/${qrId}/select`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      if (!res.ok) throw new Error('เลือก QR Code ไม่สำเร็จ');
      setQrCodes((prev) =>
        prev.map((q) => ({ ...q, is_selected: q.id === qrId }))
      );
      showToast('เลือก QR Code สำหรับใช้งานในสัปดาห์นี้แล้ว');
    } catch (err) {
      showToast(err.message || 'เลือก QR Code ไม่สำเร็จ');
    }
  };

  const handleUploadQrImageFromDevice = async (file) => {
    if (!file || !canEdit) return;
    setQrUploading(true);
    try {
      const uploaded = await compressAndUploadToCloudflare({
        file,
        user,
        folder: 'px-qrcodes',
        maxWidth: 1280,
        quality: 0.82,
        onPreview: (previewUrl) => {
          setQrForm((prev) => ({ ...prev, qr_image_url: previewUrl }));
        },
      });

      setQrForm((prev) => ({ ...prev, qr_image_url: uploaded.url }));
      setQrCompressInfo({
        originalSize: uploaded.originalSize,
        compressedSize: uploaded.compressedSize,
      });
      showToast('บีบอัดและอัปโหลดรูป QR Code ขึ้น Cloudflare แล้ว');
    } catch (err) {
      showToast(err.message || 'อัปโหลดรูป QR Code ไม่สำเร็จ');
    } finally {
      setQrUploading(false);
    }
  };

  const handleCreateQrCode = async (e) => {
    e.preventDefault();
    if (!canEdit || !qrForm.title.trim()) return;
    try {
      const res = await fetch('/api/px/qr-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          ...qrForm,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'เพิ่ม QR Code ไม่สำเร็จ');

      setQrCodes((prev) => [...prev, data.qrCode]);
      setQrForm({
        title: '',
        account_detail: '',
        promptpay_or_account: '',
        qr_image_url: '',
      });
      setQrCompressInfo(null);
      setQrModalOpen(false);
      showToast('เพิ่มบัญชี / QR Code รับเงินใหม่แล้ว');
    } catch (err) {
      showToast(err.message || 'เพิ่ม QR Code ไม่สำเร็จ');
    }
  };

  const handleDeleteQrCode = async (qrId) => {
    if (!canEdit) return;
    try {
      await fetch(`/api/px/qr-codes/${qrId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      setQrCodes((prev) => prev.filter((q) => q.id !== qrId));
      showToast('ลบ QR Code แล้ว');
    } catch {
      showToast('ลบ QR Code ไม่สำเร็จ');
    }
  };

  const handleSaveBuyer = async (e) => {
    e.preventDefault();
    if (!canEdit || !buyerForm.full_name.trim()) return;
    try {
      const url = editingBuyer
        ? `/api/px/buyers/${editingBuyer.id}`
        : '/api/px/buyers';
      const method = editingBuyer ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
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
      if (!res.ok) throw new Error(data.error || 'บันทึกผู้ซื้อไม่สำเร็จ');

      await loadSummaryData(activeWeekId);
      setBuyerModalOpen(false);
      setEditingBuyer(null);
      setBuyerForm({ seq_no: '', full_name: '', cadet_no: '' });
      showToast(
        editingBuyer ? 'แก้ไขข้อมูลผู้ซื้อเรียบร้อยแล้ว' : 'เพิ่มผู้ซื้อใหม่แล้ว'
      );
    } catch (err) {
      showToast(err.message || 'บันทึกผู้ซื้อไม่สำเร็จ');
    }
  };

  const handleDeleteBuyer = async (buyerId) => {
    if (!canEdit) return;
    try {
      await fetch(`/api/px/buyers/${buyerId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      setBuyers((prev) => prev.filter((b) => b.id !== buyerId));
      showToast('ลบรายชื่อผู้ซื้อเรียบร้อยแล้ว');
    } catch {
      showToast('ลบรายชื่อไม่สำเร็จ');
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
      showToast(`เพิ่ม "${data.week.label}" เรียบร้อยแล้ว`);
    } catch (err) {
      showToast(err.message || 'เพิ่มสัปดาห์ไม่สำเร็จ');
    }
  };

  const handleExportExcel = () => {
    const aoa = [
      [
        'ลำดับ',
        'รายชื่อผู้ซื้อ',
        'วันจันทร์',
        'วันอังคาร',
        'วันพุธ',
        'วันพฤหัสบดี',
        'ยอดรวม',
        'สถานะจ่าย',
      ],
      ...tableRows.map((r) => {
        const stLabel =
          STATUS_OPTIONS.find((s) => s.value === r.submission?.payment_status)
            ?.label || 'ยังไม่จ่าย';
        return [
          r.buyer.seq_no,
          r.buyer.full_name,
          Number(r.byDay.mon.sum.toFixed(2)),
          Number(r.byDay.tue.sum.toFixed(2)),
          Number(r.byDay.wed.sum.toFixed(2)),
          Number(r.byDay.thu.sum.toFixed(2)),
          Number(r.totalAmount.toFixed(2)),
          stLabel,
        ];
      }),
      [
        '',
        `รวมยอดสุทธิ (${tableRows.length} คน)`,
        Number(columnTotals.daySums.mon.toFixed(2)),
        Number(columnTotals.daySums.tue.toFixed(2)),
        Number(columnTotals.daySums.wed.toFixed(2)),
        Number(columnTotals.daySums.thu.toFixed(2)),
        Number(columnTotals.grandTotal.toFixed(2)),
        '',
      ],
    ];

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'หน้ารวมยอด PX');
    XLSX.writeFile(wb, `px-summary-week-${activeWeek?.week_number || 1}.xlsx`);
    showToast('ส่งออกไฟล์ Excel (.xlsx) เรียบร้อยแล้ว');
  };

  const handleDownloadTemplate = () => {
    const aoa = [
      [
        'ลำดับ',
        'รายชื่อผู้ซื้อ',
        'วันจันทร์',
        'วันอังคาร',
        'วันพุธ',
        'วันพฤหัสบดี',
      ],
      [1, 'นภาวรรณ ศรีสุข', 450, 320, 580, 250],
      [2, 'อานนท์ วัฒนากูล', 600, 410, 0, 590],
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'px-summary-template.xlsx');
  };

  const handleImportSpreadsheet = async (file) => {
    if (!file || !activeWeek) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

      const importedItems = [];
      for (let i = 1; i < rows.length; i += 1) {
        const r = rows[i];
        if (!r || !r.length) continue;
        const seq = Number(r[0]);
        const buyer = buyers.find((b) => Number(b.seq_no) === seq);
        if (!buyer) continue;

        const dayMap = [
          { key: 'mon', amt: Number(r[2] || 0) },
          { key: 'tue', amt: Number(r[3] || 0) },
          { key: 'wed', amt: Number(r[4] || 0) },
          { key: 'thu', amt: Number(r[5] || 0) },
        ];

        dayMap.forEach((dm) => {
          if (Number.isFinite(dm.amt) && dm.amt > 0) {
            importedItems.push({
              buyer_id: buyer.id,
              day_key: dm.key,
              amount: dm.amt,
              note: 'นำเข้าจากไฟล์ Excel',
            });
          }
        });
      }

      if (!importedItems.length) {
        showToast('ไม่พบข้อมูลยอดเงินที่นำเข้าได้ในไฟล์');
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
          items: importedItems,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'นำเข้าไม่สำเร็จ');

      await loadSummaryData(activeWeek.id);
      showToast(
        `นำเข้าข้อมูลจากไฟล์สำเร็จ ${data.count || importedItems.length} รายการ`
      );
    } catch (err) {
      showToast(err.message || 'นำเข้าไฟล์ไม่สำเร็จ');
    }
  };

  const cardSurface = darkMode
    ? 'border-slate-800 bg-slate-900 text-slate-100'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-2xs';

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-3 py-5 sm:px-6 lg:px-8">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div
        className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 lg:flex-row lg:items-center ${cardSurface}`}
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
                  loadSummaryData(nextId);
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
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => loadSummaryData(activeWeekId)}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>รีโหลดข้อมูลล่าสุด</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            ยอดค่าซื้อของรวมทั้งสัปดาห์
          </p>
          <p className="mt-2 text-2xl font-extrabold">
            {formatMoney(kpiStats.weekTotal)}{' '}
            <span className="text-sm font-semibold text-slate-500">บาท</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            ผู้ซื้อทั้งหมด {kpiStats.buyerCount} คน
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            รอตรวจสอบสลิป
          </p>
          <p className="mt-2 text-2xl font-extrabold text-amber-500">
            {kpiStats.pendingCount}{' '}
            <span className="text-sm font-semibold text-slate-500">รายการ</span>
          </p>
          <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">
            ตรวจสอบสลิปด้านล่างเพื่ออนุมัติ
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            อนุมัติจ่ายแล้ว
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatMoney(kpiStats.paidTotal)}{' '}
            <span className="text-sm font-semibold text-slate-500">บาท</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {kpiStats.paidCount} รายการอนุมัติแล้ว
          </p>
        </div>

        <div className={`rounded-2xl border p-5 ${cardSurface}`}>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            ค้างจ่าย / ยังไม่จ่าย / แก้ไข
          </p>
          <p className="mt-2 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {formatMoney(kpiStats.unpaidTotal)}{' '}
            <span className="text-sm font-semibold text-slate-500">บาท</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            วันยอดสูงสุด: {kpiStats.peakDayLabel} (
            {formatMoney(kpiStats.peakDayAmount)} บ.)
          </p>
        </div>
      </div>

      <div className={`space-y-4 rounded-2xl border p-5 ${cardSurface}`}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                จัดการ QR Code รับเงินประจำสัปดาห์ (Admin เลือกใช้งาน 1 อัน/สัปดาห์)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                เพิ่มรายการ QR Code ได้หลายบัญชี และเลือก 1 QR Code
                เพื่อแสดงให้ User และ ID พิเศษโอนเงินในสัปดาห์นี้
              </p>
            </div>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setQrCompressInfo(null);
                setQrModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่ม QR Code ใหม่</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {qrCodes.map((qr) => {
            const active = Boolean(qr.is_selected);
            return (
              <div
                key={qr.id}
                onClick={() => handleSelectQrCode(qr.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-600/5 ring-2 ring-blue-500/25'
                    : darkMode
                      ? 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                      {qr.qr_image_url ? (
                        <img
                          src={qr.qr_image_url}
                          alt={qr.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <QrCode className="h-6 w-6 text-slate-700 dark:text-slate-200" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold">{qr.title}</h4>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {qr.account_detail}
                      </p>
                      {qr.promptpay_or_account && (
                        <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                          {qr.promptpay_or_account}
                        </p>
                      )}
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQrCode(qr.id);
                      }}
                      title="ลบ QR Code"
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between pt-2">
                  {active ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>ใช้งานในสัปดาห์นี้</span>
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">
                      คลิกเพื่อเลือกใช้ในสัปดาห์นี้
                    </span>
                  )}

                  <span className="text-xs font-bold text-blue-600 dark:text-sky-400">
                    {active ? 'เลือกอยู่ (1/1)' : 'เลือกอันนี้'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={`overflow-hidden rounded-2xl border ${
          darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#071326] to-[#0f2952] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                รายการรอตรวจสอบสลิป &amp; ยืนยันการจ่ายเงิน
              </h3>
              <p className="text-xs text-slate-300">
                แยกกรอบชัดเจนระหว่างสลิปที่รอตรวจสอบและยืนยัน กับสลิปที่ยืนยันอนุมัติแล้ว
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-amber-400/20 px-3 py-1 text-amber-300 ring-1 ring-amber-400/40">
              {pendingItems.length} รายการรอตรวจ
            </span>
            <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-emerald-300 ring-1 ring-emerald-400/40">
              {approvedItems.length} ยืนยันแล้ว
            </span>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-2xl border border-amber-300/80 bg-amber-50/40 p-4 dark:border-amber-500/30 dark:bg-amber-950/15">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                <h4 className="text-sm font-extrabold">
                  1. สลิปที่รอตรวจสอบและยืนยัน
                </h4>
              </div>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                {pendingItems.length} รายการ
              </span>
            </div>

            {pendingItems.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                ไม่มีรายการรอตรวจสอบสลิปในขณะนี้
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {pendingItems.map((item) => {
                  const isNeedsFix =
                    item.submission?.payment_status === 'needs_fix';
                  return (
                    <div
                      key={item.buyer.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 ${
                        isNeedsFix
                          ? 'border-rose-300 bg-white dark:border-rose-500/40 dark:bg-slate-900'
                          : 'border-amber-200 bg-white dark:border-amber-500/30 dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold">
                              {item.buyer.full_name}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                isNeedsFix
                                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {isNeedsFix ? 'ต้องแก้ไข' : 'รอตรวจสอบ'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-extrabold text-blue-600 dark:text-sky-400">
                            ยอดรวม: {formatMoney(item.totalAmount)} บาท
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            หมายเหตุ: {item.submission?.note || 'ส่งสลิปแล้ว'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSlipModalItem(item)}
                          className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                          title="ดูสลิป"
                        >
                          {item.submission?.slip_url ? (
                            <img
                              src={item.submission.slip_url}
                              alt="สลิป"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePaymentStatus(item.buyer.id, 'paid')
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>อนุมัติจ่ายแล้ว</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleUpdatePaymentStatus(
                              item.buyer.id,
                              'needs_fix',
                              'ยอดโอนไม่ครบ / กรุณาแนบสลิปใหม่'
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-300 cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>ต้องแก้ไข</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="text-center">
            <span className="inline-block rounded-full border border-slate-200 px-3 py-0.5 text-[11px] text-slate-400 dark:border-slate-800">
              แยกส่วนรายการที่ยืนยันแล้วด้านล่าง
            </span>
          </div>

          <div className="rounded-2xl border border-emerald-300/80 bg-emerald-50/40 p-4 dark:border-emerald-500/30 dark:bg-emerald-950/15">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <h4 className="text-sm font-extrabold">
                  2. สลิปที่ยืนยันแล้ว (อนุมัติจ่ายแล้ว)
                </h4>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {approvedItems.length} รายการ
              </span>
            </div>

            {approvedItems.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-400">
                ยังไม่มีรายการที่ยืนยันการจ่ายเงินในสัปดาห์นี้
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {approvedItems.map((item) => (
                  <div
                    key={item.buyer.id}
                    className="flex flex-col justify-between rounded-2xl border border-emerald-200 bg-white p-4 dark:border-emerald-500/30 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold">
                            {item.buyer.full_name}
                          </span>
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            จ่ายแล้ว
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          ยอดรวม: {formatMoney(item.totalAmount)} บาท
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          หมายเหตุ: {item.submission?.note || 'อนุมัติแล้ว'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSlipModalItem(item)}
                        className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40 text-emerald-700 cursor-pointer"
                      >
                        {item.submission?.slip_url ? (
                          <img
                            src={item.submission.slip_url}
                            alt="สลิป"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSlipModalItem(item)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>ดูสลิปที่ยืนยัน</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdatePaymentStatus(
                            item.buyer.id,
                            'pending_review'
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-500 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>ยกเลิกยืนยัน</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`space-y-4 rounded-2xl border p-5 ${cardSurface}`}>
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-base font-extrabold sm:text-lg">
              ตารางค่าซื้อของ — {activeWeek?.label || ''} (จันทร์ – พฤหัสบดี)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              แก้ตัวเลขรายวันในตารางได้ทันที ยอดรวมและหน้าผู้ใช้อัปเดตอัตโนมัติ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารายชื่อผู้ซื้อ..."
                className={`rounded-xl border py-2 pl-8 pr-3 text-xs outline-none ${
                  darkMode
                    ? 'border-slate-700 bg-slate-800 text-white'
                    : 'border-slate-300 bg-white text-slate-900'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              <span>ดาวน์โหลดเทมเพลต Excel</span>
            </button>

            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setEditingBuyer(null);
                  setBuyerForm({ seq_no: '', full_name: '', cadet_no: '' });
                  setBuyerModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-500 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>เพิ่มผู้ซื้อ</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleImportSpreadsheet(f);
            }}
            className={`flex items-center justify-between gap-3 rounded-2xl border-2 border-dashed px-4 py-3 lg:col-span-7 ${
              darkMode
                ? 'border-emerald-500/40 bg-emerald-950/15'
                : 'border-emerald-300 bg-emerald-50/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold sm:text-sm">
                  วางไฟล์ Excel ที่มี หรือคลิกเลือกไฟล์ (.xlsx, .xls, .csv)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  กรอกข้อมูลใน Excel แล้วบันทึกไฟล์
                  ลากมาวางเพื่อดึงเข้าตารางสัปดาห์นี้ทันที
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportSpreadsheet(f);
                e.target.value = '';
              }}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0 rounded-xl border border-emerald-500 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:bg-slate-900 dark:text-emerald-300 cursor-pointer"
            >
              เลือกไฟล์
            </button>
          </div>

          <div
            className={`flex flex-col justify-center rounded-2xl border px-4 py-3 lg:col-span-5 ${
              darkMode
                ? 'border-indigo-500/30 bg-indigo-950/20'
                : 'border-indigo-200 bg-indigo-50/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                <Keyboard className="h-4 w-4" />
                <span>โหมดเลื่อนด้วยลูกศร ขึ้น-ลง-ซ้าย-ขวา พร้อมใช้งาน</span>
              </span>
              <span className="rounded-md bg-indigo-600/15 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                แถว {focusedCell.rowIdx + 1} • คอลัมน์ {focusedCell.dayIdx + 1}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              ใช้ปุ่ม ↑ ↓ ← → เลื่อนช่องกรอกได้โดยไม่ต้องใช้เมาส์ • กด Enter
              ลงแถวถัดไป • กด Tab ไปช่องถัดไป • พิมพ์ทับตัวเลขได้ทันที
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr
                className={`border-b text-xs font-bold ${
                  darkMode
                    ? 'border-slate-800 bg-slate-950/70 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <th className="px-3 py-3 text-center w-14">ลำดับ</th>
                <th className="px-4 py-3">รายชื่อผู้ซื้อ</th>
                {DAYS.map((d) => (
                  <th key={d.key} className="px-3 py-3 text-right">
                    {d.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-blue-600 dark:text-sky-400">
                  ยอดรวม
                </th>
                <th className="px-3 py-3 text-center">สถานะจ่าย</th>
                <th className="px-3 py-3 text-center w-24">จัดการ</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-8 text-center text-sm text-slate-400"
                  >
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : tableRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-8 text-center text-sm text-slate-400"
                  >
                    ไม่พบรายชื่อผู้ซื้อ
                  </td>
                </tr>
              ) : (
                tableRows.map((row, rIdx) => {
                  const { buyer, byDay, totalAmount, submission } = row;
                  const cellTotal = DAYS.reduce(
                    (acc, d) =>
                      acc +
                      Number(
                        String(
                          draftAmounts[`${buyer.id}:${d.key}`] ??
                            byDay[d.key].sum
                        ).replace(/,/g, '') || 0
                      ),
                    0
                  );

                  return (
                    <tr
                      key={buyer.id}
                      className={
                        darkMode
                          ? 'hover:bg-slate-800/40'
                          : 'hover:bg-slate-50/80'
                      }
                    >
                      <td className="px-3 py-3 text-center font-bold">
                        {buyer.seq_no}
                      </td>
                      <td className="px-4 py-3 font-bold">{buyer.full_name}</td>

                      {DAYS.map((d, dIdx) => {
                        const key = `${buyer.id}:${d.key}`;
                        const val =
                          draftAmounts[key] ?? byDay[d.key].sum.toFixed(2);
                        const isFocused =
                          focusedCell.rowIdx === rIdx &&
                          focusedCell.dayIdx === dIdx;

                        return (
                          <td key={d.key} className="px-2.5 py-2 text-right">
                            <input
                              ref={(el) => {
                                cellRefs.current[`${rIdx}-${dIdx}`] = el;
                              }}
                              type="text"
                              readOnly={!canEdit}
                              value={val}
                              onFocus={() =>
                                setFocusedCell({ rowIdx: rIdx, dayIdx: dIdx })
                              }
                              onChange={(e) =>
                                setDraftAmounts((prev) => ({
                                  ...prev,
                                  [key]: e.target.value,
                                }))
                              }
                              onBlur={(e) =>
                                handleCommitDayCell(
                                  buyer.id,
                                  d.key,
                                  e.target.value
                                )
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'ArrowRight') {
                                  e.preventDefault();
                                  focusCellAt(rIdx, dIdx + 1);
                                } else if (e.key === 'ArrowLeft') {
                                  e.preventDefault();
                                  focusCellAt(rIdx, dIdx - 1);
                                } else if (
                                  e.key === 'ArrowDown' ||
                                  e.key === 'Enter'
                                ) {
                                  e.preventDefault();
                                  handleCommitDayCell(
                                    buyer.id,
                                    d.key,
                                    e.currentTarget.value
                                  );
                                  focusCellAt(rIdx + 1, dIdx);
                                } else if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  focusCellAt(rIdx - 1, dIdx);
                                }
                              }}
                              className={`w-24 rounded-lg border px-2.5 py-1.5 text-right text-xs font-bold outline-none transition ${
                                isFocused
                                  ? 'border-blue-500 ring-2 ring-blue-500/25'
                                  : darkMode
                                    ? 'border-slate-700/80 bg-slate-800/70'
                                    : 'border-slate-200 bg-white'
                              }`}
                            />
                          </td>
                        );
                      })}

                      <td className="px-4 py-3 text-right font-extrabold text-blue-600 dark:text-sky-400">
                        {formatMoney(cellTotal || totalAmount)}
                      </td>

                      <td className="px-3 py-2 text-center">
                        <select
                          disabled={!canEdit}
                          value={submission?.payment_status || 'unpaid'}
                          onChange={(e) =>
                            handleUpdatePaymentStatus(
                              buyer.id,
                              e.target.value
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold outline-none cursor-pointer ${
                            darkMode
                              ? 'border-slate-700 bg-slate-800 text-white'
                              : 'border-slate-300 bg-white text-slate-800'
                          }`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-3 py-2 text-center">
                        <div className="inline-flex items-center gap-1">
                          {submission?.slip_url && (
                            <button
                              type="button"
                              onClick={() => setSlipModalItem(row)}
                              title="ดูสลิป"
                              className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-500/10 dark:text-sky-400 cursor-pointer"
                            >
                              <ImageIcon className="h-4 w-4" />
                            </button>
                          )}
                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBuyer(buyer);
                                  setBuyerForm({
                                    seq_no: String(buyer.seq_no),
                                    full_name: buyer.full_name,
                                    cadet_no: buyer.cadet_no || '',
                                  });
                                  setBuyerModalOpen(true);
                                }}
                                title="แก้ไขผู้ซื้อ"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/10 hover:text-blue-600 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBuyer(buyer.id)}
                                title="ลบผู้ซื้อ"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            <tfoot>
              <tr className="bg-[#071326] text-xs font-extrabold text-white sm:text-sm">
                <td colSpan={2} className="px-4 py-3.5">
                  รวมยอดสุทธิ ({tableRows.length} คน)
                </td>
                <td className="px-3 py-3.5 text-right">
                  {formatMoney(columnTotals.daySums.mon)}
                </td>
                <td className="px-3 py-3.5 text-right">
                  {formatMoney(columnTotals.daySums.tue)}
                </td>
                <td className="px-3 py-3.5 text-right">
                  {formatMoney(columnTotals.daySums.wed)}
                </td>
                <td className="px-3 py-3.5 text-right">
                  {formatMoney(columnTotals.daySums.thu)}
                </td>
                <td className="px-4 py-3.5 text-right text-amber-300">
                  {formatMoney(columnTotals.grandTotal)}
                </td>
                <td colSpan={2} className="px-3 py-3.5 text-center text-slate-300">
                  บาท
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {weekModalOpen && (
        <div
          onClick={() => setWeekModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleCreateWeek}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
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
                  ชื่อรอบสัปดาห์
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
                  <label className="mb-1 block text-xs font-bold">เริ่มต้น</label>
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
                  <label className="mb-1 block text-xs font-bold">สิ้นสุด</label>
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
                บันทึกสัปดาห์
              </button>
            </div>
          </form>
        </div>
      )}

      {buyerModalOpen && (
        <div
          onClick={() => setBuyerModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveBuyer}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {editingBuyer ? 'แก้ไขข้อมูลผู้ซื้อ' : 'เพิ่มรายชื่อผู้ซื้อใหม่'}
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
                <label className="mb-1 block text-xs font-bold">ลำดับที่</label>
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
                  ชื่อ-นามสกุลผู้ซื้อ *
                </label>
                <input
                  type="text"
                  required
                  value={buyerForm.full_name}
                  onChange={(e) =>
                    setBuyerForm((f) => ({ ...f, full_name: e.target.value }))
                  }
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
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}

      {qrModalOpen && (
        <div
          onClick={() => setQrModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleCreateQrCode}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl overflow-hidden rounded-3xl border shadow-2xl transition-all ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-slate-100'
                : 'border-slate-200/90 bg-white text-slate-900'
            }`}
          >
            <div className="relative bg-gradient-to-r from-[#071326] via-[#0c2347] to-[#133b7a] px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-400/20 text-sky-300 ring-1 ring-white/20">
                    <QrCode className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-200 ring-1 ring-sky-300/30">
                      <Sparkles className="h-3 w-3" />
                      <span>บีบอัดรูปอัตโนมัติ + Cloudflare R2</span>
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold tracking-tight">
                      เพิ่ม QR Code / บัญชีรับเงิน
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="rounded-xl p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="max-h-[78vh] space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold">
                    <Wallet className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                    <span>ชื่อบัญชี / QR Code</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={qrForm.title}
                    onChange={(e) =>
                      setQrForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="เช่น พร้อมเพย์กองกลางหลัก (Admin 1)"
                    className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm font-semibold outline-none transition ${
                      darkMode
                        ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20'
                        : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15'
                    }`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold">
                    <CreditCard className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                    <span>เลขพร้อมเพย์ / เลขบัญชี</span>
                  </label>
                  <input
                    type="text"
                    value={qrForm.promptpay_or_account}
                    onChange={(e) =>
                      setQrForm((f) => ({
                        ...f,
                        promptpay_or_account: e.target.value,
                      }))
                    }
                    placeholder="เช่น 089-123-4567"
                    className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm font-semibold outline-none transition ${
                      darkMode
                        ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20'
                        : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15'
                    }`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold">
                    <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                    <span>รายละเอียดผู้รับเงิน</span>
                  </label>
                  <input
                    type="text"
                    value={qrForm.account_detail}
                    onChange={(e) =>
                      setQrForm((f) => ({
                        ...f,
                        account_detail: e.target.value,
                      }))
                    }
                    placeholder="เช่น กองกลางค่าซื้อของประจำสัปดาห์"
                    className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm font-semibold outline-none transition ${
                      darkMode
                        ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20'
                        : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/15'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-between text-xs font-extrabold">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                    <span>รูป QR Code จากเครื่อง (อัปโหลดขึ้น Cloudflare)</span>
                  </span>
                  {qrCompressInfo && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      บีบอัด {formatImageBytes(qrCompressInfo.originalSize)} →{' '}
                      {formatImageBytes(qrCompressInfo.compressedSize)}
                    </span>
                  )}
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setQrDropActive(true);
                  }}
                  onDragLeave={() => setQrDropActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setQrDropActive(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleUploadQrImageFromDevice(f);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-4 transition ${
                    qrDropActive
                      ? 'border-blue-500 bg-blue-600/10'
                      : darkMode
                        ? 'border-slate-700 bg-slate-950/60 hover:border-sky-500/60'
                        : 'border-blue-200 bg-blue-50/40 hover:border-blue-400'
                  }`}
                >
                  <input
                    ref={qrFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadQrImageFromDevice(f);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />

                  <div className="flex flex-col items-center gap-4 sm:flex-row">
                    <div
                      onClick={() => qrFileInputRef.current?.click()}
                      className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900 cursor-pointer"
                    >
                      {qrForm.qr_image_url ? (
                        <img
                          src={qrForm.qr_image_url}
                          alt="ตัวอย่าง QR Code"
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <QrCode className="h-10 w-10 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-sm font-extrabold">
                        {qrUploading
                          ? 'กำลังบีบอัดและอัปโหลดรูปขึ้น Cloudflare...'
                          : 'ลากรูป QR Code มาวางที่นี่ หรือเลือกไฟล์จากเครื่อง'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        ระบบจะบีบอัดขนาดรูปอัตโนมัติและเก็บไฟล์บน Cloudflare
                        R2 เพื่อใช้งานร่วมกับหน้าต่อๆ ไป
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <button
                          type="button"
                          disabled={qrUploading}
                          onClick={() => qrFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
                        >
                          <UploadCloud className="h-4 w-4" />
                          <span>
                            {qrUploading
                              ? 'กำลังอัปโหลด...'
                              : 'เลือกรูปจากเครื่อง'}
                          </span>
                        </button>

                        {qrForm.qr_image_url && (
                          <button
                            type="button"
                            onClick={() => {
                              setQrForm((f) => ({ ...f, qr_image_url: '' }));
                              setQrCompressInfo(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>ลบรูป</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  value={qrForm.qr_image_url}
                  onChange={(e) =>
                    setQrForm((f) => ({ ...f, qr_image_url: e.target.value }))
                  }
                  placeholder="ลิงก์รูปบน Cloudflare R2 จะขึ้นอัตโนมัติหลังเลือกรูป"
                  className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${
                    darkMode
                      ? 'border-slate-800 bg-slate-950/60 text-slate-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 px-6 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={qrUploading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>บันทึก QR Code</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {slipModalItem && (
        <div
          onClick={() => setSlipModalItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                สลิปการโอนเงิน — {slipModalItem.buyer.full_name}
              </h3>
              <button
                type="button"
                onClick={() => setSlipModalItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-blue-600 dark:text-sky-400">
              ยอดรวมที่ต้องชำระ: {formatMoney(slipModalItem.totalAmount)} บาท
            </p>

            {slipModalItem.submission?.slip_url ? (
              <img
                src={slipModalItem.submission.slip_url}
                alt="สลิปโอนเงิน"
                className="max-h-80 w-full rounded-xl object-contain bg-slate-100 dark:bg-slate-800"
              />
            ) : (
              <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-700">
                <AlertCircle className="mb-2 h-6 w-6" />
                <span>ยังไม่มีรูปสลิปแนบในระบบ</span>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlipModalItem(null)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}