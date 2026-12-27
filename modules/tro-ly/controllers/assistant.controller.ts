"use server";
import { aiReady, askAI, maskPersonal, type AiMessage } from "@/shared/lib/ai";
import { assistantContext } from "@/modules/tro-ly/models/assistant";
import { normalize } from "@/shared/lib/geo";
import { clientIp, limited } from "@/shared/lib/rate";
import { getT } from "@/shared/i18n/server";
import type { Result } from "@/modules/dia-diem/controllers/place.controller";

export type ChatTurn = { role: "user" | "assistant"; text: string };

const HOUR = 60 * 60_000;
const QUESTION_MAX = 400;
/** Chỉ gửi vài lượt gần nhất để câu hỏi nối tiếp được mà không tốn chữ. */
const KEPT_TURNS = 3;
const ANSWER_MAX = 800;

/** Chào hỏi, cảm ơn thì đáp luôn, khỏi gọi AI. */
const SMALL_TALK: [RegExp, string][] = [
  [/^(xin )?(chao|hello|hi|alo)( ban| ad| shop)?$/, "Chào bạn! Bạn muốn hỏi gì về Thăng Bình?"],
  [/^(cam on|thank you|thanks|tks)( ban| nha| nhe| nhieu)*$/, "Không có chi. Bạn cần gì cứ hỏi nhé."],
];
/** Câu mở đầu giống nhau (nhất là câu gợi ý) dùng lại câu trả lời cũ. */
const answered = new Map<string, { message: string; until: number }>();
const ANSWERED_MAX = 100;

export async function askAssistant(turns: ChatTurn[]): Promise<Result> {
  const t = await getT();
  const fail = (message: string): Result => ({ ok: false, message });
  if (!aiReady) return fail(t("Trợ lý chưa được bật."));
  if (!Array.isArray(turns)) return fail(t("Yêu cầu không hợp lệ."));
  const history: AiMessage[] = turns.slice(-KEPT_TURNS).map((turn) => {
    const isUser = turn?.role === "user";
    const text = String(turn?.text ?? "").slice(0, isUser ? QUESTION_MAX : ANSWER_MAX);
    return { role: isUser ? "user" : "assistant", content: isUser ? maskPersonal(text) : text };
  });
  const last = history.at(-1);
  if (!last || last.role !== "user" || !last.content.trim()) return fail(t("Yêu cầu không hợp lệ."));
  const plain = normalize(last.content)
    .replace(/[!.?,]+/g, "")
    .trim();
  const smallTalk = SMALL_TALK.find(([pattern]) => pattern.test(plain));
  if (smallTalk) return { ok: true, message: t(smallTalk[1]) };
  const isFirst = history.length === 1;
  const saved = isFirst ? answered.get(plain) : undefined;
  if (saved && saved.until > Date.now()) return { ok: true, message: saved.message };
  if (limited("ask:" + (await clientIp()), 10, HOUR)) return fail(t("Bạn hỏi quá nhiều. Vui lòng thử lại sau."));

  const asked = history
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .slice(-2)
    .join(" ");
  const said = history.findLast((m) => m.role === "assistant")?.content ?? "";
  const { prompt, repair } = await assistantContext(asked, said);
  const answer = await askAI([{ role: "system", content: prompt }, ...history], 1500);
  if (!answer) return fail(t("Trợ lý đang bận. Vui lòng thử lại sau ít phút."));
  const message = repair(answer);
  if (isFirst) {
    if (answered.size >= ANSWERED_MAX) answered.clear();
    answered.set(plain, { message, until: Date.now() + HOUR });
  }
  return { ok: true, message };
}
