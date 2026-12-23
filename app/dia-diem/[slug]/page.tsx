import Crumbs from "@/components/Crumbs";
import { getT, getLocale } from "@/lib/i18n/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation, ExternalLink, Info } from "lucide-react";
import { getPlace, listPlaces } from "@/lib/places";
import { nearby } from "@/lib/near";
import { dateVN } from "@/lib/time";
import { categories } from "@/lib/categories";
import { visitLocation } from "@/lib/geo";
import { publicNotes } from "@/lib/community";
import SaveButton from "@/components/save-button";
import CheckinButton from "@/components/CheckinButton";
import PlaceReaction from "@/components/PlaceReaction";
import NoteForm from "@/components/note-form";
import NoteList from "@/components/note-list";
import ShareLink from "@/components/share-link";
import Narration from "@/components/Narration";
import ReportModal from "@/components/ReportModal";
import PageHero from "@/components/PageHero";
import { paragraphs } from "@/lib/text";
import { Badge } from "@/components/ExplorerClient";
import { PlaceMiniMap } from "@/components/map/MapWrapper";
import { Gallery, CopyCoords } from "@/components/DetailExtras";
import { getSite } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const t = await getT();
  const place = await getPlace((await params).slug);
  if (!place) return { title: t("Không tìm thấy địa điểm") };
  const title = t("{name} - Thăng Bình Quê Tôi", { name: place.name });
  return {
    title,
    description: place.short_description,
    openGraph: {
      title,
      description: place.short_description,
      images: place.images.slice(0, 1),
    },
  };
}

export default async function Detail({ params }: Props) {
  const t = await getT();
  
  const place = await getPlace((await params).slug);
  if (!place) notFound();
  const [notes, places] = await Promise.all([publicNotes(place.id), listPlaces()]);
  const near = nearby(place, places);
  const minutes = Math.ceil(place.description.trim().split(/\s+/).length / 210);
  const location = visitLocation(place);
  const updated = dateVN(place.approved_at || place.created_at, await getLocale());
  const facts = [
    ["Địa chỉ", place.address_new],
    ["Giờ mở cửa", place.opening_hours || t("Chưa có thông tin")],
    ["Khoảng giá", place.price_range || t("Chưa có thông tin")],
  ];

  return (
    <>
    <Crumbs path="/dia-diem" label={place.name} />
    <main className="document">
      <PageHero title={place.name} lead={place.short_description} image={place.images[0] || ((await getSite()).banners["place-default"]?.image ?? "")}>
        <div className="detail-tags">
          <Badge place={place} />
          <Link href={`/kham-pha?${new URLSearchParams({ xa: place.commune_new })}`}>{t("Xã {commune_new}", { commune_new: place.commune_new })}</Link>
          {place.commune_old && <span>{t("Tên cũ · {commune_old}", { commune_old: place.commune_old })}</span>}
        </div>
      </PageHero>
      <section className="form-panel tb-visit" aria-labelledby="visit-title">
        <div className="tb-visit-heading">
          <h2 id="visit-title">{t("Thông tin ghé thăm")}</h2>
          <small>{t("Cập nhật {updated}", { updated })}</small>
        </div>
        <dl className="info-grid">
          {facts.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="button-row">
          <a href={location.href} className="btn" target="_blank" rel="noreferrer" data-track={place.id}><Navigation size={16} aria-hidden="true" />{" "}{t("Chỉ đường")}</a>
          <SaveButton id={place.id} name={place.name} />
          <CheckinButton id={place.id} name={place.name} />
          <ShareLink title={place.name} />
          <Narration text={`${place.name}.\n${place.short_description}\n${place.description}`} />
        </div>
        <PlaceReaction placeId={place.id} />
      </section>
      <div className="detail-grid">
        <div className="detail-main">
          <Gallery p={place} />
          <section className="form-panel">
            <h2>{t("Câu chuyện địa phương")}</h2>
            <p className="credit"><span className="avatar">{Array.from(place.contributor_name)[0]?.toUpperCase()}</span> <span>{t("Ghi bởi")}{" "}<b>{place.contributor_name}</b>{minutes > 1 && t(" · {minutes} phút đọc", { minutes })}</span></p>
            {paragraphs(place.description).map((text, index) => {
              if (!text.startsWith("## ")) return <p className="prose" key={index}>{text}</p>;
              const [heading, ...rest] = text.slice(3).split("\n");
              return <div key={index}><h3 className="prose-h">{heading}</h3>{rest.length > 0 && <p className="prose">{rest.join("\n")}</p>}</div>;
            })}
            {place.contributor_note && <blockquote><strong>{t("Ghi chú địa phương")}</strong><p>{place.contributor_note}</p></blockquote>}
          </section>
          <section className="form-panel">
            <h2>{t("Tiếng nói cộng đồng")}</h2>
            {notes.length > 0 ? <NoteList notes={notes} places={[]} /> : <p>{t("Chưa có chia sẻ nào về địa điểm này.")}</p>}
          </section>
          <section className="form-panel add-tip">
            <p className="sb-hand">{t("Bạn biết thêm về nơi này?")}</p>
            <NoteForm places={[{ id: place.id, name: place.name }]} initial={place.id} />
          </section>
        </div>
        <aside className="detail-side">
          <section className="form-panel">
            <h2>{location.approximate ? t("Khu vực trên bản đồ") : t("Vị trí trên bản đồ")}</h2>
            <div className="mini"><PlaceMiniMap lat={place.lat} lng={place.lng} approximate={location.approximate} /></div>
            {location.approximate ? null : <CopyCoords value={`${place.lat}, ${place.lng}`} />}
          </section>
          {place.sources && place.sources.length > 0 && <section className="form-panel sources">
            <h2>{t("Nguồn tham khảo")}</h2>
            <ul>{place.sources.map((source) => <li key={source.url ?? source.title}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={12} /></a> : source.title}</li>)}</ul>
          </section>}
          {near.length > 0 && <section className="form-panel">
            <h2>{t("Gợi ý quanh đây")}</h2>
            <div className="near-list">{near.map(({ place: suggestion, km }) => <Link key={suggestion.id} href={`/dia-diem/${suggestion.slug}`}>
              <b>{suggestion.name}</b>
              <span>{t(categories[suggestion.category].label)} · {!location.approximate && suggestion.location_precision === "exact"
                ? t("cách {v}", { v: km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km` })
                : suggestion.commune_new}</span>
            </Link>)}</div>
          </section>}
          <div className="button-row"><ReportModal id={place.id} /></div>
        </aside>
      </div>
    </main>
    </>
  );
}
