import { hasLink, readText } from "@/shared/lib/form";
import { normalizePhone } from "@/shared/lib/phone";
import { isUploadedImage } from "@/shared/lib/upload-url";
import {
  ADDRESS_MAX,
  NAME_MAX,
  PRICE_MAX,
  PRODUCER_MAX_IMAGES,
  PRODUCTS_MAX,
  isProducerKind,
  type ProducerKind,
} from "./producer-kinds";

export type NewProducer = {
  name: string;
  products: string;
  category: ProducerKind;
  commune: string;
  address: string | null;
  phone: string;
  price: string | null;
  images: string[];
};

/** Quy tắc nhận một hộ vào danh bạ. Trả câu báo lỗi nếu hồ sơ chưa hợp lệ. */
export function checkProducer(form: FormData, communes: string[]): { producer: NewProducer } | { error: string } {
  const name = readText(form, "name");
  const products = readText(form, "products");
  const address = readText(form, "address");
  const price = readText(form, "price");
  if (!name || name.length > NAME_MAX) return { error: "Nhập tên hộ." };
  if (!products || products.length > PRODUCTS_MAX) return { error: "Ghi món bạn bán." };
  if (address.length > ADDRESS_MAX || price.length > PRICE_MAX) return { error: "Nội dung quá dài." };
  if (hasLink([name, products, address, price].join(" "))) return { error: "Tin không được chứa đường dẫn." };

  const category = readText(form, "category");
  if (!isProducerKind(category)) return { error: "Chọn loại hàng." };
  const commune = readText(form, "commune");
  if (!communes.includes(commune)) return { error: "Chọn xã." };

  const phone = normalizePhone(readText(form, "phone"));
  if (!phone) return { error: "Số điện thoại chưa đúng." };
  if (readText(form, "consent") !== "yes") return { error: "Cần đồng ý hiển thị số điện thoại." };

  const images = form.getAll("image").map(String).filter(Boolean);
  if (images.length > PRODUCER_MAX_IMAGES || !images.every(isUploadedImage))
    return { error: "Ảnh tải lên chưa hợp lệ." };

  return {
    producer: { name, products, category, commune, address: address || null, phone, price: price || null, images },
  };
}
