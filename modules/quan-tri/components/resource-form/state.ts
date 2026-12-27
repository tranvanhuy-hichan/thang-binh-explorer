import type { Field, Values } from "@/modules/quan-tri/types";

// Trạng thái biểu mẫu: tiếng Việt và tiếng Anh nằm cạnh nhau; dòng danh sách giữ cả hai nên đổi thứ tự không lệch bản dịch.
export type Row = { id: number; vi: Values; en: Values };
export type State = { vi: Values; en: Values };
let seq = 0;
/** Mã tạm cho mỗi dòng danh sách, chỉ để React phân biệt. */
export const nextRowId = () => ++seq;
export const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export function toState(fields: Field[], data: Values, en: Values): State {
  const vi: Values = {},
    tr: Values = {};
  for (const f of fields) {
    if (f.type === "location") {
      vi.lat = text(data.lat);
      vi.lng = text(data.lng);
    } else if (f.type === "images") {
      vi[f.name] = Array.isArray(data[f.name]) ? data[f.name] : [];
    } else if (f.type === "list") {
      const rows = (Array.isArray(data[f.name]) ? data[f.name] : []) as Values[];
      const other = (Array.isArray(en[f.name]) ? en[f.name] : []) as Values[];
      vi[f.name] = rows.map((row, i): Row => ({ id: nextRowId(), ...toState(f.fields!, row, other[i] ?? {}) }));
    } else if (f.type === "lines") {
      vi[f.name] = ((data[f.name] as string[] | undefined) ?? []).join("\n");
      tr[f.name] = ((en[f.name] as string[] | undefined) ?? []).join("\n");
    } else {
      const fallback = f.type === "select" && f.required ? (f.options?.[0]?.[0] ?? "") : "";
      vi[f.name] = text(data[f.name] ?? fallback);
      if (f.en) tr[f.name] = text(en[f.name]);
    }
  }
  return { vi, en: tr };
}

export function toPayload(fields: Field[], s: State): State {
  const vi = { ...s.vi },
    en = { ...s.en };
  for (const f of fields) {
    if (f.type !== "list") continue;
    const rows = (s.vi[f.name] as Row[]).map((r) => toPayload(f.fields!, r));
    vi[f.name] = rows.map((r) => r.vi);
    en[f.name] = rows.map((r) => r.en);
  }
  return { vi, en };
}
