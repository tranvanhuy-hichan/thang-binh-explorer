import "server-only";

/* Bảng giá bán lẻ mà trang petrolimex.com.vn đang hiển thị (địa chỉ dữ liệu của chính trang đó). */
const QUERY = {
  FilterBy: {
    And: [
      { SystemID: { Equals: "6783dc1271ff449e95b74a9520964169" } },
      { RepositoryID: { Equals: "a95451e23b474fe5886bfb7cf843f53c" } },
      { RepositoryEntityID: { Equals: "3801378fe1e045b1afa10de7c5776124" } },
      { Status: { Equals: "Published" } },
    ],
  },
  SortBy: { LastModified: "Descending" },
  Pagination: { TotalRecords: -1, TotalPages: 0, PageSize: 0, PageNumber: 0 },
};
const URL_PRICES =
  "https://portals.petrolimex.com.vn/~apis/portals/cms.item/search?x-request=" +
  Buffer.from(JSON.stringify(QUERY)).toString("base64url");

export type Fuel = { name: string; english: string; zone1: number; zone2: number };
type Item = {
  Title: string;
  EnglishTitle?: string;
  Zone1Price: number;
  Zone2Price: number;
  DIsplayOrder?: number;
  LastModified: string;
};

/** Giá đổi mỗi tuần một lần nên nhớ một giờ là đủ. Trả null khi không lấy được. */
export async function getFuelPrices(): Promise<{ items: Fuel[]; at: string } | null> {
  try {
    const response = await fetch(URL_PRICES, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { Objects?: Item[] };
    const rows = (data.Objects ?? []).filter((row) => row.Zone1Price > 0);
    if (!rows.length) return null;
    const at = rows
      .map((row) => row.LastModified)
      .sort()
      .at(-1)!;
    return {
      at,
      items: rows
        .sort((a, b) => (a.DIsplayOrder ?? 0) - (b.DIsplayOrder ?? 0))
        .map((row) => ({
          name: row.Title,
          english: row.EnglishTitle || row.Title,
          zone1: row.Zone1Price,
          zone2: row.Zone2Price,
        })),
    };
  } catch {
    return null;
  }
}
