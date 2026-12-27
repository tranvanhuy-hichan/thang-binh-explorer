import { getLocale } from "@/lib/i18n/server";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { CommunityNote, Place } from "@/types/database";
import Paged from "@/components/Paged";
export default async function NoteList({ notes, places }: { notes: CommunityNote[]; places: Place[] }) {
  const locale = await getLocale();
  return (
    <Paged size={8} className="note-list">
      {notes.map((n) => {
        const place = places.find((p) => p.id === n.place_id);
        return (
          <article key={n.id}>
            <div className="note-author">
              <span>{Array.from(n.author)[0]?.toUpperCase()}</span>
              <div>
                <b>{n.author}</b>
                <small>
                  {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "vi-VN", {
                    dateStyle: "medium",
                    timeZone: "Asia/Ho_Chi_Minh",
                  }).format(new Date(n.created_at))}
                </small>
              </div>
            </div>
            <p>{n.body}</p>
            {place && (
              <Link className="text-link" href={"/dia-diem/" + place.slug}>
                <MessageCircle size={14} />
                {place.name}
              </Link>
            )}
          </article>
        );
      })}
    </Paged>
  );
}
