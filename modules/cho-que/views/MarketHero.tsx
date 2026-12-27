import Link from "next/link";
import { getT } from "@/shared/i18n/server";
import { photo } from "@/shared/lib/img";
import { listPlaces } from "@/modules/dia-diem/models/place.model";

/** Đặc sản tiêu biểu đã có bài và ảnh thật trên trang: [mã địa điểm, tên ngắn, điểm giữ lại khi cắt ảnh]. Địa điểm bị gỡ thì ô ảnh tự ẩn. */
const SPECIALTIES: [slug: string, label: string, crop?: string][] = [
  ["nuoc-mam-binh-minh", "Nước mắm Bình Minh"],
  ["lang-kieu-tat-vien-binh-phuc", "Kiệu Tất Viên"],
  ["tieu-thom-binh-que", "Tiêu thơm Bình Quế"],
  ["khoai-lang-tra-doa", "Khoai lang Trà Đóa", "center 92%"],
];

export default async function MarketHero() {
  const t = await getT();
  const places = await listPlaces();
  const tiles = SPECIALTIES.flatMap(([slug, label, crop]) => {
    const image = places.find((place) => place.slug === slug)?.images[0];
    return image ? [{ slug, label, image, crop }] : [];
  });

  return (
    <header className="mk-hero">
      <div className="mk-hero-copy">
        <h1>{t("Chợ quê")}</h1>
        <p>{t("Đặc sản và nông sản của sáu xã Thăng Bình. Gọi thẳng cho hộ bán.")}</p>
      </div>
      {tiles.length > 0 && (
        <ul className="mk-tiles">
          {tiles.map((tile) => (
            <li key={tile.slug}>
              <Link href={"/dia-diem/" + tile.slug}>
                <img src={photo(tile.image, 480)} alt="" fetchPriority="high" style={{ objectPosition: tile.crop }} />
                <span>{t(tile.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
