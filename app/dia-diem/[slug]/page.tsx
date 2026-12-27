import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import NoteForm from "@/modules/cong-dong/components/note-form";
import NoteList from "@/modules/cong-dong/components/note-list";
import { publicNotes } from "@/modules/cong-dong/queries";
import { categories } from "@/modules/dia-diem/categories";
import NearbyPlaces from "@/modules/dia-diem/components/detail/NearbyPlaces";
import PlaceSidebar from "@/modules/dia-diem/components/detail/PlaceSidebar";
import PlaceStory from "@/modules/dia-diem/components/detail/PlaceStory";
import PlacePhotos from "@/modules/dia-diem/components/PlacePhotos";
import PlaceReaction from "@/modules/dia-diem/components/PlaceReaction";
import ReportModal from "@/modules/dia-diem/components/ReportModal";
import { getPlace, listPlaces } from "@/modules/dia-diem/queries";
import { getSite } from "@/shared/content/queries";
import { getLocale, getT } from "@/shared/i18n/server";
import { dateVN } from "@/shared/lib/time";
import Crumbs from "@/shared/ui/Crumbs";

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
  const minutes = Math.ceil(place.description.trim().split(/\s+/).length / 210);
  const updated = dateVN(place.approved_at || place.created_at, await getLocale());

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
            <PlaceStory description={place.description} note={place.contributor_note} />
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

          <PlaceSidebar place={place} />
        </div>

        <NearbyPlaces place={place} places={places} />
      </main>
    </>
  );
}
