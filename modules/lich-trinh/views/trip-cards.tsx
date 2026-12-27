"use client";
import { useT } from "@/shared/i18n/client";
import Link from "next/link";
import { photo } from "@/shared/lib/img";
import { ArrowRight, Clock3, MapPin } from "lucide-react";
import { availableTrips, type Itinerary } from "@/modules/lich-trinh/models/itineraries";
import type { Place } from "@/shared/types/database";
export default function TripCards({ places, itineraries }: { places: Place[]; itineraries: Itinerary[] }) {
  const t = useT();
  const trips = availableTrips(itineraries, places);
  if (!trips.length)
    return (
      <p>
        {t("Chưa có lịch trình đủ điểm dừng.")}{" "}
        <Link className="text-link" href="/kham-pha">
          {t("Khám phá địa điểm")}
        </Link>
      </p>
    );
  return (
    <div className="vt-trips" data-stagger data-reveal>
      {trips.map((trip, i) => (
        <Link
          style={{ "--i": i } as React.CSSProperties}
          key={trip.slug}
          href={"/lich-trinh/" + trip.slug}
          className="vt-trip"
        >
          <div className="vt-img">
            <img src={photo(trip.image, 640)} alt="" loading="lazy" />
          </div>
          <div className="vt-trip-body">
            <h3>{t(trip.name)}</h3>
            <p className="vt-meta">
              <span>
                <MapPin size={14} />
                {trip.stops
                  .map((s) => s.place.commune_new)
                  .filter((v, i, a) => a.indexOf(v) === i)
                  .join(", ")}
              </span>
              <span>
                <Clock3 size={14} />
                {t("{duration} · {stops} điểm dừng", { duration: t(trip.duration), stops: trip.stops.length })}
              </span>
            </p>
            <p>{t(trip.intro)}</p>
            <em>
              {t("Khám phá chi tiết")} <ArrowRight size={15} />
            </em>
          </div>
        </Link>
      ))}
    </div>
  );
}
