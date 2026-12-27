import { coordinates } from "@/shared/lib/geo";
import type { Field, Values } from "./types";

const BOUNDS = { lat: [15.3, 16.2], lng: [107.9, 108.9] };
const str = (v: unknown) =>
  (typeof v === "string" || typeof v === "number" ? String(v) : "").replace(/\r\n?/g, "\n").trim();
const rec = (v: unknown): Values => (v && typeof v === "object" && !Array.isArray(v) ? (v as Values) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export class Invalid extends Error {}
/** `allowed` quyết định một đường dẫn ảnh có được lưu hay không. */
export type Check = { allowed: (url: string) => boolean };

function image(v: unknown, label: string, c: Check) {
  const url = str(v);
  if (url && !c.allowed(url)) throw new Invalid(`${label}: chỉ nhận ảnh đã tải lên Cloudinary.`);
  return url;
}

/** Kiểm tra dữ liệu gửi lên theo khai báo trường; trả về phần tiếng Việt và tiếng Anh đã làm sạch. */
export function clean(fields: Field[], vi: unknown, en: unknown, c: Check, prefix = ""): { data: Values; en: Values } {
  const src = rec(vi),
    tr = rec(en),
    data: Values = {},
    english: Values = {};
  for (const f of fields) {
    const label = prefix + f.label;
    const need = (empty: boolean) => {
      if (f.required && empty) throw new Invalid(`Chưa nhập: ${label}.`);
    };
    if (f.type === "location") {
      const a = str(src.lat),
        b = str(src.lng);
      need(!a || !b);
      if (!a && !b) {
        data.lat = data.lng = null;
        continue;
      }
      const lat = Number(a),
        lng = Number(b);
      if (!a || !b || !coordinates(lat, lng)) throw new Invalid(`${label}: cần đủ vĩ độ và kinh độ hợp lệ.`);
      if (f.bounded && (lat < BOUNDS.lat[0] || lat > BOUNDS.lat[1] || lng < BOUNDS.lng[0] || lng > BOUNDS.lng[1]))
        throw new Invalid(`${label}: tọa độ nằm ngoài khu vực Thăng Bình.`);
      data.lat = Math.round(lat * 1e6) / 1e6;
      data.lng = Math.round(lng * 1e6) / 1e6;
    } else if (f.type === "images") {
      const list = arr(src[f.name])
        .map((u) => image(u, label, c))
        .filter(Boolean);
      if (list.length > (f.max ?? 3)) throw new Invalid(`${label}: tối đa ${f.max ?? 3} ảnh.`);
      need(!list.length);
      data[f.name] = list;
    } else if (f.type === "image") {
      const url = image(src[f.name], label, c);
      need(!url);
      data[f.name] = url || null;
    } else if (f.type === "list") {
      const rows = arr(src[f.name]),
        trRows = arr(tr[f.name]);
      if (rows.length > 100) throw new Invalid(`${label}: quá nhiều dòng.`);
      const out: Values[] = [],
        outEn: Values[] = [];
      rows.forEach((row, i) => {
        if (!Object.values(rec(row)).some((v) => str(v))) return;
        const one = clean(f.fields!, row, trRows[i], c, `${label}, ${f.item} ${out.length + 1} – `);
        out.push(Object.fromEntries(Object.entries(one.data).filter(([, v]) => v !== null && v !== "")));
        outEn.push(one.en);
      });
      need(!out.length);
      data[f.name] = out;
      if (outEn.some((r) => Object.keys(r).length)) english[f.name] = outEn;
    } else if (f.type === "lines") {
      const lines = str(src[f.name])
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      need(!lines.length);
      data[f.name] = lines;
      const other = str(tr[f.name])
        .split("\n")
        .map((l) => l.trim());
      if (f.en && other.some(Boolean)) english[f.name] = other.slice(0, lines.length);
    } else {
      const value = str(src[f.name]);
      need(!value);
      const limit = f.maxLength ?? 20000;
      if (value.length > limit) throw new Invalid(`${label}: tối đa ${limit} ký tự.`);
      if (f.type === "url" && value && !/^https?:\/\/\S+$/.test(value))
        throw new Invalid(`${label}: phải bắt đầu bằng http:// hoặc https://.`);
      if (f.type === "select" && !f.options!.some(([v]) => v === value) && (value || f.required))
        throw new Invalid(`${label}: lựa chọn không hợp lệ.`);
      if (f.type === "number" && value) {
        const n = Number(value);
        if (!Number.isInteger(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max))
          throw new Invalid(`${label}: số không hợp lệ.`);
        data[f.name] = n;
      } else data[f.name] = f.numeric && value ? Number(value) : value || null;
      const other = str(tr[f.name]);
      if (f.en && other) {
        if (other.length > Math.max(limit * 2, 400)) throw new Invalid(`${label} (tiếng Anh): quá dài.`);
        english[f.name] = other;
      }
    }
  }
  return { data, en: english };
}
