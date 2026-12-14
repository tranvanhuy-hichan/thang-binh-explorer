import "server-only";
export async function notify(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    const r = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: message.slice(0, 4000) }),
        signal: AbortSignal.timeout(4500),
      },
    );
    if (!r.ok) console.warn("Telegram chưa nhận thông báo.");
  } catch {
    console.warn("Không kết nối được Telegram.");
  }
}
