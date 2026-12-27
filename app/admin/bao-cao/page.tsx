import Empty from "@/modules/quan-tri/components/empty";
import Link from "next/link";
import { sql, iso } from "@/shared/db/db";
import { ago } from "@/shared/lib/time";
import { requireAdmin } from "@/modules/quan-tri/require";
import ModerateButtons from "@/modules/quan-tri/components/moderate-buttons";
import Paged from "@/shared/ui/Paged";

export const dynamic = "force-dynamic";
const REASONS: Record<string, string> = {
  closed: "Đã đóng cửa",
  wrong_address: "Sai địa chỉ",
  wrong_info: "Sai thông tin",
  spam: "Nội dung rác",
};
const STATUS: Record<string, string> = { open: "Đang mở", resolved: "Đã xử lý", dismissed: "Đã bỏ qua" };

export default async function Page() {
  await requireAdmin();
  const { rows } = await sql(
    `select r.*, p.name as place from thangbinh.reports r left join thangbinh.places p on p.id=r.place_id
     order by (r.status='open') desc, r.created_at desc limit 500`,
  );
  return (
    <main className="document ad">
      <h1>Báo cáo</h1>
      {!rows.length && (
        <Empty
          icon="flag"
          title="Chưa có báo cáo"
          hint="Khi người xem báo một địa điểm sai thông tin, báo cáo sẽ hiện ở đây."
        />
      )}
      <Paged as="ul" size={20} className="al">
        {rows.map((r) => (
          <li key={r.id} className="al-note">
            <div className="al-main">
              <b>
                {r.place ?? "Địa điểm đã xóa"} · {REASONS[r.report_type]}
              </b>
              <span>
                {ago(iso(r.created_at)!)}
                {r.reporter_contact ? " · " + r.reporter_contact : ""}
              </span>
              <p>{r.details}</p>
            </div>
            <div className="al-badges">
              <em className={"al-" + (r.status === "open" ? "pending" : "approved")}>{STATUS[r.status]}</em>
            </div>
            <div className="al-actions">
              {r.place && (
                <Link className="outline" href={"/admin/dia-diem/" + r.place_id}>
                  Sửa địa điểm
                </Link>
              )}
              {r.status === "open" && (
                <ModerateButtons
                  id={r.id}
                  actions={[
                    ["resolved", "Đã xử lý"],
                    ["dismissed", "Bỏ qua"],
                  ]}
                />
              )}
            </div>
          </li>
        ))}
      </Paged>
    </main>
  );
}
