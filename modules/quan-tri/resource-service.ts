import "server-only";
import { randomUUID } from "node:crypto";
import { slugify } from "@/shared/lib/geo";
import { normalizePhone } from "@/shared/lib/phone";
import { clean, Invalid } from "./clean";
import {
  insertEntry,
  insertRow,
  isFestivalSlugTaken,
  isKeyTaken,
  isRowKind,
  updateEntry,
  updateRow,
  type Record_,
  type RowKind,
} from "./resource-queries";
import { fieldsOf } from "./resources";
import type { Resource, Values } from "./types";

/* Nghiệp vụ khi quản trị lưu một mục. Lỗi người dùng sửa được thì ném Invalid kèm câu báo tiếng Việt. */

type Input = { vi: Values; en: Values };

/** Chỉ nhận ảnh trong kho Cloudinary của trang, hoặc ảnh bản ghi đang có sẵn. */
function imageFilter(current: Record_ | undefined) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
  const prefix = `https://res.cloudinary.com/${cloud}/image/upload/`;
  const known = JSON.stringify(current?.data ?? {});
  return (url: string) => {
    if (known.includes(JSON.stringify(url))) return true;
    return Boolean(cloud) && url.startsWith(prefix) && !/\s/.test(url);
  };
}

/** Ô khóa sau khi tạo (được dùng làm mã) luôn giữ giá trị cũ. */
function keepLockedFields(resource: Resource, values: Values, current: Record_ | undefined): Values {
  const merged = { ...values };
  if (!current) return merged;
  for (const field of fieldsOf(resource)) {
    if (field.lockOnEdit) merged[field.name] = current.data[field.name];
  }
  return merged;
}

/** Quy tắc riêng của từng loại nội dung. */
function applyResourceRules(resource: Resource, data: Values) {
  if (resource.slug === "cau-do" && Number(data.answer) >= (data.options as string[]).length) {
    throw new Invalid("Đáp án đúng phải là một trong các dòng đã nhập.");
  }
  if (resource.slug === "cho-que") {
    data.phone = normalizePhone(String(data.phone));
    if (!data.phone) throw new Invalid("Số điện thoại chưa đúng.");
  }
}

function prepareRow(kind: RowKind, data: Values) {
  if (kind === "festivals") {
    data.event_days ??= 1;
    data.event_every ??= 1;
    if (data.event_calendar && (!data.event_month || !data.event_day)) {
      throw new Invalid("Đã chọn lịch thì cần nhập cả ngày và tháng.");
    }
    if (data.event_calendar === "lunar" && Number(data.event_day) > 30) {
      throw new Invalid("Tháng âm lịch không quá 30 ngày.");
    }
  } else if (kind === "places") {
    data.contributor_name ??= "Người con Thăng Bình";
  } else if (data.verified === "true") {
    data.confirmed_at = new Date().toISOString();
  }
  if (kind !== "producers") data.sources = JSON.stringify(data.sources);
}

async function newFestivalSlug(name: string): Promise<string> {
  const base = slugify(name) || "le-hoi";
  if (await isFestivalSlugTaken(base)) return `${base}-${randomUUID().slice(0, 8)}`;
  return base;
}

async function saveRow(kind: RowKind, id: string, data: Values, i18n: string): Promise<string> {
  prepareRow(kind, data);
  if (id) {
    await updateRow(kind, id, data, i18n);
    return "";
  }
  const slug = kind === "festivals" ? await newFestivalSlug(String(data.name)) : undefined;
  return insertRow(kind, data, i18n, slug);
}

async function newEntryKey(resource: Resource, data: Values): Promise<string> {
  const { store } = resource;
  let key: string;
  if (store.kind === "offices") {
    key = `${data.name}-${data.code}`;
  } else if (store.kind === "content" && (store.type === "commune" || store.type === "service")) {
    key = String(data[resource.keyFrom!]);
  } else {
    key = slugify(String(data[resource.keyFrom!] ?? "")).slice(0, 80) || randomUUID().slice(0, 8);
  }
  if (!(await isKeyTaken(store, key))) return key;
  if (["xa", "loai-co-quan"].includes(resource.slug)) throw new Invalid("Đã có mục trùng mã này.");
  return `${key}-${randomUUID().slice(0, 6)}`;
}

async function saveEntry(resource: Resource, id: string, data: Values, position: number, i18n: string) {
  const patch = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== null && value !== ""));
  const key = id || (await newEntryKey(resource, data));
  if (resource.store.kind === "guides") patch.slug = key;
  const managed = fieldsOf(resource).flatMap((field) => (field.type === "location" ? ["lat", "lng"] : [field.name]));
  const entry = { key, managed, data: JSON.stringify(patch), position, i18n };
  if (id) {
    await updateEntry(resource.store, entry);
    return "";
  }
  await insertEntry(resource.store, entry);
  return key;
}

/** Kiểm tra rồi ghi. id rỗng là thêm mới; trả mã của mục vừa tạo. */
export async function saveRecord(
  resource: Resource,
  id: string,
  current: Record_ | undefined,
  values: Input,
): Promise<string> {
  const fields = fieldsOf(resource);
  const vi = keepLockedFields(resource, values?.vi, current);
  const { data, en } = clean(fields, vi, values?.en, { allowed: imageFilter(current) });
  // Loại không có ô thứ tự thì giữ nguyên thứ tự đang có.
  const hasPosition = fields.some((field) => field.name === "position");
  const position = Number((hasPosition ? data.position : current?.data.position) ?? 0);
  delete data.position;
  applyResourceRules(resource, data);

  const i18n = JSON.stringify({ en });
  const { kind } = resource.store;
  if (isRowKind(kind)) return saveRow(kind, id, data, i18n);
  return saveEntry(resource, id, data, position, i18n);
}
