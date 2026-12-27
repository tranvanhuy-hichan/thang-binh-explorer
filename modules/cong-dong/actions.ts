"use server";
import { after } from "next/server";
import { listCommunes } from "@/shared/content/content";
import { connected } from "@/shared/db/config";
import { isUUID } from "@/shared/db/db";
import { getT } from "@/shared/i18n/server";
import { reviewPost } from "@/shared/lib/ai-review";
import { HOUR_MS, SUCCESS, failure, isSpamBot, type ActionResult } from "@/shared/lib/form";
import { notify } from "@/shared/lib/notify";
import { clientIp, limited } from "@/shared/lib/rate";
import { countPostReport, insertNote, insertPost } from "./queries";
import { checkNote, checkPost } from "./service";

const POSTS_PER_HOUR = 5;
const NOTES_PER_HOUR = 10;

export async function submitPost(form: FormData): Promise<ActionResult> {
  const t = await getT();
  if (isSpamBot(form)) return SUCCESS;
  if (!connected) return failure(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận tin."));

  const communes = await listCommunes();
  const checked = checkPost(
    form,
    communes.map((commune) => commune.name),
  );
  if ("error" in checked) return failure(t(checked.error));
  if (limited("board:" + (await clientIp()), POSTS_PER_HOUR, HOUR_MS)) {
    return failure(t("Bạn gửi quá nhiều tin. Vui lòng thử lại sau."));
  }

  const { post } = checked;
  let id: string;
  try {
    id = await insertPost(post);
  } catch {
    return failure(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  const title = post.kind === "flood" ? "🌊 Báo ngập (đã hiện ngay)" : "📌 Bảng tin chờ duyệt";
  after(() => notify(title + " · " + post.commune + "\n" + post.body));
  after(() => reviewPost("board_posts", id, post.body));
  return SUCCESS;
}

export async function reportPost(id: string): Promise<ActionResult> {
  const t = await getT();
  if (!connected || !isUUID(id)) return failure(t("Yêu cầu không hợp lệ."));
  // Mỗi người chỉ được tính một lần cho một tin trong ngày.
  if (limited("board-report:" + (await clientIp()) + ":" + id, 1, 24 * HOUR_MS)) return SUCCESS;
  try {
    await countPostReport(id);
  } catch {
    return failure(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("⚑ Có người báo tin xấu trên bảng tin · " + id));
  return SUCCESS;
}

export async function submitNote(form: FormData): Promise<ActionResult> {
  const t = await getT();
  if (isSpamBot(form)) return SUCCESS;
  if (!connected) return failure(t("Góc cộng đồng chưa kết nối kho dữ liệu. Nội dung của bạn vẫn ở trong biểu mẫu."));

  const checked = checkNote(form);
  if ("error" in checked) return failure(t(checked.error));
  const { note } = checked;
  if (!isUUID(note.placeId)) return failure(t("Địa điểm không hợp lệ."));
  if (limited("note:" + (await clientIp()), NOTES_PER_HOUR, HOUR_MS)) {
    return failure(t("Bạn gửi quá nhiều chia sẻ. Hãy thử lại sau ít phút."));
  }

  let id: string | null;
  try {
    id = await insertNote(note);
  } catch {
    return failure(t("Kết nối bị gián đoạn. Hãy thử lại."));
  }
  if (id === null) return failure(t("Địa điểm không tồn tại hoặc chưa được duyệt."));
  const noteId = id;
  after(() => notify("💬 Chia sẻ chờ duyệt · " + note.author));
  after(() => reviewPost("community_notes", noteId, note.body));
  return SUCCESS;
}
