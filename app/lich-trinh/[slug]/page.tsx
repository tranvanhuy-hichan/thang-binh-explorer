import Crumbs from "@/shared/ui/Crumbs";
import { getT } from "@/shared/i18n/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import ShareLink from "@/shared/ui/share-link";
import SaveTripButton from "@/modules/lich-trinh/views/SaveTripButton";
import OfflineSave from "@/modules/lich-trinh/views/OfflineSave";
import { TripMap } from "@/modules/ban-do/views/MapWrapper";
import PlacePhoto from "@/modules/dia-diem/views/PlacePhoto";
import { listPlaces } from "@/modules/dia-diem/models/place.model";
import { availableTrips } from "@/modules/lich-trinh/models/itineraries";
import { listItineraries } from "@/shared/content/content.model";

export const dynamic = "force-dynamic";

export default async function Trip({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getT();

  const { slug } = await params;
  const trip = availableTrips(await listItineraries(), await listPlaces()).find((t) => t.slug === slug);
  if (!trip) notFound();

  return (
    <>
      <Crumbs path="/lich-trinh" label={trip.name} />
      <main className="document">
        <div className="kicker">
          <span />
          {t("{duration} · {stops} điểm dừng", { duration: t(trip.duration), stops: trip.stops.length })}
        </div>
        <h1>{t(trip.name)}</h1>
        <p className="lead">{t(trip.intro)}</p>
        <div className="button-row" style={{ marginBottom: 22 }}>
          <SaveTripButton ids={trip.stops.map((s) => s.place.id)} />
          <OfflineSave paths={[`/lich-trinh/${trip.slug}`, ...trip.stops.map((s) => `/dia-diem/${s.place.slug}`)]} />
          <ShareLink title={t(trip.name)} />
        </div>
        <div className="trip-map">
          <TripMap stops={trip.stops.map((s) => ({ name: s.place.name, lat: s.place.lat, lng: s.place.lng }))} />
        </div>
        <ol className="stop-list">
          {trip.stops.map(({ place, time, note }) => (
            <li key={place.id}>
              <Link href={"/dia-diem/" + place.slug}>
                <div className="stop-image">
                  <PlacePhoto place={place} />
                </div>
                <div>
                  <small>
                    {t(time)} · {place.commune_new}
                  </small>
                  <h2>{place.name}</h2>
                  <p>{t(note)}</p>
                </div>
                <ArrowRight size={18} />
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
