"use server";
import { isAdmin } from "@/lib/admin";
import { sql, isUUID } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { coordinates } from "@/lib/geo";
import type { PlaceCategory } from "@/types/database";
import { categories } from "@/lib/categories";
export async function moderate(f: FormData) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  const v = (k: string) => String(f.get(k) || "").trim(),
    id = v("id"),
    action = v("action");
  if (!id || !isUUID(id)) return "Thiếu hoặc sai mã bản ghi.";
  let count: number | null = 0;
  try {
    if (action === "publish_note" || action === "reject_note" || action === "hide_note") {
      const r = await sql(
        "update thangbinh.community_notes set status=$1 where id=$2 and status=$3",
        [action === "publish_note" ? "approved" : "rejected", id, action === "hide_note" ? "approved" : "pending"],
      );
      count = r.rowCount;
    } else if (action === "delete") {
      count = (await sql("delete from thangbinh.places where id=$1", [id])).rowCount;
    } else if (action === "resolved" || action === "dismissed") {
      count = (await sql("update thangbinh.reports set status=$1 where id=$2 and status='open'", [action, id])).rowCount;
    } else {
      const patch: Record<string, unknown> = {};
      let originalImages: string[] | undefined;
      if (action === "save" || action === "approve") {
        const lat = Number(v("lat")),
          lng = Number(v("lng")),
          category = v("category") as PlaceCategory;
        if (
          !coordinates(lat, lng) || !v("lat") || !v("lng") ||
          !Object.hasOwn(categories, category) ||
          !v("name") || !v("commune_new") || !v("address_new") ||
          !v("description") || !v("short_description")
        )
          return "Kiểm tra các trường bắt buộc.";
        Object.assign(patch, {
          name: v("name"), category,
          short_description: v("short_description"), description: v("description"),
          commune_new: v("commune_new"), commune_old: v("commune_old") || null,
          address_new: v("address_new"), lat, lng,
          opening_hours: v("opening_hours") || null, price_range: v("price_range") || null,
          admin_note: v("admin_note") || null,
        });
        if (f.has("images_updated")) {
          const previous = f.getAll("original_image").map(String);
          originalImages = previous;
          const images = f.getAll("image").map(String);
          const cloud = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
          const prefix = cloud ? `https://res.cloudinary.com/${cloud}/image/upload/` : "";
          if (previous.length > 3 || images.length > 3 || images.some((image) =>
            !previous.includes(image) && (!prefix || !image.startsWith(prefix) || image.length <= prefix.length || /\s/.test(image)),
          )) return "Chỉ được lưu tối đa 3 ảnh đã tải lên Cloudinary.";
          patch.images = images;
        }
      }
      if (action === "approve") Object.assign(patch, { status: "approved", approved_at: new Date() });
      else if (action === "reject") Object.assign(patch, { status: "rejected", approved_at: null, admin_note: v("admin_note") || null });
      else if (action === "hide") Object.assign(patch, { status: "pending", approved_at: null });
      else if (action !== "save") return "Thao tác không hợp lệ.";
      const old = v("original_status");
      if (old !== "approved" && old !== "pending") return "Trạng thái không hợp lệ.";
      const cols = Object.keys(patch);
      if (!cols.length) return "";
      // Tên cột lấy từ danh sách cố định ở trên, giá trị luôn qua tham số.
      const set = cols.map((c, i) => `${c}=$${i + 3}`).join(",");
      const params = [id, old, ...cols.map((c) => patch[c])];
      const imageCondition = originalImages ? ` and images=$${params.length + 1}::text[]` : "";
      if (originalImages) params.push(originalImages);
      count = (await sql(`update thangbinh.places set ${set} where id=$1 and status=$2${imageCondition}`, params)).rowCount;
    }
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra dữ liệu và kết nối.";
  }
  if (!count) return "Bản ghi đã được thay đổi. Vui lòng tải lại trang.";
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/cong-dong");
  revalidatePath("/dia-diem/[slug]", "page");
  return "";
}

const BOUNDS = { lat: [15.3, 16.2], lng: [107.9, 108.9] };
/** Sửa thông tin cơ quan và ghim (hoặc bỏ ghim) vị trí trên bản đồ. Trả về chuỗi rỗng nếu thành công. */
export async function saveOffice(f: FormData) {
  if (!(await isAdmin())) return "Phiên quản trị đã hết hạn.";
  const v = (k: string) => String(f.get(k) || "").trim(),
    key = v("key");
  if (!key || key.length > 120) return "Thiếu mã cơ quan.";
  const address = v("address"),
    phone = v("phone"),
    label = v("label"),
    about = v("about"),
    source = v("source");
  if (address.length > 200 || label.length > 200 || about.length > 500 || source.length > 500)
    return "Nội dung quá dài.";
  if (phone.length > 40 || !/^[0-9+().,\- /]*$/.test(phone))
    return "Số điện thoại chỉ gồm chữ số và các ký tự + ( ) . , - /.";
  if (source && !/^https?:\/\/\S+$/.test(source)) return "Nguồn phải là đường dẫn bắt đầu bằng http hoặc https.";
  const rawLat = v("lat"),
    rawLng = v("lng"),
    patch: Record<string, unknown> = { address, phone, label, about, source };
  if (rawLat || rawLng) {
    const lat = Number(rawLat),
      lng = Number(rawLng);
    if (!rawLat || !rawLng || !coordinates(lat, lng)) return "Cần nhập đủ vĩ độ và kinh độ hợp lệ.";
    if (lat < BOUNDS.lat[0] || lat > BOUNDS.lat[1] || lng < BOUNDS.lng[0] || lng > BOUNDS.lng[1])
      return "Tọa độ nằm ngoài khu vực Thăng Bình, vui lòng kiểm tra lại.";
    patch.lat = Math.round(lat * 1e6) / 1e6;
    patch.lng = Math.round(lng * 1e6) / 1e6;
  }
  try {
    const r = await sql(
      "update thangbinh.offices set data=(data - 'lat' - 'lng') || $2::jsonb where key=$1",
      [key, JSON.stringify(patch)],
    );
    if (!r.rowCount) return "Không tìm thấy cơ quan này.";
  } catch {
    return "Không thể lưu thay đổi. Kiểm tra kết nối.";
  }
  revalidatePath("/co-quan");
  revalidatePath("/ban-do");
  revalidatePath("/admin");
  return "";
}
