import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Save,
  Plus,
  Trash2,
  ArrowUpDown,
  Users,
  FilePlus2,
  FileX2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import MissionNavbar from '../navbar/MissionNavbar';

const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

function createDefaultSheet(pageNumber = 1) {
  return {
    sheet_code: `2569-11-13-15-p${pageNumber}`,
    page_number: pageNumber,
    date_range_label: '13 - 15',
    month_name: 'พฤศจิกายน',
    buddhist_year: 2569,
    return_deadline_text:
      'กลับเข้ากองร้อยที่ 5 ก่อนเวลา 17.00 น. ของวันที่ 15 พฤศจิกายน 2569',
    auto_sort_number: true,
    verified_label: 'ตรวจแล้วถูกต้อง',
    entries: [],
  };
}

export default function MissionsPage({
  user,
  darkMode = false,
  onBackHome,
  onToggleDarkMode,
  onLogout,
}) {
  const isAdmin = String(user?.type_user || '').toLowerCase() === 'admin';
  const canEdit = isAdmin;

  const [activeSubTab, setActiveSubTab] = useState('standby');
  const [docTheme, setDocTheme] = useState('white');
  const [isAdminEditMode, setIsAdminEditMode] = useState(isAdmin);

  const [pages, setPages] = useState([createDefaultSheet(1)]);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [bulkNumbersInput, setBulkNumbersInput] = useState('');
  const [showBulkModal, setShowBulkModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingPage, setDeletingPage] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  const activeSheet = pages[currentPageIdx] || createDefaultSheet(1);
  const isEditing = Boolean(isAdmin && isAdminEditMode);

  const notify = useCallback((type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const loadStandbySheetFromDb = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/standby-sheets');
      if (!res.ok) throw new Error('ไม่สามารถโหลดข้อมูลตารางเตรียมการณ์ได้');
      const data = await res.json();

      if (Array.isArray(data?.sheets) && data.sheets.length > 0) {
        const sortedSheets = [...data.sheets].sort(
          (a, b) => Number(a.page_number || 1) - Number(b.page_number || 1)
        );
        setPages(
          sortedSheets.map((s, idx) => ({
            ...createDefaultSheet(idx + 1),
            ...s,
            page_number: Number(s.page_number || idx + 1),
            entries: Array.isArray(s.entries) ? s.entries : [],
          }))
        );
        setCurrentPageIdx((prevIdx) =>
          Math.min(prevIdx, Math.max(0, sortedSheets.length - 1))
        );
      } else {
        setPages([createDefaultSheet(1)]);
        setCurrentPageIdx(0);
      }
    } catch (err) {
      notify('error', err.message || 'โหลดข้อมูลจากฐานข้อมูลไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (activeSubTab === 'standby') {
      loadStandbySheetFromDb();
    }
  }, [activeSubTab, loadStandbySheetFromDb]);

  const updateActiveSheet = (updater) => {
    setPages((prev) =>
      prev.map((sheet, idx) => {
        if (idx !== currentPageIdx) return sheet;
        return typeof updater === 'function' ? updater(sheet) : { ...sheet, ...updater };
      })
    );
  };

  const handleSortEntriesNow = () => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      entries: [...sheet.entries].sort(
        (a, b) => Number(a.member_number || 0) - Number(b.member_number || 0)
      ),
    }));
    notify('success', 'เรียงลำดับเลขที่เรียบร้อยแล้ว');
  };

  const handleAddEmptyRow = () => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      entries: [
        ...sheet.entries,
        {
          id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          member_number: '',
          rank_title: 'นสต.',
          first_name: '',
          last_name: '',
          remark: 'หมายเหตุ',
        },
      ],
    }));
  };

  const handleBulkAddNumbers = () => {
    const tokens = bulkNumbersInput
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 133);

    if (tokens.length === 0) {
      notify('error', 'กรุณากรอกเลขที่ระหว่าง 1 - 133');
      return;
    }

    updateActiveSheet((sheet) => {
      const existingSet = new Set(
        sheet.entries.map((e) => Number(e.member_number))
      );
      const addedRows = tokens
        .filter((num) => !existingSet.has(num))
        .map((num, idx) => ({
          id: `bulk-${Date.now()}-${num}-${idx}`,
          member_number: num,
          rank_title: 'นสต.',
          first_name: '',
          last_name: '',
          remark: 'หมายเหตุ',
        }));

      const nextEntries = [...sheet.entries, ...addedRows];
      if (sheet.auto_sort_number) {
        nextEntries.sort(
          (a, b) => Number(a.member_number || 0) - Number(b.member_number || 0)
        );
      }

      return { ...sheet, entries: nextEntries };
    });

    setBulkNumbersInput('');
    setShowBulkModal(false);
    notify('success', 'เพิ่มเลขที่ลงตารางแล้ว (อย่าลืมกดบันทึกเข้าฐานข้อมูล)');
  };

  const handleEntryChange = (rowIndex, field, value) => {
    updateActiveSheet((sheet) => {
      const nextEntries = sheet.entries.map((row, idx) =>
        idx === rowIndex ? { ...row, [field]: value } : row
      );
      if (field === 'member_number' && sheet.auto_sort_number) {
        nextEntries.sort(
          (a, b) => Number(a.member_number || 9999) - Number(b.member_number || 9999)
        );
      }
      return { ...sheet, entries: nextEntries };
    });
  };

  const handleDeleteRow = (rowIndex) => {
    updateActiveSheet((sheet) => ({
      ...sheet,
      entries: sheet.entries.filter((_, idx) => idx !== rowIndex),
    }));
  };

  const handleCreateNextPage = () => {
    const nextPageNum = pages.length + 1;
    const newSheet = {
      ...createDefaultSheet(nextPageNum),
      date_range_label: activeSheet.date_range_label,
      month_name: activeSheet.month_name,
      buddhist_year: activeSheet.buddhist_year,
      return_deadline_text: activeSheet.return_deadline_text,
      auto_sort_number: activeSheet.auto_sort_number,
      sheet_code: `${activeSheet.buddhist_year}-${activeSheet.month_name}-${activeSheet.date_range_label}-p${nextPageNum}-${Date.now().toString(36)}`,
    };
    setPages((prev) => [...prev, newSheet]);
    setCurrentPageIdx(pages.length);
  };

  const handleDeleteCurrentPage = async () => {
    if (!isAdmin || deletingPage) return;

    const targetSheet = activeSheet;
    const confirmed = window.confirm(
      `ยืนยันการลบ "หน้า ${targetSheet.page_number} (${targetSheet.date_range_label} ${targetSheet.month_name} ${targetSheet.buddhist_year})" หรือไม่?\nรายชื่อทั้งหมดในหน้านี้จะถูกลบออก`
    );
    if (!confirmed) return;

    setDeletingPage(true);
    try {
      // ถ้าหน้านี้เคยบันทึกในฐานข้อมูลแล้ว (มี id หรือ sheet_code) ให้ลบออกจาก DB ด้วย
      if (targetSheet.sheet_code) {
        const res = await fetch(
          `/api/standby-sheets/${encodeURIComponent(targetSheet.sheet_code)}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'x-user-role': user?.type_user || '',
            },
            body: JSON.stringify({
              type_user: user?.type_user || '',
            }),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'ลบหน้าเอกสารจากฐานข้อมูลไม่สำเร็จ');
        }
      }

      setPages((prev) => {
        const remaining = prev.filter((_, idx) => idx !== currentPageIdx);
        if (remaining.length === 0) {
          return [createDefaultSheet(1)];
        }
        return remaining.map((sheet, idx) => ({
          ...sheet,
          page_number: idx + 1,
        }));
      });

      setCurrentPageIdx((prevIdx) => Math.max(0, prevIdx - 1));
      notify('success', `ลบหน้า ${targetSheet.page_number} เรียบร้อยแล้ว`);
    } catch (err) {
      notify('error', err.message || 'เกิดข้อผิดพลาดในการลบหน้าเอกสาร');
    } finally {
      setDeletingPage(false);
    }
  };

  const handleSaveToDatabase = async () => {
    if (!isAdmin || saving) return;
    setSaving(true);
    try {
      const cleanEntries = activeSheet.entries
        .filter((row) => String(row.member_number || '').trim() !== '')
        .map((row, idx) => ({
          sort_order: idx + 1,
          member_number: Number(row.member_number),
          rank_title: row.rank_title || 'นสต.',
          first_name: String(row.first_name || '').trim(),
          last_name: String(row.last_name || '').trim(),
          remark: String(row.remark || '').trim(),
        }));

      const sheetCode =
        activeSheet.sheet_code ||
        `${activeSheet.buddhist_year}-${activeSheet.month_name}-${activeSheet.date_range_label}-p${activeSheet.page_number}`;

      const res = await fetch(`/api/standby-sheets/${encodeURIComponent(sheetCode)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          page_number: activeSheet.page_number,
          date_range_label: activeSheet.date_range_label,
          month_name: activeSheet.month_name,
          buddhist_year: Number(activeSheet.buddhist_year),
          return_deadline_text: activeSheet.return_deadline_text,
          auto_sort_number: Boolean(activeSheet.auto_sort_number),
          verified_label: activeSheet.verified_label || 'ตรวจแล้วถูกต้อง',
          entries: cleanEntries,
          type_user: user?.type_user || '',
          user_id: user?.id || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'บันทึกข้อมูลลงฐานข้อมูลไม่สำเร็จ');
      }

      notify('success', 'บันทึกรายชื่อเตรียมการณ์ลงฐานข้อมูลเรียบร้อยแล้ว');
      await loadStandbySheetFromDb();
    } catch (err) {
      notify('error', err.message || 'เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(activeSheet, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `standby-page-${activeSheet.page_number}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageOptions = useMemo(
    () =>
      pages.map((p, idx) => ({
        idx,
        label: `หน้า ${p.page_number} (${p.date_range_label} ${p.month_name} ${p.buddhist_year})`,
      })),
    [pages]
  );

  return (
    <div
      className={`min-h-screen transition-colors ${
        darkMode ? 'bg-slate-950 text-white' : 'bg-[#eef2f7] text-slate-900'
      }`}
    >
      <MissionNavbar
        user={user}
        activeSubTab={activeSubTab}
        onSelectSubTab={setActiveSubTab}
        docTheme={docTheme}
        onChangeDocTheme={setDocTheme}
        isAdminEditMode={isAdminEditMode}
        onToggleAdminEditMode={() => setIsAdminEditMode((prev) => !prev)}
        onDemoDownload={handleDownloadJson}
        onPrint={() => window.print()}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onBackHome={onBackHome}
        onLogout={onLogout}
      />

      {feedback && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
            feedback.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-6 sm:px-6">
        {activeSubTab === 'standby' && (
          <div className="space-y-4">
            {/* แถบนำทางหน้าเอกสาร */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-blue-700 dark:text-sky-300">
                  หน้าเอกสารเตรียมการณ์:
                </span>
                <button
                  type="button"
                  disabled={currentPageIdx === 0}
                  onClick={() => setCurrentPageIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-40 cursor-pointer dark:border-slate-700"
                >
                  &lt; หน้าก่อนหน้า
                </button>
                <select
                  value={currentPageIdx}
                  onChange={(e) => setCurrentPageIdx(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-transparent px-3 py-1 text-xs font-semibold dark:border-slate-700"
                >
                  {pageOptions.map((opt) => (
                    <option
                      key={opt.idx}
                      value={opt.idx}
                      className="text-slate-900"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={currentPageIdx >= pages.length - 1}
                  onClick={() =>
                    setCurrentPageIdx((i) => Math.min(pages.length - 1, i + 1))
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-40 cursor-pointer dark:border-slate-700"
                >
                  หน้าถัดไป &gt;
                </button>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  หน้า {currentPageIdx + 1} / {pages.length}
                </span>
              </div>

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={deletingPage || (pages.length === 1 && !activeSheet.id)}
                    onClick={handleDeleteCurrentPage}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-40 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 sm:text-sm cursor-pointer"
                  >
                    <FileX2 className="h-4 w-4" />
                    <span>{deletingPage ? 'กำลังลบหน้า...' : 'ลบหน้านี้'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveToDatabase}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60 sm:text-sm cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>
                      {saving ? 'กำลังบันทึกลงฐานข้อมูล...' : 'บันทึกลงฐานข้อมูล'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* แผงเครื่องมือแก้ไขสำหรับ Admin */}
            {isAdmin && (
              <div className="space-y-3 rounded-2xl border border-amber-300/60 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="rounded-md bg-amber-100 px-2.5 py-1 font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    โหมดแก้ไข Admin
                  </span>
                  <span>
                    กรอก &quot;เลขที่&quot; เพื่อดึงชื่อ-สกุลอัตโนมัติ ตั้งค่าวันที่/เดือน/พ.ศ. และสร้างหรือลบหน้าถัดไป
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCreateNextPage}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    <span>+ สร้างหน้าถัดไป</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSortEntriesNow}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    <span>เรียงเลขที่ทันที</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAddEmptyRow}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>+ เพิ่มแถวรายชื่อ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>ใส่เลขที่หลายคนพร้อมกัน</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    ตั้งค่าหัวกระดาษ:
                  </span>
                  <label className="flex items-center gap-1">
                    <span>วันที่:</span>
                    <input
                      type="text"
                      value={activeSheet.date_range_label}
                      onChange={(e) =>
                        updateActiveSheet({ date_range_label: e.target.value })
                      }
                      className="w-20 rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    <span>เดือน:</span>
                    <select
                      value={activeSheet.month_name}
                      onChange={(e) =>
                        updateActiveSheet({ month_name: e.target.value })
                      }
                      className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700"
                    >
                      {THAI_MONTHS.map((m) => (
                        <option key={m} value={m} className="text-slate-900">
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-1">
                    <span>พ.ศ.:</span>
                    <input
                      type="number"
                      value={activeSheet.buddhist_year}
                      onChange={(e) =>
                        updateActiveSheet({ buddhist_year: Number(e.target.value) })
                      }
                      className="w-20 rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700"
                    />
                  </label>
                  <label className="flex flex-1 min-w-[240px] items-center gap-1">
                    <span className="shrink-0">กำหนดเข้า:</span>
                    <input
                      type="text"
                      value={activeSheet.return_deadline_text}
                      onChange={(e) =>
                        updateActiveSheet({
                          return_deadline_text: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-transparent px-2.5 py-1 dark:border-slate-700"
                    />
                  </label>
                  <label className="inline-flex items-center gap-1.5 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(activeSheet.auto_sort_number)}
                      onChange={(e) =>
                        updateActiveSheet({ auto_sort_number: e.target.checked })
                      }
                    />
                    <span>เรียงเลขที่อัตโนมัติ</span>
                  </label>
                </div>
              </div>
            )}

            {/* เอกสารตารางเตรียมการณ์ */}
            <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-md sm:p-10">
              <div className="text-center">
                <h1 className="inline-block rounded-lg border border-dashed border-blue-400 px-4 py-1 text-base font-extrabold sm:text-lg">
                  รายชื่อเตรียมการณ์ กองร้อยที่ 5 ฝปก.ศฝร.ภ.9
                </h1>
                <div className="mt-1.5 text-sm font-bold">
                  <span>วันที่ </span>
                  <span className="rounded border border-dashed border-blue-400 px-2 py-0.5">
                    {activeSheet.date_range_label} {activeSheet.month_name}{' '}
                    {activeSheet.buddhist_year}
                  </span>
                </div>
                <div className="mt-1.5 inline-block rounded-lg border border-dashed border-blue-400 px-3 py-1 text-sm font-bold">
                  {activeSheet.return_deadline_text}
                </div>
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  กำลังโหลดข้อมูลจากฐานข้อมูล...
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full border-collapse border border-slate-800 text-center text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-slate-50 font-bold">
                        <th className="border border-slate-800 px-2 py-1.5 w-14">
                          ลำดับ
                        </th>
                        <th className="border border-slate-800 px-2 py-1.5 w-16">
                          เลขที่
                        </th>
                        <th className="border border-slate-800 px-2 py-1.5 w-16">
                          ยศ
                        </th>
                        <th className="border border-slate-800 px-2 py-1.5">
                          ชื่อ
                        </th>
                        <th className="border border-slate-800 px-2 py-1.5">
                          สกุล
                        </th>
                        <th className="border border-slate-800 px-2 py-1.5 w-28">
                          หมายเหตุ
                        </th>
                        {isEditing && (
                          <th className="border border-slate-800 px-2 py-1.5 w-12">
                            ลบ
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {activeSheet.entries.length === 0 ? (
                        <tr>
                          <td
                            colSpan={isEditing ? 7 : 6}
                            className="border border-slate-800 py-8 text-slate-500"
                          >
                            ยังไม่มีรายชื่อในหน้านี้
                          </td>
                        </tr>
                      ) : (
                        activeSheet.entries.map((row, idx) => (
                          <tr key={row.id || `${row.member_number}-${idx}`}>
                            <td className="border border-slate-800 px-2 py-1">
                              {idx + 1}
                            </td>
                            <td className="border border-slate-800 px-1.5 py-1 font-semibold">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min={1}
                                  max={133}
                                  value={row.member_number}
                                  onChange={(e) =>
                                    handleEntryChange(
                                      idx,
                                      'member_number',
                                      e.target.value
                                    )
                                  }
                                  className="w-full text-center font-bold outline-none"
                                />
                              ) : (
                                row.member_number
                              )}
                            </td>
                            <td className="border border-slate-800 px-2 py-1">
                              {row.rank_title || 'นสต.'}
                            </td>
                            <td className="border border-slate-800 px-2 py-1">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={row.first_name}
                                  onChange={(e) =>
                                    handleEntryChange(
                                      idx,
                                      'first_name',
                                      e.target.value
                                    )
                                  }
                                  className="w-full text-center outline-none"
                                />
                              ) : (
                                row.first_name
                              )}
                            </td>
                            <td className="border border-slate-800 px-2 py-1">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={row.last_name}
                                  onChange={(e) =>
                                    handleEntryChange(
                                      idx,
                                      'last_name',
                                      e.target.value
                                    )
                                  }
                                  className="w-full text-center outline-none"
                                />
                              ) : (
                                row.last_name
                              )}
                            </td>
                            <td className="border border-slate-800 px-2 py-1 text-slate-500">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={row.remark || ''}
                                  onChange={(e) =>
                                    handleEntryChange(idx, 'remark', e.target.value)
                                  }
                                  className="w-full text-center outline-none"
                                />
                              ) : (
                                row.remark || 'หมายเหตุ'
                              )}
                            </td>
                            {isEditing && (
                              <td className="border border-slate-800 px-1.5 py-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRow(idx)}
                                  title="ลบแถว"
                                  className="inline-flex items-center justify-center rounded p-1 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 text-center">
                <span className="inline-block rounded-lg border border-dashed border-blue-400 px-6 py-1 text-xs font-bold sm:text-sm">
                  {activeSheet.verified_label || 'ตรวจแล้วถูกต้อง'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'daily-duty' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            {/* คอมโพเนนต์ 2. ตารางเวรยามประจำวัน */}
          </div>
        )}

        {activeSubTab === 'roster' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            {/* คอมโพเนนต์ 3. รายชื่อและเลขที่ (1-133) */}
          </div>
        )}
      </div>

      {/* Modal ใส่เลขที่หลายคนพร้อมกัน */}
      {showBulkModal && canEdit && (
        <div
          onClick={() => setShowBulkModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          >
            <h3 className="text-base font-bold">ใส่เลขที่หลายคนพร้อมกัน (1 - 133)</h3>
            <textarea
              rows={4}
              value={bulkNumbersInput}
              onChange={(e) => setBulkNumbersInput(e.target.value)}
              placeholder="ตัวอย่าง: 1, 3, 4, 5, 8, 9"
              className="w-full rounded-xl border border-slate-300 bg-transparent p-3 text-sm dark:border-slate-700"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleBulkAddNumbers}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                เพิ่มลงตาราง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}