/** Chép bản dịch đè lên dữ liệu gốc, đi sâu vào đối tượng và danh sách (theo vị trí). Ô dịch để trống thì giữ nguyên tiếng Việt. */
export function merge(base: unknown, patch: unknown): unknown {
  if (patch === undefined || patch === null || patch === "") return base;
  if (Array.isArray(base)) return Array.isArray(patch) ? base.map((item, i) => merge(item, patch[i])) : base;
  if (base && typeof base === "object") {
    if (typeof patch !== "object") return base;
    const p = patch as Record<string, unknown>;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(p)) out[k] = merge(out[k], p[k]);
    return out;
  }
  return patch;
}
