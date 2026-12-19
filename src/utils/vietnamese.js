/**
 * Normalize Vietnamese text for accent-insensitive, case-insensitive search.
 * Example: "Sơn" -> "son", "Đà Nẵng" -> "da nang"
 */
export function normalizeVi(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}
