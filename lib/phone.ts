/** Trả số di động hoặc cố định Việt Nam dạng 0xxxxxxxxx, hoặc "" nếu sai. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[\s.-]/g, "");
  if (!/^(0|\+84)\d{9,10}$/.test(digits)) return "";
  return digits.replace(/^\+84/, "0");
}
