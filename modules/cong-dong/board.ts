import "server-only";
import { connected } from "@/shared/db/config";
import { sql, publicRows, iso } from "@/shared/db/db";
import { BOARD_PAGE_SIZE, type BoardKind, type BoardSide } from "./board-kinds";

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
