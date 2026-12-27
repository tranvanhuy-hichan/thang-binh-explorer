import Crumbs from "@/shared/ui/Crumbs";
import { getT, getLocale } from "@/shared/i18n/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navigation, ExternalLink, Info } from "lucide-react";
import { getPlace, listPlaces } from "@/modules/dia-diem/places";
import { nearby } from "@/shared/lib/near";
import { dateVN } from "@/shared/lib/time";
import { categories } from "@/modules/dia-diem/categories";
import { visitLocation } from "@/shared/lib/geo";
import { publicNotes } from "@/modules/cong-dong/community";
import SaveButton from "@/modules/dia-diem/components/save-button";
import CheckinButton from "@/modules/dia-diem/components/CheckinButton";
import PlaceReaction from "@/modules/dia-diem/components/PlaceReaction";
import NoteForm from "@/modules/cong-dong/components/note-form";
import NoteList from "@/modules/cong-dong/components/note-list";
import ShareLink from "@/shared/ui/share-link";
import Narration from "@/shared/ui/Narration";
import ReportModal from "@/modules/dia-diem/components/ReportModal";
import { paragraphs } from "@/shared/lib/text";
import { PlaceMiniMap } from "@/modules/ban-do/components/MapWrapper";
import { CopyCoords } from "@/modules/dia-diem/components/DetailExtras";
import { getSite } from "@/shared/content/content";
import PlacePhotos from "@/modules/dia-diem/components/PlacePhotos";
import PlaceSuggest from "@/modules/dia-diem/components/PlaceSuggest";
import { MAX_PLACE_IMAGES } from "@/modules/dia-diem/suggestions";
import { photo } from "@/shared/lib/img";
import type { Place } from "@/shared/types/database";

/** Đặt ảnh phụ trước các tiểu mục cho bài đỡ dày chữ; ảnh còn dư thì xếp cuối bài. */
/** Ô thay ảnh cho gợi ý chưa có ảnh chụp: biểu tượng và màu theo loại địa điểm. */
function NearIcon({ category }: { category: Place["category"] }) {
  const { icon: Icon, color, soft } = categories[category];
  return (
    <i className="pl-thumb" style={{ color, background: soft }}>
      <Icon size={34} aria-hidden="true" />
    </i>
  );
}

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
  const [notes, places, site] = await Promise.all([publicNotes(place.id), listPlaces(), getSite()]);
  const near = nearby(place, places);
  const minutes = Math.ceil(place.description.trim().split(/\s+/).length / 210);
  const location = visitLocation(place);
  const updated = dateVN(place.approved_at || place.created_at, await getLocale());
  const facts = [
    ["Địa chỉ", place.address_new],
    ["Giờ mở cửa", place.opening_hours],
    ["Khoảng giá", place.price_range],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  const category = categories[place.category];
  const shots = place.images.map((src) => ({ src, ...site.images[src] }));

  return (
    <>
      <main className="document pl">
        <PlacePhotos key={place.id + ":" + place.images.length} name={place.name} shots={shots} color={category.color}>
          <Crumbs path="/dia-diem" label={place.name} />
          <header className="pl-head">
            <p className="pl-tags">
              <span>{t(category.label)}</span>
              <Link href={`/kham-pha?${new URLSearchParams({ xa: place.commune_new })}`}>
                {t("Xã {commune_new}", { commune_new: place.commune_new })}
              </Link>
              {place.commune_old && <span>{t("Tên cũ · {commune_old}", { commune_old: place.commune_old })}</span>}
            </p>
            <h1>{place.name}</h1>
            <p className="pl-lead">{place.short_description}</p>
          </header>
        </PlacePhotos>
        <p className="pl-lead pl-lead-below">{place.short_description}</p>

        <div className="pl-body">
          <div className="pl-main">
            <article>
              {paragraphs(place.description).map((text, index) => {
                if (!text.startsWith("## "))
                  return (
                    <p className="prose" key={index}>
                      {text}
                    </p>
                  );
                const [heading, ...rest] = text.slice(3).split("\n");
                return (
                  <div key={index}>
                    <h2 className="pl-h">{heading}</h2>
                    {rest.length > 0 && <p className="prose">{rest.join("\n")}</p>}
                  </div>
                );
              })}
              {place.contributor_note && (
                <blockquote>
                  <strong>{t("Ghi chú địa phương")}</strong>
                  <p>{place.contributor_note}</p>
                </blockquote>
              )}
            </article>
            <p className="credit">
              <span className="avatar">{Array.from(place.contributor_name)[0]?.toUpperCase()}</span>{" "}
              <span>
                {t("Ghi bởi")} <b>{place.contributor_name}</b>
                {minutes > 1 && t(" · {minutes} phút đọc", { minutes })} · {t("Cập nhật {updated}", { updated })}
              </span>
            </p>
            <PlaceReaction placeId={place.id} />

            <section className="pl-section">
              <h2>{t("Tiếng nói cộng đồng")}</h2>
              {notes.length > 0 ? (
                <NoteList notes={notes} places={[]} />
              ) : (
                <p className="pl-muted">{t("Chưa có chia sẻ nào về địa điểm này.")}</p>
              )}
              <details className="pl-tip">
                <summary>{t("Bạn biết thêm về nơi này?")}</summary>
                <NoteForm places={[{ id: place.id, name: place.name }]} initial={place.id} />
              </details>
            </section>

            {place.sources && place.sources.length > 0 && (
              <section className="pl-section sources">
                <h2>{t("Nguồn tham khảo")}</h2>
                <ul>
                  {place.sources.map((source) => (
                    <li key={source.url ?? source.title}>
                      {source.url ? (
                        <a href={source.url} target="_blank" rel="noreferrer">
                          {source.title} <ExternalLink size={12} />
                        </a>
                      ) : (
                        source.title
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <div className="button-row pl-report">
              <ReportModal id={place.id} />
            </div>
          </div>

          <aside className="pl-card">
            <div className="pl-actions">
              <a href={location.href} className="btn pl-go" target="_blank" rel="noreferrer" data-track={place.id}>
                <Navigation size={16} aria-hidden="true" />
                {t("Chỉ đường")}
              </a>
              <SaveButton id={place.id} name={place.name} />
              <CheckinButton id={place.id} name={place.name} />
              <ShareLink title={place.name} />
              <Narration text={`${place.name}.\n${place.short_description}\n${place.description}`} />
            </div>
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{t(label)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              {location.approximate ? null : (
                <div>
                  <dt>{t("Tọa độ")}</dt>
                  <dd>
                    <CopyCoords value={`${place.lat}, ${place.lng}`} />
                  </dd>
                </div>
              )}
            </dl>
            <div className="pl-map">
              <PlaceMiniMap
                lat={place.lat}
                lng={place.lng}
                name={place.name}
                category={place.category}
                directions={location.href}
                approximate={location.approximate}
              />
            </div>
            <PlaceSuggest placeId={place.id} canSendPhoto={place.images.length < MAX_PLACE_IMAGES} />
          </aside>
        </div>

        {near.length > 0 && (
          <section className="pl-section">
            <h2>{t("Gợi ý quanh đây")}</h2>
            <div className="pl-near">
              {near.map(({ place: suggestion, km }) => (
                <Link key={suggestion.id} href={`/dia-diem/${suggestion.slug}`}>
                  {suggestion.images[0] ? (
                    <img className="pl-thumb" src={photo(suggestion.images[0], 640)} alt="" loading="lazy" />
                  ) : (
                    <NearIcon category={suggestion.category} />
                  )}
                  <b>{suggestion.name}</b>
                  <span>
                    {t(categories[suggestion.category].label)} ·{" "}
                    {!location.approximate && suggestion.location_precision === "exact"
                      ? t("cách {v}", { v: km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km` })
                      : suggestion.commune_new}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
