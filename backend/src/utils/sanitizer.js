/**
 * Utility sanitasi input untuk mencegah XSS dan memastikan format data bersih.
 */

function stripHtmlTags(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .trim();
}

function sanitizeText(value, { maxLength = 2000, allowEmpty = true } = {}) {
  if (value === undefined || value === null) return allowEmpty ? '' : null;
  const cleaned = stripHtmlTags(String(value));
  if (!cleaned && !allowEmpty) return null;
  return cleaned.slice(0, maxLength);
}

function sanitizeOptionalText(value, maxLength = 2000) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const cleaned = stripHtmlTags(String(value));
  return cleaned ? cleaned.slice(0, maxLength) : null;
}

function sanitizeUrl(value) {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const trimmed = String(value).trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function toPositiveInt(value, fallback = null) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : fallback;
}

module.exports = {
  stripHtmlTags,
  sanitizeText,
  sanitizeOptionalText,
  sanitizeUrl,
  toPositiveInt
};
