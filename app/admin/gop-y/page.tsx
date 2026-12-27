import Empty from "@/modules/quan-tri/components/empty";
import Paged from "@/shared/ui/Paged";
import { iso, sql } from "@/shared/db/db";
import { photo } from "@/shared/lib/img";
import { distanceKm } from "@/shared/lib/near";
import { ago } from "@/shared/lib/time";
import { requireAdmin } from "@/modules/quan-tri/require";
import SuggestionButtons from "@/modules/quan-tri/components/suggestion-buttons";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  kind: "location" | "photo";
  lat: number;
  lng: number;
  accuracy: number;
  image: string;
  author: string | null;
  created_at: Date;
  name: string;
  slug: string;
  old_lat: number;
  old_lng: number;
};

const mapsLink = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

export default async function Page() {
  await requireAdmin();
  const { rows } = await sql<Row>(
    `select s.id, s.kind, s.lat, s.lng, s.accuracy, s.image, s.author, s.created_at,
            p.name, p.slug, p.lat as old_lat, p.lng as old_lng
     from thangbinh.place_suggestions s join thangbinh.places p on p.id=s.place_id
     where (s.kind='location' and s.status='pending') or (s.kind='photo' and s.status='approved')
     order by (s.status='pending') desc, s.created_at desc limit 500`,
  );
  return (
    <main className="document ad">
      <h1>Góp vị trí và ảnh</h1>
      {rows.length > 0 && (
        <p>Toạ độ chờ duyệt ở trên cùng. Ảnh đã hiện ngay trên trang địa điểm, gỡ nếu không phù hợp.</p>
      )}
      {!rows.length && (
        <Empty
          icon="photo"
          title="Chưa có góp ý nào"
          hint="Ảnh và toạ độ người xem gửi từ trang địa điểm sẽ hiện ở đây."
        />
      )}
      <Paged as="ul" size={20} className="al">
        {rows.map((row) => (
          <li key={row.id} className="al-note">
            <div className="al-main">
              <b>
                {row.kind === "location" ? "Vị trí" : "Ảnh"} ·{" "}
                <a href={"/dia-diem/" + row.slug} target="_blank">
                  {row.name}
                </a>
              </b>
              <span>{[row.author, ago(iso(row.created_at)!)].filter(Boolean).join(" · ")}</span>
              {row.kind === "location" && (
                <p>
                  Lệch {Math.round(distanceKm({ lat: row.old_lat, lng: row.old_lng }, row) * 1000)} m so với ghim hiện
                  tại, sai số định vị {row.accuracy} m.{" "}
                  <a href={mapsLink(row.lat, row.lng)} target="_blank" rel="noreferrer">
                    Xem vị trí mới
                  </a>{" "}
                  ·{" "}
                  <a href={mapsLink(row.old_lat, row.old_lng)} target="_blank" rel="noreferrer">
                    Ghim hiện tại
                  </a>
                </p>
              )}
              {row.kind === "photo" && (
                <a href={row.image} target="_blank" rel="noreferrer">
                  <img src={photo(row.image, 480)} alt="Ảnh được góp" style={{ maxWidth: 240, borderRadius: 8 }} />
                </a>
              )}
            </div>
            <div className="al-badges">
              {row.kind === "location" && <em className="al-pending">Chờ duyệt</em>}
              {row.kind === "photo" && <em>Đang hiện</em>}
            </div>
            <div className="al-actions">
              <SuggestionButtons id={row.id} isPhoto={row.kind === "photo"} />
            </div>
          </li>
        ))}
      </Paged>
    </main>
  );
}
