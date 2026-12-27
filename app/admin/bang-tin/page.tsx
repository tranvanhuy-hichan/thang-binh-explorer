import Empty from "@/modules/quan-tri/views/empty";
import { sql, iso } from "@/shared/db/db";
import { ago } from "@/shared/lib/time";
import { boardKinds, boardSides, type BoardKind, type BoardSide } from "@/modules/cong-dong/models/board-kinds";
import Paged from "@/shared/ui/Paged";
import { requireAdmin } from "@/modules/quan-tri/auth/require";
import { PostButtons, StormToggle } from "@/modules/quan-tri/views/board-buttons";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  kind: BoardKind;
  side: BoardSide | null;
  body: string;
  author: string;
  phone: string | null;
  commune: string;
  image: string | null;
  status: string;
  verified: boolean;
  reports: number;
  created_at: Date;
  ai_flag?: string | null;
};

function actionsOf(row: Row): [string, string][] {
  if (row.status === "pending")
    return [
      ["publish", "Duyệt"],
      ["hide", "Từ chối"],
    ];
  if (row.kind === "flood" && !row.verified)
    return [
      ["verify", "Đã kiểm chứng"],
      ["hide", "Ẩn"],
    ];
  return [["hide", "Ẩn"]];
}

export default async function Page() {
  await requireAdmin();
  const { rows } = await sql<Row>(
    `select * from thangbinh.board_posts where kind in ('ride','lost','flood') and status<>'rejected' and expires_at>now()
     order by (status='pending') desc, reports desc, created_at desc limit 500`,
  );
  const storm = await sql("select 1 from thangbinh.board_posts where kind='storm' and status='approved'");
  return (
    <main className="document ad">
      <h1>Bảng tin bà con</h1>
      <StormToggle isOn={storm.rows.length > 0} />
      {!rows.length && (
        <Empty
          icon="board"
          title="Chưa có tin cần quản lý"
          hint="Tin tìm xe, đồ thất lạc và báo ngập của bà con sẽ hiện ở đây."
        />
      )}
      <Paged as="ul" size={20} className="al">
        {rows.map((row) => (
          <li key={row.id} className="al-note">
            <div className="al-main">
              <b>
                {row.kind !== "flood" && row.side ? boardSides[row.kind][row.side] : boardKinds[row.kind]} ·{" "}
                {row.commune}
              </b>
              <span>{[row.author, row.phone, ago(iso(row.created_at)!)].filter(Boolean).join(" · ")}</span>
              <p>{row.body}</p>
              {row.image && (
                <a href={row.image} target="_blank" rel="noreferrer">
                  Xem ảnh
                </a>
              )}
            </div>
            <div className="al-badges">
              <em className={"al-" + row.status}>{row.status === "pending" ? "Chờ duyệt" : "Đã đăng"}</em>
              {row.ai_flag && <em className="al-rejected">AI: {row.ai_flag}</em>}
              {row.reports > 0 && <em className="al-pending">{row.reports} báo xấu</em>}
            </div>
            <div className="al-actions">
              <PostButtons id={row.id} actions={actionsOf(row)} />
            </div>
          </li>
        ))}
      </Paged>
    </main>
  );
}
