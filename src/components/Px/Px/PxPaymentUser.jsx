import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  RotateCcw,
  Search,
  CreditCard,
  Image as ImageIcon,
  Lock,
  CheckCircle2,
  QrCode,
  Upload,
  AlertCircle,
  Wallet,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';

const DAYS = [
  { key: 'mon', label: 'วันจันทร์', short: 'จ.' },
  { key: 'tue', label: 'วันอังคาร', short: 'อ.' },
  { key: 'wed', label: 'วันพุธ', short: 'พ.' },
  { key: 'thu', label: 'วันพฤหัสบดี', short: 'พฤ.' },
];

const STATUS_META = {
  unpaid: {
    label: 'ยังไม่จ่าย',
    badgeClass:
      'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  pending_review: {
    label: 'รอตรวจสอบ',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  needs_fix: {
    label: 'ต้องแก้ไข',
    badgeClass:
      'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  paid: {
    label: 'จ่ายแล้ว',
    badgeClass:
      'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
};

const MAX_SLIP_SIZE_BYTES = 3 * 1024 * 1024; // 3MB
const ALLOWED_SLIP_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function formatMoney(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizeText(val) {
  return String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function maskFullName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ผู้ซื้อ';
  return parts
    .map((part) => {
      const prefix = Array.from(part).slice(0, 2).join('');
      return `${prefix}****`;
    })
    .join(' ');
}

export default function PxPaymentUser({
  user,
  darkMode = false,
  refreshTrigger = 0,
}) {
  const role = String(user?.type_user || '').toLowerCase();
  const isPxAdmin = role === 'admin' || role === 'adminpx';

  const [weeks, setWeeks] = useState([]);
  const [activeWeekId, setActiveWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [entries, setEntries] = useState([]);
  const [qrCodes, setQrCodes] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('--:--:--');
  const [toastMsg, setToastMsg] = useState('');

  // Modal รายละเอียดยอดรายวัน
  const [dayModal, setDayModal] = useState(null);

  // การ์ดขั้นตอนการชำระเงินของ User (Step 1: ยืนยันตัวตน -> Step 2: QR & อัปโหลดสลิปขึ้น Cloudflare)
  const [paymentFlowRow, setPaymentFlowRow] = useState(null);
  const [payStep, setPayStep] = useState(1); // 1 | 2
  const [verifyNameInput, setVerifyNameInput] = useState('');
  const [verifyAmountInput, setVerifyAmountInput] = useState('');
  const [verifyError, setVerifyError] = useState('');

  const [pendingSlipFile, setPendingSlipFile] = useState(null);
  const [slipPreviewUrl, setSlipPreviewUrl] = useState('');
  const [slipUrl, setSlipUrl] = useState('');
  const [slipFileName, setSlipFileName] = useState('');
  const [slipNote, setSlipNote] = useState('');
  const [uploadingSlip, setUploadingSlip] = useState(false);
  const [submittingPay, setSubmittingPay] = useState(false);
  const [isDraggingSlip, setIsDraggingSlip] = useState(false);
  const slipFileInputRef = useRef(null);

  // Modal ดูรูปสลิป
  const [slipPreviewRow, setSlipPreviewRow] = useState(null);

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

  const loadPaymentData = async (targetWeekId = null) => {
    setLoading(true);
    try {
      const qs = targetWeekId ? `?weekId=${targetWeekId}` : '';
      const res = await fetch(`/api/px/summary${qs}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'โหลดข้อมูลหน้าจ่ายเงินไม่สำเร็จ');
      }

      setWeeks(data.weeks || []);
      setActiveWeekId(data.activeWeekId || null);
      setBuyers(data.buyers || []);
      setEntries(data.entries || []);
      setQrCodes(data.qrCodes || []);
      setSubmissions(data.submissions || []);
      updateTimestamp();
    } catch (err) {
      showToast(err.message || 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPaymentData(activeWeekId);
  }, [refreshTrigger]);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) || weeks[0] || null,
    [weeks, activeWeekId]
  );

  const selectedQr = useMemo(() => {
    if (!qrCodes.length) return null;
    return qrCodes.find((q) => Boolean(q.is_selected)) || qrCodes[0];
  }, [qrCodes]);

  const selfBuyerId = useMemo(() => {
    if (isPxAdmin || !buyers.length) return null;
    const candidates = [
      user?.fullname,
      user?.full_name,
      user?.name,
      user?.username,
    ]
      .map(normalizeText)
      .filter(Boolean);

    const byName = buyers.find((b) =>
      candidates.includes(normalizeText(b.full_name))
    );
    if (byName) return byName.id;

    if (user?.cadet_no) {
      const byCadet = buyers.find(
        (b) => String(b.cadet_no || '') === String(user.cadet_no)
      );
      if (byCadet) return byCadet.id;
    }

    return null;
  }, [isPxAdmin, buyers, user]);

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
      .map((buyer) => {
        const byDay = {};
        let totalAmount = 0;

        DAYS.forEach((d) => {
          const dayEntries = entries.filter(
            (e) => e.buyer_id === buyer.id && e.day_key === d.key
          );
          const sum = dayEntries.reduce(
            (acc, item) => acc + Number(item.amount || 0),
            0
          );
          byDay[d.key] = {
            sum,
            count: dayEntries.length,
            items: dayEntries,
          };
          totalAmount += sum;
        });

        const submission = submissionByBuyerId[buyer.id] || {
          buyer_id: buyer.id,
          payment_status: 'unpaid',
          slip_url: '',
          note: '',
        };

        const isSelf = isPxAdmin || buyer.id === selfBuyerId;

        return {
          buyer,
          byDay,
          totalAmount,
          submission,
          isSelf,
        };
      })
      .filter((row) => {
        const matchesQuery =
          !q ||
          String(row.buyer.full_name || '').toLowerCase().includes(q) ||
          String(row.buyer.seq_no || '').includes(q);

        const st = row.submission?.payment_status || 'unpaid';
        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'outstanding' && st !== 'paid') ||
          st === statusFilter;

        return matchesQuery && matchesStatus;
      });
  }, [
    buyers,
    entries,
    submissionByBuyerId,
    isPxAdmin,
    selfBuyerId,
    searchQuery,
    statusFilter,
  ]);

  const openPaymentFlow = (row) => {
    if (!row.isSelf) return;
    const existingSlip = row.submission?.slip_url || '';
    setPaymentFlowRow(row);
    setPayStep(1);
    setVerifyNameInput('');
    setVerifyAmountInput('');
    setVerifyError('');
    setPendingSlipFile(null);
    setSlipPreviewUrl(existingSlip);
    setSlipUrl(existingSlip);
    setSlipFileName('');
    setSlipNote(row.submission?.note || '');
  };

  const handleVerifyIdentity = (e) => {
    e.preventDefault();
    if (!paymentFlowRow) return;

    const expectedName = normalizeText(paymentFlowRow.buyer.full_name);
    const actualName = normalizeText(verifyNameInput);
    const expectedAmount = Number(paymentFlowRow.totalAmount || 0);
    const actualAmount = Number(
      String(verifyAmountInput || '').replace(/,/g, '').trim()
    );

    if (!actualName || actualName !== expectedName) {
      setVerifyError('ชื่อ-นามสกุลผู้ซื้อไม่ตรงกับข้อมูลในรายการ');
      return;
    }

    if (
      Number.isNaN(actualAmount) ||
      Math.abs(actualAmount - expectedAmount) > 0.009
    ) {
      setVerifyError(
        `ยอดรวมค่าซื้อของไม่ตรงกัน (ยอดที่ต้องชำระคือ ${formatMoney(expectedAmount)} บาท)`
      );
      return;
    }

    setVerifyError('');
    setPayStep(2);
  };

  const uploadSlipToCloudflare = async (file) => {
    if (!file) return '';

    const mimeType = ALLOWED_SLIP_TYPES.includes(file.type)
      ? file.type
      : 'image/jpeg';

    if (!file.type.startsWith('image/')) {
      throw new Error('รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WEBP เท่านั้น');
    }

    if (file.size > MAX_SLIP_SIZE_BYTES) {
      throw new Error('ขนาดไฟล์สลิปเกิน 3MB กรุณาเลือกรูปภาพใหม่');
    }

    const base64Data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': user?.type_user || 'user',
      },
      body: JSON.stringify({
        provider: 'cloudflare',
        bucket: 'px-slips',
        folder: 'px-slips',
        fileName: file.name,
        mimeType,
        base64Data,
        type_user: user?.type_user || 'user',
      }),
    });

    const data = await res.json();
    const uploadedUrl = data.url || data.slip_url || data.fileUrl || '';
    if (!res.ok || !uploadedUrl) {
      throw new Error(data.error || 'อัปโหลดสลิปขึ้น Cloudflare ไม่สำเร็จ');
    }

    setSlipUrl(uploadedUrl);
    setSlipPreviewUrl(uploadedUrl);
    setSlipFileName(file.name);
    setPendingSlipFile(null);
    return uploadedUrl;
  };

  const handleSelectSlipFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WEBP เท่านั้น');
      return;
    }

    if (file.size > MAX_SLIP_SIZE_BYTES) {
      showToast('ขนาดไฟล์สลิปเกิน 3MB กรุณาเลือกรูปภาพใหม่');
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPendingSlipFile(file);
    setSlipPreviewUrl(localPreview);
    setSlipFileName(file.name);
    setSlipUrl('');
  };

  const handleSlipFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleSelectSlipFile(file);
    }
    if (slipFileInputRef.current) {
      slipFileInputRef.current.value = '';
    }
  };

  const handleConfirmSubmitSlip = async (e) => {
    e.preventDefault();
    if (!paymentFlowRow || !activeWeek?.id) return;

    if (!pendingSlipFile && !slipUrl.trim()) {
      showToast('กรุณาเลือกรูปสลิปโอนเงินก่อนส่งหลักฐาน');
      return;
    }

    setSubmittingPay(true);
    try {
      let finalSlipUrl = slipUrl.trim();

      if (pendingSlipFile) {
        setUploadingSlip(true);
        try {
          finalSlipUrl = await uploadSlipToCloudflare(pendingSlipFile);
        } finally {
          setUploadingSlip(false);
        }
      }

      const res = await fetch('/api/px/payment-submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || 'user',
        },
        body: JSON.stringify({
          week_id: activeWeek.id,
          buyer_id: paymentFlowRow.buyer.id,
          slip_url: finalSlipUrl,
          storage_provider: 'cloudflare',
          payment_status: 'pending_review',
          note: slipNote.trim(),
          type_user: user?.type_user || 'user',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ส่งหลักฐานการโอนไม่สำเร็จ');
      }

      const submittedName = paymentFlowRow.buyer.full_name;
      setPaymentFlowRow(null);
      setPendingSlipFile(null);
      await loadPaymentData(activeWeek.id);
      showToast(
        `อัปโหลดสลิปและส่งหลักฐานการโอนของ ${submittedName} เรียบร้อยแล้ว`
      );
    } catch (err) {
      showToast(err.message || 'เกิดข้อผิดพลาดระหว่างส่งหลักฐานการโอน');
    } finally {
      setUploadingSlip(false);
      setSubmittingPay(false);
    }
  };

  const cardSurface = darkMode
    ? 'border-slate-800 bg-slate-900 text-slate-100'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-2xs';

  const qrRefCode = selectedQr?.ref_code
    ? selectedQr.ref_code
    : selectedQr?.id
      ? `REF: QR-${String(320000 + Number(selectedQr.id))}`
      : 'REF: QR-325628';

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
        className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${cardSurface}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              รอบสัปดาห์ที่กำลังแสดงผล (จ.–พฤ.)
            </p>
            <select
              value={activeWeekId || ''}
              onChange={(e) => {
                const nextId = Number(e.target.value);
                setActiveWeekId(nextId);
                loadPaymentData(nextId);
              }}
              className={`mt-1 rounded-xl border px-3 py-1.5 text-sm font-bold outline-none cursor-pointer ${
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
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-500/10 px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5" />
            <span>อัปเดตล่าสุด: {lastUpdated}</span>
          </span>

          <button
            type="button"
            onClick={() => loadPaymentData(activeWeekId)}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>รีโหลดข้อมูลล่าสุด</span>
          </button>
        </div>
      </div>

      {/* เมื่อ User กดจ่ายเงิน จะแสดงการ์ดขั้นตอนการชำระเงิน & อัปโหลดสลิปขึ้น Cloudflare */}
      {!isPxAdmin && paymentFlowRow ? (
        <div
          className={`overflow-hidden rounded-3xl border shadow-lg ${
            darkMode
              ? 'border-slate-800 bg-slate-900 text-slate-100'
              : 'border-slate-200/90 bg-white text-slate-900'
          }`}
        >
          {/* ส่วนหัวการ์ดสีกรมเข้ม */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#09162b] px-5 py-4 text-white sm:px-7">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setPaymentFlowRow(null)}
                aria-label="ย้อนกลับไปหน้ารายการ"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <p className="text-xs font-medium text-slate-300">
                  {activeWeek?.label || 'สัปดาห์ที่ 1 (2 – 5 พ.ย. 2569)'}
                </p>
                <h2 className="text-base font-extrabold tracking-tight sm:text-lg">
                  ยืนยันตัวตนก่อนชำระเงิน &amp; อัปโหลดสลิป
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPaymentFlowRow(null)}
              className="text-xs font-semibold text-slate-300 underline decoration-slate-500 underline-offset-4 transition hover:text-white cursor-pointer"
            >
              กลับไปเลือกรายชื่ออื่น
            </button>
          </div>

          {/* แถบ Step 1 / Step 2 */}
          <div className="grid grid-cols-1 gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800 sm:grid-cols-2 sm:px-7">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                  payStep === 1
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {payStep === 1 ? '1' : '✓'}
              </span>
              <span
                className={`text-xs font-extrabold sm:text-sm ${
                  payStep === 1
                    ? 'text-blue-600 dark:text-sky-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                กรอกชื่อและยอดรวมเพื่อยืนยันตัวตน
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                  payStep === 2
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                2
              </span>
              <span
                className={`text-xs font-bold sm:text-sm ${
                  payStep === 2
                    ? 'text-blue-600 dark:text-sky-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                สแกน QR Code และอัปโหลดสลิป
              </span>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-7">
            {/* กล่องสรุปรายการที่เลือกชำระเงิน */}
            <div
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-5 ${
                darkMode
                  ? 'border-slate-800 bg-slate-950/50'
                  : 'border-slate-200/90 bg-slate-50/70'
              }`}
            >
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  รายการที่เลือกชำระเงิน (ลำดับที่{' '}
                  <span className="font-extrabold text-slate-800 dark:text-slate-200">
                    {paymentFlowRow.buyer.seq_no}
                  </span>
                  )
                </p>

                <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                  ผู้ซื้อ:{' '}
                  <span className="text-blue-700 dark:text-sky-400">
                    {maskFullName(paymentFlowRow.buyer.full_name)}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {DAYS.map((d) => {
                    const cell = paymentFlowRow.byDay[d.key] || {
                      sum: 0,
                      count: 0,
                    };
                    return (
                      <span
                        key={d.key}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                          darkMode
                            ? 'border-slate-800 bg-slate-900 text-slate-300'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {d.short} {formatMoney(cell.sum)}{' '}
                        <span className="text-blue-600 dark:text-sky-400">
                          ({cell.count} ครั้ง)
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div
                className={`shrink-0 rounded-2xl border px-5 py-3.5 text-left sm:text-right ${
                  darkMode
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  ยอดรวมที่ต้องชำระ
                </p>
                <p className="mt-1 text-2xl font-extrabold text-blue-700 dark:text-sky-400">
                  {formatMoney(paymentFlowRow.totalAmount)} บาท
                </p>
              </div>
            </div>

            {payStep === 1 ? (
              /* ขั้นตอนที่ 1: กรอกชื่อและยอดรวมเพื่อยืนยันตัวตน */
              <form onSubmit={handleVerifyIdentity} className="space-y-5">
                <div className="flex items-start gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 p-4 text-xs text-blue-900 dark:border-sky-500/25 dark:bg-sky-950/30 dark:text-sky-200">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-sky-400" />
                  <div>
                    <p className="font-extrabold">
                      ขั้นตอนยืนยันความถูกต้อง (ป้องกันการจ่ายผิดคน/ผิดยอด)
                    </p>
                    <p className="mt-0.5 leading-relaxed text-blue-800/90 dark:text-sky-300/90">
                      กรุณากรอก{' '}
                      <span className="font-extrabold">รายชื่อผู้ซื้อ</span> และ{' '}
                      <span className="font-extrabold">ยอดรวมค่าซื้อของ (บาท)</span>{' '}
                      ให้ตรงกับข้อมูลของท่าน จึงจะปลดล็อก QR Code สำหรับโอนเงิน
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      1. กรอกรายชื่อผู้ซื้อให้ตรงกัน{' '}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={verifyNameInput}
                      onChange={(e) => {
                        setVerifyNameInput(e.target.value);
                        setVerifyError('');
                      }}
                      placeholder="พิมพ์ชื่อ-นามสกุลผู้ซื้อ..."
                      className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold outline-none transition ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 focus:border-sky-400'
                          : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      2. กรอกยอดรวมที่ต้องจ่าย (บาท) ให้ตรงกัน{' '}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={verifyAmountInput}
                      onChange={(e) => {
                        setVerifyAmountInput(e.target.value);
                        setVerifyError('');
                      }}
                      placeholder="0.00"
                      className={`w-full rounded-xl border px-4 py-3 text-right text-sm font-extrabold outline-none transition ${
                        darkMode
                          ? 'border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 focus:border-sky-400'
                          : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                      }`}
                    />
                  </div>
                </div>

                {verifyError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{verifyError}</span>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-blue-500 sm:text-sm cursor-pointer"
                  >
                    <span>ยืนยันตัวตน &amp; แสดง QR Code</span>
                  </button>
                </div>
              </form>
            ) : (
              /* ขั้นตอนที่ 2: สแกน QR Code และอัปโหลดสลิปขึ้น Cloudflare เมื่อกดส่งหลักฐานการโอน */
              <form onSubmit={handleConfirmSubmitSlip} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      <span className="font-extrabold">ยืนยันตัวตนสำเร็จ!</span>{' '}
                      ตรวจสอบข้อมูลถูกต้องตรงกับ{' '}
                      <span className="font-extrabold">
                        {paymentFlowRow.buyer.full_name}
                      </span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPayStep(1)}
                    className="font-bold text-emerald-700 underline underline-offset-4 hover:text-emerald-900 dark:text-emerald-300 cursor-pointer"
                  >
                    แก้ไขข้อมูลยืนยัน
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* ซ้าย: QR Code พร้อมเพย์ */}
                  <div
                    className={`flex flex-col items-center justify-between rounded-2xl border p-5 text-center lg:col-span-6 ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-slate-200/90 bg-white'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-sky-400">
                        <QrCode className="h-4 w-4 shrink-0" />
                        <span>
                          {selectedQr?.title || 'พร้อมเพย์กองกลางหลัก (Admin1)'}
                        </span>
                      </span>
                      <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {qrRefCode}
                      </span>
                    </div>

                    <div className="my-4 flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xs dark:border-slate-700">
                      {selectedQr?.qr_image_url ? (
                        <img
                          src={selectedQr.qr_image_url}
                          alt={selectedQr.title || 'QR Code รับชำระเงิน'}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <QrCode className="h-36 w-36 text-slate-900" />
                      )}
                    </div>

                    <div className="w-full space-y-1 text-xs">
                      <p className="text-slate-500 dark:text-slate-400">
                        ชื่อบัญชีผู้รับ:{' '}
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {selectedQr?.account_detail ||
                            'กองกลางค่าซื้อของประจำสัปดาห์ (Admin)'}
                        </span>
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        พร้อมเพย์ / เลขที่บัญชี:{' '}
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {selectedQr?.promptpay_or_account || '089-123-4567'}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-extrabold text-white shadow-xs">
                      ยอดโอน {formatMoney(paymentFlowRow.totalAmount)} บาท
                    </div>

                    <p className="mt-2.5 text-[11px] text-slate-400">
                      หลังโอนเงินเสร็จแล้ว กรุณาแนบสลิปทางด้านขวาเพื่อรอแอดมินตรวจสอบ
                    </p>
                  </div>

                  {/* ขวา: เลือกสลิปและอัปโหลดขึ้น Cloudflare เมื่อกดส่งหลักฐานการโอน */}
                  <div
                    className={`flex flex-col justify-between rounded-2xl border p-5 lg:col-span-6 ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-slate-200/90 bg-white'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                          <Upload className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold">
                            อัปโหลดสลิปการโอนเงิน
                          </h3>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            รองรับไฟล์รูปภาพ JPG, PNG, WEBP (ขนาดไม่เกิน 3MB) •
                            อัปโหลดขึ้น Cloudflare เมื่อกดส่งหลักฐาน
                          </p>
                        </div>
                      </div>

                      <input
                        ref={slipFileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleSlipFileChange}
                        className="hidden"
                      />

                      <div
                        onClick={() =>
                          !submittingPay && slipFileInputRef.current?.click()
                        }
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingSlip(true);
                        }}
                        onDragLeave={() => setIsDraggingSlip(false)}
                        onDrop={async (e) => {
                          e.preventDefault();
                          setIsDraggingSlip(false);
                          const dropped = e.dataTransfer.files?.[0];
                          if (dropped) {
                            await handleSelectSlipFile(dropped);
                          }
                        }}
                        className={`flex min-h-[172px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-center transition ${
                          isDraggingSlip
                            ? 'border-blue-600 bg-blue-50/70 dark:border-sky-400 dark:bg-sky-950/30'
                            : darkMode
                              ? 'border-slate-700 bg-slate-900/60 hover:border-sky-400/70'
                              : 'border-slate-300 bg-slate-50/60 hover:border-blue-500'
                        }`}
                      >
                        {slipPreviewUrl ? (
                          <div className="space-y-2">
                            <img
                              src={slipPreviewUrl}
                              alt="สลิปโอนเงินที่เลือก"
                              className="mx-auto max-h-36 rounded-xl object-contain shadow-2xs"
                            />
                            <p className="text-xs font-bold text-blue-700 dark:text-sky-400">
                              {pendingSlipFile
                                ? `พร้อมอัปโหลดขึ้น Cloudflare: ${slipFileName}`
                                : 'แนบสลิปเรียบร้อยแล้ว'}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              คลิกหรือลากไฟล์ใหม่เพื่อเปลี่ยนรูปสลิป
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <ImageIcon className="mx-auto h-8 w-8 text-slate-400" />
                            <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                              คลิกเพื่อเลือกรูปสลิปโอนเงิน
                            </p>
                            <p className="text-[11px] text-slate-400">
                              หรือลากไฟล์รูปภาพมาวางที่นี่
                            </p>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                          หมายเหตุเพิ่มเติม (ถ้ามี)
                        </label>
                        <input
                          type="text"
                          value={slipNote}
                          onChange={(e) => setSlipNote(e.target.value)}
                          placeholder="เช่น โอนจากบัญชี KPlus เวลา 10:15 น."
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-xs font-medium outline-none transition ${
                            darkMode
                              ? 'border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 focus:border-sky-400'
                              : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-blue-600'
                          }`}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submittingPay}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-60 sm:text-sm cursor-pointer"
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span>
                        {uploadingSlip
                          ? 'กำลังอัปโหลดสลิปขึ้น Cloudflare...'
                          : submittingPay
                            ? 'กำลังส่งหลักฐานการโอน...'
                            : 'ส่งหลักฐานการโอน (รอแอดมินตรวจสอบ)'}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* กล่องข้อมูล QR / บัญชีรับเงิน */}
          {selectedQr && (
            <div
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${cardSurface}`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950">
                  {selectedQr.qr_image_url ? (
                    <img
                      src={selectedQr.qr_image_url}
                      alt={selectedQr.title}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <QrCode className="h-7 w-7 text-blue-600 dark:text-sky-400" />
                  )}
                </div>

                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>ช่องทางรับชำระเงิน</span>
                  </span>
                  <h3 className="mt-1 text-sm font-extrabold">
                    {selectedQr.title}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    {selectedQr.promptpay_or_account && (
                      <span className="font-bold text-blue-600 dark:text-sky-400">
                        {selectedQr.promptpay_or_account}
                      </span>
                    )}
                    {selectedQr.account_detail && (
                      <span className="inline-flex items-center gap-1">
                        <Wallet className="h-3.5 w-3.5" />
                        <span>{selectedQr.account_detail}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {!isPxAdmin && !selfBuyerId && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    ไม่พบชื่อผู้ซื้อที่ตรงกับบัญชี{' '}
                    {user?.fullname || user?.username}
                  </span>
                </span>
              )}
            </div>
          )}

          {/* ส่วนหัวตารางและตัวกรอง */}
          <div className={`space-y-4 rounded-2xl border p-5 ${cardSurface}`}>
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600 dark:bg-sky-500/15 dark:text-sky-300">
                  <span>
                    {isPxAdmin
                      ? 'มุมมองผู้ดูแล PX — ตรวจสอบสลิปและยอดชำระ'
                      : 'มุมมองผู้ใช้งาน — ชำระค่าซื้อของ'}
                  </span>
                </span>
                <h2 className="text-lg font-extrabold tracking-tight">
                  รายการค่าซื้อของ — {activeWeek?.label || 'สัปดาห์ที่ 1'}{' '}
                  (จันทร์ – พฤหัสบดี)
                </h2>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isPxAdmin ? (
                    <>
                      คลิกที่{' '}
                      <span className="font-bold text-blue-600 dark:text-sky-400">
                        ตัวเลขยอดรายวัน
                      </span>{' '}
                      เพื่อดูรายละเอียดว่าซื้อกี่ครั้ง ครั้งละกี่บาท หรือกด{' '}
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        &quot;ดูรูปสลิป&quot;
                      </span>{' '}
                      เพื่อตรวจสอบสลิป
                    </>
                  ) : (
                    <>
                      คลิกที่{' '}
                      <span className="font-bold text-blue-600 dark:text-sky-400">
                        ตัวเลขยอดรายวัน
                      </span>{' '}
                      เพื่อดูรายละเอียดว่าซื้อกี่ครั้ง ครั้งละกี่บาท หรือกด{' '}
                      <span className="font-bold text-blue-600 dark:text-sky-400">
                        &quot;กดจ่ายเงิน&quot;
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isPxAdmin ? 'ค้นหาชื่อหรือลำดับ...' : 'ค้นหาชื่อของคุณ...'
                    }
                    className={`w-52 rounded-xl border py-2 pl-8 pr-3 text-xs font-medium outline-none transition ${
                      darkMode
                        ? 'border-slate-700 bg-slate-800 text-white focus:border-sky-400'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-blue-600'
                    }`}
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold outline-none cursor-pointer ${
                    darkMode
                      ? 'border-slate-700 bg-slate-800 text-white'
                      : 'border-slate-300 bg-white text-slate-900'
                  }`}
                >
                  <option value="all">ทุกสถานะ</option>
                  <option value="outstanding">ค้างจ่าย / รอตรวจ / แก้ไข</option>
                  <option value="unpaid">ยังไม่จ่าย</option>
                  <option value="pending_review">รอตรวจสอบ</option>
                  <option value="paid">จ่ายแล้ว</option>
                  <option value="needs_fix">ต้องแก้ไข</option>
                </select>
              </div>
            </div>

            {/* ตารางแสดงผลเต็มรูปแบบ */}
            <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr
                    className={`border-b text-xs font-bold ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/60 text-slate-300'
                        : 'border-slate-200 bg-[#f4f7fb] text-slate-700'
                    }`}
                  >
                    <th className="w-16 px-4 py-3.5 text-center">ลำดับ</th>
                    <th className="px-4 py-3.5">รายชื่อผู้ซื้อ</th>
                    {DAYS.map((d) => (
                      <th key={d.key} className="px-4 py-3.5 text-right">
                        {d.label}
                      </th>
                    ))}
                    <th className="px-4 py-3.5 text-right text-blue-600 dark:text-sky-400">
                      ยอดรวม
                    </th>
                    <th className="px-4 py-3.5 text-center">สถานะ</th>
                    <th className="w-40 px-4 py-3.5 text-center">ดำเนินการ</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-10 text-center text-sm text-slate-400"
                      >
                        กำลังโหลดข้อมูลรายการซื้อ...
                      </td>
                    </tr>
                  ) : tableRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-10 text-center text-sm text-slate-400"
                      >
                        ไม่พบข้อมูลผู้ซื้อ
                      </td>
                    </tr>
                  ) : (
                    tableRows.map((row) => {
                      const { buyer, byDay, totalAmount, submission, isSelf } =
                        row;
                      const stKey = submission?.payment_status || 'unpaid';
                      const stMeta = STATUS_META[stKey] || STATUS_META.unpaid;
                      const hasSlip = Boolean(submission?.slip_url);

                      return (
                        <tr
                          key={buyer.id}
                          className={
                            !isPxAdmin && isSelf
                              ? darkMode
                                ? 'bg-blue-950/25 hover:bg-blue-950/35'
                                : 'bg-blue-50/45 hover:bg-blue-50/75'
                              : darkMode
                                ? 'hover:bg-slate-800/40'
                                : 'hover:bg-slate-50/70'
                          }
                        >
                          <td className="px-4 py-4 text-center font-semibold text-slate-500 dark:text-slate-400">
                            {buyer.seq_no}
                          </td>
                          <td className="px-4 py-4 font-extrabold">
                            {buyer.full_name}
                          </td>

                          {DAYS.map((d) => {
                            const cell = byDay[d.key];
                            return (
                              <td key={d.key} className="px-4 py-4 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDayModal({
                                      buyer,
                                      day: d,
                                      sum: cell.sum,
                                      items: cell.items,
                                    })
                                  }
                                  className="group inline-flex flex-col items-end rounded-lg px-2 py-0.5 transition hover:bg-blue-500/10 cursor-pointer"
                                >
                                  <span
                                    className={`text-sm font-bold ${
                                      cell.sum <= 0
                                        ? 'text-slate-500 dark:text-slate-400'
                                        : 'text-slate-900 underline decoration-blue-400/70 underline-offset-4 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-sky-400'
                                    }`}
                                  >
                                    {formatMoney(cell.sum)}
                                  </span>
                                  <span className="mt-0.5 text-[11px] font-medium text-blue-600/85 dark:text-sky-400/85">
                                    {cell.count > 0
                                      ? `(${cell.count} ครั้ง)`
                                      : '-'}
                                  </span>
                                </button>
                              </td>
                            );
                          })}

                          <td className="px-4 py-4 text-right text-sm font-extrabold text-blue-600 dark:text-sky-400">
                            {formatMoney(totalAmount)}
                          </td>

                          <td className="px-4 py-4 text-center">
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${stMeta.badgeClass}`}
                            >
                              {stMeta.label}
                            </span>
                          </td>

                          <td className="px-4 py-4 text-center">
                            {isPxAdmin ? (
                              hasSlip ? (
                                <div className="inline-flex flex-col items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>ส่งสลิปแล้ว</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setSlipPreviewRow(row)}
                                    className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/40 dark:bg-indigo-950/35 dark:text-indigo-300 cursor-pointer"
                                  >
                                    <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                                    <span>ดูรูปสลิป</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-500">
                                  <Clock className="h-3.5 w-3.5 shrink-0" />
                                  <span>ยังไม่ส่งสลิป</span>
                                </span>
                              )
                            ) : isSelf ? (
                              <button
                                type="button"
                                onClick={() => openPaymentFlow(row)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-blue-500 cursor-pointer"
                              >
                                <CreditCard className="h-3.5 w-3.5 shrink-0" />
                                <span>
                                  {hasSlip ? 'ส่งสลิปใหม่' : 'กดจ่ายเงิน'}
                                </span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-500">
                                <Lock className="h-3.5 w-3.5 shrink-0" />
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
        </>
      )}

      {/* Modal รายละเอียดยอดรายวัน */}
      {dayModal && (
        <div
          onClick={() => setDayModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">
                  {dayModal.buyer.full_name} — {dayModal.day.label}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  รวม {formatMoney(dayModal.sum)} บาท ({dayModal.items.length}{' '}
                  ครั้ง)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDayModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {dayModal.items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400 dark:border-slate-800">
                ไม่มีรายการซื้อในวันนี้
              </div>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {dayModal.items.map((it, idx) => (
                  <div
                    key={it.id || idx}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-slate-200/80 bg-slate-50/70'
                    }`}
                  >
                    <div>
                      <p className="font-bold">
                        ครั้งที่ {idx + 1}{' '}
                        {it.time_label ? `• เวลา ${it.time_label}` : ''}
                      </p>
                      {it.note && (
                        <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                          {it.note}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-extrabold text-blue-600 dark:text-sky-400">
                      {formatMoney(it.amount)} บาท
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDayModal(null)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal ดูรูปสลิป */}
      {slipPreviewRow && (
        <div
          onClick={() => setSlipPreviewRow(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">
                รูปสลิป — {slipPreviewRow.buyer.full_name}
              </h3>
              <button
                type="button"
                onClick={() => setSlipPreviewRow(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-blue-600 dark:text-sky-400">
              ยอดรวม: {formatMoney(slipPreviewRow.totalAmount)} บาท
            </p>

            {slipPreviewRow.submission?.slip_url ? (
              <img
                src={slipPreviewRow.submission.slip_url}
                alt="สลิปโอนเงิน"
                className="max-h-80 w-full rounded-xl bg-slate-100 object-contain dark:bg-slate-800"
              />
            ) : (
              <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-700">
                <Lock className="mb-2 h-6 w-6" />
                <span>ไม่พบรูปสลิป</span>
              </div>
            )}

            {slipPreviewRow.submission?.note && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                หมายเหตุ: {slipPreviewRow.submission.note}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSlipPreviewRow(null)}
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