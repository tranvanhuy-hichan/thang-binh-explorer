import Crumbs from "@/shared/ui/Crumbs";
import { getT, getLocale } from "@/shared/i18n/server";
import HeroImg from "@/shared/ui/HeroImg";
import { photo } from "@/shared/lib/img";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CountUp from "@/modules/gioi-thieu/components/CountUp";
import PeopleGrid from "@/modules/gioi-thieu/components/PeopleGrid";
import { SITE_URL } from "@/shared/lib/site-url";
import ThangBinhQuiz from "@/modules/gioi-thieu/components/ThangBinhQuiz";
import {
  getPerson,
  getSite,
  listCulture,
  listFacts,
  listPeople,
  listQuiz,
  listTimeline,
} from "@/shared/content/content";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ nguoi?: string }> }) {
  const t = await getT();
  const slug = (await searchParams).nguoi;
  const person = slug ? await getPerson(slug) : undefined;
  if (person) {
    return {
      title: t("{name} · Thăng Bình Quê Tôi", { name: person.name }),
      description: person.summary,
      alternates: { canonical: `${SITE_URL}/gioi-thieu/${person.slug}` },
    };
  }
  return {
    title: t("Giới thiệu Thăng Bình · Thăng Bình Quê Tôi"),
    description: t("Thăng Bình, Quảng Nam: vị trí, lịch sử hình thành và phát triển, văn hóa và sáu xã sau năm 2025."),
  };
}
export default async function About() {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const [site, people, quiz, facts, timeline, culture] = await Promise.all([
    getSite(),
    listPeople(),
    listQuiz(),
    listFacts(),
    listTimeline(),
    listCulture(),
  ]);
  const communes = site.communes;
  return (
    <>
      <Crumbs path="/gioi-thieu" />
      <main className="ab">
        <section className="ab-hero">
          <HeroImg
            src={site.banners.about?.image}
            position={site.banners.about?.crop}
            alt={t("Sông Trường Giang, Thăng Bình")}
          />
          <div className="ab-hero-copy">
            <p className="sb-eyebrow">{t("Giới thiệu")}</p>
            <h1>{t("Thăng Bình, vùng đất ven biển xứ Quảng")}</h1>
            <p>{t(site.texts["about-lead"] ?? "")}</p>
          </div>
        </section>
        <section className="ab-facts" data-reveal data-stagger>
          {facts.map((f) => (
            <div key={f.desc}>
              <b>
                <CountUp to={f.n} prefix={f.prefix} suffix={t(f.unit)} />
              </b>
              <span>{t(f.desc)}</span>
            </div>
          ))}
        </section>
        <section className="ab-sec ab-band" data-reveal>
          <h2>{t("Quá trình hình thành và phát triển")}</h2>
          <ol className="ab-line">
            {timeline.map(({ year: y, text }, i) => (
              <li key={y} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
                <time>{t(y)}</time>
                <p>{t(text)}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="ab-sec" data-reveal>
          <h2>{t("Thiên nhiên và đời sống")}</h2>
          <div className="ab-two">
            <p>{t(site.texts["about-climate"] ?? "")}</p>
            <p>{t(site.texts["about-transport"] ?? "")}</p>
          </div>
        </section>
        <section className="ab-sec" data-reveal>
          <h2>{t("Văn hóa và di tích")}</h2>
          <div className="ab-cards" data-stagger data-reveal>
            {culture.map(({ title, text: d, image: img }, i) => (
              <article key={title} style={{ "--i": i } as React.CSSProperties}>
                <img src={photo(img, 640)} alt="" loading="lazy" />
                <h3>{t(title)}</h3>
                <p>{t(d)}</p>
              </article>
            ))}
          </div>
          <p className="ab-note">{t(site.texts["about-culture-note"] ?? "")}</p>
        </section>
        <section className="ab-sec ab-band" data-reveal>
          <h2>{t("Sáu xã sau năm 2025")}</h2>
          <p className="ab-lead">{t(site.texts["about-communes"] ?? "")}</p>
          <div className="ab-table" role="table" data-stagger data-reveal>
            {communes.map((c, i) => (
              <Link
                style={{ "--i": i } as React.CSSProperties}
                key={c.name}
                href={"/kham-pha?xa=" + encodeURIComponent(c.name)}
                role="row"
              >
                <b>{t("Xã {name}", { name: c.name })}</b>
                <span>
                  {t("Gồm {old}", { old: c.old })}
                  <small>
                    {t("{area} km² · {v} người (2025)", {
                      area: c.area,
                      v: new Intl.NumberFormat(locale === "en" ? "en-GB" : "vi-VN").format(c.pop),
                    })}
                  </small>
                </span>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </section>
        <section className="ab-sec ab-patriots" data-reveal>
          <h2>{t("Người con Thăng Bình")}</h2>
          <p className="ab-lead">{t(site.texts["about-people"] ?? "")}</p>
          <PeopleGrid people={people} />
          <p className="ab-note">
            {t("Thông tin tổng hợp từ Wikipedia và các nguồn mở, có thể chưa đầy đủ hoặc còn thiếu chính xác.")}
          </p>
        </section>
        <section className="ab-sec" data-reveal>
          <ThangBinhQuiz questions={quiz} />
        </section>
        <section className="ab-sec ab-src">
          <h2>{t("Nguồn và lưu ý")}</h2>
          <p>
            {t("Nội dung tổng hợp từ")}{" "}
            <a
              href="https://vi.wikipedia.org/wiki/Th%C4%83ng_B%C3%ACnh_(huy%E1%BB%87n)"
              target="_blank"
              rel="noreferrer"
            >
              {t("bài “Thăng Bình (huyện)” trên Wikipedia")}
            </a>{" "}
            {t("và bài")}{" "}
            <a
              href="https://thuvienphapluat.vn/hoi-dap-phap-luat/huyen-thang-binh-tinh-quang-nam-doi-thanh-gi-sau-sap-nhap-don-vi-hanh-chinh-2025-138066945.html"
              target="_blank"
              rel="noreferrer"
            >
              {t("về việc sắp xếp đơn vị hành chính năm 2025")}
            </a>{" "}
            {t(
              "trên thuvienphapluat.vn. Số liệu diện tích và dân số là của huyện cũ. Tiểu sử Nguyễn Văn Trương tham khảo bài viết “Nguyễn Văn Trương – Đệ nhất Ngũ hổ tướng” của tác giả Lê Thí, đăng trên Báo Quảng Nam (22/10/2016).",
            )}
          </p>
          <p>
            {t("Đây là bản tổng hợp từ nguồn mở, chưa đối chiếu với tư liệu của địa phương như")}{" "}
            <i>{t("Địa chí Quảng Nam")}</i>{" "}
            {t("hay tài liệu của chính quyền xã. Nếu bạn có tư liệu chính xác hơn, hoặc thấy chỗ nào cần sửa,")}{" "}
            <Link className="text-link" href="/cong-dong">
              {t("hãy chia sẻ ở góc cộng đồng")}
            </Link>
            .
          </p>
        </section>
      </main>
    </>
  );
}
