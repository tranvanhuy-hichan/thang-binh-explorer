import { mediaUrl } from "@/lib/media";
import Link from "next/link";
import Image from "next/image";
import type { Summary } from "@/lib/guides";
export default function GuideGrid({ items }: { items: Summary[] }) {
  return (
    <div className="reading-grid">
      {items.map((g) => (
        <Link key={g.slug} href={"/cam-nang/" + g.slug}>
          {g.photo && (
            <Image
              unoptimized
              width={600}
              height={360}
              src={mediaUrl("/images/" + g.slug + ".webp")}
              alt={g.name}
            />
          )}
          <div>
            <small>
              {g.area} · {g.old} cũ
            </small>
            <h3>{g.name}</h3>
            <p>{g.intro}</p>
            <strong>Đọc bài →</strong>
          </div>
        </Link>
      ))}
    </div>
  );
}
