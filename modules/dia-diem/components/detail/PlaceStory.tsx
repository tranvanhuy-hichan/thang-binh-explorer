import { getT } from "@/shared/i18n/server";
import { paragraphs } from "@/shared/lib/text";

type Props = { description: string; note: string | null };

/** Bài viết: đoạn bắt đầu bằng "## " là một tiểu mục. */
export default async function PlaceStory({ description, note }: Props) {
  const t = await getT();
  return (
    <article>
      {paragraphs(description).map((text, index) => {
        if (!text.startsWith("## "))
          return (
            <p className="prose" key={index}>
              {text}
            </p>
          );
        const [heading, ...rest] = text.slice(3).split("\n");
        return (
          <div key={index}>
            <h2 className="pl-h">{heading}</h2>
            {rest.length > 0 && <p className="prose">{rest.join("\n")}</p>}
          </div>
        );
      })}
      {note && (
        <blockquote>
          <strong>{t("Ghi chú địa phương")}</strong>
          <p>{note}</p>
        </blockquote>
      )}
    </article>
  );
}
