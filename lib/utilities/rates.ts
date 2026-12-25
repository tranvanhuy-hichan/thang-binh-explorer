import "server-only";

/** Bảng tỷ giá công khai của Vietcombank. Ngân hàng yêu cầu không gọi dày hơn 5 phút một lần. */
const URL = "https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx?b=10";
const SHOWN: [string, string][] = [
  ["USD", "Đô la Mỹ"],
  ["EUR", "Euro"],
  ["JPY", "Yên Nhật"],
  ["KRW", "Won Hàn Quốc"],
  ["AUD", "Đô la Úc"],
  ["CNY", "Nhân dân tệ"],
];

export type Rate = { code: string; name: string; buy: string; sell: string };
export type Rates = { at: Date | null; rows: Rate[] };

export async function getRates(): Promise<Rates | null> {
  try {
    const response = await fetch(URL, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const xml = await response.text();
    const rows: Rate[] = [];
    for (const [code, name] of SHOWN) {
      const line = xml.match(new RegExp(`CurrencyCode="${code}"[^>]*Buy="([^"]*)"[^>]*Sell="([^"]*)"`));
      if (line) rows.push({ code, name, buy: line[1], sell: line[2] });
    }
    if (!rows.length) return null;
    // Vietcombank ghi giờ Việt Nam theo kiểu tháng/ngày/năm.
    const stamp = xml.match(/<DateTime>([^<]+)<\/DateTime>/);
    const at = stamp ? new Date(stamp[1] + " GMT+0700") : null;
    return { at: at && !Number.isNaN(at.getTime()) ? at : null, rows };
  } catch {
    return null;
  }
}
