import "server-only";
import { sql, isUUID } from "@/shared/db/db";
import type { Resource, Values } from "./types";

export type Record_ = { id: string; data: Values; en: Values };

type Row = { id: string; data: Values; en: Values | null };

/** Đọc bản ghi gốc tiếng Việt (không dịch) cùng phần tiếng Anh. */
export async function load(r: Resource, id?: string): Promise<Record_[]> {
  const k = r.store.kind;
  const params: unknown[] = [];
  let query: string;
  if (k === "places" || k === "festivals" || k === "producers") {
    query = `select id::text, to_jsonb(x) - 'i18n' as data, i18n->'en' as en from thangbinh.${k} x`;
    if (id !== undefined) {
      if (!isUUID(id)) return [];
      query += " where id=$1";
      params.push(id);
    }
    query += k === "festivals" ? " order by name" : " order by created_at desc, id limit 5000";
  } else if (r.store.kind === "content") {
    query = `select key as id, data || jsonb_build_object('position', position) as data, i18n->'en' as en from thangbinh.content where type=$1`;
    params.push(r.store.type);
    if (id !== undefined) {
      query += " and key=$2";
      params.push(id);
    }
    query += " order by position, key";
  } else {
    query = `select key as id, data || jsonb_build_object('position', position) as data, i18n->'en' as en from thangbinh.${k}`;
    if (id !== undefined) {
      query += " where key=$1";
      params.push(id);
    }
    query += " order by position, key";
  }
  const { rows } = await sql<Row>(query, params);
  return rows.map((row) => {
    const data = { ...row.data };
    // Khóa bảng của xã và loại cơ quan chính là tên/mã.
    if (r.store.kind === "content" && r.store.type === "commune") data.name = row.id;
    if (r.store.kind === "content" && r.store.type === "service") data.code = row.id;
    return { id: row.id, data, en: row.en ?? {} };
  });
}
