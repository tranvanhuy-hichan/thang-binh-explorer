"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ExternalLink, Info, X } from "lucide-react";
import { useT } from "@/shared/i18n/client";
import { photo } from "@/shared/lib/img";
import { initials, type Person } from "@/modules/gioi-thieu/models/people";

export default function PersonDialog({
  person,
  closeLabel,
  onClose,
}: {
  person: Person;
  closeLabel: string;
  onClose: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  // Ảnh đại diện đã hiện ở cột trái nên không lặp lại trong phần ảnh.
  const extraImages = (person.gallery ?? []).filter((g) => g.src !== person.photo);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="pd"
      aria-labelledby="pd-name"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Bấm ra nền mờ: sự kiện trỏ thẳng vào chính thẻ dialog.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pd-box">
        <button type="button" className="pd-close" onClick={onClose} aria-label={closeLabel}>
          <X size={18} />
        </button>
        <aside className="pd-side">
          {person.photo ? (
            <img className="pd-photo" src={photo(person.photo, 800)} alt={person.name} />
          ) : (
            <span className="person-avatar lg">{initials(person.name)}</span>
          )}
          <h2 id="pd-name">{person.name}</h2>
          <p className="person-meta">
            {person.years} · {person.role}
          </p>
          {person.photoCredit && <p className="photo-credit">{person.photoCredit}</p>}
        </aside>
        <div className="pd-main" tabIndex={0}>
          <p className="pd-lead">{person.summary}</p>
          <div className="person-page-body">
            {(person.bio ?? []).map((para, i) => (
              <div key={i}>
                {para.heading && <h3 className="prose-h">{para.heading}</h3>}
                <p className="prose">{para.text}</p>
              </div>
            ))}
          </div>
          {extraImages.map((g) => (
            <figure className="person-fig" key={g.src}>
              <img src={photo(g.src, 1200)} alt={g.caption} loading="lazy" />
              <figcaption>{g.caption}</figcaption>
            </figure>
          ))}
          {person.note && (
            <p className="area-note">
              <Info size={15} /> {person.note}
            </p>
          )}
          {!!person.sources?.length && (
            <section className="sources">
              <h3 className="prose-h">{t("Nguồn tham khảo")}</h3>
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
          <p className="ab-note">
            {t("Nếu bạn có tư liệu chính xác hơn về nhân vật này, hoặc thấy chỗ nào cần sửa,")}{" "}
            <Link className="text-link" href="/cong-dong">
              {t("hãy chia sẻ ở góc cộng đồng")}
            </Link>
            .
          </p>
        </div>
      </div>
    </dialog>
  );
}
