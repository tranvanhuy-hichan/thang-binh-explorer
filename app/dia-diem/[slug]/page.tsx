import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation, ExternalLink, Info } from "lucide-react";
import { getPlace, listPlaces } from "@/lib/places";
import { nearby } from "@/lib/near";
import SaveButton from "@/components/save-button";
import NoteForm from "@/components/note-form";
import { ago, dateVN } from "@/lib/time";
import { categories } from "@/lib/categories";
import { directions } from "@/lib/geo";
import { Badge } from "@/components/ExplorerClient";
import { PlaceMiniMap } from "@/components/map/MapWrapper";
import { Gallery, CopyCoords } from "@/components/DetailExtras";
import {publicNotes} from "@/lib/community";
import NoteList from "@/components/note-list";
import ShareLink from "@/components/share-link";
import ReportModal from "@/components/ReportModal";
type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  const p = await getPlace((await params).slug);
  if (!p) return { title: "Không tìm thấy địa điểm" };
  const title = p.name + " - Thăng Bình Explorer";
  return {
    title,
    description: p.short_description,
    openGraph: {
      title,
      description: p.short_description,
      images: p.images.slice(0, 1),
    },
  };
}
export default async function Detail({ params }: Props) {
  const p = await getPlace((await params).slug);
  if (!p) notFound();
  const minutes=Math.ceil(p.description.trim().split(/\s+/).length/210);
  const notes=await publicNotes(p.id);
  const near=nearby(p,await listPlaces());
  return (
    <main className="document">
      <div className="detail-tags">
        <Badge place={p} />
        <span>Đã duyệt</span>
        <span>Xã mới · {p.commune_new}</span>
        {p.commune_old && <span>Xã cũ · {p.commune_old}</span>}
      </div>
      <h1>{p.name}</h1>
      <p className="lead">{p.short_description}</p>
      <p className="credit"><span className="avatar">{Array.from(p.contributor_name)[0]?.toUpperCase()}</span><span>Ghi bởi <b>{p.contributor_name}</b> · {ago(p.created_at)} · cập nhật {dateVN(p.approved_at||p.created_at)}</span></p>
      <div className="button-row"><SaveButton id={p.id} name={p.name}/><ShareLink title={p.name}/></div>
      <div className="detail-grid"><div className="detail-main">
      <Gallery p={p} />
      <section className="form-panel">
        <h2>Câu chuyện địa phương</h2>
        {minutes>1&&<small>Khoảng {minutes} phút đọc</small>}
        {p.description.split("\n\n").map((t,i)=>t.startsWith("## ")?(()=>{const [h,...rest]=t.slice(3).split("\n");return <div key={i}><h3 className="prose-h">{h}</h3>{rest.length>0&&<p className="prose">{rest.join(" ")}</p>}</div>})():<p className="prose" key={i}>{t}</p>)}
        {p.contributor_note && (
          <blockquote>
            <strong>Ghi chú thổ địa</strong>
            <p>{p.contributor_note}</p>
          </blockquote>
        )}
      </section>
      <section className="form-panel"><h2>Tiếng nói cộng đồng</h2>{notes.length?<NoteList notes={notes} places={[]}/>:<p>Chưa có chia sẻ nào về địa điểm này.</p>}</section><section className="form-panel add-tip"><p className="sb-hand">Bạn biết thêm về nơi này?</p><NoteForm places={[{id:p.id,name:p.name}]} initial={p.id}/></section>
      </div><aside className="detail-side">
      <div className="form-panel">
        <h2>Thông tin ghé thăm</h2>
        <dl className="info-grid">
          {[
            ["Khoảng giá", p.price_range || "Chưa có thông tin"],
            ["Giờ mở cửa", p.opening_hours || "Chưa có thông tin"],
            ["Địa chỉ", p.address_new],
            ["Người đóng góp", p.contributor_name],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div>
            <dt>Tọa độ</dt>
            <dd>
              <CopyCoords value={p.lat + ", " + p.lng} />
            </dd>
          </div>
        </dl>
      </div>
      <section className="form-panel">
        <h2>Vị trí</h2>
        <div className="mini">
          <PlaceMiniMap lat={p.lat} lng={p.lng} />
        </div>
        <a
          href={directions(p)}
          className="btn"
          target="_blank"
          rel="noreferrer"
        >
          <Navigation size={16} />
          Chỉ đường qua Google Maps
        </a>
      </section>
      {p.location_precision==="area"&&<p className="area-note"><Info size={15}/>Vị trí trên bản đồ chỉ gần đúng (khu vực xã cũ), chưa phải vị trí chính xác.</p>}{p.sources&&p.sources.length>0&&<section className="form-panel sources"><h2>Nguồn tham khảo</h2><ul>{p.sources.map((s)=><li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}<ExternalLink size={12}/></a></li>)}</ul></section>}<section className="form-panel"><h2>Gần đây</h2><div className="near-list">{near.map(({place,km})=><Link key={place.id} href={"/dia-diem/"+place.slug}><b>{place.name}</b><span>{categories[place.category].label} · cách {km<1?Math.round(km*1000)+" m":km.toFixed(1)+" km"}</span></Link>)}</div></section><div className="button-row"><ReportModal id={p.id} /></div>
      </aside></div>
    </main>
  );
}
