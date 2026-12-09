const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function apiUrl(path) {
  return API_BASE ? `${API_BASE}${path}` : path;
}

/**
 * บีบขนาดรูปบนเบราว์เซอร์ก่อนส่งขึ้น /api/upload
 */
export async function compressImageFile(
  file,
  { maxWidth = 1280, maxHeight = 1280, quality = 0.82 } = {}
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

/**
 * บีบขนาดรูปแล้วอัปโหลดขึ้น Cloudflare R2 ผ่าน Worker (/api/upload)
 */
export async function uploadImageToR2(file, folder = "px", compressOpts) {
  const compressed = await compressImageFile(file, compressOpts);
  const formData = new FormData();
  formData.append("file", compressed);
  formData.append("folder", folder);

  const res = await fetch(apiUrl("/api/upload"), {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error || "อัปโหลดรูปภาพขึ้น R2 ไม่สำเร็จ");
  }

  return {
    url: data.url,
    key: data.key,
    originalSize: file.size,
    compressedSize: compressed.size,
  };
}