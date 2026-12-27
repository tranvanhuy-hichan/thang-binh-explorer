import { MAX_PLACE_IMAGES } from "@/modules/dia-diem/models/suggestion.rules";
import "server-only";
import {
  ADDRESS_MAX,
  NAME_MAX,
  PRICE_MAX,
  PRODUCER_MAX_IMAGES,
  PRODUCTS_MAX,
  RECHECK_DAYS,
  producerKinds,
} from "@/modules/cho-que/models/producer-kinds";
import { sql } from "@/shared/db/db";
import { categories } from "@/modules/dia-diem/models/categories";
import type { Field, Resource, Section, Values } from "./types";

const s = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const join = (...parts: unknown[]) => parts.map(s).filter(Boolean).join(" · ");
const isStale = (d: Values) =>
  d.status === "approved" && Date.now() - Date.parse(s(d.confirmed_at)) > RECHECK_DAYS * 86_400_000;
const first = (v: unknown) => (Array.isArray(v) ? s(v[0]) : s(v)) || undefined;

const t = (name: string, label: string, extra: Partial<Field> = {}): Field => ({ name, label, type: "text", ...extra });
const area = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  t(name, label, { type: "textarea", rows: 3, ...extra });
const num = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  t(name, label, { type: "number", ...extra });
const CROPS: [string, string][] = [
  ["", "Giữa ảnh"],
  ["center top", "Sát mép trên"],
  ["center 30%", "Phía trên"],
  ["center 40%", "Hơi cao"],
  ["center 55%", "Hơi thấp (ít)"],
  ["center 60%", "Hơi thấp"],
  ["center 70%", "Phía dưới"],
  ["center bottom", "Sát mép dưới"],
];
const crop = (name: string, of: string): Field => ({
  name,
  label: "Phần ảnh giữ lại khi cắt",
  type: "select",
  options: CROPS,
  cropOf: of,
});
const position = num("position", "Thứ tự hiển thị", { hint: "Số nhỏ đứng trước." });
const status: Field = {
  name: "status",
  label: "Trạng thái",
  type: "select",
  required: true,
  options: [
    ["approved", "Đăng công khai"],
    ["pending", "Ẩn / chờ duyệt"],
    ["rejected", "Từ chối"],
  ],
};
const sources: Field = {
  name: "sources",
  label: "Nguồn tham khảo",
  type: "list",
  item: "nguồn",
  fields: [t("title", "Tên nguồn", { required: true }), t("url", "Đường dẫn", { type: "url" })],
};
const location = (extra: Partial<Field> = {}): Field => ({
  name: "location",
  label: "Vị trí trên bản đồ",
  type: "location",
  bounded: true,
  ...extra,
});
const main = (fields: Field[]): Section => ({ title: "Thông tin", fields });

/** Khai báo mọi loại nội dung quản trị được. Thêm trường mới chỉ cần sửa ở đây. */
export async function resources(): Promise<Resource[]> {
  const [{ rows }, places] = await Promise.all([
    sql<{ type: string; key: string; title: string }>(
      `select type, key, data->>'title' as title from thangbinh.content where type in ('commune','service') order by type, position, key`,
    ),
    sql<{ slug: string; name: string }>(
      "select slug, name from thangbinh.places where status='approved' order by name",
    ),
  ]);
  const communes: [string, string][] = rows.filter((r) => r.type === "commune").map((r) => [r.key, r.key]);
  const services: [string, string][] = rows
    .filter((r) => r.type === "service")
    .map((r) => [r.key, `${r.title} (${r.key})`]);
  const cats: [string, string][] = Object.entries(categories).map(([k, c]) => [k, c.label]);
  const commune = (name: string, label: string, required = true): Field => ({
    name,
    label,
    type: "select",
    required,
    options: required ? communes : [["", "Không gắn xã"], ...communes],
  });
  const content = (type: string) => ({ kind: "content" as const, type });

  return [
    {
      slug: "dia-diem",
      label: "Địa điểm",
      singular: "địa điểm",
      store: { kind: "places" },
      title: (d) => s(d.name),
      sub: (d) => join(categories[d.category as keyof typeof categories]?.label, d.commune_new, d.contributor_name),
      image: (d) => first(d.images),
      sections: [
        main([
          t("name", "Tên địa điểm", { required: true, en: true, maxLength: 180 }),
          area("short_description", "Mô tả ngắn", { required: true, en: true, maxLength: 160, rows: 2 }),
          area("description", "Mô tả chi tiết", { required: true, en: true, maxLength: 10000, rows: 10 }),
          { name: "category", label: "Danh mục", type: "select", required: true, options: cats },
          status,
          num("featured", "Thứ tự nổi bật ở trang chủ", {
            min: 1,
            max: 99,
            hint: "Để trống nếu không đưa lên trang chủ.",
          }),
        ]),
        {
          title: "Địa chỉ và vị trí",
          fields: [
            commune("commune_new", "Xã"),
            t("commune_old", "Xã cũ"),
            t("address_new", "Địa chỉ", { required: true, en: true }),
            {
              name: "location_precision",
              label: "Độ chính xác của ghim",
              type: "select",
              required: true,
              options: [
                ["exact", "Đúng vị trí"],
                ["area", "Chỉ đúng khu vực"],
              ],
            },
            location({ required: true, bounded: false }),
          ],
        },
        {
          title: "Tham quan",
          fields: [t("opening_hours", "Giờ mở cửa", { en: true }), t("price_range", "Khoảng giá", { en: true })],
        },
        {
          title: "Ảnh và nguồn",
          fields: [{ name: "images", label: "Ảnh địa điểm", type: "images", max: MAX_PLACE_IMAGES }, sources],
        },
        {
          title: "Người đóng góp và ghi chú",
          fields: [
            t("contributor_name", "Người đóng góp", { maxLength: 80 }),
            area("contributor_note", "Lời người đóng góp", { en: true }),
            area("admin_note", "Ghi chú quản trị (chỉ quản trị viên thấy)"),
          ],
        },
      ],
    },
    {
      slug: "cho-que",
      label: "Chợ quê",
      singular: "hộ",
      store: { kind: "producers" },
      title: (d) => s(d.name),
      image: (d) => first(d.images),
      sub: (d) =>
        join(isStale(d) ? "Cần gọi lại" : "", d.ai_flag ? "AI: " + s(d.ai_flag) : "", d.commune, d.phone, d.products),
      sections: [
        main([
          t("name", "Tên hộ", { required: true, maxLength: NAME_MAX }),
          area("products", "Món bán", { required: true, maxLength: PRODUCTS_MAX, rows: 2 }),
          {
            name: "category",
            label: "Loại hàng",
            type: "select",
            required: true,
            options: Object.entries(producerKinds),
          },
          commune("commune", "Xã"),
          t("address", "Địa chỉ", { maxLength: ADDRESS_MAX }),
          t("phone", "Số điện thoại", { required: true, maxLength: 20 }),
          t("price", "Giá tham khảo", { maxLength: PRICE_MAX }),
          { name: "images", label: "Ảnh", type: "images", max: PRODUCER_MAX_IMAGES },
        ]),
        {
          title: "Kiểm duyệt",
          fields: [
            status,
            {
              name: "verified",
              label: "Đã xác minh",
              type: "select",
              required: true,
              options: [
                ["false", "Chưa"],
                ["true", "Đã gọi hoặc đến nơi"],
              ],
              hint: "Lưu khi đang chọn đã xác minh sẽ tính lại hạn gọi 6 tháng.",
            },
          ],
        },
      ],
    },
    {
      slug: "le-hoi",
      label: "Lễ hội",
      singular: "lễ hội",
      store: { kind: "festivals" },
      title: (d) => s(d.name),
      sub: (d) => join(d.short_when || d.when_text, d.commune_new),
      image: (d) => first(d.images),
      sections: [
        main([
          t("name", "Tên lễ hội", { required: true, en: true, maxLength: 180 }),
          area("summary", "Tóm tắt", { required: true, en: true, maxLength: 300, rows: 2 }),
          area("description", "Mô tả", {
            required: true,
            en: true,
            rows: 10,
            hint: "Cách đoạn bằng một dòng trống; tiêu đề mục bắt đầu bằng ##.",
          }),
          t("when_text", "Thời gian (câu đầy đủ)", { required: true, en: true }),
          t("short_when", "Thời gian (ghi ngắn trên thẻ)", { en: true }),
          t("location_text", "Nơi tổ chức", { required: true, en: true }),
          t("heritage", "Di sản", { en: true }),
          commune("commune_new", "Xã", false),
          status,
        ]),
        {
          title: "Ngày tổ chức để đếm ngược",
          fields: [
            {
              name: "event_calendar",
              label: "Lịch",
              type: "select",
              options: [
                ["", "Chưa xác định"],
                ["lunar", "Âm lịch"],
                ["solar", "Dương lịch"],
              ],
            },
            num("event_day", "Ngày", { min: 1, max: 31 }),
            num("event_month", "Tháng", { min: 1, max: 12 }),
            num("event_days", "Kéo dài (ngày)", { min: 1, max: 60 }),
            num("event_every", "Mấy năm một lần", { min: 1, max: 10 }),
            num("event_base_year", "Một năm đã tổ chức", {
              min: 1900,
              max: 2200,
              hint: "Cần khi không tổ chức hằng năm.",
            }),
          ],
        },
        {
          title: "Ảnh, vị trí và nguồn",
          fields: [
            { name: "images", label: "Ảnh lễ hội", type: "images", max: 3 },
            crop("image_position", "images"),
            location(),
            sources,
          ],
        },
      ],
    },
    {
      slug: "ghim-ban-do",
      label: "Ghim trên bản đồ",
      singular: "ghim",
      store: content("marker"),
      keyFrom: "name",
      title: (d) => s(d.name),
      sub: (d) => join(d.lat, d.lng),
      sections: [
        main([
          t("name", "Tên hiện trên bản đồ", { required: true, en: true, maxLength: 80 }),
          position,
          location({ required: true, bounded: false }),
          {
            name: "view",
            label: "Hiện khi nào",
            type: "select",
            options: [
              ["", "Chỉ khi phóng gần"],
              ["always", "Luôn hiện"],
            ],
          },
        ]),
      ],
    },
    {
      slug: "cam-nang",
      label: "Cẩm nang",
      singular: "bài viết",
      store: { kind: "guides" },
      keyFrom: "name",
      title: (d) => s(d.name),
      sub: (d) => join(d.area, d.old),
      image: (d) => first(d.image),
      sections: [
        main([
          t("name", "Tên bài", { required: true, en: true }),
          commune("area", "Xã"),
          t("old", "Tên xã cũ", { en: true }),
          { name: "cat", label: "Chủ đề", type: "select", required: true, options: cats },
          position,
          area("intro", "Lời dẫn", { required: true, en: true, rows: 2 }),
          area("body", "Nội dung", {
            required: true,
            en: true,
            rows: 18,
            hint: "Cách đoạn bằng một dòng trống; tiêu đề mục bắt đầu bằng ##.",
          }),
          { name: "image", label: "Ảnh bài viết", type: "image" },
          {
            name: "links",
            label: "Liên kết nguồn",
            type: "list",
            item: "liên kết",
            fields: [
              t("label", "Tên", { required: true, en: true }),
              t("url", "Đường dẫn", { type: "url", required: true }),
            ],
          },
        ]),
      ],
    },
    {
      slug: "lich-trinh",
      label: "Lịch trình",
      singular: "lịch trình",
      store: content("itinerary"),
      keyFrom: "name",
      title: (d) => s(d.name),
      sub: (d) => join(d.duration, `${(d.stops as unknown[] | undefined)?.length ?? 0} điểm dừng`),
      image: (d) => first(d.image),
      sections: [
        main([
          t("name", "Tên lịch trình", { required: true, en: true }),
          t("duration", "Thời lượng", { required: true, en: true }),
          position,
          area("intro", "Giới thiệu", { required: true, en: true }),
          { name: "image", label: "Ảnh bìa", type: "image", required: true },
          {
            name: "stops",
            label: "Các điểm dừng",
            type: "list",
            item: "điểm dừng",
            fields: [
              {
                name: "place",
                label: "Địa điểm",
                type: "select",
                required: true,
                options: places.rows.map((p): [string, string] => [p.slug, p.name]),
              },
              t("time", "Khung giờ", { en: true }),
              area("note", "Gợi ý", { en: true, rows: 2 }),
            ],
          },
        ]),
      ],
    },
    {
      slug: "danh-nhan",
      label: "Danh nhân",
      singular: "nhân vật",
      store: content("person"),
      keyFrom: "name",
      title: (d) => s(d.name),
      sub: (d) => join(d.years, d.role),
      image: (d) => first(d.photo),
      sections: [
        main([
          t("name", "Họ tên", { required: true, en: true }),
          t("years", "Năm sinh – mất", { en: true }),
          position,
          t("role", "Vai trò", { required: true, en: true }),
          area("summary", "Tóm tắt", { required: true, en: true }),
          {
            name: "bio",
            label: "Tiểu sử",
            type: "list",
            item: "đoạn",
            fields: [
              t("heading", "Tiêu đề đoạn", { en: true }),
              area("text", "Nội dung", { required: true, en: true, rows: 6 }),
            ],
          },
        ]),
        {
          title: "Ảnh và nguồn",
          fields: [
            { name: "photo", label: "Ảnh chân dung", type: "image" },
            area("photoCredit", "Ghi công ảnh", { en: true, rows: 2 }),
            area("note", "Ghi chú", { en: true, rows: 2 }),
            {
              name: "gallery",
              label: "Ảnh tư liệu",
              type: "list",
              item: "ảnh",
              fields: [
                { name: "src", label: "Ảnh", type: "image", required: true },
                t("caption", "Chú thích", { en: true }),
              ],
            },
            sources,
          ],
        },
      ],
    },
    {
      slug: "cau-do",
      label: "Câu đố",
      singular: "câu đố",
      store: content("quiz"),
      keyFrom: "q",
      title: (d) => s(d.q),
      sub: (d) => s((d.options as string[] | undefined)?.[Number(d.answer)]),
      sections: [
        main([
          area("q", "Câu hỏi", { required: true, en: true, rows: 2 }),
          {
            name: "options",
            label: "Các đáp án (mỗi dòng một đáp án)",
            type: "lines",
            required: true,
            en: true,
            rows: 4,
          },
          {
            name: "answer",
            label: "Đáp án đúng",
            type: "select",
            numeric: true,
            required: true,
            options: [0, 1, 2, 3, 4, 5].map((i): [string, string] => [String(i), `Dòng ${i + 1}`]),
          },
          position,
          area("note", "Giải thích sau khi trả lời", { en: true }),
        ]),
      ],
    },
    {
      slug: "con-so",
      label: "Con số",
      singular: "con số",
      store: content("fact"),
      keyFrom: "desc",
      title: (d) => `${s(d.prefix)}${s(d.n)}${s(d.unit)}`,
      sub: (d) => s(d.desc),
      sections: [
        main([
          num("n", "Số", { required: true }),
          t("prefix", "Ký hiệu đứng trước"),
          t("unit", "Đơn vị đứng sau", { en: true }),
          t("desc", "Mô tả", { required: true, en: true }),
          position,
        ]),
      ],
    },
    {
      slug: "moc-lich-su",
      label: "Mốc lịch sử",
      singular: "mốc",
      store: content("timeline"),
      keyFrom: "year",
      title: (d) => s(d.year),
      sub: (d) => s(d.text),
      sections: [
        main([
          t("year", "Năm / thời kỳ", { required: true, en: true }),
          position,
          area("text", "Sự kiện", { required: true, en: true }),
        ]),
      ],
    },
    {
      slug: "van-hoa",
      label: "Văn hóa",
      singular: "mục văn hóa",
      store: content("culture"),
      keyFrom: "title",
      title: (d) => s(d.title),
      sub: (d) => s(d.text),
      image: (d) => first(d.image),
      sections: [
        main([
          t("title", "Tên", { required: true, en: true }),
          position,
          area("text", "Mô tả", { required: true, en: true }),
          { name: "image", label: "Ảnh", type: "image", required: true },
        ]),
      ],
    },
    {
      slug: "xa",
      label: "Xã",
      singular: "xã",
      store: content("commune"),
      keyFrom: "name",
      title: (d) => s(d.name),
      sub: (d) => join(d.old, `${s(d.area)} km²`),
      image: (d) => first(d.image),
      sections: [
        main([
          t("name", "Tên xã", { required: true, lockOnEdit: true, maxLength: 80 }),
          position,
          t("old", "Các xã cũ đã sáp nhập", { required: true, hint: "Cách nhau bằng dấu phẩy." }),
          t("area", "Diện tích (km²)"),
          num("pop", "Dân số", { min: 0 }),
          area("tagline", "Câu giới thiệu ngắn", { en: true, rows: 2 }),
          area("intro", "Giới thiệu", { required: true, en: true, rows: 5 }),
          { name: "image", label: "Ảnh", type: "image" },
        ]),
      ],
    },
    {
      slug: "co-quan",
      label: "Cơ quan",
      singular: "cơ quan",
      store: { kind: "offices" },
      title: (d) => join(d.title, d.name),
      sub: (d) => join(d.address || "Chưa có địa chỉ", d.phone || d.via, d.lat ? "Đã ghim" : "Chưa ghim"),
      group: { all: "Mọi xã", of: (d) => s(d.name) },
      sections: [
        main([
          { name: "code", label: "Loại cơ quan", type: "select", required: true, options: services },
          commune("name", "Xã"),
          t("title", "Tên cơ quan", { required: true, en: true }),
          t("old", "Các xã cũ", { en: true }),
          position,
          area("about", "Phụ trách việc gì", { en: true, maxLength: 500 }),
        ]),
        {
          title: "Liên hệ",
          fields: [
            t("address", "Địa chỉ", { en: true, maxLength: 200 }),
            t("phone", "Số điện thoại", { maxLength: 40 }),
            t("label", "Mô tả đầu mối", { en: true, maxLength: 200 }),
            t("via", "Kênh liên hệ khác", { en: true, maxLength: 200 }),
            t("source", "Nguồn thông tin", { type: "url", maxLength: 500 }),
            location(),
          ],
        },
      ],
    },
    {
      slug: "loai-co-quan",
      label: "Loại cơ quan",
      singular: "loại cơ quan",
      store: content("service"),
      keyFrom: "code",
      title: (d) => s(d.title),
      sub: (d) => join(d.code, d.about),
      sections: [
        main([
          t("code", "Mã (ví dụ: UBND)", { required: true, lockOnEdit: true, maxLength: 20 }),
          position,
          t("title", "Tên loại", { required: true, en: true }),
          area("about", "Phụ trách việc gì", { required: true, en: true }),
        ]),
      ],
    },
    {
      slug: "anh-trang",
      label: "Ảnh đầu trang",
      singular: "ảnh",
      store: content("banner"),
      noCreate: true,
      noDelete: true,
      title: (d) => s(d.name),
      sub: (d) => s(d.url),
      image: (d) => first(d.image),
      hide: (id) => (id === "help-source" ? ["image", "crop"] : ["url"]),
      sections: [
        main([
          { name: "image", label: "Ảnh", type: "image" },
          crop("crop", "image"),
          t("url", "Đường dẫn trang hướng dẫn", { type: "url" }),
        ]),
      ],
    },
    {
      slug: "doan-van",
      label: "Đoạn văn",
      singular: "đoạn văn",
      store: content("text"),
      noCreate: true,
      noDelete: true,
      title: (d) => s(d.name),
      sub: (d) => s(d.value),
      sections: [main([area("value", "Nội dung", { required: true, en: true, rows: 8 })])],
    },
    {
      slug: "thu-vien-anh",
      label: "Thư viện ảnh",
      singular: "ảnh",
      store: content("image"),
      keyFrom: "description",
      title: (d) => s(d.description) || s(d.image).split("/").pop()!,
      sub: (d) => s(d.by) || "Chưa ghi công",
      image: (d) => first(d.image),
      sections: [
        main([
          { name: "image", label: "Ảnh", type: "image", required: true },
          area("description", "Mô tả ảnh", { en: true, rows: 2 }),
          t("by", "Tác giả / giấy phép"),
          t("url", "Trang gốc của ảnh", { type: "url" }),
        ]),
      ],
    },
  ];
}

export const fieldsOf = (r: Resource) => r.sections.flatMap((x) => x.fields);
export async function findResource(slug: string) {
  return (await resources()).find((r) => r.slug === slug);
}
export type { Values };
