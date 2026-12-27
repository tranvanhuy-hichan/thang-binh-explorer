import "server-only";
import { connected } from "@/shared/db/config";
import { sql, publicRows, iso, isUUID } from "@/shared/db/db";
import type { CommunityNote } from "@/shared/types/database";
import { BOARD_PAGE_SIZE, type BoardKind, type BoardSide } from "./board-kinds";
import type { NewNote, NewPost } from "./service";

export type BoardPost = {
  id: string;
  kind: BoardKind;
  side: BoardSide | null;
  body: string;
  author: string;
  phone: string | null;
  commune: string;
  image: string | null;
  lat: number | null;
  lng: number | null;
  travel_date: string | null;
  verified: boolean;
  created_at: string;
};
const COLUMNS =
  "id,kind,side,body,author,phone,commune,image,lat,lng,to_char(travel_date,'DD/MM') as travel_date,verified,created_at";
const LIVE = "status='approved' and kind in ('ride','lost','flood') and expires_at>now()";

function toPost(row: BoardPost): BoardPost {
  return { ...row, created_at: iso(row.created_at)! };
}

/** Đọc thẳng, không nhớ đệm: tin báo ngập cần hiện ngay. */
export async function listPosts(kind: BoardKind | null, page: number): Promise<{ posts: BoardPost[]; total: number }> {
  if (!connected) return { posts: [], total: 0 };
  try {
    const count = await sql<{ total: number }>(
      `select count(*)::int as total from thangbinh.board_posts where ${LIVE} and ($1::text is null or kind=$1)`,
      [kind],
    );
    const rows = await sql<BoardPost>(
      `select ${COLUMNS} from thangbinh.board_posts where ${LIVE} and ($1::text is null or kind=$1)
       order by created_at desc, id limit $2 offset $3`,
      [kind, BOARD_PAGE_SIZE, (page - 1) * BOARD_PAGE_SIZE],
    );
    return { posts: rows.rows.map(toPost), total: count.rows[0].total };
  } catch {
    return { posts: [], total: 0 };
  }
}

export async function listFloods(): Promise<BoardPost[]> {
  if (!connected) return [];
  try {
    const rows = await sql<BoardPost>(
      `select ${COLUMNS} from thangbinh.board_posts where ${LIVE} and kind='flood' order by created_at desc limit 200`,
    );
    return rows.rows.map(toPost);
  } catch {
    return [];
  }
}

/** Trang chủ hỏi ở mỗi lượt xem nên được nhớ đệm; bật tắt trong quản trị sẽ làm mới ngay. */
export async function isStormOn(): Promise<boolean> {
  if (!connected) return false;
  try {
    const rows = await publicRows(
      "select 1 as on from thangbinh.board_posts where kind='storm' and status='approved' limit 1",
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function publicNotes(placeId?: string): Promise<CommunityNote[]> {
  if (!connected) return [];
  if (placeId && !isUUID(placeId)) return [];
  const r = await publicRows(
    `select n.id,n.place_id,n.author,n.body,n.status,n.created_at from thangbinh.community_notes n join thangbinh.places p on p.id=n.place_id where n.status='approved' and p.status='approved'${placeId ? " and n.place_id=$1" : ""} order by n.created_at desc, n.id limit 40`,
    placeId ? [placeId] : [],
  );
  return r.map((n) => ({ ...n, created_at: iso(n.created_at)! }));
}

export async function insertPost(post: NewPost): Promise<string> {
  const saved = await sql<{ id: string }>(
    `insert into thangbinh.board_posts(kind,side,body,author,phone,commune,image,lat,lng,travel_date,status,expires_at)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning id`,
    [
      post.kind,
      post.side,
      post.body,
      post.author,
      post.phone,
      post.commune,
      post.image,
      post.lat,
      post.lng,
      post.travelDate,
      post.status,
      post.expiresAt,
    ],
  );
  return saved.rows[0]?.id ?? "";
}

export async function countPostReport(postId: string): Promise<void> {
  await sql("update thangbinh.board_posts set reports=reports+1 where id=$1 and status='approved'", [postId]);
}

/** Chỉ ghi khi địa điểm đã được duyệt. Trả null nếu không có địa điểm đó. */
export async function insertNote(note: NewNote): Promise<string | null> {
  const saved = await sql<{ id: string }>(
    `insert into thangbinh.community_notes(place_id,author,body)
     select $1::uuid,$2::text,$3::text where exists(select 1 from thangbinh.places where id=$1::uuid and status='approved')
     returning id`,
    [note.placeId, note.author, note.body],
  );
  return saved.rows[0]?.id ?? null;
}
