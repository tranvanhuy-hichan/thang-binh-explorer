export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "url" | "select" | "image" | "images" | "list" | "lines" | "location";
  required?: boolean;
  /** Có ô tiếng Anh đi kèm. */
  en?: boolean;
  maxLength?: number;
  rows?: number;
  min?: number;
  max?: number;
  hint?: string;
  options?: [string, string][];
  /** Select lưu giá trị dạng số. */
  numeric?: boolean;
  /** Các ô trong mỗi dòng của danh sách. */
  fields?: Field[];
  /** Tên hiển thị của một dòng trong danh sách. */
  item?: string;
  /** Không cho đổi sau khi đã tạo (vì được dùng làm mã). */
  lockOnEdit?: boolean;
  /** Ô chọn kiểu cắt ảnh: áp vào ảnh xem trước. */
  cropOf?: string;
  /** Tọa độ phải nằm trong khu vực Thăng Bình. */
  bounded?: boolean;
};
export type Section = { title: string; fields: Field[] };
export type Values = Record<string, unknown>;
export type Store =
  | { kind: "places" | "festivals" | "producers" | "guides" | "offices" }
  | { kind: "content"; type: string };
export type Resource = {
  slug: string;
  label: string;
  singular: string;
  store: Store;
  sections: Section[];
  noCreate?: boolean;
  /** Tên các ô không dùng cho riêng một mục. */
  hide?: (id: string) => string[];
  noDelete?: boolean;
  /** Ô dùng để tạo mã đường dẫn khi thêm mới. */
  keyFrom?: string;
  title: (d: Values) => string;
  sub?: (d: Values) => string;
  /** Có khai báo thì danh sách lọc được theo giá trị này. */
  group?: { all: string; of: (d: Values) => string };
  image?: (d: Values) => string | undefined;
};
