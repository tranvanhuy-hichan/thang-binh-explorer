/** Phần dùng chung cho cả máy chủ và trình duyệt: không nhập thư viện chỉ chạy ở máy chủ. */
export const producerKinds = {
  "dac-san": "Đặc sản",
  "nong-san": "Nông sản",
  "thuy-san": "Thủy hải sản",
  "thu-cong": "Đồ thủ công",
} as const;
export type ProducerKind = keyof typeof producerKinds;
export const PRODUCER_PAGE_SIZE = 12;
export const PRODUCER_MAX_IMAGES = 3;
export const NAME_MAX = 120;
export const PRODUCTS_MAX = 300;
export const ADDRESS_MAX = 200;
export const PRICE_MAX = 100;
/** Quá số ngày này chưa gọi xác nhận lại thì danh sách quản trị nhắc. */
export const RECHECK_DAYS = 180;
export function isProducerKind(value: string): value is ProducerKind {
  return Object.hasOwn(producerKinds, value);
}
