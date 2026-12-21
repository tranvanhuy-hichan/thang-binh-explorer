import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import ShareLink from "@/components/share-link";
import SaveTripButton from "@/components/SaveTripButton";
import PlacePhoto from "@/components/PlacePhoto";
import { listPlaces } from "@/lib/places";
import { availableTrips } from "@/lib/itineraries";

export const dynamic = "force-dynamic";

export default async function Trip({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trip = availableTrips(await listPlaces()).find((t) => t.slug === slug);
  if (!trip) notFound();

  return (
    <main className="document">
      <div className="kicker">
        <span />
        {trip.duration} · {trip.stops.length} điểm dừng
      </div>
      <h1>{trip.name}</h1>
      <p className="lead">{trip.intro}</p>
      <div className="button-row" style={{ marginBottom: 22 }}>
        <SaveTripButton ids={trip.stops.map((s) => s.place.id)} />
        <ShareLink title={trip.name} />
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
                  {time} · {place.commune_new}
                </small>
                <h2>{place.name}</h2>
                <p>{note}</p>
              </div>
              <ArrowRight size={18} />
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
