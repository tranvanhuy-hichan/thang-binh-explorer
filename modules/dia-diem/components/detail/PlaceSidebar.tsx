import { Navigation } from "lucide-react";
import { PlaceMiniMap } from "@/modules/ban-do/components/MapWrapper";
import CheckinButton from "@/modules/dia-diem/components/CheckinButton";
import { CopyCoords } from "@/modules/dia-diem/components/DetailExtras";
import PlaceSuggest from "@/modules/dia-diem/components/PlaceSuggest";
import SaveButton from "@/modules/dia-diem/components/save-button";
import { MAX_PLACE_IMAGES } from "@/modules/dia-diem/suggestions";
import { getT } from "@/shared/i18n/server";
import { visitLocation } from "@/shared/lib/geo";
import type { Place } from "@/shared/types/database";
import Narration from "@/shared/ui/Narration";
import ShareLink from "@/shared/ui/share-link";

/** Cột bên phải: chỉ đường, lưu, chia sẻ, giờ mở cửa và bản đồ nhỏ. */
export default async function PlaceSidebar({ place }: { place: Place }) {
  const t = await getT();
  const location = visitLocation(place);
  const facts = [
    ["Địa chỉ", place.address_new],
    ["Giờ mở cửa", place.opening_hours],
    ["Khoảng giá", place.price_range],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  return (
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
  );
}
