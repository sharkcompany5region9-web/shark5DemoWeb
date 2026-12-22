import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Calendar as CalendarIcon,
  ArrowRight,
  Check,
  Plus,
  Pencil,
  Trash2,
  X,
  Shield,
  Award,
  HeartHandshake,
  MapPin,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';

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

const THAI_DAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

const EVENT_META = {
  holiday: {
    label: 'วันหยุดราชการ/หน่วย',
    badgeClass:
      'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-400/30',
    pillClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-200',
    dotClass: 'bg-rose-500',
  },
  mission: {
    label: 'ภารกิจ/การฝึก',
    badgeClass:
      'bg-slate-800/10 text-slate-900 dark:bg-sky-500/15 dark:text-sky-200 border-slate-400/30',
    pillClass: 'bg-[#0a1d3a] text-amber-300 dark:bg-sky-500/20 dark:text-sky-200',
    dotClass: 'bg-[#0a1d3a] dark:bg-sky-400',
  },
  activity: {
    label: 'กิจกรรม/สิ่งที่ต้องทำ',
    badgeClass:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/30',
    pillClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-200',
    dotClass: 'bg-emerald-500',
  },
};

function formatIsoDate(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function normalizeIsoDate(rawDate) {
  if (!rawDate) return '2026-12-08';
  return String(rawDate).slice(0, 10);
}

function formatThaiFullDate(isoDate) {
  const clean = normalizeIsoDate(isoDate);
  const [y, m, d] = clean.split('-').map(Number);
  return `${d} ${THAI_MONTHS[(m || 1) - 1]} ${(y || 2026) + 543}`;
}

function formatThaiShortDate(isoDate) {
  const clean = normalizeIsoDate(isoDate);
  const [, m, d] = clean.split('-').map(Number);
  const shortMonths = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.',
  ];
  return `${d} ${shortMonths[(m || 1) - 1]}`;
}

function sanitizeExternalUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function ImagePickerField({
  label,
  value,
  onChange,
  folder = 'uploads',
  required = false,
  user,
  onNotify,
  initialValue = '',
  confirmRef,
}) {
  const fileInputRef = useRef(null);
  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(value || '');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!pendingFile) {
      setPreviewUrl(value || '');
    }
  }, [value, pendingFile]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const deleteFromR2IfTemporary = async (targetUrl) => {
    if (!targetUrl || targetUrl === initialValue) return;
    try {
      await fetch('/api/upload/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          url: targetUrl,
          type_user: user?.type_user || '',
        }),
      });
    } catch {}
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify?.('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      onNotify?.('ขนาดไฟล์รูปต้องไม่เกิน 10 MB');
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    const blobUrl = URL.createObjectURL(file);
    setPendingFile(file);
    setPreviewUrl(blobUrl);
    onNotify?.('เลือกรูปแล้ว กรุณากด "ยืนยันอัปโหลด" หรือกด "บันทึก"');
  };

  const uploadPendingFile = async () => {
    if (!pendingFile) return value || '';
    setUploading(true);
    const previousUploadedUrl = value;
    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(pendingFile);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': user?.type_user || '',
        },
        body: JSON.stringify({
          fileName: pendingFile.name,
          mimeType: pendingFile.type,
          base64Data,
          folder,
          type_user: user?.type_user || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.detail || data.error || 'อัปโหลดรูปไม่สำเร็จ');
      }

      if (previousUploadedUrl && previousUploadedUrl !== data.url) {
        await deleteFromR2IfTemporary(previousUploadedUrl);
      }

      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }

      onChange(data.url);
      setPreviewUrl(data.url);
      setPendingFile(null);
      onNotify?.(
        data.storage === 'r2'
          ? 'ยืนยันและอัปโหลดรูปขึ้น Cloudflare R2 เรียบร้อยแล้ว'
          : 'ยืนยันรูปเรียบร้อยแล้ว'
      );
      return data.url;
    } catch (err) {
      onNotify?.(err.message || 'อัปโหลดรูปไม่สำเร็จ');
      throw err;
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!confirmRef) return;
    confirmRef.current = {
      hasPending: Boolean(pendingFile),
      uploadPending: uploadPendingFile,
    };
  });

  const handleCancelPending = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPendingFile(null);
    setPreviewUrl(value || '');
  };

  const handleClearImage = async () => {
    const currentUrl = value;
    handleCancelPending();
    onChange('');
    if (currentUrl && currentUrl !== initialValue) {
      await deleteFromR2IfTemporary(currentUrl);
      onNotify?.('ลบรูปที่เลือกออกจาก R2 แล้ว');
    }
  };

  const displayedImage = previewUrl || value || '';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold">{label}</label>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/15 px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-600/25 dark:bg-sky-500/20 dark:text-sky-300 disabled:opacity-60 cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'กำลังอัปโหลด...' : 'เลือกรูปจากเครื่อง'}</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {pendingFile && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs">
          <span className="font-medium text-amber-700 dark:text-amber-200">
            เลือกรูป <strong>{pendingFile.name}</strong> แล้ว — ยังไม่อัปโหลดขึ้น R2 จนกว่าจะกดยืนยันหรือบันทึก
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={uploading}
              onClick={handleCancelPending}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              ยกเลิกรูปนี้
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={uploadPendingFile}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{uploading ? 'กำลังอัปโหลด...' : 'ยืนยันอัปโหลด'}</span>
            </button>
          </div>
        </div>
      )}

      <input
        type="text"
        required={required && !pendingFile}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          pendingFile
            ? `รอการยืนยันอัปโหลด: ${pendingFile.name}`
            : 'เลือกรูปและกดยืนยันอัปโหลด หรือวางลิงก์รูปภาพ (URL)'
        }
        className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
      />

      {displayedImage && (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
          <img
            src={displayedImage}
            alt="ตัวอย่างรูปภาพ"
            className="h-36 w-full object-cover"
          />
          <button
            type="button"
            onClick={handleClearImage}
            title="ลบรูปที่เลือก"
            className="absolute right-2 top-2 rounded-lg bg-slate-950/75 p-1 text-white hover:bg-slate-950 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function HomePage({ user, darkMode = false, onNavigateTab }) {
  const isAdmin = String(user?.type_user || '').toLowerCase() === 'admin';

  const slideUploadRef = useRef(null);
  const newsUploadRef = useRef(null);

  const [slides, setSlides] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [statusMessage, setStatusMessage] = useState('');

  const [newsList, setNewsList] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);

  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 11, 1));
  const [selectedDate, setSelectedDate] = useState('2026-12-08');
  const [events, setEvents] = useState([]);

  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    type: null,
    item: null,
    loading: false,
  });

  const [slideModal, setSlideModal] = useState({ open: false, editing: null });
  const [slideForm, setSlideForm] = useState({
    badge_label: 'ภาพกิจกรรมเด่น',
    title: '',
    subtitle: '',
    image_url: '',
    sort_order: 1,
  });

  const [newsModal, setNewsModal] = useState({ open: false, editing: null });
  const [newsForm, setNewsForm] = useState({
    category: 'คำสั่งการ/ประกาศ',
    title: '',
    summary: '',
    content: '',
    image_url: '',
    facebook_url: '',
    ig_url: '',
    tiktok_url: '',
    published_date: '2026-12-10',
  });

  const [eventModal, setEventModal] = useState({ open: false, editing: null });
  const [eventForm, setEventForm] = useState({
    event_date: '2026-12-08',
    event_type: 'mission',
    title: '',
    time_label: '09:00 น.',
    location: 'กองร้อยที่ ๕',
    detail: '',
  });

  const adminHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      'x-user-role': user?.type_user || '',
    }),
    [user?.type_user]
  );

  const showToast = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/home')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setSlides(Array.isArray(data?.slides) ? data.slides : []);
        setNewsList(Array.isArray(data?.announcements) ? data.announcements : []);
        setEvents(
          Array.isArray(data?.events)
            ? data.events.map((ev) => ({
                ...ev,
                event_date: normalizeIsoDate(ev.event_date),
              }))
            : []
        );
      })
      .catch(() => {
        if (!active) return;
        setSlides([]);
        setNewsList([]);
        setEvents([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const formattedClock = useMemo(() => {
    return now.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }, [now]);

  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();
  const buddhistYear = year + 543;

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfMonth; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = formatIsoDate(year, monthIndex, day);
      const dayOfWeek = new Date(year, monthIndex, day).getDay();
      const dayEvents = events.filter(
        (ev) => normalizeIsoDate(ev.event_date) === iso
      );
      cells.push({
        type: 'day',
        key: iso,
        day,
        iso,
        dayOfWeek,
        events: dayEvents,
      });
    }

    return cells;
  }, [year, monthIndex, events]);

  const selectedDayEvents = useMemo(
    () =>
      events.filter(
        (ev) => normalizeIsoDate(ev.event_date) === normalizeIsoDate(selectedDate)
      ),
    [events, selectedDate]
  );

  const monthOverviewEvents = useMemo(() => {
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
    return events
      .filter((ev) => normalizeIsoDate(ev.event_date).startsWith(prefix))
      .sort((a, b) =>
        normalizeIsoDate(a.event_date).localeCompare(normalizeIsoDate(b.event_date))
      );
  }, [events, year, monthIndex]);

  const safeSlideIndex = slides.length ? slideIndex % slides.length : 0;
  const activeSlide = slides[safeSlideIndex] || null;

  const askDeleteSlide = (slide) => {
    if (!isAdmin || !slide) return;
    setConfirmDelete({ open: true, type: 'slide', item: slide, loading: false });
  };

  const askDeleteNews = (item) => {
    if (!isAdmin || !item) return;
    setConfirmDelete({ open: true, type: 'news', item, loading: false });
  };

  const askDeleteEvent = (ev) => {
    if (!isAdmin || !ev) return;
    setConfirmDelete({ open: true, type: 'event', item: ev, loading: false });
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !confirmDelete.item || !confirmDelete.type) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));

    try {
      if (confirmDelete.type === 'slide') {
        const res = await fetch(`/api/slides/${confirmDelete.item.id}`, {
          method: 'DELETE',
          headers: adminHeaders,
          body: JSON.stringify({
            type_user: user.type_user,
            image_url: confirmDelete.item.image_url || '',
          }),
        });
        if (!res.ok) throw new Error('Delete slide failed');
        setSlides((prev) => prev.filter((s) => s.id !== confirmDelete.item.id));
        setSlideIndex(0);
        showToast('ลบสไลด์และรูปภาพเรียบร้อยแล้ว');
      } else if (confirmDelete.type === 'news') {
        const res = await fetch(`/api/announcements/${confirmDelete.item.id}`, {
          method: 'DELETE',
          headers: adminHeaders,
          body: JSON.stringify({
            type_user: user.type_user,
            image_url: confirmDelete.item.image_url || '',
          }),
        });
        if (!res.ok) throw new Error('Delete announcement failed');
        setNewsList((prev) => prev.filter((n) => n.id !== confirmDelete.item.id));
        showToast('ลบข่าวและรูปภาพเรียบร้อยแล้ว');
      } else if (confirmDelete.type === 'event') {
        const res = await fetch(`/api/events/${confirmDelete.item.id}`, {
          method: 'DELETE',
          headers: adminHeaders,
          body: JSON.stringify({ type_user: user.type_user }),
        });
        if (!res.ok) throw new Error('Delete event failed');
        setEvents((prev) => prev.filter((item) => item.id !== confirmDelete.item.id));
        showToast('ลบรายการปฏิทินเรียบร้อยแล้ว');
      }
      setConfirmDelete({ open: false, type: null, item: null, loading: false });
    } catch {
      setConfirmDelete((prev) => ({ ...prev, loading: false }));
      showToast('ลบรายการไม่สำเร็จ');
    }
  };

  const closeSlideModalWithoutSave = async () => {
    const initialUrl = slideModal.editing?.image_url || '';
    if (slideForm.image_url && slideForm.image_url !== initialUrl) {
      try {
        await fetch('/api/upload/delete', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify({
            url: slideForm.image_url,
            type_user: user?.type_user || '',
          }),
        });
      } catch {}
    }
    setSlideModal({ open: false, editing: null });
  };

  const openCreateSlide = () => {
    setSlideForm({
      badge_label: 'ภาพกิจกรรมเด่น',
      title: '',
      subtitle: '',
      image_url: '',
      sort_order: slides.length + 1,
    });
    setSlideModal({ open: true, editing: null });
  };

  const openEditSlide = (slide) => {
    setSlideForm({
      badge_label: slide.badge_label || 'ภาพกิจกรรมเด่น',
      title: slide.title || '',
      subtitle: slide.subtitle || '',
      image_url: slide.image_url || '',
      sort_order: slide.sort_order || 1,
    });
    setSlideModal({ open: true, editing: slide });
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;

    let finalImageUrl = slideForm.image_url;
    if (slideUploadRef.current?.hasPending) {
      try {
        finalImageUrl = await slideUploadRef.current.uploadPending();
      } catch {
        return;
      }
    }

    if (!finalImageUrl) {
      showToast('กรุณาเลือกรูปสไลด์หรือใส่ลิงก์รูปภาพ');
      return;
    }

    const payload = {
      ...slideForm,
      image_url: finalImageUrl,
      type_user: user.type_user,
      user_id: user.id || null,
    };

    try {
      if (slideModal.editing) {
        const res = await fetch(`/api/slides/${slideModal.editing.id}`, {
          method: 'PUT',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const updated = data.slide || { ...slideModal.editing, ...payload };
        setSlides((prev) =>
          prev.map((s) => (s.id === slideModal.editing.id ? updated : s))
        );
        showToast('แก้ไขสไลด์เรียบร้อยแล้ว');
      } else {
        const res = await fetch('/api/slides', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const created = data.slide || { id: Date.now(), ...payload };
        setSlides((prev) => [...prev, created]);
        setSlideIndex(slides.length);
        showToast('เพิ่มสไลด์ใหม่เรียบร้อยแล้ว');
      }
      setSlideModal({ open: false, editing: null });
    } catch {
      showToast('บันทึกสไลด์ไม่สำเร็จ');
    }
  };

  const closeNewsModalWithoutSave = async () => {
    const initialUrl = newsModal.editing?.image_url || '';
    if (newsForm.image_url && newsForm.image_url !== initialUrl) {
      try {
        await fetch('/api/upload/delete', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify({
            url: newsForm.image_url,
            type_user: user?.type_user || '',
          }),
        });
      } catch {}
    }
    setNewsModal({ open: false, editing: null });
  };

  const openCreateNews = () => {
    setNewsForm({
      category: 'คำสั่งการ/ประกาศ',
      title: '',
      summary: '',
      content: '',
      image_url: '',
      facebook_url: '',
      ig_url: '',
      tiktok_url: '',
      published_date: '2026-12-10',
    });
    setNewsModal({ open: true, editing: null });
  };

  const openEditNews = (item) => {
    setNewsForm({
      category: item.category || 'กิจกรรมทั่วไป',
      title: item.title || '',
      summary: item.summary || '',
      content: item.content || item.summary || '',
      image_url: item.image_url || '',
      facebook_url: item.facebook_url || '',
      ig_url: item.ig_url || '',
      tiktok_url: item.tiktok_url || '',
      published_date: normalizeIsoDate(item.published_date || '2026-12-10'),
    });
    setNewsModal({ open: true, editing: item });
  };

  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;

    let finalImageUrl = newsForm.image_url;
    if (newsUploadRef.current?.hasPending) {
      try {
        finalImageUrl = await newsUploadRef.current.uploadPending();
      } catch {
        return;
      }
    }

    const payload = {
      ...newsForm,
      image_url: finalImageUrl,
      facebook_url: String(newsForm.facebook_url || '').trim(),
      ig_url: String(newsForm.ig_url || '').trim(),
      tiktok_url: String(newsForm.tiktok_url || '').trim(),
      content: newsForm.content.trim() || newsForm.summary.trim(),
      type_user: user.type_user,
      user_id: user.id || null,
    };

    try {
      if (newsModal.editing) {
        const res = await fetch(`/api/announcements/${newsModal.editing.id}`, {
          method: 'PUT',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const updated = data.announcement || { ...newsModal.editing, ...payload };
        setNewsList((prev) =>
          prev.map((n) => (n.id === newsModal.editing.id ? updated : n))
        );
        showToast('แก้ไขข่าวเรียบร้อยแล้ว');
      } else {
        const res = await fetch('/api/announcements', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const created = data.announcement || { id: Date.now(), ...payload };
        setNewsList((prev) => [created, ...prev]);
        showToast('เพิ่มข่าวใหม่เรียบร้อยแล้ว');
      }
      setNewsModal({ open: false, editing: null });
    } catch {
      showToast('บันทึกข่าวไม่สำเร็จ');
    }
  };

  const openCreateEvent = (dateIso = selectedDate) => {
    setEventForm({
      event_date: normalizeIsoDate(dateIso),
      event_type: 'mission',
      title: '',
      time_label: '09:00 น.',
      location: 'กองร้อยที่ ๕',
      detail: '',
    });
    setEventModal({ open: true, editing: null });
  };

  const openEditEvent = (ev) => {
    setEventForm({
      event_date: normalizeIsoDate(ev.event_date),
      event_type: ev.event_type || 'mission',
      title: ev.title || '',
      time_label: ev.time_label || 'ตลอดวัน',
      location: ev.location || 'กองร้อยที่ ๕',
      detail: ev.detail || '',
    });
    setEventModal({ open: true, editing: ev });
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const payload = {
      ...eventForm,
      type_user: user.type_user,
      user_id: user.id || null,
    };

    try {
      if (eventModal.editing) {
        const res = await fetch(`/api/events/${eventModal.editing.id}`, {
          method: 'PUT',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const updated = data.event || { ...eventModal.editing, ...payload };
        setEvents((prev) =>
          prev.map((ev) => (ev.id === eventModal.editing.id ? updated : ev))
        );
        setSelectedDate(normalizeIsoDate(payload.event_date));
        showToast('แก้ไขรายการปฏิทินเรียบร้อยแล้ว');
      } else {
        const res = await fetch('/api/events', {
          method: 'POST',
          headers: adminHeaders,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const created = data.event || {
          id: Date.now(),
          ...payload,
          is_completed: false,
        };
        setEvents((prev) => [...prev, created]);
        setSelectedDate(normalizeIsoDate(payload.event_date));
        showToast('เพิ่มรายการปฏิทินเรียบร้อยแล้ว');
      }
      setEventModal({ open: false, editing: null });
    } catch {
      showToast('บันทึกรายการปฏิทินไม่สำเร็จ');
    }
  };

  const handleToggleEventComplete = async (ev) => {
    const nextCompleted = !ev.is_completed;
    setEvents((prev) =>
      prev.map((item) =>
        item.id === ev.id ? { ...item, is_completed: nextCompleted } : item
      )
    );
    try {
      await fetch(`/api/events/${ev.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: nextCompleted }),
      });
    } catch {}
  };

  const deleteHeading =
    confirmDelete.type === 'slide'
      ? 'ยืนยันการลบสไลด์กิจกรรมเด่น?'
      : confirmDelete.type === 'news'
        ? 'ยืนยันการลบข่าวประชาสัมพันธ์?'
        : 'ยืนยันการลบรายการปฏิทิน?';

  const selectedSocialLinks = useMemo(() => {
    if (!selectedNews) return [];
    const items = [
      {
        key: 'facebook',
        label: 'Facebook',
        href: sanitizeExternalUrl(selectedNews.facebook_url),
        className:
          'bg-blue-600/15 text-blue-700 hover:bg-blue-600/25 dark:bg-blue-500/20 dark:text-blue-200',
      },
      {
        key: 'ig',
        label: 'IG',
        href: sanitizeExternalUrl(selectedNews.ig_url),
        className:
          'bg-pink-500/15 text-pink-700 hover:bg-pink-500/25 dark:bg-pink-500/20 dark:text-pink-200',
      },
      {
        key: 'tiktok',
        label: 'TikTok',
        href: sanitizeExternalUrl(selectedNews.tiktok_url),
        className:
          'bg-slate-900/10 text-slate-900 hover:bg-slate-900/20 dark:bg-white/15 dark:text-white',
      },
    ];
    return items.filter((item) => item.href);
  }, [selectedNews]);

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        darkMode
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#eef2f7] text-slate-900'
      }`}
    >
      {statusMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg">
          {statusMessage}
        </div>
      )}

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        {/* 1. HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800/30 bg-slate-900 shadow-xl">
          <div className="relative h-[clamp(290px,44vw,490px)] w-full">
            {activeSlide ? (
              <>
                {activeSlide.image_url ? (
                  <img
                    src={activeSlide.image_url}
                    alt={activeSlide.title}
                    className="h-full w-full object-cover object-center transition-all duration-500"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-slate-900 text-slate-500">
                    <ImageIcon className="h-14 w-14" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-slate-950/15" />

                {isAdmin && (
                  <div className="absolute right-4 top-4 z-20 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={openCreateSlide}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-blue-500 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>เพิ่มสไลด์</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditSlide(activeSlide)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-slate-950 shadow hover:bg-amber-300 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => askDeleteSlide(activeSlide)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow hover:bg-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>
                )}

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex(
                          (prev) => (prev - 1 + slides.length) % slides.length
                        )
                      }
                      aria-label="สไลด์ก่อนหน้า"
                      className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/55 text-white backdrop-blur-xs transition hover:bg-slate-950/80 cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((prev) => (prev + 1) % slides.length)
                      }
                      aria-label="สไลด์ถัดไป"
                      className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-slate-950/55 text-white backdrop-blur-xs transition hover:bg-slate-950/80 cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-8 lg:p-10">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="rounded-md bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-950 shadow-xs">
                      {activeSlide.badge_label || 'ภาพกิจกรรมเด่น'} ·{' '}
                      {safeSlideIndex + 1} / {slides.length}
                    </span>
                  </div>

                  <h1
                    style={{ fontSize: 'clamp(1.35rem, 2.3vw + 0.9rem, 2.35rem)' }}
                    className="max-w-4xl font-extrabold tracking-tight text-white drop-shadow-xs"
                  >
                    {activeSlide.title}
                  </h1>

                  {activeSlide.subtitle && (
                    <p
                      style={{
                        fontSize: 'clamp(0.85rem, 0.5vw + 0.76rem, 1.05rem)',
                      }}
                      className="mt-2 max-w-3xl text-slate-200/90"
                    >
                      {activeSlide.subtitle}
                    </p>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    {slides.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`ไปยังสไลด์ที่ ${idx + 1}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === safeSlideIndex
                            ? 'w-7 bg-amber-400'
                            : 'w-2 bg-white/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-slate-300">
                <ImageIcon className="h-12 w-12 text-slate-500" />
                <p className="text-base font-bold text-white">ไม่มีข้อมูล</p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={openCreateSlide}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>เพิ่มสไลด์</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 2. แถบเวลาท้องถิ่น & ปณิธานประจำหน่วย */}
        <section className="rounded-2xl border border-amber-400/25 bg-gradient-to-r from-[#071326] via-[#0a1d3a] to-[#08172e] p-4 text-white shadow-lg sm:p-5">
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
            <div className="flex items-center gap-3.5 rounded-xl border border-amber-400/30 bg-slate-950/60 px-4 py-3 lg:col-span-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-amber-300/90">
                  เวลาฐานการ (LOCAL TIME)
                </p>
                <p
                  style={{ fontSize: 'clamp(1.15rem, 1.1vw + 0.9rem, 1.55rem)' }}
                  className="font-mono font-bold tracking-wider text-white"
                >
                  {formattedClock}
                </p>
              </div>
            </div>

            <div className="text-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-amber-300">
                ★ ปณิธานและคำขวัญประจำหน่วย ★
              </p>
              <h2
                style={{ fontSize: 'clamp(1.05rem, 1.15vw + 0.85rem, 1.45rem)' }}
                className="mt-1 font-bold text-white"
              >
                “ชาติ เกียรติศักดิ์ วินัย กล้าหาญ อดทน”
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                มุ่งมั่นพัฒนาขีดความสามารถ สู่ความเป็นเลิศในทุกภารกิจที่ได้รับมอบหมาย
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 lg:col-span-3 lg:justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200">
                <Shield className="h-3.5 w-3.5 text-sky-300" />
                วินัยเยี่ยม
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                กล้าหาญ
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                <HeartHandshake className="h-3.5 w-3.5 text-emerald-300" />
                เสียสละ
              </span>
            </div>
          </div>
        </section>

        {/* 3. ข่าวประชาสัมพันธ์และคำสั่งการ */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-3 border-slate-300/80 dark:border-slate-800">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-7 w-1 rounded-full bg-[#0a1d3a] dark:bg-sky-400" />
              <div>
                <h2 className="font-extrabold text-slate-900 dark:text-white">
                  ข่าวประชาสัมพันธ์
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  อัปเดตข้อมูลข่าวสาร ประกาศสำคัญ และความเคลื่อนไหวภายในหน่วยงาน
                </p>
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={openCreateNews}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 sm:text-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>เพิ่มข่าวประชาสัมพันธ์</span>
              </button>
            )}
          </div>

          {newsList.length === 0 ? (
            <div
              className={`rounded-2xl border p-10 text-center text-sm font-medium ${
                darkMode
                  ? 'border-slate-800 bg-slate-900 text-slate-400'
                  : 'border-slate-200 bg-white text-slate-500 shadow-xs'
              }`}
            >
              ไม่มีข้อมูล
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {newsList.map((item) => (
                <article
                  key={item.id}
                  className={`group flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                    darkMode
                      ? 'border-slate-800 bg-slate-900'
                      : 'border-slate-200/90 bg-white shadow-xs'
                  }`}
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-[#0a1d3a]">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#08172e] to-[#123263]">
                          <span className="text-3xl font-black tracking-widest text-amber-400">
                            NEWS
                          </span>
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[0.72rem] font-semibold text-amber-300 backdrop-blur-xs">
                        {item.category}
                      </span>

                      {isAdmin && (
                        <div className="absolute right-2.5 top-2.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditNews(item)}
                            title="แก้ไขข่าว"
                            className="rounded-lg bg-slate-950/80 p-1.5 text-amber-300 hover:bg-slate-950 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => askDeleteNews(item)}
                            title="ลบข่าว"
                            className="rounded-lg bg-slate-950/80 p-1.5 text-rose-400 hover:bg-slate-950 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <CalendarIcon className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                        <span>
                          {item.display_date ||
                            formatThaiShortDate(item.published_date)}
                        </span>
                      </div>

                      <h3 className="line-clamp-2 font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-3.5 py-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#0a1d3a] transition hover:text-blue-600 dark:text-sky-300 dark:hover:text-sky-200 sm:text-sm cursor-pointer"
                    >
                      <span>อ่านรายละเอียด</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>

                    <div className="flex shrink-0 flex-nowrap items-center justify-end gap-1.5">
                      {sanitizeExternalUrl(item.facebook_url) && (
                        <a
                          href={sanitizeExternalUrl(item.facebook_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Facebook"
                          aria-label="Facebook"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600/12 text-blue-600 ring-1 ring-blue-600/20 transition hover:scale-105 hover:bg-blue-600 hover:text-white dark:bg-blue-500/20 dark:text-blue-300 dark:ring-blue-400/25 dark:hover:bg-blue-500 dark:hover:text-white"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.5c0-.9.3-1.6 1.6-1.6h1.7V3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.5H7.5v3.2h2.7V21h3.3z" />
                          </svg>
                        </a>
                      )}

                      {sanitizeExternalUrl(item.ig_url) && (
                        <a
                          href={sanitizeExternalUrl(item.ig_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Instagram"
                          aria-label="Instagram"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pink-500/12 text-pink-600 ring-1 ring-pink-500/20 transition hover:scale-105 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 hover:text-white dark:bg-pink-500/20 dark:text-pink-300 dark:ring-pink-400/25"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle
                              cx="17.5"
                              cy="6.5"
                              r="1"
                              fill="currentColor"
                              stroke="none"
                            />
                          </svg>
                        </a>
                      )}

                      {sanitizeExternalUrl(item.tiktok_url) && (
                        <a
                          href={sanitizeExternalUrl(item.tiktok_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="TikTok"
                          aria-label="TikTok"
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900/10 text-slate-900 ring-1 ring-slate-900/15 transition hover:scale-105 hover:bg-slate-900 hover:text-white dark:bg-white/15 dark:text-white dark:ring-white/20 dark:hover:bg-white dark:hover:text-slate-950"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.13V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.15 15.7a6.34 6.34 0 0 0 10.86 4.43v-7.1a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 4. ปฏิทินปฏิบัติงาน วันหยุด และกิจกรรม */}
        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-7 w-1 rounded-full bg-amber-400" />
              <div>
                <h2 className="font-extrabold text-slate-900 dark:text-white">
                  ปฏิทินปฏิบัติงาน วันหยุด และกิจกรรม
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  คลิกเลือกวันที่เพื่อดูรายละเอียดวันหยุด ภารกิจ หรือสิ่งที่ต้องทำ
                  {isAdmin
                    ? ' (Admin คลิกวันที่หรือปุ่มเพิ่มรายการเพื่อจัดการได้)'
                    : ''}
                </p>
              </div>
            </div>

            <div
              className={`flex flex-wrap items-center gap-3 rounded-full border px-4 py-2 text-xs font-medium ${
                darkMode
                  ? 'border-slate-800 bg-slate-900 text-slate-200'
                  : 'border-slate-200 bg-white text-slate-700 shadow-2xs'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                วันหยุดราชการ/หน่วย
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0a1d3a] dark:bg-sky-400" />
                ภารกิจ/การฝึก
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                กิจกรรม/สิ่งที่ต้องทำ
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div
              className={`overflow-hidden rounded-2xl border lg:col-span-7 ${
                darkMode
                  ? 'border-slate-800 bg-slate-900'
                  : 'border-slate-200 bg-white shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between bg-[#08172e] px-5 py-4 text-white">
                <div className="flex items-center gap-2.5">
                  <CalendarIcon className="h-5 w-5 text-amber-400" />
                  <h3 className="font-bold">
                    {THAI_MONTHS[monthIndex]} {buddhistYear}
                  </h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentMonth(new Date(year, monthIndex - 1, 1))
                    }
                    aria-label="เดือนก่อนหน้า"
                    className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-white hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentMonth(new Date(2026, 11, 1));
                      setSelectedDate('2026-12-08');
                    }}
                    className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    วันนี้
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentMonth(new Date(year, monthIndex + 1, 1))
                    }
                    aria-label="เดือนถัดไป"
                    className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-white hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 bg-[#0a1d3a] py-2.5 text-center text-xs font-bold sm:text-sm">
                {THAI_DAYS_SHORT.map((label, idx) => (
                  <div
                    key={label}
                    className={
                      idx === 0
                        ? 'text-rose-400'
                        : idx === 6
                          ? 'text-sky-300'
                          : 'text-slate-200'
                    }
                  >
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-slate-200/80 dark:divide-slate-800">
                {calendarCells.map((cell) => {
                  if (cell.type === 'empty') {
                    return (
                      <div
                        key={cell.key}
                        className="min-h-[82px] bg-slate-50/40 p-2 dark:bg-slate-950/30 sm:min-h-[96px]"
                      />
                    );
                  }

                  const isSelected = cell.iso === selectedDate;
                  const numColor =
                    cell.dayOfWeek === 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : cell.dayOfWeek === 6
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-slate-800 dark:text-slate-200';

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => setSelectedDate(cell.iso)}
                      className={`flex min-h-[82px] flex-col justify-between p-1.5 text-left transition sm:min-h-[96px] sm:p-2 cursor-pointer ${
                        isSelected
                          ? 'ring-2 ring-inset ring-amber-400 bg-amber-50/40 dark:bg-amber-400/10'
                          : 'hover:bg-blue-50/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold sm:text-sm ${
                          isSelected
                            ? 'bg-[#08172e] text-white dark:bg-sky-500'
                            : numColor
                        }`}
                      >
                        {cell.day}
                      </span>

                      <div className="mt-1 space-y-1">
                        {cell.events.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`truncate rounded px-1.5 py-0.5 text-[0.65rem] font-semibold leading-tight sm:text-[0.7rem] ${
                              EVENT_META[ev.event_type]?.pillClass || ''
                            }`}
                          >
                            {ev.title}
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border lg:col-span-5 ${
                darkMode
                  ? 'border-slate-800 bg-slate-900'
                  : 'border-slate-200 bg-white shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between bg-[#08172e] px-5 py-4 text-white">
                  <div>
                    <p className="text-xs font-semibold text-amber-300">
                      รายละเอียดประจำวันที่
                    </p>
                    <h3 className="mt-0.5 font-bold">
                      {formatThaiFullDate(selectedDate)}
                    </h3>
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openCreateEvent(selectedDate)}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>เพิ่มรายการ</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  {selectedDayEvents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      ไม่มีข้อมูล
                    </div>
                  ) : (
                    selectedDayEvents.map((ev) => {
                      const meta = EVENT_META[ev.event_type] || EVENT_META.activity;
                      return (
                        <div
                          key={ev.id}
                          className={`rounded-xl border p-3.5 transition ${
                            darkMode
                              ? 'border-slate-800 bg-slate-950/60'
                              : 'border-slate-200/90 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleEventComplete(ev)}
                              aria-label="เปลี่ยนสถานะรายการ"
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition cursor-pointer ${
                                ev.is_completed
                                  ? 'border-blue-600 bg-blue-600 text-white'
                                  : 'border-slate-400 bg-white dark:bg-slate-900'
                              }`}
                            >
                              {ev.is_completed && <Check className="h-3.5 w-3.5" />}
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-block rounded-md border px-2 py-0.5 text-[0.68rem] font-bold ${meta.badgeClass}`}
                                >
                                  {meta.label}
                                </span>

                                {isAdmin && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => openEditEvent(ev)}
                                      title="แก้ไขรายการ"
                                      className="rounded p-1 text-amber-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => askDeleteEvent(ev)}
                                      title="ลบรายการ"
                                      className="rounded p-1 text-rose-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <h4
                                className={`mt-1.5 text-sm font-bold ${
                                  ev.is_completed
                                    ? 'text-slate-400 line-through'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {ev.title}
                              </h4>

                              {ev.detail && (
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                  {ev.detail}
                                </p>
                              )}

                              {ev.location && (
                                <p className="mt-1.5 inline-flex items-center gap-1 text-[0.72rem] text-slate-500 dark:text-slate-400">
                                  <MapPin className="h-3 w-3" />
                                  {ev.location}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200 p-4 dark:border-slate-800">
                <h4 className="mb-2.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  ☰ ภาพรวมวันหยุดและภารกิจสำคัญในเดือนนี้
                </h4>
                {monthOverviewEvents.length === 0 ? (
                  <p className="py-2 text-xs text-slate-500 dark:text-slate-400">
                    ไม่มีข้อมูล
                  </p>
                ) : (
                  <div className="max-h-40 space-y-2 overflow-y-auto pr-1 text-xs">
                    {monthOverviewEvents.map((ev) => {
                      const meta = EVENT_META[ev.event_type] || EVENT_META.activity;
                      return (
                        <button
                          key={`overview-${ev.id}`}
                          type="button"
                          onClick={() =>
                            setSelectedDate(normalizeIsoDate(ev.event_date))
                          }
                          className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${meta.dotClass}`}
                          />
                          <span className="shrink-0 font-bold text-slate-700 dark:text-slate-200">
                            {formatThaiShortDate(ev.event_date)} :
                          </span>
                          <span className="truncate text-slate-600 dark:text-slate-300">
                            {ev.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* การ์ดยืนยันก่อนลบ */}
      {confirmDelete.open && isAdmin && (
        <div
          onClick={() =>
            !confirmDelete.loading &&
            setConfirmDelete({ open: false, type: null, item: null, loading: false })
          }
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm overflow-hidden rounded-2xl border shadow-2xl transition-all ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-rose-100 bg-white text-slate-900'
            }`}
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-400" />
            <div className="p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-7 w-7" />
              </div>

              <h3 className="mt-4 text-lg font-bold">{deleteHeading}</h3>
              <p className="mt-1.5 line-clamp-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 dark:bg-slate-800/80 dark:text-slate-200">
                “{confirmDelete.item?.title}”
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                หากลบแล้วจะไม่สามารถกู้คืนข้อมูลรายการนี้ได้
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={confirmDelete.loading}
                  onClick={() =>
                    setConfirmDelete({
                      open: false,
                      type: null,
                      item: null,
                      loading: false,
                    })
                  }
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={confirmDelete.loading}
                  onClick={handleConfirmDelete}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{confirmDelete.loading ? 'กำลังลบ...' : 'ยืนยันลบ'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal อ่านรายละเอียดข่าว */}
      {selectedNews && (
        <div
          onClick={() => setSelectedNews(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-md bg-blue-600/15 px-2.5 py-1 text-xs font-bold text-blue-600 dark:text-sky-300">
                  {selectedNews.category}
                </span>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  วันที่ประกาศ:{' '}
                  {selectedNews.display_date ||
                    formatThaiFullDate(selectedNews.published_date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="mt-3 font-bold leading-snug">{selectedNews.title}</h3>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedNews.content || selectedNews.summary}
            </p>

            {selectedSocialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ลิงก์ที่เกี่ยวข้อง:
                </span>
                {selectedSocialLinks.map((link) => (
                  <a
                    key={link.key}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition ${link.className}`}
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-2">
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => {
                    const target = String(selectedNews.category || '').includes('PX')
                      ? 'px'
                      : 'activities';
                    setSelectedNews(null);
                    onNavigateTab(target);
                  }}
                  className="text-sm font-semibold text-blue-600 hover:underline dark:text-sky-300 cursor-pointer"
                >
                  ไปที่หน้าที่เกี่ยวข้อง →
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                className="ml-auto rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไข สไลด์ (Admin) */}
      {slideModal.open && isAdmin && (
        <div
          onClick={closeSlideModalWithoutSave}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveSlide}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">
                {slideModal.editing
                  ? 'แก้ไขสไลด์กิจกรรมเด่น'
                  : 'เพิ่มสไลด์กิจกรรมเด่น'}
              </h3>
              <button
                type="button"
                onClick={closeSlideModalWithoutSave}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">ป้ายกำกับ</label>
              <input
                type="text"
                value={slideForm.badge_label}
                onChange={(e) =>
                  setSlideForm({ ...slideForm, badge_label: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">หัวข้อหลัก</label>
              <input
                type="text"
                required
                value={slideForm.title}
                onChange={(e) =>
                  setSlideForm({ ...slideForm, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">คำบรรยาย</label>
              <input
                type="text"
                value={slideForm.subtitle}
                onChange={(e) =>
                  setSlideForm({ ...slideForm, subtitle: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <ImagePickerField
              label="เลือกรูปสไลด์จากเครื่องหรือใส่ลิงก์ (URL)"
              value={slideForm.image_url}
              initialValue={slideModal.editing?.image_url || ''}
              onChange={(url) => setSlideForm({ ...slideForm, image_url: url })}
              confirmRef={slideUploadRef}
              folder="hero-slides"
              required
              user={user}
              onNotify={showToast}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeSlideModalWithoutSave}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไข ข่าว (Admin) */}
      {newsModal.open && isAdmin && (
        <div
          onClick={closeNewsModalWithoutSave}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveNews}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full max-w-lg space-y-3.5 overflow-y-auto rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">
                {newsModal.editing
                  ? 'แก้ไขข่าวประชาสัมพันธ์'
                  : 'เพิ่มข่าวประชาสัมพันธ์'}
              </h3>
              <button
                type="button"
                onClick={closeNewsModalWithoutSave}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">หมวดหมู่</label>
                <select
                  value={newsForm.category}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                >
                  <option value="คำสั่งการ/ประกาศ" className="text-slate-900">
                    คำสั่งการ/ประกาศ
                  </option>
                  <option value="สวัสดิการกำลังพล" className="text-slate-900">
                    สวัสดิการกำลังพล
                  </option>
                  <option value="การฝึกและยุทธวิธี" className="text-slate-900">
                    การฝึกและยุทธวิธี
                  </option>
                  <option value="กิจกรรมทั่วไป" className="text-slate-900">
                    กิจกรรมทั่วไป
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">วันที่ประกาศ</label>
                <input
                  type="date"
                  value={newsForm.published_date}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, published_date: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">หัวข้อข่าว</label>
              <input
                type="text"
                required
                value={newsForm.title}
                onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">เนื้อหาย่อ</label>
              <textarea
                rows={2}
                required
                value={newsForm.summary}
                onChange={(e) =>
                  setNewsForm({ ...newsForm, summary: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">เนื้อหาฉบับเต็ม</label>
              <textarea
                rows={3}
                value={newsForm.content}
                onChange={(e) =>
                  setNewsForm({ ...newsForm, content: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  ลิงก์ Facebook
                </label>
                <input
                  type="url"
                  value={newsForm.facebook_url}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, facebook_url: e.target.value })
                  }
                  placeholder="https://facebook.com/..."
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">ลิงก์ IG</label>
                <input
                  type="url"
                  value={newsForm.ig_url}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, ig_url: e.target.value })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  ลิงก์ TikTok
                </label>
                <input
                  type="url"
                  value={newsForm.tiktok_url}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, tiktok_url: e.target.value })
                  }
                  placeholder="https://tiktok.com/..."
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>
            </div>

            <ImagePickerField
              label="เลือกรูปปกข่าวจากเครื่อง (เว้นว่างได้หากต้องการป้าย NEWS)"
              value={newsForm.image_url}
              initialValue={newsModal.editing?.image_url || ''}
              onChange={(url) => setNewsForm({ ...newsForm, image_url: url })}
              confirmRef={newsUploadRef}
              folder="announcements"
              user={user}
              onNotify={showToast}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeNewsModalWithoutSave}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไข รายการปฏิทิน (Admin) */}
      {eventModal.open && isAdmin && (
        <div
          onClick={() => setEventModal({ open: false, editing: null })}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEvent}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md space-y-4 rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? 'border-slate-800 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold">
                {eventModal.editing
                  ? 'แก้ไขรายการปฏิทิน'
                  : `เพิ่มรายการวันที่ ${formatThaiFullDate(eventForm.event_date)}`}
              </h3>
              <button
                type="button"
                onClick={() => setEventModal({ open: false, editing: null })}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">วันที่</label>
                <input
                  type="date"
                  required
                  value={eventForm.event_date}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, event_date: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">ประเภท</label>
                <select
                  value={eventForm.event_type}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, event_type: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                >
                  <option value="mission" className="text-slate-900">
                    ภารกิจ/การฝึก
                  </option>
                  <option value="activity" className="text-slate-900">
                    กิจกรรม/สิ่งที่ต้องทำ
                  </option>
                  <option value="holiday" className="text-slate-900">
                    วันหยุดราชการ/หน่วย
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">หัวข้อรายการ</label>
              <input
                type="text"
                required
                value={eventForm.title}
                onChange={(e) =>
                  setEventForm({ ...eventForm, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">เวลา</label>
                <input
                  type="text"
                  value={eventForm.time_label}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, time_label: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">สถานที่</label>
                <input
                  type="text"
                  value={eventForm.location}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">รายละเอียดเพิ่มเติม</label>
              <textarea
                rows={2}
                value={eventForm.detail}
                onChange={(e) =>
                  setEventForm({ ...eventForm, detail: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEventModal({ open: false, editing: null })}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
