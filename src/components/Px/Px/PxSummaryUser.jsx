import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  RotateCcw,
  UserCheck,
  Lock,
  CheckCircle2,
  Eye,
  X,
  AlertCircle,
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
    label: 'รอแอดมินตรวจสอบ',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  needs_fix: {
    label: 'ต้องแก้ไข',
    badgeClass:
      'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  paid: {
    label: 'อนุมัติจ่ายแล้ว',
    badgeClass:
      'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
};

function formatMoney(num) {
  return Number(num || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizeName(str) {
  return String(str || '').trim().toLowerCase();
}

export default function PxSummaryUser({
  user,
  darkMode = false,
  refreshTrigger = 0,
}) {
  const role = String(user?.type_user || '').toLowerCase();
  const canViewAllUsers = role === 'admin' || role === 'adminpx';

  const [weeks, setWeeks] = useState([]);
  const [activeWeekId, setActiveWeekId] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [weekEntries, setWeekEntries] = useState([]);
  const [weekSubmissions, setWeekSubmissions] = useState([]);
  const [allWeeksHistory, setAllWeeksHistory] = useState([]);

  const [selectedBuyerId, setSelectedBuyerId] = useState(null);
  const [viewScope, setViewScope] = useState('selected_week'); // 'selected_week' | 'cumulative'
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('--:--:--');
  const [toastMsg, setToastMsg] = useState('');
  const [previewSlip, setPreviewSlip] = useState(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3000);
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

  const resolveSelfBuyer = (buyerList) => {
    if (!buyerList.length) return null;
    const candidates = [user?.fullname, user?.full_name, user?.name, user?.username]
      .map(normalizeName)
      .filter(Boolean);

    const matched = buyerList.find((b) =>
      candidates.includes(normalizeName(b.full_name))
    );
    if (matched) return matched;

    if (user?.cadet_no) {
      const byCadet = buyerList.find(
        (b) => String(b.cadet_no || '') === String(user.cadet_no)
      );
      if (byCadet) return byCadet;
    }

    return buyerList[0];
  };

  const loadSummaryForWeek = async (targetWeekId = null) => {
    setLoading(true);
    try {
      const qs = targetWeekId ? `?weekId=${targetWeekId}` : '';
      const res = await fetch(`/api/px/summary${qs}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'โหลดข้อมูลสรุปไม่สำเร็จ');
      }

      const loadedWeeks = data.weeks || [];
      const currentWeekId = data.activeWeekId || loadedWeeks[0]?.id || null;
      const loadedBuyers = data.buyers || [];

      setWeeks(loadedWeeks);
      setActiveWeekId(currentWeekId);
      setBuyers(loadedBuyers);
      setWeekEntries(data.entries || []);
      setWeekSubmissions(data.submissions || []);

      // โหลดข้อมูลทุกสัปดาห์เพื่อใช้ทำ "สรุปสะสมทุกสัปดาห์" และ "ประวัติรายการและสลิปการชำระเงิน"
      if (loadedWeeks.length > 0) {
        const historyList = await Promise.all(
          loadedWeeks.map(async (w) => {
            if (w.id === currentWeekId) {
              return {
                week: w,
                entries: data.entries || [],
                submissions: data.submissions || [],
              };
            }
            const wRes = await fetch(`/api/px/summary?weekId=${w.id}`);
            const wData = await wRes.json();
            return {
              week: w,
              entries: wData.entries || [],
              submissions: wData.submissions || [],
            };
          })
        );
        setAllWeeksHistory(historyList);
      } else {
        setAllWeeksHistory([]);
      }

      if (!canViewAllUsers) {
        const selfBuyer = resolveSelfBuyer(loadedBuyers);
        setSelectedBuyerId(selfBuyer ? selfBuyer.id : null);
      } else {
        setSelectedBuyerId((prev) => {
          if (prev && loadedBuyers.some((b) => b.id === prev)) return prev;
          return loadedBuyers[0]?.id || null;
        });
      }

      updateTimestamp();
    } catch (err) {
      showToast(err.message || 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummaryForWeek(activeWeekId);
  }, [refreshTrigger, canViewAllUsers]);

  const activeWeek = useMemo(
    () => weeks.find((w) => w.id === activeWeekId) || weeks[0] || null,
    [weeks, activeWeekId]
  );

  const visibleBuyers = useMemo(() => {
    if (canViewAllUsers) return buyers;
    const selfBuyer = resolveSelfBuyer(buyers);
    return selfBuyer ? [selfBuyer] : [];
  }, [buyers, canViewAllUsers, user]);

  const currentBuyer = useMemo(() => {
    if (!visibleBuyers.length) return null;
    if (!canViewAllUsers) return visibleBuyers[0];
    return (
      visibleBuyers.find((b) => b.id === Number(selectedBuyerId)) ||
      visibleBuyers[0]
    );
  }, [visibleBuyers, canViewAllUsers, selectedBuyerId]);

  const personalBreakdown = useMemo(() => {
    if (!currentBuyer) {
      return {
        dayTotals: { mon: 0, tue: 0, wed: 0, thu: 0 },
        totalPurchase: 0,
        paidAmount: 0,
        pendingAmount: 0,
        unpaidAmount: 0,
        statusKey: 'unpaid',
        historyRows: [],
      };
    }

    const dayTotals = { mon: 0, tue: 0, wed: 0, thu: 0 };
    let totalPurchase = 0;
    let paidAmount = 0;
    let pendingAmount = 0;
    let unpaidAmount = 0;

    const historyRows = allWeeksHistory.map(({ week, entries, submissions }) => {
      const byDay = { mon: 0, tue: 0, wed: 0, thu: 0 };
      let weekSum = 0;

      entries
        .filter((e) => e.buyer_id === currentBuyer.id)
        .forEach((e) => {
          const amt = Number(e.amount || 0);
          if (byDay[e.day_key] !== undefined) {
            byDay[e.day_key] += amt;
          }
          weekSum += amt;
        });

      const sub = submissions.find((s) => s.buyer_id === currentBuyer.id) || {
        payment_status: 'unpaid',
        slip_url: '',
        note: '',
      };

      const includeInStats =
        viewScope === 'cumulative' || week.id === activeWeek?.id;

      if (includeInStats) {
        DAYS.forEach((d) => {
          dayTotals[d.key] += byDay[d.key];
        });
        totalPurchase += weekSum;

        const st = sub.payment_status || 'unpaid';
        if (st === 'paid') {
          paidAmount += weekSum;
        } else if (st === 'pending_review') {
          pendingAmount += weekSum;
        } else {
          unpaidAmount += weekSum;
        }
      }

      return {
        week,
        byDay,
        weekSum,
        submission: sub,
      };
    });

    const activeHistoryRow =
      historyRows.find((r) => r.week.id === activeWeek?.id) || historyRows[0];
    const statusKey = activeHistoryRow?.submission?.payment_status || 'unpaid';

    return {
      dayTotals,
      totalPurchase,
      paidAmount,
      pendingAmount,
      unpaidAmount,
      statusKey,
      historyRows,
    };
  }, [currentBuyer, allWeeksHistory, viewScope, activeWeek]);

  const paidPercent = useMemo(() => {
    if (!personalBreakdown.totalPurchase) return 0;
    return Math.round(
      (personalBreakdown.paidAmount / personalBreakdown.totalPurchase) * 100
    );
  }, [personalBreakdown.paidAmount, personalBreakdown.totalPurchase]);

  const maxDayAmount = useMemo(() => {
    const vals = Object.values(personalBreakdown.dayTotals);
    return Math.max(1, ...vals);
  }, [personalBreakdown.dayTotals]);

  const cardSurface = darkMode
    ? 'border-slate-800 bg-slate-900 text-slate-100'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-2xs';

  const stMeta = STATUS_META[personalBreakdown.statusKey] || STATUS_META.unpaid;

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
                loadSummaryForWeek(nextId);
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
            onClick={() => loadSummaryForWeek(activeWeekId)}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>รีโหลดข้อมูลล่าสุด</span>
          </button>
        </div>
      </div>

      {/* แถบเลือกผู้ใช้งานเพื่อดูสรุปส่วนตัว (Admin & AdminPX เลือกได้ทุกคน / User ล็อกดูได้เฉพาะของตัวเอง) */}
      <div
        className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 lg:flex-row lg:items-center ${cardSurface}`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
            {canViewAllUsers ? (
              <UserCheck className="h-5 w-5" />
            ) : (
              <Lock className="h-5 w-5" />
            )}
          </div>

          <div>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {canViewAllUsers
                ? 'เลือกผู้ใช้งานเพื่อดูสรุปส่วนตัว'
                : 'สรุปส่วนตัวของคุณ (ดูได้เฉพาะข้อมูลของตัวเอง)'}
            </p>

            {canViewAllUsers ? (
              <select
                value={currentBuyer?.id || ''}
                onChange={(e) => setSelectedBuyerId(Number(e.target.value))}
                className="mt-1 rounded-xl border-2 border-blue-600 bg-white px-3.5 py-1.5 text-sm font-extrabold text-slate-900 outline-none dark:border-sky-400 dark:bg-slate-800 dark:text-white cursor-pointer"
              >
                {visibleBuyers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.full_name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="mt-1 flex items-center gap-2">
                <span className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-extrabold dark:border-slate-700 dark:bg-slate-800">
                  {currentBuyer?.full_name || user?.fullname || user?.username || '-'}
                </span>
                <span className="rounded-full bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  สิทธิ์ User
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ปุ่มสลับ เฉพาะสัปดาห์ที่เลือก / สรุปสะสมทุกสัปดาห์ */}
        <div
          className={`inline-flex rounded-xl border p-1 ${
            darkMode
              ? 'border-slate-800 bg-slate-950/60'
              : 'border-slate-200 bg-slate-50'
          }`}
        >
          <button
            type="button"
            onClick={() => setViewScope('selected_week')}
            className={`rounded-lg px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
              viewScope === 'selected_week'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            เฉพาะสัปดาห์ที่เลือก
          </button>

          <button
            type="button"
            onClick={() => setViewScope('cumulative')}
            className={`rounded-lg px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
              viewScope === 'cumulative'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            สรุปสะสมทุกสัปดาห์
          </button>
        </div>
      </div>

      {/* การ์ดสรุป 4 ช่อง */}
      {loading ? (
        <div className={`rounded-2xl border p-10 text-center text-sm text-slate-400 ${cardSurface}`}>
          กำลังโหลดข้อมูลสรุป...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className={`rounded-2xl border p-5 ${cardSurface}`}>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                ยอดค่าซื้อของรวม
              </p>
              <p className="mt-2.5 text-2xl font-extrabold">
                {formatMoney(personalBreakdown.totalPurchase)}{' '}
                <span className="text-sm font-semibold text-slate-500">บาท</span>
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {viewScope === 'cumulative'
                  ? `สะสมทั้งหมด ${weeks.length} สัปดาห์`
                  : activeWeek?.label || ''}
              </p>
            </div>

            <div className={`rounded-2xl border p-5 ${cardSurface}`}>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                ยอดที่อนุมัติจ่ายแล้ว
              </p>
              <p className="mt-2.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatMoney(personalBreakdown.paidAmount)}{' '}
                <span className="text-sm font-semibold text-slate-500">บาท</span>
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                คิดเป็น {paidPercent}% ของยอดรวม
              </p>
            </div>

            <div className={`rounded-2xl border p-5 ${cardSurface}`}>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                รอแอดมินตรวจสอบ
              </p>
              <p className="mt-2.5 text-2xl font-extrabold text-amber-500">
                {formatMoney(personalBreakdown.pendingAmount)}{' '}
                <span className="text-sm font-semibold text-slate-500">บาท</span>
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                ส่งสลิปเรียบร้อยแล้ว
              </p>
            </div>

            <div className={`rounded-2xl border p-5 ${cardSurface}`}>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                ยอดค้างชำระ
              </p>
              <p className="mt-2.5 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                {formatMoney(personalBreakdown.unpaidAmount)}{' '}
                <span className="text-sm font-semibold text-slate-500">บาท</span>
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {canViewAllUsers ? 'โหมดดูข้อมูล (Admin)' : 'โหมดดูข้อมูลส่วนตัว'}
              </p>
            </div>
          </div>

          {/* ส่วนล่าง 2 คอลัมน์: สัดส่วนยอดค่าซื้อของรายวัน + ประวัติรายการและสลิปการชำระเงิน */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* สัดส่วนยอดค่าซื้อของรายวัน (จ.–พฤ.) */}
            <div className={`space-y-4 rounded-2xl border p-5 lg:col-span-5 ${cardSurface}`}>
              <h3 className="text-base font-extrabold">
                สัดส่วนยอดค่าซื้อของรายวัน (จ.–พฤ.)
              </h3>

              <div className="space-y-4 pt-1">
                {DAYS.map((d) => {
                  const amt = personalBreakdown.dayTotals[d.key] || 0;
                  const pct = Math.min(100, Math.round((amt / maxDayAmount) * 100));
                  return (
                    <div key={d.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {d.label}
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {formatMoney(amt)} บาท
                        </span>
                      </div>

                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-sky-500"
                          style={{ width: `${amt > 0 ? Math.max(4, pct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ประวัติรายการและสลิปการชำระเงิน */}
            <div className={`space-y-4 rounded-2xl border p-5 lg:col-span-7 ${cardSurface}`}>
              <h3 className="text-base font-extrabold">
                ประวัติรายการและสลิปการชำระเงิน
              </h3>

              {personalBreakdown.historyRows.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  ยังไม่มีประวัติรายการในระบบ
                </p>
              ) : (
                <div className="space-y-3">
                  {personalBreakdown.historyRows.map((hRow) => {
                    const rowStKey = hRow.submission?.payment_status || 'unpaid';
                    const rowStMeta = STATUS_META[rowStKey] || STATUS_META.unpaid;
                    const hasSlip = Boolean(hRow.submission?.slip_url);

                    return (
                      <div
                        key={hRow.week.id}
                        className={`rounded-2xl border p-4 transition ${
                          darkMode
                            ? 'border-slate-800 bg-slate-950/50'
                            : 'border-slate-200/90 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold">
                              {hRow.week.label}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${rowStMeta.badgeClass}`}
                            >
                              {rowStMeta.label}
                            </span>
                          </div>

                          {hasSlip && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewSlip({
                                  buyerName: currentBuyer?.full_name || '',
                                  weekLabel: hRow.week.label,
                                  totalAmount: hRow.weekSum,
                                  slipUrl: hRow.submission.slip_url,
                                  note: hRow.submission.note,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-300 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>ดูสลิป</span>
                            </button>
                          )}
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                          {DAYS.map((d, idx) => (
                            <React.Fragment key={d.key}>
                              <span>
                                {d.short} {formatMoney(hRow.byDay[d.key])}
                              </span>
                              {idx < DAYS.length - 1 && (
                                <span className="text-slate-300 dark:text-slate-600">
                                  |
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                          <span className="text-slate-300 dark:text-slate-600">
                            |
                          </span>
                          <span className="font-extrabold text-blue-600 dark:text-sky-400">
                            รวม {formatMoney(hRow.weekSum)} บาท
                          </span>
                        </div>

                        <p className="mt-1.5 text-[11px] text-slate-400">
                          อัปเดต: สัปดาห์ที่ {hRow.week.week_number}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Modal ดูรูปสลิป */}
      {previewSlip && (
        <div
          onClick={() => setPreviewSlip(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">
                  สลิปการโอนเงิน — {previewSlip.buyerName}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewSlip.weekLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewSlip(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-blue-600 dark:text-sky-400">
              ยอดรวม: {formatMoney(previewSlip.totalAmount)} บาท
            </p>

            {previewSlip.slipUrl ? (
              <img
                src={previewSlip.slipUrl}
                alt="สลิปโอนเงิน"
                className="max-h-80 w-full rounded-xl bg-slate-100 object-contain dark:bg-slate-800"
              />
            ) : (
              <div className="flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-700">
                <AlertCircle className="mb-2 h-6 w-6" />
                <span>ไม่พบรูปสลิป</span>
              </div>
            )}

            {previewSlip.note && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                หมายเหตุ: {previewSlip.note}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewSlip(null)}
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