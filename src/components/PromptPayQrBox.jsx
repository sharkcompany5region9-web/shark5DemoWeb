import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode } from 'lucide-react';
import { buildPromptPayPayload } from '../utils/promptpay';

export default function PromptPayQrBox({
  promptpayId,
  amount = 0,
  alt = 'QR Code พร้อมเพย์',
  size = 280,
  className = '',
  iconClassName = 'h-28 w-28 text-slate-900 sm:h-32 sm:w-32',
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');

  const payload = useMemo(
    () => buildPromptPayPayload(promptpayId, amount),
    [promptpayId, amount]
  );

  useEffect(() => {
    let active = true;

    if (!payload) {
      setQrDataUrl('');
      return () => {
        active = false;
      };
    }

    QRCode.toDataURL(payload, {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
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

  return <QrCode className={`${iconClassName} ${className}`} />;
}