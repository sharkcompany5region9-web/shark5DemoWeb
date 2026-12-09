import { useState, useEffect } from "react";
import Navbar_userhome from "../../navbar/home-users/Navbar_userhome";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function apiUrl(path) {
  return API_BASE ? `${API_BASE}${path}` : path;
}

/**
 * บีบขนาดรูปภาพบนเบราว์เซอร์ก่อนอัปโหลดขึ้น R2
 */
async function compressImageFile(
  file,
  { maxWidth = 1600, maxHeight = 1000, quality = 0.82 } = {}
) {
  if (!file || !file.type.startsWith("image/")) return file;

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;

  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  width = Math.round(width * ratio);
  height = Math.round(height * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const outType = file.type === "image/png" ? "image/jpeg" : file.type;
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, outType, quality)
  );

  if (!blob || blob.size >= file.size) return file;

  const baseName = file.name.replace(/\.[^.]+$/, "");
  const ext = outType === "image/webp" ? "webp" : "jpg";
  return new File([blob], `${baseName}.${ext}`, { type: outType });
}

async function uploadCompressedImage(file, folder = "unit", opts) {
  const compressed = await compressImageFile(file, opts);
  const formData = new FormData();
  formData.append("file", compressed);
  formData.append("folder", folder);

  const res = await fetch(apiUrl("/api/upload"), {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || "อัปโหลดรูปภาพไม่สำเร็จ");
  }
  return { url: data.url, compressed };
}

// ชุดไอคอน SVG ในตัว (ไม่ต้องติดตั้งแพ็กเกจเพิ่ม)
const Icon = {
  ChevronLeft: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  ),
  ChevronRight: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  ),
  PlusCircle: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M8 12h8" />
    </svg>
  ),
  Plus: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  ),
  Pencil: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 3.487a2.1 2.1 0 112.97 2.97L7.5 18.79 3 20l1.21-4.5L16.862 3.487z" />
    </svg>
  ),
  Trash: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6h12z" />
    </svg>
  ),
  Image: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 15l-5-5L5 21" />
    </svg>
  ),
  Clock: ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
    </svg>
  ),
  Star: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  ),
  Shield: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Flame: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z" />
    </svg>
  ),
  HeartHandshake: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0016.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 002 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  ),
  Calendar: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  ArrowRight: ({ className = "w-3.5 h-3.5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  ),
  X: ({ className = "w-5 h-5" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 6L6 18M6 6l12 12" />
    </svg>
  ),
  Flag: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7" />
    </svg>
  ),
  CalendarCheck: ({ className = "w-10 h-10" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />
    </svg>
  ),
  ListChecks: ({ className = "w-4 h-4" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8" />
    </svg>
  ),
  Newspaper: ({ className = "w-12 h-12" }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v16a2 2 0 01-2 2Zm0 0a2 2 0 01-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" />
    </svg>
  ),
};

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

const HONOR_RIBBON = {
  motto: "“เกียรติศักดิ์ วินัย กล้าหาญ เสียสละ เพื่อชาติและประชาชน”",
  vision: "มุ่งมั่นพัฒนาขีดความสามารถ สู่ความเป็นเลิศในทุกภารกิจที่ได้รับมอบหมาย",
};

const getTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function MainAdmin() {
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme ? savedTheme === "dark" : true;
  });
  const [user, setUser] = useState(null);

  // ข้อมูลหลักจาก PostgreSQL
  const [slides, setSlides] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [eventsMap, setEventsMap] = useState({});

  const [isLoadingSlides, setIsLoadingSlides] = useState(true);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // สถานะบีบและอัปโหลดรูปภาพ
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadInfo, setUploadInfo] = useState("");

  // State สไลด์และนาฬิกา
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [timeStr, setTimeStr] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  });

  // State ปฏิทิน
  const todayKey = getTodayKey();
  const [currentCalYear, setCurrentCalYear] = useState(() => new Date().getFullYear());
  const [currentCalMonth, setCurrentCalMonth] = useState(() => new Date().getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(() => getTodayKey());

  // State Modal อ่านข่าวเต็ม
  const [selectedNewsDetail, setSelectedNewsDetail] = useState(null);

  // State Modal เพิ่ม/แก้ไข สไลด์
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [slideForm, setSlideForm] = useState({
    title: "",
    caption: "",
    image: "",
    sort_order: 1,
  });

  // State Modal เพิ่ม/แก้ไข ข่าวประชาสัมพันธ์
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [newsForm, setNewsForm] = useState({
    category: "คำสั่งการ/ประกาศ",
    title: "",
    content: "",
    image: "",
    published_date: getTodayKey(),
    is_pinned: false,
  });

  // State Modal เพิ่มรายการในปฏิทิน
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState({
    type: "mission",
    title: "",
    desc: "",
  });

  useEffect(() => {
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("user");
      if (!saved) {
        setUser({ name: "Admin ผู้ดูแลระบบ", username: "admin" });
        return;
      }
      setUser(JSON.parse(saved));
    } catch {
      setUser({ name: "Admin ผู้ดูแลระบบ", username: "admin" });
    }
  }, []);

  // ฟังก์ชันโหลดข้อมูลทั้งหมดจาก Database
  const loadSlides = async () => {
    try {
      const res = await fetch(apiUrl("/api/slides"));
      if (res.ok) {
        const data = await res.json();
        setSlides(Array.isArray(data.slides) ? data.slides : []);
      }
    } catch (err) {
      console.error("โหลดข้อมูลสไลด์ไม่สำเร็จ:", err);
    } finally {
      setIsLoadingSlides(false);
    }
  };

  const loadNews = async () => {
    try {
      const res = await fetch(apiUrl("/api/news"));
      if (res.ok) {
        const data = await res.json();
        setNewsList(Array.isArray(data.news) ? data.news : []);
      }
    } catch (err) {
      console.error("โหลดข้อมูลข่าวไม่สำเร็จ:", err);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const loadEvents = async () => {
    try {
      const res = await fetch(apiUrl("/api/events"));
      if (res.ok) {
        const data = await res.json();
        setEventsMap(data.events && typeof data.events === "object" ? data.events : {});
      }
    } catch (err) {
      console.error("โหลดข้อมูลปฏิทินไม่สำเร็จ:", err);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  useEffect(() => {
    Promise.allSettled([loadSlides(), loadNews(), loadEvents()]);
  }, []);

  // นาฬิกาเรียลไทม์
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTimeStr(
        `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // เลื่อนสไลด์อัตโนมัติ (หยุดเมื่อเปิด Modal)
  const anyModalOpen =
    slideModalOpen || newsModalOpen || eventModalOpen || Boolean(selectedNewsDetail);

  useEffect(() => {
    if (slides.length <= 1 || anyModalOpen) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length, anyModalOpen]);

  const safeSlideIndex = slides.length > 0 ? currentSlideIndex % slides.length : 0;
  const activeSlide = slides[safeSlideIndex];

  // =========================================================
  // อัปโหลดรูปภาพ (บีบขนาดอัตโนมัติก่อนส่งขึ้น R2)
  // =========================================================
  const handlePickSlideImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setUploadInfo("กำลังบีบขนาดและอัปโหลดรูป...");
    try {
      const { url, compressed } = await uploadCompressedImage(file, "slides", {
        maxWidth: 1600,
        maxHeight: 960,
        quality: 0.82,
      });
      setSlideForm((prev) => ({ ...prev, image: url }));
      const kb = (compressed.size / 1024).toFixed(0);
      setUploadInfo(`อัปโหลดแล้ว (${kb} KB)`);
    } catch (err) {
      console.error(err);
      setUploadInfo("");
      alert(err.message || "อัปโหลดรูปสไลด์ไม่สำเร็จ");
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  const handlePickNewsImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    setUploadInfo("กำลังบีบขนาดและอัปโหลดรูป...");
    try {
      const { url, compressed } = await uploadCompressedImage(file, "news", {
        maxWidth: 1200,
        maxHeight: 800,
        quality: 0.8,
      });
      setNewsForm((prev) => ({ ...prev, image: url }));
      const kb = (compressed.size / 1024).toFixed(0);
      setUploadInfo(`อัปโหลดแล้ว (${kb} KB)`);
    } catch (err) {
      console.error(err);
      setUploadInfo("");
      alert(err.message || "อัปโหลดรูปข่าวไม่สำเร็จ");
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  // =========================================================
  // จัดการ สไลด์ (CRUD)
  // =========================================================
  const openAddSlideModal = () => {
    setUploadInfo("");
    setEditingSlide(null);
    setSlideForm({
      title: "",
      caption: "",
      image: "",
      sort_order: slides.length + 1,
    });
    setSlideModalOpen(true);
  };

  const openEditSlideModal = (slide) => {
    if (!slide) return;
    setUploadInfo("");
    setEditingSlide(slide);
    setSlideForm({
      title: slide.title || "",
      caption: slide.caption || "",
      image: slide.image || "",
      sort_order: slide.sort_order ?? 1,
    });
    setSlideModalOpen(true);
  };

  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (!slideForm.title.trim() || !slideForm.image.trim()) return;

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingSlide);
      const res = await fetch(apiUrl("/api/slides"), {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingSlide.id } : {}),
          title: slideForm.title.trim(),
          caption: slideForm.caption.trim(),
          image: slideForm.image.trim(),
          sort_order: Number(slideForm.sort_order) || 0,
          created_by: user?.username || "admin",
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "บันทึกข้อมูลสไลด์ไม่สำเร็จ");
        return;
      }

      await loadSlides();
      if (!isEdit) {
        setCurrentSlideIndex(slides.length);
      }
      setSlideModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSlide = async (slide) => {
    if (!slide) return;
    if (!window.confirm(`ยืนยันการลบภาพสไลด์ "${slide.title}" ใช่หรือไม่?`)) return;

    try {
      const res = await fetch(apiUrl(`/api/slides?id=${slide.id}`), {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("ลบภาพสไลด์ไม่สำเร็จ");
        return;
      }
      await loadSlides();
      setCurrentSlideIndex(0);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการลบสไลด์");
    }
  };

  // =========================================================
  // จัดการ ข่าวประชาสัมพันธ์ (CRUD)
  // =========================================================
  const openAddNewsModal = () => {
    setUploadInfo("");
    setEditingNews(null);
    setNewsForm({
      category: "คำสั่งการ/ประกาศ",
      title: "",
      content: "",
      image: "",
      published_date: getTodayKey(),
      is_pinned: false,
    });
    setNewsModalOpen(true);
  };

  const openEditNewsModal = (item) => {
    setUploadInfo("");
    setEditingNews(item);
    setNewsForm({
      category: item.category || "คำสั่งการ/ประกาศ",
      title: item.title || "",
      content: item.content || "",
      image: item.image || "",
      published_date: item.rawDate || getTodayKey(),
      is_pinned: Boolean(item.isPinned),
    });
    setNewsModalOpen(true);
  };

  const handleSaveNews = async (e) => {
    e.preventDefault();
    if (!newsForm.title.trim() || !newsForm.content.trim()) return;

    setIsSaving(true);
    try {
      const isEdit = Boolean(editingNews);
      const res = await fetch(apiUrl("/api/news"), {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingNews.id } : {}),
          category: newsForm.category.trim(),
          title: newsForm.title.trim(),
          content: newsForm.content.trim(),
          image: newsForm.image.trim(),
          published_date: newsForm.published_date,
          is_pinned: newsForm.is_pinned,
          created_by: user?.username || "admin",
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "บันทึกข่าวประชาสัมพันธ์ไม่สำเร็จ");
        return;
      }

      await loadNews();
      setNewsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteNews = async (item) => {
    if (!window.confirm(`ยืนยันการลบข่าว "${item.title}" ใช่หรือไม่?`)) return;

    try {
      const res = await fetch(apiUrl(`/api/news?id=${item.id}`), {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("ลบข่าวประชาสัมพันธ์ไม่สำเร็จ");
        return;
      }
      await loadNews();
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการลบข่าว");
    }
  };

  // =========================================================
  // จัดการ ปฏิทินปฏิบัติงาน (CRUD)
  // =========================================================
  const openAddEventModal = () => {
    setEventForm({
      type: "mission",
      title: "",
      desc: "",
    });
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;

    setIsSaving(true);
    try {
      const res = await fetch(apiUrl("/api/events"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_date: selectedDateStr,
          type: eventForm.type,
          title: eventForm.title.trim(),
          desc: eventForm.desc.trim(),
          created_by: user?.username || "admin",
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "เพิ่มรายการในปฏิทินไม่สำเร็จ");
        return;
      }

      await loadEvents();
      setEventModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleEventDone = async (dateKey, eventId) => {
    const dayList = eventsMap[dateKey];
    if (!dayList) return;
    const target = dayList.find((ev) => ev.id === eventId);
    if (!target) return;

    const nextDone = !target.done;
    setEventsMap((prev) => ({
      ...prev,
      [dateKey]: prev[dateKey].map((ev) =>
        ev.id === eventId ? { ...ev, done: nextDone } : ev
      ),
    }));

    try {
      const res = await fetch(apiUrl("/api/events"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: eventId, done: nextDone }),
      });
      if (!res.ok) throw new Error("PATCH failed");
    } catch (err) {
      console.error(err);
      await loadEvents();
    }
  };

  const handleDeleteEvent = async (eventItem) => {
    if (!window.confirm(`ยืนยันการลบรายการ "${eventItem.title}" ใช่หรือไม่?`)) return;

    try {
      const res = await fetch(apiUrl(`/api/events?id=${eventItem.id}`), {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("ลบรายการไม่สำเร็จ");
        return;
      }
      await loadEvents();
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการลบรายการ");
    }
  };

  // Helper ปฏิทิน
  const formatDateKey = (year, monthZeroBased, day) => {
    const m = String(monthZeroBased + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  };

  const formatThaiDateFull = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return `${d} ${THAI_MONTHS[m - 1]} ${y + 543}`;
  };

  const changeMonth = (delta) => {
    let newMonth = currentCalMonth + delta;
    let newYear = currentCalYear;
    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }
    setCurrentCalMonth(newMonth);
    setCurrentCalYear(newYear);
    setSelectedDateStr(formatDateKey(newYear, newMonth, 1));
  };

  const goToToday = () => {
    const now = new Date();
    setCurrentCalYear(now.getFullYear());
    setCurrentCalMonth(now.getMonth());
    setSelectedDateStr(getTodayKey());
  };

  const firstDayOfMonth = new Date(currentCalYear, currentCalMonth, 1).getDay();
  const daysInMonth = new Date(currentCalYear, currentCalMonth + 1, 0).getDate();
  const selectedDayEvents = eventsMap[selectedDateStr] || [];

  const monthPrefix = `${currentCalYear}-${String(currentCalMonth + 1).padStart(
    2,
    "0"
  )}-`;
  const monthEntries = [];
  Object.keys(eventsMap)
    .sort()
    .forEach((dateKey) => {
      if (dateKey.startsWith(monthPrefix)) {
        eventsMap[dateKey].forEach((ev) => {
          monthEntries.push({ dateKey, ...ev });
        });
      }
    });

  return (
    <div
      className={`min-h-screen overflow-x-clip transition-all duration-500 ${
        isDark
          ? "bg-linear-to-br from-slate-950 via-blue-950 to-indigo-950 text-white"
          : "bg-linear-to-br from-sky-50 via-white to-indigo-100 text-slate-800"
      }`}
    >
      {/* Navbar หลักของระบบ */}
      <Navbar_userhome isDark={isDark} setIsDark={setIsDark} user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-12 space-y-10">
        {/* =========================================================
1. ส่วนจัดการรูปภาพสไลด์หน้าแรก (Hero Showcase)
           ========================================================= */}
        <section className="space-y-4">
          {/* แถบเครื่องมือ Admin จัดการสไลด์ */}
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 shadow-md ${
              isDark
                ? "bg-slate-900/90 border-yellow-500/40"
                : "bg-white border-slate-300"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-yellow-500">
                <Icon.Image className="w-4 h-4" />
                <span>จัดการรูปภาพสไลด์หน้าแรก (Hero Showcase)</span>
              </div>
              <button
                onClick={openAddSlideModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold shadow cursor-pointer transition w-fit"
              >
                <Icon.PlusCircle className="w-4 h-4" />
                <span>เพิ่มรูปสไลด์ใหม่</span>
              </button>
            </div>
            <span className="text-xs opacity-70">
              ทั้งหมด {slides.length} ภาพ (บันทึกลงฐานข้อมูลอัตโนมัติ)
            </span>
          </div>

          {/* กล่องแสดงรูปสไลด์พร้อมปุ่ม แก้ไขภาพนี้ / ลบภาพนี้ */}
          <div className="relative w-full h-65 sm:h-95 lg:h-115 rounded-2xl overflow-hidden shadow-2xl border border-yellow-500/40 bg-slate-900">
            {isLoadingSlides ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm animate-pulse">
                กำลังโหลดภาพสไลด์...
              </div>
            ) : activeSlide ? (
              <div className="w-full h-full relative">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="w-full h-full object-cover transition-all duration-700"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/1200x500/0a192f/eab308?text=UNIT+SHOWCASE";
                  }}
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/40 to-transparent" />

                {/* ปุ่ม แก้ไขภาพนี้ / ลบภาพนี้ มุมขวาบน */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                  <button
                    onClick={() => openEditSlideModal(activeSlide)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-800 text-white border border-white/25 text-xs font-semibold backdrop-blur-sm shadow-lg cursor-pointer transition"
                  >
                    <Icon.Pencil className="w-3.5 h-3.5 text-yellow-400" />
                    <span>แก้ไขภาพนี้</span>
                  </button>
                  <button
                    onClick={() => handleDeleteSlide(activeSlide)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/95 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg cursor-pointer transition"
                  >
                    <Icon.Trash className="w-3.5 h-3.5" />
                    <span>ลบภาพนี้</span>
                  </button>
                </div>

                {/* ข้อความบนภาพ */}
                <div className="absolute bottom-10 sm:bottom-12 left-6 sm:left-12 right-6 sm:right-12 z-10">
                  <span className="inline-block px-3 py-1 rounded-md bg-yellow-400 text-slate-950 text-xs font-bold uppercase tracking-wider mb-2 shadow">
                    ภาพกิจกรรมเด่น • {safeSlideIndex + 1} / {slides.length}
                  </span>
                  <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-white drop-shadow-md leading-tight">
                    {activeSlide.title}
                  </h2>
                  {activeSlide.caption && (
                    <p className="text-slate-200 text-xs sm:text-base mt-1.5 max-w-3xl drop-shadow">
                      {activeSlide.caption}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-3">
                <p className="text-sm">ยังไม่มีภาพสไลด์ในฐานข้อมูล</p>
                <button
                  onClick={openAddSlideModal}
                  className="px-4 py-2 rounded-xl bg-yellow-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  + เพิ่มรูปสไลด์แรก
                </button>
              </div>
            )}

            {slides.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setCurrentSlideIndex(
                      (prev) => (prev - 1 + slides.length) % slides.length
                    )
                  }
                  className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-950/75 hover:bg-yellow-400 text-white hover:text-slate-950 border border-white/20 flex items-center justify-center transition backdrop-blur-sm cursor-pointer z-20"
                  aria-label="สไลด์ก่อนหน้า"
                >
                  <Icon.ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={() =>
                    setCurrentSlideIndex((prev) => (prev + 1) % slides.length)
                  }
                  className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-950/75 hover:bg-yellow-400 text-white hover:text-slate-950 border border-white/20 flex items-center justify-center transition backdrop-blur-sm cursor-pointer z-20"
                  aria-label="สไลด์ถัดไป"
                >
                  <Icon.ChevronRight className="w-6 h-6" />
                </button>

                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-slate-950/60 px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        idx === safeSlideIndex
                          ? "w-7 bg-yellow-400"
                          : "w-2.5 bg-white/50 hover:bg-white"
                      }`}
                      aria-label={`สไลด์ที่ ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* แถบเกียรติภูมิ ปณิธานประจำหน่วย และนาฬิกา */}
          <div
            className={`relative overflow-hidden rounded-2xl border shadow-2xl p-5 sm:p-6 ${
              isDark
                ? "bg-linear-to-r from-slate-950 via-slate-900 to-slate-950 border-yellow-500/40"
                : "bg-linear-to-r from-slate-900 via-blue-950 to-slate-900 border-yellow-500/50 text-white"
            }`}
          >
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 bg-slate-950/90 border border-yellow-500/30 px-5 py-3.5 rounded-2xl shrink-0 w-full lg:w-auto justify-center lg:justify-start shadow-inner">
                <div className="w-11 h-11 rounded-xl bg-linear-to-br from-yellow-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg">
                  <Icon.Clock className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-yellow-400 uppercase tracking-widest">
                    เวลาปฏิบัติการ (LOCAL TIME)
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-white tracking-wider font-mono">
                    {timeStr}
                  </div>
                </div>
              </div>

              <div className="text-center grow px-2">
                <div className="inline-flex items-center gap-2 text-yellow-400 text-xs font-semibold uppercase tracking-[0.2em] mb-1.5">
                  <Icon.Star className="w-3.5 h-3.5" />
                  <span>ปณิธานและคำขวัญประจำหน่วย</span>
                  <Icon.Star className="w-3.5 h-3.5" />
                </div>
                <blockquote className="text-lg sm:text-2xl font-bold bg-linear-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent leading-snug">
                  {HONOR_RIBBON.motto}
                </blockquote>
                <p className="text-slate-300 text-xs sm:text-sm mt-1">
                  {HONOR_RIBBON.vision}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-center">
                <span className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-yellow-500/30 text-amber-200 text-xs font-semibold flex items-center gap-1.5 shadow">
                  <Icon.Shield className="w-3.5 h-3.5 text-yellow-400" /> วินัยเยี่ยม
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-yellow-500/30 text-amber-200 text-xs font-semibold flex items-center gap-1.5 shadow">
                  <Icon.Flame className="w-3.5 h-3.5 text-yellow-400" /> กล้าหาญ
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-800/90 border border-yellow-500/30 text-amber-200 text-xs font-semibold flex items-center gap-1.5 shadow">
                  <Icon.HeartHandshake className="w-3.5 h-3.5 text-yellow-400" />{" "}
                  เสียสละ
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
2. ส่วนข่าวประชาสัมพันธ์และคำสั่งการ (เพิ่ม / แก้ไข / ลบ)
           ========================================================= */}
        <section>
          <div
            className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
              isDark ? "border-slate-700/80" : "border-slate-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-yellow-400 rounded-full" />
              <div>
                <h2 className="text-2xl font-bold">
                  ข่าวประชาสัมพันธ์และคำสั่งการ
                </h2>
                <p
                  className={`text-sm ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  อัปเดตข้อมูลข่าวสาร ประกาศสำคัญ และความเคลื่อนไหวภายในหน่วยงาน
                </p>
              </div>
            </div>

            <button
              onClick={openAddNewsModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white border border-yellow-500/40 text-xs sm:text-sm font-semibold shadow-md cursor-pointer transition"
            >
              <Icon.Plus className="w-4 h-4 text-yellow-400" />
              <span>เพิ่มข่าวประชาสัมพันธ์</span>
            </button>
          </div>

          {isLoadingNews ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className={`rounded-2xl h-80 border animate-pulse ${
                    isDark
                      ? "bg-slate-900/60 border-slate-800"
                      : "bg-white/70 border-slate-200"
                  }`}
                />
              ))}
            </div>
          ) : newsList.length === 0 ? (
            <div
              className={`rounded-2xl p-10 text-center border ${
                isDark
                  ? "bg-slate-900/60 border-slate-800 text-slate-400"
                  : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              <Icon.Newspaper className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>ยังไม่มีข่าวประชาสัมพันธ์ในขณะนี้</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {newsList.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-2xl shadow-md hover:shadow-xl border overflow-hidden flex flex-col justify-between transition group ${
                    isDark
                      ? "bg-slate-900/80 border-slate-800 hover:border-yellow-500/50"
                      : "bg-white border-slate-200 hover:border-blue-400"
                  }`}
                >
                  <div>
                    <div className="relative h-44 bg-slate-900 overflow-hidden">
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/600x400/112240/eab308?text=NEWS"
                        }
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/600x400/112240/eab308?text=NEWS";
                        }}
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/85 text-yellow-400 text-xs font-semibold backdrop-blur-sm border border-yellow-500/30">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-5">
                      <div
                        className={`flex items-center gap-1.5 text-xs mb-2 ${
                          isDark ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        <Icon.Calendar className="w-3.5 h-3.5 text-yellow-500" />
                        <span>{item.date}</span>
                      </div>
                      <h3
                        onClick={() => setSelectedNewsDetail(item)}
                        className={`font-bold text-base line-clamp-2 cursor-pointer leading-snug transition ${
                          isDark
                            ? "text-white hover:text-yellow-400"
                            : "text-slate-900 hover:text-blue-700"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`text-xs line-clamp-3 mt-2 leading-relaxed ${
                          isDark ? "text-slate-300" : "text-slate-600"
                        }`}
                      >
                        {item.content}
                      </p>
                    </div>
                  </div>

                  {/* แถบด้านล่างการ์ด: อ่านรายละเอียด + ปุ่มแก้ไข + ปุ่มลบ */}
                  <div
                    className={`px-5 pb-4 pt-3 border-t flex items-center justify-between ${
                      isDark ? "border-slate-800" : "border-slate-100"
                    }`}
                  >
                    <button
                      onClick={() => setSelectedNewsDetail(item)}
                      className={`text-xs font-semibold flex items-center gap-1 cursor-pointer transition ${
                        isDark
                          ? "text-yellow-400 hover:text-yellow-300"
                          : "text-blue-800 hover:text-blue-600"
                      }`}
                    >
                      <span>อ่านรายละเอียด</span>
                      <Icon.ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditNewsModal(item)}
                        className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-500 transition cursor-pointer"
                        title="แก้ไขข่าว"
                      >
                        <Icon.Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteNews(item)}
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-500 transition cursor-pointer"
                        title="ลบข่าว"
                      >
                        <Icon.Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* =========================================================
3. ส่วนปฏิทินปฏิบัติงาน วันหยุด และกิจกรรม (เพิ่ม / ติ๊ก / ลบ)
           ========================================================= */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-8 bg-yellow-400 rounded-full" />
              <div>
                <h2 className="text-2xl font-bold">
                  ปฏิทินปฏิบัติงาน วันหยุด และกิจกรรม
                </h2>
                <p
                  className={`text-sm ${
                    isDark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  คลิกเลือกวันที่เพื่อดูรายละเอียดวันหยุด ภารกิจ หรือสิ่งที่ต้องทำ (Admin คลิกวันที่เพื่อเพิ่มรายการได้)
                </p>
              </div>
            </div>

            <div
              className={`flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl shadow-sm border text-xs sm:text-sm ${
                isDark
                  ? "bg-slate-900/80 border-slate-800 text-slate-200"
                  : "bg-white border-slate-200 text-slate-700"
              }`}
            >
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />{" "}
                วันหยุดราชการ/หน่วย
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />{" "}
                ภารกิจ/การฝึก
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />{" "}
                กิจกรรม/สิ่งที่ต้องทำ
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* คอลัมน์ซ้าย: ตารางปฏิทินรายเดือน */}
            <div
              className={`lg:col-span-7 rounded-2xl shadow-md border overflow-hidden ${
                isDark
                  ? "bg-slate-900/90 border-slate-800"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Icon.Calendar className="w-5 h-5 text-yellow-400" />
                  <h3 className="text-lg sm:text-xl font-bold tracking-wide">
                    {THAI_MONTHS[currentCalMonth]} {currentCalYear + 543}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition cursor-pointer"
                    title="เดือนก่อนหน้า"
                  >
                    <Icon.ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={goToToday}
                    className="px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-semibold text-xs sm:text-sm transition cursor-pointer"
                  >
                    วันนี้
                  </button>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition cursor-pointer"
                    title="เดือนถัดไป"
                  >
                    <Icon.ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 bg-slate-900 text-slate-200 text-xs sm:text-sm font-semibold text-center py-2.5 border-b border-slate-800">
                <div className="text-rose-400">อา.</div>
                <div>จ.</div>
                <div>อ.</div>
                <div>พ.</div>
                <div>พฤ.</div>
                <div>ศ.</div>
                <div className="text-sky-300">ส.</div>
              </div>

              <div
                className={`grid grid-cols-7 gap-px ${
                  isDark ? "bg-slate-800" : "bg-slate-200"
                }`}
              >
                {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                  <div
                    key={`empty-${idx}`}
                    className={`min-h-18.5 sm:min-h-22 p-1.5 ${
                      isDark ? "bg-slate-950/60" : "bg-slate-50/70"
                    }`}
                  />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const dateKey = formatDateKey(
                    currentCalYear,
                    currentCalMonth,
                    day
                  );
                  const dayEvents = eventsMap[dateKey] || [];
                  const isSelected = dateKey === selectedDateStr;
                  const isToday = dateKey === todayKey;
                  const dayOfWeek = new Date(
                    currentCalYear,
                    currentCalMonth,
                    day
                  ).getDay();

                  const hasHoliday = dayEvents.some(
                    (ev) => ev.type === "holiday"
                  );
                  const hasMission = dayEvents.some(
                    (ev) => ev.type === "mission"
                  );
                  const hasActivity = dayEvents.some(
                    (ev) => ev.type === "activity"
                  );

                  let cellBg = isDark
                    ? "bg-slate-900 hover:bg-slate-800"
                    : "bg-white hover:bg-sky-50/60";
                  if (isSelected) {
                    cellBg = isDark
                      ? "bg-slate-800 ring-2 ring-inset ring-yellow-400"
                      : "bg-amber-50 ring-2 ring-inset ring-yellow-500";
                  } else if (hasHoliday) {
                    cellBg = isDark
                      ? "bg-rose-950/40 hover:bg-rose-950/60"
                      : "bg-rose-50/50 hover:bg-rose-50";
                  }

                  let numColor = isDark ? "text-slate-200" : "text-slate-800";
                  if (hasHoliday || dayOfWeek === 0)
                    numColor = "text-rose-500 font-bold";
                  else if (dayOfWeek === 6)
                    numColor = isDark ? "text-sky-400" : "text-sky-700";

                  return (
                    <div
                      key={dateKey}
                      onClick={() => setSelectedDateStr(dateKey)}
                      className={`${cellBg} min-h-18.5 sm:min-h-22 p-1.5 sm:p-2 cursor-pointer transition flex flex-col justify-between relative`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs sm:text-sm font-semibold ${numColor} ${
                            isToday
                              ? "w-6 h-6 rounded-full bg-yellow-400 text-slate-950! flex items-center justify-center font-bold"
                              : ""
                          }`}
                        >
                          {day}
                        </span>
                      </div>

                      <div className="space-y-1 mt-1 hidden sm:block">
                        {dayEvents.slice(0, 2).map((ev) => {
                          let badgeStyle = isDark
                            ? "bg-emerald-950/80 text-emerald-300"
                            : "bg-emerald-100 text-emerald-800";
                          if (ev.type === "holiday") {
                            badgeStyle = isDark
                              ? "bg-rose-950/80 text-rose-300"
                              : "bg-rose-100 text-rose-800";
                          } else if (ev.type === "mission") {
                            badgeStyle = isDark
                              ? "bg-blue-950/80 text-blue-300"
                              : "bg-blue-100 text-blue-900";
                          }
                          return (
                            <div
                              key={ev.id}
                              className={`text-[10px] leading-tight px-1.5 py-0.5 rounded truncate font-medium ${badgeStyle}`}
                            >
                              {ev.title}
                            </div>
                          );
                        })}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px] text-slate-400 font-semibold pl-1">
                            +อีก {dayEvents.length - 2} รายการ
                          </div>
                        )}
                      </div>

                      <div className="flex sm:hidden items-center gap-1 mt-1">
                        {hasHoliday && (
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                        )}
                        {hasMission && (
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                        )}
                        {hasActivity && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* คอลัมน์ขวา: รายละเอียดของวันที่เลือก + ปุ่ม "+ เพิ่มรายการ" + ปุ่มลบ */}
            <div
              className={`lg:col-span-5 rounded-2xl shadow-md border flex flex-col justify-between overflow-hidden ${
                isDark
                  ? "bg-slate-900/90 border-slate-800"
                  : "bg-white border-slate-200"
              }`}
            >
              <div>
                <div className="bg-slate-950 text-white px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-yellow-400 uppercase tracking-wider font-semibold">
                      รายละเอียดประจำวันที่
                    </span>
                    <h4 className="text-lg font-bold mt-0.5">
                      {formatThaiDateFull(selectedDateStr)}
                    </h4>
                  </div>

                  <button
                    onClick={openAddEventModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold shadow cursor-pointer transition shrink-0"
                  >
                    <Icon.Plus className="w-4 h-4" />
                    <span>เพิ่มรายการ</span>
                  </button>
                </div>

                <div className="p-5 space-y-3 max-h-85 overflow-y-auto">
                  {isLoadingEvents ? (
                    <div className="space-y-3">
                      <div className="h-16 rounded-xl bg-slate-800/40 animate-pulse" />
                      <div className="h-16 rounded-xl bg-slate-800/40 animate-pulse" />
                    </div>
                  ) : selectedDayEvents.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                      <Icon.CalendarCheck className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm font-medium">
                        ไม่มีรายการกิจกรรมหรือวันหยุดในวันนี้
                      </p>
                      <button
                        onClick={openAddEventModal}
                        className="mt-3 text-xs text-yellow-500 hover:underline cursor-pointer"
                      >
                        + คลิกเพื่อเพิ่มรายการในวันนี้
                      </button>
                    </div>
                  ) : (
                    selectedDayEvents.map((ev) => {
                      let borderClass = isDark
                        ? "border-emerald-500 bg-emerald-950/30 border-slate-800"
                        : "border-emerald-500 bg-emerald-50/40 border-slate-200";
                      let typeLabel = "กิจกรรม / สิ่งที่ต้องทำ";
                      let typeBadge = isDark
                        ? "bg-emerald-900/80 text-emerald-300"
                        : "bg-emerald-100 text-emerald-800";

                      if (ev.type === "holiday") {
                        borderClass = isDark
                          ? "border-rose-500 bg-rose-950/30 border-slate-800"
                          : "border-rose-500 bg-rose-50/50 border-slate-200";
                        typeLabel = "วันหยุด";
                        typeBadge = isDark
                          ? "bg-rose-900/80 text-rose-300"
                          : "bg-rose-100 text-rose-800";
                      } else if (ev.type === "mission") {
                        borderClass = isDark
                          ? "border-blue-500 bg-blue-950/30 border-slate-800"
                          : "border-blue-800 bg-blue-50/50 border-slate-200";
                        typeLabel = "ภารกิจ / การฝึก";
                        typeBadge = isDark
                          ? "bg-blue-900/80 text-yellow-300"
                          : "bg-slate-900 text-yellow-400";
                      }

                      return (
                        <div
                          key={ev.id}
                          className={`p-3.5 rounded-xl border-l-4 border shadow-sm flex items-start justify-between gap-2.5 ${borderClass}`}
                        >
                          <div className="flex items-start gap-2.5">
                            {ev.type !== "holiday" ? (
                              <input
                                type="checkbox"
                                checked={!!ev.done}
                                onChange={() =>
                                  toggleEventDone(selectedDateStr, ev.id)
                                }
                                className="mt-1 w-4 h-4 rounded cursor-pointer accent-yellow-400"
                                title="ติ๊กทำเสร็จแล้ว"
                              />
                            ) : (
                              <Icon.Flag className="w-4 h-4 text-rose-500 mt-1 shrink-0" />
                            )}
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mb-1 ${typeBadge}`}
                              >
                                {typeLabel}
                              </span>
                              <h5
                                className={`text-sm font-bold ${
                                  ev.done
                                    ? "line-through opacity-50"
                                    : isDark
                                    ? "text-white"
                                    : "text-slate-900"
                                }`}
                              >
                                {ev.title}
                              </h5>
                              {ev.desc && (
                                <p
                                  className={`text-xs mt-1 ${
                                    isDark ? "text-slate-300" : "text-slate-600"
                                  }`}
                                >
                                  {ev.desc}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* ปุ่มถังขยะลบรายการในปฏิทิน */}
                          <button
                            onClick={() => handleDeleteEvent(ev)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                            title="ลบรายการนี้"
                          >
                            <Icon.Trash className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div
                className={`border-t p-4 ${
                  isDark
                    ? "bg-slate-950/60 border-slate-800"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5 text-yellow-500">
                  <Icon.ListChecks className="w-4 h-4" />
                  <span>ภาพรวมวันหยุดและภารกิจสำคัญในเดือนนี้</span>
                </div>
                <div className="space-y-1.5 max-h-32 overflow-y-auto text-xs">
                  {monthEntries.length === 0 ? (
                    <p className="text-slate-400 italic">
                      ไม่มีรายการบันทึกในเดือนนี้
                    </p>
                  ) : (
                    monthEntries.map((item) => {
                      const dayNum = parseInt(item.dateKey.split("-")[2], 10);
                      let dotColor = "bg-emerald-500";
                      if (item.type === "holiday") dotColor = "bg-rose-500";
                      if (item.type === "mission") dotColor = "bg-blue-500";

                      return (
                        <div
                          key={`${item.dateKey}-${item.id}`}
                          onClick={() => setSelectedDateStr(item.dateKey)}
                          className={`flex items-center gap-2 py-1 px-2 rounded cursor-pointer transition ${
                            isDark
                              ? "hover:bg-slate-800/80"
                              : "hover:bg-slate-200/70"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${dotColor} shrink-0`}
                          />
                          <span className="font-semibold shrink-0">
                            {dayNum} {THAI_MONTHS_SHORT[currentCalMonth]}:
                          </span>
                          <span className="truncate opacity-85">
                            {item.title}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================
          MODAL 1: เพิ่ม / แก้ไข ภาพสไลด์ (Hero Showcase)
         ========================================================= */}
      {slideModalOpen && (
        <div
          onClick={() => setSlideModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveSlide}
            className={`rounded-2xl max-w-lg w-full shadow-2xl border overflow-hidden ${
              isDark
                ? "bg-slate-900 border-slate-700 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <h3 className="font-bold text-base sm:text-lg text-yellow-400">
                {editingSlide ? "แก้ไขภาพกิจกรรมเด่น" : "เพิ่มรูปสไลด์ใหม่"}
              </h3>
              <button
                type="button"
                onClick={() => setSlideModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">
                  หัวข้อหลักบนภาพ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={slideForm.title}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, title: e.target.value })
                  }
                  placeholder="เช่น พร้อมรบทุกภารกิจ พิทักษ์อธิปไตยและประชาชน"
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">คำบรรยายย่อย</label>
                <input
                  type="text"
                  value={slideForm.caption}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, caption: e.target.value })
                  }
                  placeholder="รายละเอียดสั้นๆ ใต้หัวข้อ"
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold">
                    รูปภาพสไลด์ <span className="text-rose-500">*</span>
                  </label>
                  {uploadInfo && (
                    <span className="text-xs text-emerald-400 font-medium">
                      {uploadInfo}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={slideForm.image}
                    onChange={(e) =>
                      setSlideForm({ ...slideForm, image: e.target.value })
                    }
                    placeholder="https://... หรือกดเลือกรูปจากเครื่อง"
                    className={`flex-1 px-3.5 py-2 rounded-xl border outline-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                        : "bg-slate-50 border-slate-300 focus:border-blue-500"
                    }`}
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shrink-0 transition">
                    <Icon.Image className="w-4 h-4" />
                    <span>
                      {isUploadingImage ? "กำลังอัปโหลด..." : "เลือกรูป"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePickSlideImage}
                      disabled={isUploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {slideForm.image && (
                  <img
                    src={slideForm.image}
                    alt="ตัวอย่างสไลด์"
                    className="mt-2.5 h-32 w-full object-cover rounded-xl border border-slate-700"
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold mb-1">ลำดับการแสดงผล</label>
                <input
                  type="number"
                  min="1"
                  value={slideForm.sort_order}
                  onChange={(e) =>
                    setSlideForm({ ...slideForm, sort_order: e.target.value })
                  }
                  className={`w-32 px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>
            </div>

            <div
              className={`px-6 py-3.5 border-t flex justify-end gap-2 ${
                isDark
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={() => setSlideModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={isSaving || isUploadingImage}
                className="px-5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =========================================================
          MODAL 2: เพิ่ม / แก้ไข ข่าวประชาสัมพันธ์
         ========================================================= */}
      {newsModalOpen && (
        <div
          onClick={() => setNewsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveNews}
            className={`rounded-2xl max-w-xl w-full shadow-2xl border overflow-hidden max-h-[92vh] flex flex-col ${
              isDark
                ? "bg-slate-900 border-slate-700 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
              <h3 className="font-bold text-base sm:text-lg text-yellow-400">
                {editingNews ? "แก้ไขข่าวประชาสัมพันธ์" : "เพิ่มข่าวประชาสัมพันธ์ใหม่"}
              </h3>
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1">
                    หมวดหมู่ข่าว <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={newsForm.category}
                    onChange={(e) =>
                      setNewsForm({ ...newsForm, category: e.target.value })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                        : "bg-slate-50 border-slate-300 focus:border-blue-500"
                    }`}
                  >
                    <option value="คำสั่งการ/ประกาศ">คำสั่งการ/ประกาศ</option>
                    <option value="สวัสดิการกำลังพล">สวัสดิการกำลังพล</option>
                    <option value="การฝึกและยุทธวิธี">การฝึกและยุทธวิธี</option>
                    <option value="กิจกรรมทั่วไป">กิจกรรมทั่วไป</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1">วันที่ประกาศ</label>
                  <input
                    type="date"
                    value={newsForm.published_date}
                    onChange={(e) =>
                      setNewsForm({
                        ...newsForm,
                        published_date: e.target.value,
                      })
                    }
                    className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                        : "bg-slate-50 border-slate-300 focus:border-blue-500"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  หัวข้อข่าว <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newsForm.title}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, title: e.target.value })
                  }
                  placeholder="กรอกหัวข้อข่าวประชาสัมพันธ์"
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  เนื้อหาข่าว <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="4"
                  required
                  value={newsForm.content}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, content: e.target.value })
                  }
                  placeholder="กรอกรายละเอียดเนื้อหาข่าว..."
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold">
                    รูปภาพปก (เว้นว่างได้หากไม่มีรูป)
                  </label>
                  {uploadInfo && (
                    <span className="text-xs text-emerald-400 font-medium">
                      {uploadInfo}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newsForm.image}
                    onChange={(e) =>
                      setNewsForm({ ...newsForm, image: e.target.value })
                    }
                    placeholder="https://... หรือกดเลือกรูปจากเครื่อง"
                    className={`flex-1 px-3.5 py-2 rounded-xl border outline-none ${
                      isDark
                        ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                        : "bg-slate-50 border-slate-300 focus:border-blue-500"
                    }`}
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs sm:text-sm cursor-pointer shrink-0 transition">
                    <Icon.Image className="w-4 h-4" />
                    <span>
                      {isUploadingImage ? "กำลังอัปโหลด..." : "เลือกรูป"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePickNewsImage}
                      disabled={isUploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {newsForm.image && (
                  <img
                    src={newsForm.image}
                    alt="ตัวอย่างรูปข่าว"
                    className="mt-2.5 h-32 w-full object-cover rounded-xl border border-slate-700"
                  />
                )}
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newsForm.is_pinned}
                  onChange={(e) =>
                    setNewsForm({ ...newsForm, is_pinned: e.target.checked })
                  }
                  className="w-4 h-4 accent-yellow-400"
                />
                <span>ปักหมุดข่าวนี้ให้อยู่ลำดับแรกสุด</span>
              </label>
            </div>

            <div
              className={`px-6 py-3.5 border-t flex justify-end gap-2 shrink-0 ${
                isDark
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={() => setNewsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={isSaving || isUploadingImage}
                className="px-5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "กำลังบันทึก..." : "บันทึกข่าว"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =========================================================
          MODAL 3: เพิ่มรายการในปฏิทินปฏิบัติงาน
         ========================================================= */}
      {eventModalOpen && (
        <div
          onClick={() => setEventModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEvent}
            className={`rounded-2xl max-w-md w-full shadow-2xl border overflow-hidden ${
              isDark
                ? "bg-slate-900 border-slate-700 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="font-bold text-base text-yellow-400">
                  เพิ่มรายการในปฏิทิน
                </h3>
                <p className="text-xs text-slate-300">
                  วันที่ {formatThaiDateFull(selectedDateStr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-semibold mb-1">ประเภทรายการ</label>
                <select
                  value={eventForm.type}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, type: e.target.value })
                  }
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                >
                  <option value="holiday">วันหยุดราชการ / หน่วย</option>
                  <option value="mission">ภารกิจ / การฝึก</option>
                  <option value="activity">กิจกรรม / สิ่งที่ต้องทำ</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  หัวข้อรายการ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, title: e.target.value })
                  }
                  placeholder="เช่น ประชุมชี้แจงภารกิจประจำสัปดาห์"
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  รายละเอียดเพิ่มเติม
                </label>
                <textarea
                  rows="3"
                  value={eventForm.desc}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, desc: e.target.value })
                  }
                  placeholder="ระบุเวลา สถานที่ หรือหมายเหตุ..."
                  className={`w-full px-3.5 py-2 rounded-xl border outline-none ${
                    isDark
                      ? "bg-slate-950 border-slate-700 focus:border-yellow-400"
                      : "bg-slate-50 border-slate-300 focus:border-blue-500"
                  }`}
                />
              </div>
            </div>

            <div
              className={`px-6 py-3.5 border-t flex justify-end gap-2 ${
                isDark
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-600 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {isSaving ? "กำลังบันทึก..." : "เพิ่มรายการ"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =========================================================
          MODAL 4: อ่านรายละเอียดข่าวเต็ม
         ========================================================= */}
      {selectedNewsDetail && (
        <div
          onClick={() => setSelectedNewsDetail(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`rounded-2xl max-w-2xl w-full shadow-2xl border overflow-hidden max-h-[90vh] flex flex-col ${
              isDark
                ? "bg-slate-900 border-slate-700 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="relative h-56 sm:h-64 bg-slate-950 shrink-0">
              <img
                src={
                  selectedNewsDetail.image ||
                  "https://placehold.co/800x400/112240/eab308?text=NEWS"
                }
                alt={selectedNewsDetail.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/800x400/112240/eab308?text=NEWS";
                }}
              />
              <button
                onClick={() => setSelectedNewsDetail(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/80 text-white hover:bg-yellow-400 hover:text-slate-950 flex items-center justify-center transition cursor-pointer"
              >
                <Icon.X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-slate-950 via-slate-950/70 to-transparent p-6">
                <span className="px-2.5 py-1 rounded-md bg-yellow-400 text-slate-950 text-xs font-bold">
                  {selectedNewsDetail.category}
                </span>
                <span className="text-slate-300 text-xs ml-2">
                  {selectedNewsDetail.date}
                </span>
              </div>
            </div>

            <div className="p-6 overflow-y-auto">
              <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                {selectedNewsDetail.title}
              </h3>
              <p
                className={`text-sm sm:text-base leading-relaxed mt-4 whitespace-pre-line ${
                  isDark ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {selectedNewsDetail.content}
              </p>
            </div>

            <div
              className={`px-6 py-3.5 border-t flex justify-end shrink-0 ${
                isDark
                  ? "bg-slate-950/60 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <button
                onClick={() => setSelectedNewsDetail(null)}
                className="px-5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-sm font-semibold cursor-pointer transition"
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