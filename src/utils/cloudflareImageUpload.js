export function formatImageBytes(bytes) {
  const n = Number(bytes || 0);
  if (!n) return '0 KB';
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export async function compressImageFile(file, maxWidth = 1280, quality = 0.82) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
  }

  const originalSize = file.size || 0;

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('อ่านไฟล์รูปภาพไม่สำเร็จ'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/gif') {
    return {
      base64Data: dataUrl,
      mimeType: 'image/gif',
      previewUrl: dataUrl,
      originalSize,
      compressedSize: originalSize,
    };
  }

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('โหลดรูปภาพเพื่อบีบอัดไม่สำเร็จ'));
    el.src = dataUrl;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      base64Data: dataUrl,
      mimeType: file.type || 'image/jpeg',
      previewUrl: dataUrl,
      originalSize,
      compressedSize: originalSize,
    };
  }

  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outMime = file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outMime, quality);
  const approxBytes = Math.round(
    (compressedDataUrl.split(',')[1]?.length || 0) * 0.75
  );

  if (approxBytes > 0 && approxBytes < originalSize) {
    return {
      base64Data: compressedDataUrl,
      mimeType: outMime,
      previewUrl: compressedDataUrl,
      originalSize,
      compressedSize: approxBytes,
    };
  }

  return {
    base64Data: dataUrl,
    mimeType: file.type || 'image/jpeg',
    previewUrl: dataUrl,
    originalSize,
    compressedSize: originalSize,
  };
}

export async function compressAndUploadToCloudflare({
  file,
  user,
  folder = 'uploads',
  maxWidth = 1280,
  quality = 0.82,
  onPreview,
}) {
  const compressed = await compressImageFile(file, maxWidth, quality);

  if (typeof onPreview === 'function') {
    onPreview(compressed.previewUrl, {
      originalSize: compressed.originalSize,
      compressedSize: compressed.compressedSize,
    });
  }

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': user?.type_user || '',
    },
    body: JSON.stringify({
      mimeType: compressed.mimeType,
      base64Data: compressed.base64Data,
      folder,
      type_user: user?.type_user || '',
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'อัปโหลดรูปขึ้น Cloudflare ไม่สำเร็จ');
  }

  return {
    url: data.url,
    key: data.key,
    originalSize: data.originalSize || compressed.originalSize,
    compressedSize: data.compressedSize || compressed.compressedSize,
  };
}