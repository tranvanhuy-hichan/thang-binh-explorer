import Crumbs from "@/shared/ui/Crumbs";
import { getT } from "@/shared/i18n/server";
import Image from "next/image";
import { photo } from "@/shared/lib/img";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuide } from "@/modules/cam-nang/models/guide.model";
type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
async function get({ params }: Props) {
  const { slug } = await params;
  return (await getGuide(slug)) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const g = await get(p);
  return { title: g.name, description: g.intro };
}
export default async function Article(p: Props) {
  const t = await getT();

  const g = await get(p);
  return (
    <>
      <Crumbs path="/cam-nang" label={g.name} />
      <main className="travel-shell subpage reading">
        <article>
          <p>{t("{area} · {old} cũ", { area: g.area, old: g.old })}</p>
          <h1>{g.name}</h1>
          <p>
            <b>{g.intro}</b>
          </p>
          {g.image && (
            <figure>
              <Image
                unoptimized
                priority
                sizes="100vw"
                width={960}
                height={600}
                src={photo(g.image, 1200)}
                alt={g.name}
              />
              <figcaption>
                {t("Ảnh từ")}{" "}
                {g.slug === "nam-hoi-an"
                  ? "VinWonders"
                  : t("Báo Quảng Nam, đăng trên trang Cục Du lịch Quốc gia Việt Nam")}
              </figcaption>
            </figure>
          )}
          {g.body
            .replace(/\r\n?/g, "\n")
            .split("\n")
            .filter((s) => s.trim())
            .map((s, i) => (s.startsWith("#") ? <h2 key={i}>{s.replace(/^#+\s*/, "")}</h2> : <p key={i}>{s}</p>))}
        </article>
        <h3>{t("Nguồn tham khảo")}</h3>
        <ul>
          {g.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <div className="reading-links">
          <Link href={"/kham-pha?xa=" + g.area}>{t("Khám phá {area} →", { area: g.area })}</Link>
          <Link href="/tien-ich?tab=co-quan">{t("Liên hệ cơ quan xã →")}</Link>
          <Link href="/dong-gop">{t("Góp chuyện địa phương →")}</Link>
        </div>
      </main>
    </>
  );
}
