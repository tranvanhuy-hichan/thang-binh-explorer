import { connected } from "@/shared/db/config";
import { isUUID, publicRows, sql, toPlace, LIST_PLACE_COLUMNS, PUBLIC_PLACE_COLUMNS } from "@/shared/db/db";
import type { Place } from "@/shared/types/database";
import { cache } from "react";
import { getLocale } from "@/shared/i18n/server";
import { localize, PLACE_I18N } from "@/shared/content/localize";
import type { NewPlace, NewReport } from "./service";

/** Danh sách địa điểm. description, contributor_note và sources để trống; cần đủ thì dùng getPlace. */
export const listPlaces = cache(async (): Promise<Place[]> => {
  if (!connected) return [];
  const rows = await publicRows(
    `select ${LIST_PLACE_COLUMNS},i18n #- '{en,description}' #- '{en,contributor_note}' as i18n from thangbinh.places where status='approved' order by created_at desc, id limit 2000`,
  );
  const locale = await getLocale();
  return rows.map((row) => localize<Place>(toPlace(row), locale, PLACE_I18N));
});
export const getPlace = cache(async (slug: string) => {
  if (!connected) return null;
  const [row] = await publicRows(
    `select ${PUBLIC_PLACE_COLUMNS},i18n from thangbinh.places where slug=$1 and status='approved'`,
    [slug],
  );
  return row ? localize<Place>(toPlace(row), await getLocale(), PLACE_I18N) : null;
});

export async function insertPendingPlace(place: NewPlace): Promise<void> {
  await sql(
    `insert into thangbinh.places(name,category,short_description,description,address_new,commune_new,commune_old,lat,lng,images,contributor_name,contributor_note,price_range,opening_hours,status)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'pending')`,
    [
      place.name,
      place.category,
      place.shortDescription,
      place.description,
      place.addressNew,
      place.communeNew,
      place.communeOld,
      place.lat,
      place.lng,
      place.images,
      place.contributorName,
      place.contributorNote,
      place.priceRange,
      place.openingHours,
    ],
  );
}

/** Chỉ ghi khi địa điểm đã được duyệt. Trả false nếu không có địa điểm đó. */
export async function insertReport(report: NewReport): Promise<boolean> {
  const saved = await sql(
    `insert into thangbinh.reports(place_id,report_type,details,reporter_contact)
     select $1::uuid,$2::text,$3::text,$4::text where exists(select 1 from thangbinh.places where id=$1::uuid and status='approved')`,
    [report.placeId, report.reportType, report.details, report.reporterContact],
  );
  return Boolean(saved.rowCount);
}

export async function findPlaceName(placeId: string): Promise<string | null> {
  if (!isUUID(placeId)) return null;
  const { rows } = await sql<{ name: string }>("select name from thangbinh.places where id=$1 and status='approved'", [
    placeId,
  ]);
  return rows[0]?.name ?? null;
}

export async function insertLocationSuggestion(placeId: string, lat: number, lng: number, accuracy: number) {
  await sql("insert into thangbinh.place_suggestions(place_id,kind,lat,lng,accuracy) values($1,'location',$2,$3,$4)", [
    placeId,
    lat,
    lng,
    accuracy,
  ]);
}

/**
 * Một câu lệnh: thêm ảnh, ghi lại lượt góp và dòng ghi nguồn trong thư viện ảnh.
 * Trả false khi địa điểm đã đủ ảnh hoặc đã có ảnh này.
 */
export async function addPlacePhoto(
  placeId: string,
  image: string,
  author: string | null,
  maxImages: number,
  defaultCredit: string,
): Promise<boolean> {
  const added = await sql(
    `with placed as (
       update thangbinh.places set images=array_append(images,$2)
       where id=$1 and cardinality(images)<$4 and not ($2=any(images)) returning id, name),
     logged as (
       insert into thangbinh.place_suggestions(place_id,kind,image,author,status)
       select id,'photo',$2,$3::text,'approved' from placed returning id)
     insert into thangbinh.content(type,key,position,data)
     select 'image', 'gop-' || logged.id, (select coalesce(max(position),0)+1 from thangbinh.content where type='image'),
            jsonb_build_object('by', coalesce($3::text,$5::text), 'image', $2::text, 'description', placed.name)
     from placed, logged returning key`,
    [placeId, image, author, maxImages, defaultCredit],
  );
  return added.rows.length > 0;
}
