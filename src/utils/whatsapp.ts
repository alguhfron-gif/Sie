/**
 * Normalizes an Indonesian or international phone number into WhatsApp wa.me format (e.g. 6281234567890).
 * Returns an empty string if the number is empty or too short (< 8 digits).
 */
export function normalizeWhatsAppNumber(raw?: string | null): string {
  if (!raw) return '';
  let digits = String(raw).replace(/\D/g, '');
  if (!digits || digits.length < 8) return '';

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }

  return digits.length >= 9 ? digits : '';
}

/**
 * Formats a raw WhatsApp phone number cleanly for UI display.
 */
export function formatWhatsAppDisplay(raw?: string | null): string {
  if (!raw) return '';
  return String(raw).trim();
}

/**
 * Builds a direct https://wa.me URL. When a valid number is provided, connects directly to that contact.
 * Otherwise falls back to wa.me/?text=... for manual contact selection.
 */
export function buildWhatsAppUrl(phone: string | undefined | null, message: string): string {
  const normalized = normalizeWhatsAppNumber(phone);
  const encodedMsg = encodeURIComponent(message);
  if (normalized) {
    return `https://wa.me/${normalized}?text=${encodedMsg}`;
  }
  return `https://wa.me/?text=${encodedMsg}`;
}
