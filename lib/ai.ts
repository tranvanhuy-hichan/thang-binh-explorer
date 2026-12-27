import "server-only";

/*
 * Gọi mô hình AI qua giao thức kiểu OpenAI, nên đổi nhà cung cấp (OpenRouter, Gemini, Groq)
 * chỉ cần đổi ba biến môi trường AI_BASE_URL, AI_API_KEY, AI_MODELS.
 */
const BASE_URL = process.env.AI_BASE_URL || "https://openrouter.ai/api/v1";
const API_KEY = process.env.AI_API_KEY || "";
/** Thử lần lượt: mô hình miễn phí hay quá tải nên cần có dự phòng. */
const MODELS = (
  process.env.AI_MODELS || "google/gemma-4-31b-it:free,z-ai/glm-5.3:free,nvidia/nemotron-3-ultra-550b-a55b:free"
)
  .split(",")
  .map((name) => name.trim())
  .filter(Boolean);
const TIMEOUT_MS = 25_000;
/** Quá mốc này thì không thử mô hình nữa, để hàm máy chủ không bị cắt giữa chừng. */
const GIVE_UP_AFTER_MS = 30_000;

export const aiReady = Boolean(API_KEY);
export type AiMessage = { role: "system" | "user" | "assistant"; content: string };

/** Che số điện thoại và email trước khi gửi chữ ra dịch vụ bên ngoài. */
export function maskPersonal(text: string) {
  return text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/\+?\d[\d .-]{7,}\d/g, "[số điện thoại]");
}

/** Trả null khi chưa cấu hình hoặc mọi mô hình đều lỗi. */
export async function askAI(messages: AiMessage[], maxTokens: number): Promise<string | null> {
  if (!aiReady) return null;
  const startedAt = Date.now();
  for (const model of MODELS) {
    if (Date.now() - startedAt > GIVE_UP_AFTER_MS) break;
    try {
      const response = await fetch(BASE_URL + "/chat/completions", {
        method: "POST",
        headers: { Authorization: "Bearer " + API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0.2 }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (!response.ok) {
        console.warn("AI", model, response.status);
        // Sai khóa thì mô hình khác cũng vậy.
        if (response.status === 401 || response.status === 403) return null;
        continue;
      }
      const reply = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      // Chỉ ghi số token để theo dõi hạn mức, không ghi nội dung.
      console.info("AI token", model, reply.usage?.prompt_tokens, "+", reply.usage?.completion_tokens);
      const text = reply.choices?.[0]?.message?.content?.trim();
      if (text) return text;
    } catch {
      console.warn("AI", model, "không phản hồi");
    }
  }
  return null;
}
