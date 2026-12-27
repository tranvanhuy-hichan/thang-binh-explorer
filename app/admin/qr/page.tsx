import QRCode from "qrcode";
import { headers } from "next/headers";
import { sql } from "@/shared/db/db";
import { requireAdmin } from "@/modules/quan-tri/auth/require";
import PrintButton from "@/modules/quan-tri/views/print-button";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ tat_ca?: string; lang?: string }> }) {
  await requireAdmin();
  const { tat_ca, lang } = await searchParams;
  const h = await headers();
  const origin = (process.env.SITE_URL || `${h.get("x-forwarded-proto") || "http"}://${h.get("host")}`).replace(
    /\/$/,
    "",
  );
  const { rows } = await sql<{ slug: string; name: string }>(
    `select slug,name from thangbinh.places where status='approved'${tat_ca ? "" : " and category='historical'"} order by name`,
  );
  const items = await Promise.all(
    rows.map(async (r) => {
      const url = `${origin}/dia-diem/${r.slug}${lang === "en" ? "?lang=en" : ""}`;
      return { ...r, url, svg: await QRCode.toString(url, { type: "svg", margin: 1 }) };
    }),
  );
  return (
    <main className="document ad">
      <div className="adm-noprint">
        <h1>Mã QR đặt tại địa điểm</h1>
        {!process.env.SITE_URL && <p role="alert">Chưa đặt SITE_URL, đừng in bản này.</p>}
        <p className="button-row">
          <a className="outline" href={tat_ca ? "/admin/qr" : "/admin/qr?tat_ca=1"}>
            {tat_ca ? "Chỉ di tích" : "Mọi địa điểm"}
          </a>
          <a className="outline" href={`/admin/qr?${tat_ca ? "tat_ca=1&" : ""}${lang === "en" ? "" : "lang=en"}`}>
            {lang === "en" ? "Mã tiếng Việt" : "Mã mở bản tiếng Anh"}
          </a>
          <PrintButton />
        </p>
      </div>
      <div className="adm-qr">
        {items.map((it) => (
          <figure key={it.slug}>
            <div dangerouslySetInnerHTML={{ __html: it.svg }} />
            <figcaption>
              <b>{it.name}</b>
              <small>{lang === "en" ? "Scan to listen" : "Quét để nghe thuyết minh"}</small>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
