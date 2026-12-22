import React, { useCallback, useState } from 'react';
import { AlertCircle, CheckCircle2, Trash2, X } from 'lucide-react';

export function ConfirmActionCard({
  open,
  title = 'ยืนยันการลบข้อมูล',
  message = 'คุณแน่ใจหรือไม่ว่าต้องการดำเนินการนี้?',
  itemLabel = '',
  confirmText = 'ยืนยันลบ',
  cancelText = 'ยกเลิก',
  tone = 'danger', // 'danger' | 'warning' | 'info'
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
      aria-labelledby="confirm-action-title"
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
                  id="confirm-action-title"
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

const INITIAL_STATE = {
  open: false,
  title: 'ยืนยันการลบข้อมูล',
  message: 'คุณแน่ใจหรือไม่ว่าต้องการดำเนินการนี้?',
  itemLabel: '',
  confirmText: 'ยืนยันลบ',
  cancelText: 'ยกเลิก',
  tone: 'danger',
  loading: false,
  onConfirm: null,
};

export function useConfirmAction() {
  const [confirmState, setConfirmState] = useState(INITIAL_STATE);

  const openConfirm = useCallback((config) => {
    setConfirmState({
      ...INITIAL_STATE,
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

  return { openConfirm, closeConfirm, confirmProps };
}

export default ConfirmActionCard;