import React, { useEffect, useMemo, useState } from 'react';
import { QrCode } from 'lucide-react';
import { buildPromptPayPayload } from '../utils/promptpay';

let cachedToDataURL = null;

async function getQrToDataURL() {
  if (cachedToDataURL) return cachedToDataURL;
  try {
    const mod = await import('qrcode');
    const fn = mod?.toDataURL || mod?.default?.toDataURL;
    if (typeof fn === 'function') {
      cachedToDataURL = fn;
      return fn;
    }
  } catch {
    // fallback ด้านล่าง
  }
  return null;
}

export default function PromptPayQrBox({
  promptpayId,
  amount = 0,
  alt = 'QR Code พร้อมเพย์',
  size = 280,
  className = '',
  iconClassName = 'h-28 w-28 text-slate-900 sm:h-32 sm:w-32',
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const payload = useMemo(
    () => buildPromptPayPayload(promptpayId, amount),
    [promptpayId, amount]
  );

  useEffect(() => {
    let active = true;

    if (!payload) {
      setQrDataUrl('');
      setFallbackFailed(false);
      return () => {
        active = false;
      };
    }

    setFallbackFailed(false);

    getQrToDataURL()
      .then((toDataURL) => {
        if (!active) return;
        if (!toDataURL) {
          setQrDataUrl('');
          return null;
        }
        return toDataURL(payload, {
          width: size,
          margin: 1,
          errorCorrectionLevel: 'M',
        });
      })
      .then((url) => {
        if (!active) return;
        setQrDataUrl(url || '');
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [payload, size]);

  if (qrDataUrl) {
    return (
      <img
        src={qrDataUrl}
        alt={alt}
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  if (payload && !fallbackFailed) {
    const fallbackUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(payload)}`;
    return (
      <img
        src={fallbackUrl}
        alt={alt}
        onError={() => setFallbackFailed(true)}
        className={`h-full w-full object-contain ${className}`}
      />
    );
  }

  return <QrCode className={`${iconClassName} ${className}`} />;
}