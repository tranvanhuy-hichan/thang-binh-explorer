import Link from "next/link";
import { ChevronLeft, ChevronRight, PenLine, Plus, TriangleAlert } from "lucide-react";
import { getT } from "@/shared/i18n/server";
import { ago } from "@/shared/lib/time";
import { listFloods, listPosts } from "@/modules/cong-dong/queries";
import { BOARD_PAGE_SIZE, FLOOD_HOURS, boardKinds, type BoardKind } from "@/modules/cong-dong/board-kinds";
import { boardIcons } from "@/modules/cong-dong/board-kinds.icons";
import { FloodMap } from "@/modules/ban-do/components/MapWrapper";
import NoteList from "./note-list";
import type { CommunityNote, Place } from "@/shared/types/database";
import Emergency from "./Emergency";
import PostCard from "./PostCard";
import PostForm from "./PostForm";
import StoryDialog from "./StoryDialog";

export type BoardTab = BoardKind | "story" | null;
type Props = { tab: BoardTab; page: number; showFlood: boolean; notes: CommunityNote[]; places: Place[] };

function hrefOf(tab: BoardTab, page: number) {
  const params = new URLSearchParams();
  if (tab) params.set("tin", tab);
  if (page > 1) params.set("trang", String(page));
  const query = params.toString();
  return "/cong-dong" + (query ? "?" + query : "") + "#bang-tin";
}

async function FloodBlock() {
  const t = await getT();
  const floods = await listFloods();
  const pins = floods.map((f) => ({
    id: f.id,
    lat: f.lat!,
    lng: f.lng!,
    body: f.body,
    when: f.commune + " · " + ago(f.created_at),
  }));
  return (
    <div className="bt-flood">
      <p className="bt-warn">
        <TriangleAlert size={18} aria-hidden="true" />{" "}
        {t("Đây không phải kênh cứu hộ. Đang gặp nguy hiểm thì gọi ngay 112.")}
      </p>
      <Emergency />
      <p className="cm-count">
        {t("{n} điểm ngập được báo trong {hours} giờ qua", { n: floods.length, hours: FLOOD_HOURS })}
      </p>
      <div className="bt-map bt-map-big">
        <FloodMap pins={pins} />
      </div>
    </div>
  );
}

async function Stories({ notes, places }: Pick<Props, "notes" | "places">) {
  const t = await getT();
  if (notes.length) return <NoteList notes={notes} places={places} />;
  const options = places.map(({ id, name }) => ({ id, name }));
  return (
    <div className="cm-empty">
      <p>{t("Chưa có chuyện nào. Một món nên thử, một lối vào làng, một kỷ niệm ngày nhỏ đều đáng kể.")}</p>
      <StoryDialog places={options} className="btn">
        <PenLine size={15} aria-hidden="true" /> {t("Kể chuyện đầu tiên")}
      </StoryDialog>
    </div>
  );
}

async function Posts({ kind, page }: { kind: BoardKind | null; page: number }) {
  const t = await getT();
  const { posts, total } = await listPosts(kind, page);
  const pageCount = Math.max(1, Math.ceil(total / BOARD_PAGE_SIZE));
  if (posts.length === 0) {
    return (
      <div className="cm-empty">
        <p>{t("Chưa có tin nào. Đăng tin chỉ mất một phút, không cần tài khoản.")}</p>
        <PostForm kind={kind ?? "ride"} label={t("Đăng tin đầu tiên")} className="btn">
          <Plus size={16} aria-hidden="true" /> {t("Đăng tin đầu tiên")}
        </PostForm>
      </div>
    );
  }
  return (
    <>
      <ul className="cm-list">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </ul>
      {pageCount > 1 && (
        <nav className="bt-pager" aria-label={t("Phân trang")}>
          {page > 1 ? (
            <Link scroll={false} href={hrefOf(kind, page - 1)} aria-label={t("Trang trước")}>
              <ChevronLeft size={16} />
            </Link>
          ) : (
            <span />
          )}
          <span>
            {page}/{pageCount}
          </span>
          {page < pageCount ? (
            <Link scroll={false} href={hrefOf(kind, page + 1)} aria-label={t("Trang sau")}>
              <ChevronRight size={16} />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export default async function Board({ tab, page, showFlood, notes, places }: Props) {
  const t = await getT();
  const tabs: [BoardTab, string][] = [
    [null, "Mới nhất"],
    ...(Object.entries(boardKinds) as [BoardKind, string][]),
    ["story", "Chuyện quê"],
  ];
  return (
    <section id="bang-tin" className="cm-feed">
      <nav className="cm-tabs" aria-label={t("Loại tin")}>
        {tabs.map(([key, name]) => {
          const Icon = key ? boardIcons[key] : null;
          return (
            <Link key={name} href={hrefOf(key, 1)} scroll={false} aria-current={key === tab ? "page" : undefined}>
              {Icon && <Icon size={15} aria-hidden="true" />}
              {t(name)}
            </Link>
          );
        })}
      </nav>
      {showFlood && <FloodBlock />}
      {tab === "story" ? <Stories notes={notes} places={places} /> : <Posts kind={tab} page={page} />}
    </section>
  );
}
