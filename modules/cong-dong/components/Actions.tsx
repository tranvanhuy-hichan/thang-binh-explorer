import { getT } from "@/shared/i18n/server";
import { boardIcons } from "@/modules/cong-dong/board-kinds.icons";
import type { BoardKind } from "@/modules/cong-dong/board-kinds";
import type { Place } from "@/shared/types/database";
import PostForm from "./PostForm";
import StoryDialog from "./StoryDialog";

const CHOICES: [BoardKind, string, string][] = [
  ["ride", "Đi chung xe", "Tìm xe hoặc còn chỗ"],
  ["lost", "Thất lạc", "Mất đồ hoặc nhặt được"],
  ["flood", "Báo ngập", "Chỗ đang ngập, hiện ngay"],
];

/** Hàng ô "Bạn cần gì?": bấm là mở đúng biểu mẫu, không phải chọn lại loại tin. */
export default async function Actions({
  places,
  initialPlace,
}: {
  places: Pick<Place, "id" | "name">[];
  initialPlace?: string;
}) {
  const t = await getT();
  const StoryIcon = boardIcons.story;
  return (
    <section className="cm-actions" aria-label={t("Bạn cần gì?")}>
      <h2>{t("Bạn cần gì?")}</h2>
      <div>
        {CHOICES.map(([kind, title, hint]) => {
          const Icon = boardIcons[kind];
          return (
            <PostForm key={kind} kind={kind} label={t(title)} className={"cm-act cm-" + kind}>
              <span className="cm-ico" aria-hidden="true">
                <Icon size={22} />
              </span>
              <b>{t(title)}</b>
              <small>{t(hint)}</small>
            </PostForm>
          );
        })}
        <StoryDialog places={places} initial={initialPlace} className="cm-act cm-story">
          <span className="cm-ico" aria-hidden="true">
            <StoryIcon size={22} />
          </span>
          <b>{t("Kể chuyện quê")}</b>
          <small>{t("Kỷ niệm, món ngon, lối vào làng")}</small>
        </StoryDialog>
      </div>
    </section>
  );
}
