export function marketHref(q: string, category: string, page = 1): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("loai", category);
  if (page > 1) params.set("trang", String(page));
  const query = params.toString();
  if (!query) return "/cho-que";
  return "/cho-que?" + query;
}
