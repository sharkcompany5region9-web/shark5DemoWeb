import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Sparkles,
  CreditCard,
  FileText,
} from 'lucide-react';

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

function normalizePromptPayId(raw) {
  return String(raw || '').replace(/\D/g, '');
}

const INITIAL_CONFIRM_STATE = {
  open: false,
  title: 'ยืนยันการลบข้อมูล',
  message: 'คุณแน่ใจหรือไม่ว่าต้องการดำเนินการนี้?',
  itemLabel: '',
  confirmText: 'ยืนยันลบ',
  cancelText: 'ยกเลิก',
  tone: 'danger', // 'danger' | 'warning' | 'info'
  loading: false,
  onConfirm: null,
};

function ConfirmActionCard({
  open,
  title = 'ยืนยันการลบข้อมูล',
  message = 'คุณแน่ใจหรือไม่ว่าต้องการดำเนินการนี้?',
  itemLabel = '',
  confirmText = 'ยืนยันลบ',
  cancelText = 'ยกเลิก',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const isWarning = tone === 'warning';
  const isInfo = tone === 'info';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="px-confirm-title"
      onClick={loading ? undefined : onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071326]/70 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-blue-200/90 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      >
        <div className="bg-gradient-to-r from-[#071326] via-[#0c2347] to-[#1d4ed8] px-6 py-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ring-white/20 ${
                  isWarning
                    ? 'bg-amber-400/20 text-amber-300'
                    : isInfo
                      ? 'bg-sky-400/20 text-sky-200'
                      : 'bg-rose-500/20 text-rose-200'
                }`}
              >
                {isInfo ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
              </div>
              <div>
                <h3
                  id="px-confirm-title"
                  className="text-base font-extrabold tracking-tight"
                >
                  {title}
                </h3>
                <p className="text-[11px] text-blue-100/90">
                  {isWarning
                    ? 'ยืนยันการเปลี่ยนสถานะรายการนี้'
                    : isInfo
                      ? 'ตรวจสอบข้อมูลก่อนดำเนินการ'
                      : 'การดำเนินการนี้ไม่สามารถย้อนกลับได้'}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              aria-label="ปิดหน้าต่างยืนยัน"
              className="rounded-xl p-1.5 text-slate-300 transition hover:bg-white/15 hover:text-white disabled:opacity-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3.5 p-6">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {message}
          </p>

          {itemLabel ? (
            <div className="rounded-2xl border border-blue-200/80 bg-blue-50/80 px-4 py-3 text-sm font-bold text-[#0c2347] dark:border-sky-500/30 dark:bg-sky-950/35 dark:text-sky-200">
              {itemLabel}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              {cancelText}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white shadow-sm transition disabled:opacity-60 cursor-pointer ${
                isWarning
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : isInfo
                    ? 'bg-blue-600 hover:bg-blue-500'
                    : 'bg-rose-600 hover:bg-rose-500'
              }`}
            >
              {!isInfo && <Trash2 className="h-3.5 w-3.5" />}
              <span>{loading ? 'กำลังดำเนินการ...' : confirmText}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function useConfirmAction() {
  const [confirmState, setConfirmState] = useState(INITIAL_CONFIRM_STATE);

  const openConfirm = useCallback((config) => {
    setConfirmState({
      ...INITIAL_CONFIRM_STATE,
      ...config,
      open: true,
      loading: false,
    });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState((prev) => (prev.loading ? prev : { ...prev, open: false }));
  }, []);

  const runConfirm = useCallback(async () => {
    if (!confirmState.onConfirm) return;
    try {
      setConfirmState((prev) => ({ ...prev, loading: true }));
      await confirmState.onConfirm();
      setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
    } catch {
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  }, [confirmState.onConfirm]);

  const confirmProps = {
    open: confirmState.open,
    title: confirmState.title,
    message: confirmState.message,
    itemLabel: confirmState.itemLabel,
    confirmText: confirmState.confirmText,
    cancelText: confirmState.cancelText,
    tone: confirmState.tone,
    loading: confirmState.loading,
    onCancel: closeConfirm,
    onConfirm: runConfirm,
  };

  return { openConfirm, confirmProps };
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
  const [qrSaving, setQrSaving] = useState(false);
  const [qrForm, setQrForm] = useState({
    title: '',
    account_detail: '',
    promptpay_or_account: '',
  });

  const [slipModalItem, setSlipModalItem] = useState(null);
  const fileInputRef = useRef(null);

  const { openConfirm, confirmProps } = useConfirmAction();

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
      if (st === 'pending_review') pendingCount += 1;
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

  const requestCancelApproval = (item) => {
    openConfirm({
      title: 'ยืนยันการยกเลิกการอนุมัติ',
      message: 'แน่ใจว่าต้องการยกเลิกยืนยันสลิปและย้ายกลับไปรอตรวจสอบใช่หรือไม่?',
      itemLabel: `${item.buyer.full_name} — ยอด ${formatMoney(item.totalAmount)} บาท`,
      confirmText: 'ยืนยันยกเลิก',
      tone: 'warning',
      onConfirm: () =>
        handleUpdatePaymentStatus(item.buyer.id, 'pending_review'),
    });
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
      if (!res.ok) throw new Error('เลือกบัญชีพร้อมเพย์ไม่สำเร็จ');
      setQrCodes((prev) =>
        prev.map((q) => ({ ...q, is_selected: q.id === qrId }))
      );
      showToast('เลือกบัญชีพร้อมเพย์สำหรับเจน QR ตามยอดในสัปดาห์นี้แล้ว');
    } catch (err) {
      showToast(err.message || 'เลือกบัญชีพร้อมเพย์ไม่สำเร็จ');
    }
  };

  const handleCreatePromptPay = async (e) => {
    e.preventDefault();
    if (!canEdit) return;

    const title = qrForm.title.trim();
    const digits = normalizePromptPayId(qrForm.promptpay_or_account);
    const validLength =
      digits.length === 10 || digits.length === 13 || digits.length >= 15;

    if (!title) {
      showToast('กรุณากรอกชื่อบัญชีรับเงิน');
      return;
    }
    if (!validLength) {
      showToast(
        'กรุณากรอกเลขพร้อมเพย์ให้ถูกต้อง (เบอร์โทร 10 หลัก, เลขบัตร 13 หลัก หรือ e-Wallet 15 หลัก)'
      );
      return;
    }

    setQrSaving(true);
    try {
      const res = await fetch('/api/px/qr-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          title,
          promptpay_or_account: digits,
          account_detail: qrForm.account_detail.trim(),
          qr_mode: 'promptpay_dynamic',
          qr_image_url: null,
          type_user: user?.type_user || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ผูกพร้อมเพย์ไม่สำเร็จ');

      setQrCodes((prev) => [...prev, data.qrCode]);
      setQrForm({
        title: '',
        account_detail: '',
        promptpay_or_account: '',
      });
      setQrModalOpen(false);
      showToast('ผูกบัญชีพร้อมเพย์เรียบร้อยแล้ว (ระบบเจน QR ตามยอดให้ User)');
    } catch (err) {
      showToast(err.message || 'ผูกพร้อมเพย์ไม่สำเร็จ');
    } finally {
      setQrSaving(false);
    }
  };

  const handleDeleteQrCode = async (qrId) => {
    if (!canEdit) return;
    try {
      const res = await fetch(`/api/px/qr-codes/${qrId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      if (!res.ok) throw new Error('ลบบัญชีพร้อมเพย์ไม่สำเร็จ');
      setQrCodes((prev) => prev.filter((q) => q.id !== qrId));
      showToast('ลบบัญชีพร้อมเพย์แล้ว');
    } catch {
      showToast('ลบบัญชีพร้อมเพย์ไม่สำเร็จ');
    }
  };

  const requestDeleteQrCode = (qr) => {
    openConfirm({
      title: 'ยืนยันการลบบัญชีพร้อมเพย์',
      message: 'แน่ใจว่าต้องการลบบัญชีพร้อมเพย์นี้ใช่หรือไม่?',
      itemLabel: `${qr.title}${qr.promptpay_or_account ? ` (${qr.promptpay_or_account})` : ''}`,
      confirmText: 'ยืนยันลบ',
      tone: 'danger',
      onConfirm: () => handleDeleteQrCode(qr.id),
    });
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
      const res = await fetch(`/api/px/buyers/${buyerId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({ type_user: user?.type_user || '' }),
      });
      if (!res.ok) throw new Error('ลบรายชื่อไม่สำเร็จ');
      setBuyers((prev) => prev.filter((b) => b.id !== buyerId));
      showToast('ลบรายชื่อผู้ซื้อเรียบร้อยแล้ว');
    } catch {
      showToast('ลบรายชื่อไม่สำเร็จ');
    }
  };

  const requestDeleteBuyer = (buyer) => {
    openConfirm({
      title: 'ยืนยันการลบรายชื่อผู้ซื้อ',
      message: 'แน่ใจว่าต้องการลบรายชื่อผู้ซื้อนี้ใช่หรือไม่?',
      itemLabel: `ลำดับ ${buyer.seq_no} — ${buyer.full_name}`,
      confirmText: 'ยืนยันลบ',
      tone: 'danger',
      onConfirm: () => handleDeleteBuyer(buyer.id),
    });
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

      {/* แถบเลือกรอบสัปดาห์ */}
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

      {/* KPI */}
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

      {/* จัดการบัญชีพร้อมเพย์ประจำสัปดาห์ (เจน QR ตามยอดให้ User อัตโนมัติ) */}
      <div className={`space-y-4 rounded-2xl border p-5 ${cardSurface}`}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                ผูกบัญชีพร้อมเพย์รับเงิน (Admin เลือกใช้งาน 1 บัญชี/สัปดาห์)
              </h3>
            </div>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setQrForm({
                  title: '',
                  account_detail: '',
                  promptpay_or_account: '',
                });
                setQrModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-500 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>ผูกพร้อมเพย์ใหม่</span>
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
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-sky-500/30 dark:bg-sky-950/40 dark:text-sky-300">
                      <QrCode className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold">{qr.title}</h4>
                      {qr.account_detail && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {qr.account_detail}
                        </p>
                      )}
                      {qr.promptpay_or_account && (
                        <p className="mt-1 text-xs font-extrabold text-blue-700 dark:text-sky-400">
                          พร้อมเพย์: {qr.promptpay_or_account}
                        </p>
                      )}
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        requestDeleteQrCode(qr);
                      }}
                      title="ลบบัญชีพร้อมเพย์"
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

      {/* ส่วนตรวจสลิปและตารางคงไว้เหมือนเดิม */}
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
                        onClick={() => requestCancelApproval(item)}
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

      {/* Modal ผูกพร้อมเพย์ใหม่ (ไม่มีอัปรูป QR แล้ว) */}
      {qrModalOpen && (
        <div
          onClick={() => setQrModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleCreatePromptPay}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg overflow-hidden rounded-3xl border shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-slate-100'
                : 'border-slate-200/90 bg-white text-slate-900'
            }`}
          >
            <div className="bg-gradient-to-r from-[#071326] via-[#0c2347] to-[#133b7a] px-6 py-5 text-white">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-400/20 text-sky-300 ring-1 ring-white/20">
                    <QrCode className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-200 ring-1 ring-sky-300/30">
                      <Sparkles className="h-3 w-3" />
                      <span>Dynamic PromptPay QR</span>
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold tracking-tight">
                      ผูกบัญชีพร้อมเพย์รับเงิน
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

            <div className="max-h-[78dvh] space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold">
                  <Wallet className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                  <span>ชื่อบัญชีรับเงิน</span>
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
                      ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white'
                  }`}
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold">
                  <CreditCard className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                  <span>เลขพร้อมเพย์ (เบอร์โทร 10 หลัก / เลขบัตร 13 หลัก)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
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
                      ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white'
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
                      ? 'border-slate-700/90 bg-slate-800/80 text-white focus:border-sky-400'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-blue-600 focus:bg-white'
                  }`}
                />
              </div>

              <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3.5 text-xs text-blue-900 dark:border-sky-500/25 dark:bg-sky-950/30 dark:text-sky-200">
                ไม่ต้องอัปรูป QR Code — เมื่อ User กดจ่ายเงิน ระบบจะสร้าง QR Code พร้อมเพย์ตามยอดค้างชำระจริงให้โดยอัตโนมัติ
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
                disabled={qrSaving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{qrSaving ? 'กำลังบันทึก...' : 'บันทึกพร้อมเพย์'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* การ์ดยืนยันการลบ / เปลี่ยนสถานะ */}
      <ConfirmActionCard {...confirmProps} />
    </div>
  );
}