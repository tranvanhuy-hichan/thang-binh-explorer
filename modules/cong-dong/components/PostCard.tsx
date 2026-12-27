import { Phone } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { ago } from "@/shared/lib/time";
import type { BoardPost } from "@/modules/cong-dong/queries";
import { boardKinds, boardSides } from "@/modules/cong-dong/board-kinds";
import { boardIcons } from "@/modules/cong-dong/board-kinds.icons";
import ReportPost from "./ReportPost";

export default async function PostCard({ post }: { post: BoardPost }) {
  const t = await getT();
  let tag = t(boardKinds[post.kind]);
  if (post.kind !== "flood" && post.side) tag = t(boardSides[post.kind][post.side]);
  const Icon = boardIcons[post.kind];
  const meta = [post.author, post.commune, ago(post.created_at)].filter(Boolean).join(" · ");

  return (
    <li className={"cm-post cm-" + post.kind}>
      <span className="cm-ico" aria-hidden="true">
        <Icon size={20} />
      </span>
      <div className="cm-body">
        <div className="cm-tags">
          <b>{tag}</b>
          {post.travel_date && <b className="cm-date">{t("Đi ngày {date}", { date: post.travel_date })}</b>}
          {post.kind === "flood" && <em>{post.verified ? t("Đã kiểm chứng") : t("Chưa kiểm chứng")}</em>}
        </div>
        <p>{post.body}</p>
        {post.image && (
          <a href={post.image} target="_blank" rel="noreferrer">
            <img className="bt-thumb" src={post.image} alt={t("Ảnh kèm tin")} loading="lazy" />
          </a>
        )}
        <small>{meta}</small>
        <div className="cm-foot">
          {post.phone && (
            <a className="btn" href={"tel:" + post.phone}>
              <Phone size={15} aria-hidden="true" /> {t("Gọi {phone}", { phone: post.phone })}
            </a>
          )}
          <ReportPost id={post.id} />
        </div>
      </div>
    </li>
  );
}
