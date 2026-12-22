function sanitizePromptPayId(raw = '') {
  return String(raw || '').replace(/\D/g, '');
}

function isValidThaiCitizenId(digits) {
  if (!/^\d{13}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += Number(digits[i]) * (13 - i);
  }
  const checkDigit = (11 - (sum % 11)) % 10;
  return checkDigit === Number(digits[12]);
}

function formatTlv(id, value) {
  const str = String(value ?? '');
  const len = String(str.length).padStart(2, '0');
  return `${id}${len}${str}`;
}

function crc16Ccitt(input) {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function isValidPromptPayId(rawId) {
  const digits = sanitizePromptPayId(rawId);
  if (digits.length === 10 && digits.startsWith('0')) return true;
  if (digits.length === 13) return isValidThaiCitizenId(digits);
  return digits.length >= 15;
}

export function buildPromptPayPayload(rawId, amount = 0) {
  const digits = sanitizePromptPayId(rawId);
  if (!digits) return '';

  let targetType = '';
  let targetValue = digits;

  if (digits.length === 10 && digits.startsWith('0')) {
    targetType = '01';
    targetValue = `0066${digits.slice(1)}`;
  } else if (digits.length === 13 && isValidThaiCitizenId(digits)) {
    targetType = '02';
  } else if (digits.length >= 15) {
    targetType = '03';
  } else {
    return '';
  }

  const merchantAccountInfo = formatTlv(
    '29',
    formatTlv('00', 'A000000677010111') + formatTlv(targetType, targetValue)
  );

  const normalizedAmount = Number(String(amount ?? '').replace(/,/g, '').trim());
  const hasAmount = Number.isFinite(normalizedAmount) && normalizedAmount > 0;

  const payloadFormat = formatTlv('00', '01');
  const pointOfInitiation = formatTlv('01', hasAmount ? '12' : '11');
  const currency = formatTlv('53', '764');
  const amountTag = hasAmount
    ? formatTlv('54', normalizedAmount.toFixed(2))
    : '';
  const country = formatTlv('58', 'TH');

  const withoutCrc =
    payloadFormat +
    pointOfInitiation +
    merchantAccountInfo +
    currency +
    amountTag +
    country +
    '6304';

  return withoutCrc + crc16Ccitt(withoutCrc);
}