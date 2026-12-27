import Empty from "@/modules/quan-tri/components/empty";
import { sql, iso } from "@/shared/db/db";
import { ago } from "@/shared/lib/time";
import { requireAdmin } from "@/modules/quan-tri/require";
import ModerateButtons from "@/modules/quan-tri/components/moderate-buttons";
import Paged from "@/shared/ui/Paged";

export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const { rows } = await sql(
    `select n.*, p.name as place from thangbinh.community_notes n join thangbinh.places p on p.id=n.place_id
     where n.status<>'rejected' order by (n.status='pending') desc, n.created_at desc limit 500`,
  );
  return (
    <main className="document ad">
      <h1>Chia sẻ cộng đồng</h1>
      {!rows.length && (
        <Empty
          icon="chat"
          title="Chưa có chia sẻ nào"
          hint="Lời chia sẻ người xem gửi về một địa điểm sẽ chờ bạn duyệt ở đây."
        />
      )}
      <Paged as="ul" size={20} className="al">
        {rows.map((n) => (
          <li key={n.id} className="al-note">
            <div className="al-main">
              <b>
                {n.place} · {n.author}
              </b>
              <span>{ago(iso(n.created_at)!)}</span>
              <p>{n.body}</p>
            </div>
            <div className="al-badges">
              {n.ai_flag && <em className="al-rejected">AI: {n.ai_flag}</em>}
              <em className={"al-" + n.status}>{n.status === "pending" ? "Chờ duyệt" : "Đã đăng"}</em>
            </div>
            <div className="al-actions">
              <ModerateButtons
                id={n.id}
                actions={
                  n.status === "pending"
                    ? [
                        ["publish_note", "Duyệt"],
                        ["reject_note", "Từ chối"],
                      ]
                    : [["hide_note", "Ẩn"]]
                }
              />
            </div>
          </li>
        ))}
      </Paged>
    </main>
  );
}
