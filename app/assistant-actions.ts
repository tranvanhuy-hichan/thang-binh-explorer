"use server";
import { aiReady, askAI, maskPersonal, type AiMessage } from "@/lib/ai";
import { assistantContext } from "@/lib/assistant";
import { clientIp, limited } from "@/lib/rate";
import { getT } from "@/lib/i18n/server";
import type { Result } from "./actions";

export type ChatTurn = { role: "user" | "assistant"; text: string };

const HOUR = 60 * 60_000;
const QUESTION_MAX = 400;
/** Chỉ gửi vài lượt gần nhất để câu hỏi nối tiếp được mà không tốn chữ. */
const KEPT_TURNS = 5;

export async function askAssistant(turns: ChatTurn[]): Promise<Result> {
  const t = await getT();
  const fail = (message: string): Result => ({ ok: false, message });
  if (!aiReady) return fail(t("Trợ lý chưa được bật."));
  if (!Array.isArray(turns)) return fail(t("Yêu cầu không hợp lệ."));
  const history: AiMessage[] = turns.slice(-KEPT_TURNS).map((turn) => {
    const isUser = turn?.role === "user";
    const text = String(turn?.text ?? "").slice(0, isUser ? QUESTION_MAX : 1500);
    return { role: isUser ? "user" : "assistant", content: isUser ? maskPersonal(text) : text };
  });
  const last = history.at(-1);
  if (!last || last.role !== "user" || !last.content.trim()) return fail(t("Yêu cầu không hợp lệ."));
  if (limited("ask:" + (await clientIp()), 10, HOUR)) return fail(t("Bạn hỏi quá nhiều. Vui lòng thử lại sau."));

  const { prompt, repair } = await assistantContext();
  const answer = await askAI([{ role: "system", content: prompt }, ...history], 1500);
  if (!answer) return fail(t("Trợ lý đang bận. Vui lòng thử lại sau ít phút."));
  return { ok: true, message: repair(answer) };
}
