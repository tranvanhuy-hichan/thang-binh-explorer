import Link from "next/link";
import { categories } from "@/modules/dia-diem/categories";
import { getT } from "@/shared/i18n/server";
import { photo } from "@/shared/lib/img";
import { nearby } from "@/shared/lib/near";
import type { Place } from "@/shared/types/database";

/** Ô thay ảnh cho gợi ý chưa có ảnh chụp: biểu tượng và màu theo loại địa điểm. */
function NearIcon({ category }: { category: Place["category"] }) {
  const { icon: Icon, color, soft } = categories[category];
  return (
    <i className="pl-thumb" style={{ color, background: soft }}>
      <Icon size={34} aria-hidden="true" />
    </i>
  );
}

/** Gợi ý các địa điểm gần nơi đang xem. Chỉ ghi khoảng cách khi cả hai có tọa độ chính xác. */
export default async function NearbyPlaces({ place, places }: { place: Place; places: Place[] }) {
  const t = await getT();
  const near = nearby(place, places);
  if (near.length === 0) return null;
  const isExact = place.location_precision === "exact";

  function distanceLabel(suggestion: Place, km: number) {
    if (!isExact || suggestion.location_precision !== "exact") return suggestion.commune_new;
    return t("cách {v}", { v: km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km` });
  }

  return (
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
              {t(categories[suggestion.category].label)} · {distanceLabel(suggestion, km)}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
