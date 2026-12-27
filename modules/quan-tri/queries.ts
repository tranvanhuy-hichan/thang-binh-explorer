import "server-only";
import { sql } from "@/shared/db/db";

/* Toàn bộ SQL của khu quản trị (trừ đọc ghi nội dung, ở resource-queries.ts). */

export type PendingCounts = {
  places: number;
  reports: number;
  notes: number;
  board: number;
  suggestions: number;
  producers: number;
};

export async function loadBoardPosts<T extends object>() {
  const { rows } = await sql<T>(
    `select * from thangbinh.board_posts where kind in ('ride','lost','flood') and status<>'rejected' and expires_at>now()
     order by (status='pending') desc, reports desc, created_at desc limit 500`,
  );
  const storm = await sql("select 1 from thangbinh.board_posts where kind='storm' and status='approved'");
  return { rows, isStormOn: (storm.rowCount ?? 0) > 0 };
}

export async function listReports() {
  const { rows } = await sql(
    `select r.*, p.name as place from thangbinh.reports r left join thangbinh.places p on p.id=r.place_id
     order by (r.status='open') desc, r.created_at desc limit 500`,
  );
  return rows;
}

export async function listNotesForReview() {
  const { rows } = await sql(
    `select n.*, p.name as place from thangbinh.community_notes n join thangbinh.places p on p.id=n.place_id
     where n.status<>'rejected' order by (n.status='pending') desc, n.created_at desc limit 500`,
  );
  return rows;
}

export async function listSuggestions<T extends object>() {
  const { rows } = await sql<T>(
    `select s.id, s.kind, s.lat, s.lng, s.accuracy, s.image, s.author, s.created_at,
            p.name, p.slug, p.lat as old_lat, p.lng as old_lng
     from thangbinh.place_suggestions s join thangbinh.places p on p.id=s.place_id
     where (s.kind='location' and s.status='pending') or (s.kind='photo' and s.status='approved')
     order by (s.status='pending') desc, s.created_at desc limit 500`,
  );
  return rows;
}

export async function listPlacesForQr(isAll: boolean) {
  const { rows } = await sql<{ slug: string; name: string }>(
    `select slug,name from thangbinh.places where status='approved'${isAll ? "" : " and category='historical'"} order by name`,
  );
  return rows;
}

export async function loadStatistics(from: string) {
  const [daily, pages, places, queue] = await Promise.all([
    sql<{ day: string; n: number }>(
      "select to_char(day,'YYYY-MM-DD') as day, sum(count)::int as n from thangbinh.stats_daily where kind='view' and day >= $1 group by day",
      [from],
    ),
    sql<{ ref: string; n: number }>(
      "select ref, sum(count)::int as n from thangbinh.stats_daily where kind='view' and day >= $1 group by ref order by n desc, ref limit 15",
      [from],
    ),
    sql<{ slug: string; name: string; view: number; save: number; checkin: number; want: number; directions: number }>(
      `select p.slug, p.name,
        coalesce(sum(s.count) filter (where s.kind='view'),0)::int as view,
        coalesce(sum(s.count) filter (where s.kind='save'),0)::int as save,
        coalesce(sum(s.count) filter (where s.kind='checkin'),0)::int as checkin,
        coalesce(sum(s.count) filter (where s.kind in ('want','worth','tasty')),0)::int as want,
        coalesce(sum(s.count) filter (where s.kind='directions'),0)::int as directions
       from thangbinh.places p join thangbinh.stats_daily s
         on s.day >= $1 and (s.ref = p.id::text or s.ref = '/dia-diem/' || p.slug)
       group by p.id order by view desc, save desc, p.name limit 20`,
      [from],
    ),
    sql<{ places: number; notes: number; reports: number }>(
      `select (select count(*) from thangbinh.places where status='pending')::int as places,
        (select count(*) from thangbinh.community_notes where status='pending')::int as notes,
        (select count(*) from thangbinh.reports where status='open')::int as reports`,
    ),
  ]);
  return [daily, pages, places, queue] as const;
}

export async function countPending() {
  const r = await sql<PendingCounts>(
    `select (select count(*) from thangbinh.places where status='pending')::int as places,
        (select count(*) from thangbinh.reports where status='open')::int as reports,
        (select count(*) from thangbinh.place_suggestions where status='pending')::int as suggestions,
        (select count(*) from thangbinh.community_notes where status='pending')::int as notes,
        (select count(*) from thangbinh.board_posts where status='pending' and kind in ('ride','lost','flood') and expires_at>now())::int as board,
        (select count(*) from thangbinh.producers where status='pending')::int as producers`,
  );
  return r.rows[0];
}

const PLACE_ACTIONS: Record<string, string> = {
  approve: "update thangbinh.places set status='approved', approved_at=now() where id=$1 and status='pending'",
  reject: "update thangbinh.places set status='rejected', approved_at=null where id=$1 and status='pending'",
  approve_producer: "update thangbinh.producers set status='approved' where id=$1 and status='pending'",
  reject_producer: "update thangbinh.producers set status='rejected' where id=$1 and status='pending'",
  resolved: "update thangbinh.reports set status='resolved' where id=$1 and status='open'",
  dismissed: "update thangbinh.reports set status='dismissed' where id=$1 and status='open'",
  publish_note: "update thangbinh.community_notes set status='approved' where id=$1 and status='pending'",
  reject_note: "update thangbinh.community_notes set status='rejected' where id=$1 and status='pending'",
  hide_note: "update thangbinh.community_notes set status='rejected' where id=$1 and status='approved'",
};

export function isKnownModeration(action: string): boolean {
  return Object.hasOwn(PLACE_ACTIONS, action);
}

/** Trả false khi bản ghi không còn ở trạng thái cho phép thao tác này. */
export async function runModeration(action: string, id: string): Promise<boolean> {
  const result = await sql(PLACE_ACTIONS[action], [id]);
  return Boolean(result.rowCount);
}

const BOARD_ACTIONS: Record<string, string> = {
  publish: "update thangbinh.board_posts set status='approved' where id=$1 and status='pending'",
  hide: "update thangbinh.board_posts set status='rejected' where id=$1 and status<>'rejected'",
  verify: "update thangbinh.board_posts set verified=true where id=$1 and kind='flood'",
};

export function isKnownBoardModeration(action: string): boolean {
  return Object.hasOwn(BOARD_ACTIONS, action);
}

/** Trả false khi bản ghi không còn ở trạng thái cho phép thao tác này. */
export async function runBoardModeration(action: string, id: string): Promise<boolean> {
  const result = await sql(BOARD_ACTIONS[action], [id]);
  return Boolean(result.rowCount);
}

/* Đổi địa điểm và đánh dấu góp ý trong cùng một câu lệnh để không bị nửa chừng. */
const SUGGESTION_ACTIONS: Record<string, string> = {
  approve: `with done as (update thangbinh.place_suggestions set status='approved' where id=$1 and kind='location' and status='pending' returning place_id, lat, lng)
    update thangbinh.places p set lat=done.lat, lng=done.lng, location_precision='exact' from done where p.id=done.place_id returning p.id`,
  reject: `update thangbinh.place_suggestions set status='rejected' where id=$1 and kind='location' and status='pending' returning id`,
  // Gỡ ảnh người xem đã gửi: bỏ khỏi địa điểm và khỏi thư viện ảnh.
  remove: `with done as (update thangbinh.place_suggestions set status='rejected' where id=$1 and kind='photo' and status='approved' returning place_id, image),
    credit as (delete from thangbinh.content where type='image' and key='gop-' || $1::text)
    update thangbinh.places p set images=array_remove(p.images, done.image) from done where p.id=done.place_id returning p.id`,
};

export function isKnownSuggestionModeration(action: string): boolean {
  return Object.hasOwn(SUGGESTION_ACTIONS, action);
}

/** Trả false khi bản ghi không còn ở trạng thái cho phép thao tác này. */
export async function runSuggestionModeration(action: string, id: string): Promise<boolean> {
  const result = await sql(SUGGESTION_ACTIONS[action], [id]);
  return Boolean(result.rowCount);
}

export async function replaceStormMode(isOn: boolean): Promise<void> {
  await sql("delete from thangbinh.board_posts where kind='storm'");
  if (!isOn) return;
  await sql(
    "insert into thangbinh.board_posts(kind,body,status,expires_at) values('storm','Chế độ mùa bão đang bật','approved','infinity')",
  );
}
