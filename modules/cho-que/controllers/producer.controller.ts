"use server";
import { after } from "next/server";
import { sql } from "@/shared/db/db";
import { connected } from "@/shared/db/config";
import { listCommunes } from "@/shared/content/content.model";
import { clientIp, limited } from "@/shared/lib/rate";
import { notify } from "@/shared/lib/notify";
import { reviewPost } from "@/shared/lib/ai-review";
import { getT } from "@/shared/i18n/server";
import { normalizePhone } from "@/shared/lib/phone";
import { isUploadedImage } from "@/shared/lib/upload-url";
import {
  ADDRESS_MAX,
  NAME_MAX,
  PRICE_MAX,
  PRODUCER_MAX_IMAGES,
  PRODUCTS_MAX,
  isProducerKind,
} from "@/modules/cho-que/models/producer-kinds";
import type { Result } from "@/modules/dia-diem/controllers/place.controller";

const HOUR = 60 * 60_000;
const value = (form: FormData, key: string) => String(form.get(key) || "").trim();
const fail = (message: string): Result => ({ ok: false, message });

export async function submitProducer(form: FormData): Promise<Result> {
  const t = await getT();
  if (value(form, "website_url")) return { ok: true, message: "" };
  if (!connected) return fail(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận tin."));

  const name = value(form, "name");
  const products = value(form, "products");
  const address = value(form, "address");
  const price = value(form, "price");
  if (!name || name.length > NAME_MAX) return fail(t("Nhập tên hộ."));
  if (!products || products.length > PRODUCTS_MAX) return fail(t("Ghi món bạn bán."));
  if (address.length > ADDRESS_MAX || price.length > PRICE_MAX) return fail(t("Nội dung quá dài."));
  if (/https?:|www\./i.test([name, products, address, price].join(" ")))
    return fail(t("Tin không được chứa đường dẫn."));

  const category = value(form, "category");
  if (!isProducerKind(category)) return fail(t("Chọn loại hàng."));
  const commune = value(form, "commune");
  const communes = await listCommunes();
  if (!communes.some((c) => c.name === commune)) return fail(t("Chọn xã."));

  const phone = normalizePhone(value(form, "phone"));
  if (!phone) return fail(t("Số điện thoại chưa đúng."));
  if (value(form, "consent") !== "yes") return fail(t("Cần đồng ý hiển thị số điện thoại."));

  const images = form.getAll("image").map(String).filter(Boolean);
  if (images.length > PRODUCER_MAX_IMAGES || !images.every(isUploadedImage)) return fail(t("Ảnh tải lên chưa hợp lệ."));

  if (limited("producer:" + (await clientIp()), 3, HOUR))
    return fail(t("Bạn gửi quá nhiều tin. Vui lòng thử lại sau."));

  let id = "";
  try {
    const saved = await sql<{ id: string }>(
      `insert into thangbinh.producers(name,products,category,commune,address,phone,price,images)
       values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
      [name, products, category, commune, address || null, phone, price || null, images],
    );
    id = saved.rows[0].id;
  } catch (error) {
    if ((error as { code?: string }).code === "23505") return fail(t("Số điện thoại này đã đăng ký một hộ."));
    console.warn("submitProducer", error);
    return fail(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("🧺 Chợ quê chờ duyệt · " + commune + "\n" + name + ": " + products));
  after(() => reviewPost("producers", id, name + "\n" + products));
  return { ok: true, message: "" };
}
