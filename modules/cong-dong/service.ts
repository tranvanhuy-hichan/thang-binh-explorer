import { HOUR_MS, hasLink, readText } from "@/shared/lib/form";
import { coordinates } from "@/shared/lib/geo";
import { normalizePhone } from "@/shared/lib/phone";
import { isUploadedImage } from "@/shared/lib/upload-url";
import {
  BODY_MAX,
  BODY_MIN,
  FLOOD_HOURS,
  KEEP_DAYS,
  RIDE_AHEAD_DAYS,
  isBoardKind,
  todayInVietnam,
  type BoardKind,
  type BoardSide,
} from "./board-kinds";

export type NewPost = {
  kind: BoardKind;
  side: BoardSide | null;
  body: string;
  author: string;
  phone: string | null;
  commune: string;
  image: string | null;
  lat: number | null;
  lng: number | null;
  travelDate: string | null;
  status: "approved" | "pending";
  expiresAt: Date;
};

export type NewNote = { placeId: string; author: string; body: string };

const AUTHOR_MAX = 80;
const NOTE_MIN = 10;
const NOTE_MAX = 1500;

/** Mỗi loại tin tự hết hạn theo cách riêng để bảng tin không còn tin cũ. */
export function expiryOf(kind: BoardKind, travelDate: string, now = Date.now()): Date {
  if (kind === "ride") return new Date(travelDate + "T23:59:59+07:00");
  if (kind === "flood") return new Date(now + FLOOD_HOURS * HOUR_MS);
  return new Date(now + KEEP_DAYS * 24 * HOUR_MS);
}

function isValidTravelDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return date >= todayInVietnam() && date <= todayInVietnam(RIDE_AHEAD_DAYS);
}

/** Quy tắc nhận một tin lên bảng tin. Trả câu báo lỗi nếu tin chưa hợp lệ. */
export function checkPost(form: FormData, communes: string[]): { post: NewPost } | { error: string } {
  const kind = readText(form, "kind");
  if (!isBoardKind(kind)) return { error: "Chọn loại tin." };
  const isFlood = kind === "flood";

  const body = readText(form, "body");
  if (body.length < BODY_MIN || body.length > BODY_MAX) return { error: "Nội dung cần từ 10 đến 500 ký tự." };
  if (hasLink(body)) return { error: "Tin không được chứa đường dẫn." };

  const commune = readText(form, "commune");
  if (!communes.includes(commune)) return { error: "Chọn xã." };

  const rawPhone = readText(form, "phone");
  const phone = normalizePhone(rawPhone);
  if (rawPhone && !phone) return { error: "Số điện thoại chưa đúng." };
  if (!isFlood && !phone) return { error: "Nhập số điện thoại để bà con liên hệ." };
  if (phone && readText(form, "consent") !== "yes") return { error: "Cần đồng ý hiển thị số điện thoại." };

  let side: BoardSide | null = null;
  if (!isFlood) {
    const chosen = readText(form, "side");
    if (chosen !== "seek" && chosen !== "offer") return { error: "Chọn loại tin." };
    side = chosen;
  }

  let travelDate = "";
  if (kind === "ride") {
    travelDate = readText(form, "travel_date");
    if (!isValidTravelDate(travelDate)) return { error: "Chọn ngày đi từ hôm nay trở đi." };
  }

  let lat: number | null = null;
  let lng: number | null = null;
  if (isFlood) {
    lat = Number(readText(form, "lat"));
    lng = Number(readText(form, "lng"));
    const isPicked = readText(form, "lat") !== "" && readText(form, "lng") !== "";
    if (!isPicked || !coordinates(lat, lng)) return { error: "Chọn vị trí ngập trên bản đồ." };
  }

  const image = readText(form, "image");
  if (image && !isUploadedImage(image)) return { error: "Ảnh tải lên chưa hợp lệ." };

  return {
    post: {
      kind,
      side,
      body,
      author: readText(form, "author").slice(0, AUTHOR_MAX),
      phone: phone || null,
      commune,
      image: image || null,
      lat,
      lng,
      travelDate: travelDate || null,
      // Tin báo ngập hiện ngay vì chờ duyệt thì quá muộn; các tin khác vẫn duyệt trước.
      status: isFlood ? "approved" : "pending",
      expiresAt: expiryOf(kind, travelDate),
    },
  };
}

export function checkNote(form: FormData): { note: NewNote } | { error: string } {
  const author = readText(form, "author");
  const body = readText(form, "body");
  const placeId = readText(form, "place_id");
  const isComplete = author !== "" && placeId !== "";
  if (!isComplete || author.length > AUTHOR_MAX || body.length < NOTE_MIN || body.length > NOTE_MAX) {
    return { error: "Chọn địa điểm, nhập tên và viết chia sẻ từ 10 đến 1.500 ký tự." };
  }
  return { note: { placeId, author, body } };
}
