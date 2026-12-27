import "server-only";
import { connected } from "@/shared/db/config";
import { sql } from "@/shared/db/db";
import { normalize } from "@/shared/lib/geo";
import { PRODUCER_PAGE_SIZE, type ProducerKind } from "./producer-kinds";
import type { NewProducer } from "./service";

export type Producer = {
  id: string;
  name: string;
  products: string;
  category: ProducerKind;
  commune: string;
  address: string | null;
  phone: string;
  price: string | null;
  images: string[];
  verified: boolean;
};
export type ProducerFilter = { q: string; commune: string; category: ProducerKind | null; page: number };

const COLUMNS = "id,name,products,category,commune,address,phone,price,images,verified";
/** Chữ để tìm không dấu: thường hoá và bỏ dấu giống hàm normalize() phía ứng dụng. */
const SEARCH_TEXT = `regexp_replace(translate(lower(normalize(name||' '||products||' '||coalesce(address,''),NFD)),'đ','d') collate "C", U&'[\\0300-\\036f]','','g')`;
const WHERE = `status='approved'
  and ($1::text = '' or commune = $1)
  and ($2::text is null or category = $2)
  and ($3::text = '' or ${SEARCH_TEXT} like '%' || $3 || '%')`;

export async function listProducers(filter: ProducerFilter): Promise<{ items: Producer[]; total: number }> {
  if (!connected) return { items: [], total: 0 };
  // % và _ là ký tự đại diện của LIKE nên phải thoát.
  const term = normalize(filter.q).replace(/[\\%_]/g, "\\$&");
  const params = [filter.commune, filter.category, term];
  // Lỗi kết nối để trang lỗi xử lý, không hiện danh sách rỗng gây hiểu lầm.
  const count = await sql<{ total: number }>(
    `select count(*)::int as total from thangbinh.producers where ${WHERE}`,
    params,
  );
  const rows = await sql<Producer>(
    `select ${COLUMNS} from thangbinh.producers where ${WHERE}
     order by verified desc, created_at desc, id limit $4 offset $5`,
    [...params, PRODUCER_PAGE_SIZE, (filter.page - 1) * PRODUCER_PAGE_SIZE],
  );
  return { items: rows.rows, total: count.rows[0].total };
}

/** Hộ mới vào hàng chờ duyệt. Trả mã bản ghi; trùng số điện thoại thì cơ sở dữ liệu báo lỗi 23505. */
export async function insertProducer(producer: NewProducer): Promise<string> {
  const saved = await sql<{ id: string }>(
    `insert into thangbinh.producers(name,products,category,commune,address,phone,price,images)
     values($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [
      producer.name,
      producer.products,
      producer.category,
      producer.commune,
      producer.address,
      producer.phone,
      producer.price,
      producer.images,
    ],
  );
  return saved.rows[0].id;
}
