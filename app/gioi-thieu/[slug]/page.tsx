import Crumbs from "@/components/Crumbs";
import { getT } from "@/lib/i18n/server";
import { photo } from "@/lib/img";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Info } from "lucide-react";
import { initials } from "@/lib/people";
import { getPerson } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const t = await getT();
  const person = await getPerson((await params).slug);
  if (!person) return { title: t("Không tìm thấy nhân vật") };
  return {
    title: t("{name} · Thăng Bình Quê Tôi", { name: person.name }),
    description: person.summary,
  };
}

export default async function PersonPage({ params }: Props) {
  const t = await getT();
  const person = await getPerson((await params).slug);
  if (!person) notFound();

  return (
    <>
    <Crumbs path="/gioi-thieu" label={person.name} />
    <main className="document person-page">
      <div className="person-page-head">
        {person.photo ? (
          <img className="person-page-photo" src={photo(person.photo, 800)} alt={person.name} />
        ) : (
          <span className="person-avatar lg">{initials(person.name)}</span>
        )}
        <div>
          <h1>{person.name}</h1>
          <p className="person-meta">
            {person.years} · {person.role}
          </p>
        </div>
      </div>
      <p className="lead">{person.summary}</p>
      <div className="person-page-body">
        {(person.bio ?? []).map((para, i) => (
          <div key={i}>
            {para.heading && <h3 className="prose-h">{para.heading}</h3>}
            <p className="prose">{para.text}</p>
          </div>
        ))}
      </div>
      {person.gallery?.map((g) => (
        <figure className="person-fig" key={g.src}>
          <img src={photo(g.src, 1200)} alt={g.caption} loading="lazy" />
          <figcaption>{g.caption}</figcaption>
        </figure>
      ))}
      {person.photoCredit && <p className="photo-credit">{person.photoCredit}</p>}
      {person.note && (
        <p className="area-note">
          <Info size={15} /> {person.note}
        </p>
      )}
      {!!person.sources?.length && (
        <section className="form-panel sources">
          <h2>{t("Nguồn tham khảo")}</h2>
          <ul>
            {person.sources.map((s) => (
              <li key={s.title}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title} <ExternalLink size={12} />
                  </a>
                ) : (
                  s.title
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="ab-note">{t("Nếu bạn có tư liệu chính xác hơn về nhân vật này, hoặc thấy chỗ nào cần sửa,")}{" "}
        <Link className="text-link" href="/cong-dong">{t("hãy chia sẻ ở góc cộng đồng")}</Link>
        .
      </p>
    </main>
    </>
  );
}
