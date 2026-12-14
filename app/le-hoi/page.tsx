import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { listFestivals } from "@/lib/festivals";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Lễ hội Thăng Bình · Thăng Bình Explorer",
  description: "Lễ hội Bà Chợ Được, lễ hội cầu ngư Bình Minh và các sinh hoạt văn hóa của vùng đất Thăng Bình.",
};
export default async function Page() {
  const list = await listFestivals();
  return (
    <main className="travel-shell subpage">
      <p className="sb-eyebrow">Văn hóa</p>
      <h1>Lễ hội Thăng Bình</h1>
      <p className="lead">Những lễ hội gắn với sông, biển và chợ quê của vùng đất này. Ngày tổ chức theo âm lịch nên thay đổi theo từng năm.</p>
      <div className="fest-list" data-stagger data-reveal>
        {list.map((f, i) => (
          <Link key={f.id} href={"/le-hoi/" + f.slug} className="fest-card" style={{ "--i": i } as React.CSSProperties}>
            <span className="fest-no">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2>{f.name}</h2>
              <p>{f.summary}</p>
              <ul>
                <li><CalendarDays size={15} />{f.when_text}</li>
                <li><MapPin size={15} />{f.commune_new ? "Xã " + f.commune_new : f.location_text}</li>
              </ul>
              <em>Xem chi tiết <ArrowRight size={15} /></em>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
