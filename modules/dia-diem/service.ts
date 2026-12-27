import { oldCommunesOf, type Commune } from "@/shared/content/communes";
import { readText } from "@/shared/lib/form";
import { coordinates } from "@/shared/lib/geo";
import { isUploadedImage } from "@/shared/lib/upload-url";
import type { PlaceCategory, Report } from "@/shared/types/database";
import { categories } from "./categories";

export type NewPlace = {
  name: string;
  category: PlaceCategory;
  shortDescription: string;
  description: string;
  addressNew: string;
  communeNew: string;
  communeOld: string | null;
  lat: number;
  lng: number;
  images: string[];
  contributorName: string;
  contributorNote: string | null;
  priceRange: string | null;
  openingHours: string | null;
};

export type NewReport = {
  placeId: string;
  reportType: Report["report_type"];
  details: string;
  reporterContact: string | null;
};

const LIMITS = {
  name: 180,
  shortDescription: 160,
  description: 10000,
  images: 3,
  author: 80,
  details: 4000,
  contact: 200,
};
const REPORT_TYPES: string[] = ["closed", "wrong_address", "wrong_info", "spam"];
const FIXED_HOURS = ["Cả ngày", "Liên hệ trước"];
const HOUR_RANGE = /^([01]\d|2[0-3]):[0-5]\d – ([01]\d|2[0-3]):[0-5]\d$/;

function isValidOpeningHours(value: string): boolean {
  return value === "" || FIXED_HOURS.includes(value) || HOUR_RANGE.test(value);
}

/** Quy tắc nhận một địa điểm người dân đóng góp. */
export function checkPlace(form: FormData, communes: Commune[]): { place: NewPlace } | { error: string } {
  const invalid = { error: "Kiểm tra thông tin bắt buộc và tọa độ." };

  const name = readText(form, "name");
  const category = readText(form, "category") as PlaceCategory;
  const shortDescription = readText(form, "short_description");
  const description = readText(form, "description");
  if (!name || name.length > LIMITS.name) return invalid;
  if (!Object.hasOwn(categories, category)) return invalid;
  if (!shortDescription || shortDescription.length > LIMITS.shortDescription) return invalid;
  if (!description || description.length > LIMITS.description) return invalid;

  const addressNew = readText(form, "address_new");
  const communeNew = readText(form, "commune_new");
  const communeOld = readText(form, "commune_old");
  if (!addressNew || !communes.some((commune) => commune.name === communeNew)) return invalid;
  if (communeOld && !oldCommunesOf(communes, communeNew).includes(communeOld)) return invalid;

  const openingHours = readText(form, "opening_hours");
  if (!isValidOpeningHours(openingHours)) return invalid;

  const rawLat = readText(form, "lat");
  const rawLng = readText(form, "lng");
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!rawLat || !rawLng || !coordinates(lat, lng)) return invalid;

  const images = form.getAll("image").map(String);
  if (images.length > LIMITS.images || !images.every(isUploadedImage)) return { error: "Ảnh tải lên chưa hợp lệ." };

  return {
    place: {
      name,
      category,
      shortDescription,
      description,
      addressNew,
      communeNew,
      communeOld: communeOld || null,
      lat,
      lng,
      images,
      contributorName: (readText(form, "contributor_name") || "Người con Thăng Bình").slice(0, LIMITS.author),
      contributorNote: readText(form, "contributor_note") || null,
      priceRange: readText(form, "price_range") || null,
      openingHours: openingHours || null,
    },
  };
}

export function checkReport(form: FormData): { report: NewReport } | { error: string } {
  const placeId = readText(form, "place_id");
  const details = readText(form, "details");
  const reportType = readText(form, "report_type");
  if (!REPORT_TYPES.includes(reportType) || !details || details.length > LIMITS.details) {
    return { error: "Vui lòng chọn lý do và mô tả sai sót." };
  }
  return {
    report: {
      placeId,
      reportType: reportType as Report["report_type"],
      details,
      reporterContact: readText(form, "reporter_contact").slice(0, LIMITS.contact) || null,
    },
  };
}
