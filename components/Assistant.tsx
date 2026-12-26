"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, SendHorizontal, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { askAssistant, type ChatTurn } from "@/app/assistant-actions";

const SUGGESTIONS = ["Ăn gì ở Thăng Bình?", "Cuối tuần nên đi đâu?", "Làm giấy tạm trú ở đâu?"];
/** Chỉ biến liên kết nội bộ thành link; mọi thứ khác hiện nguyên dạng chữ. */
const LINK = /\[([^\]]+)\]\((\/(?:dia-diem|le-hoi|lich-trinh|co-quan)[^\s)]*)\)/g;

function Answer({ text, onFollow }: { text: string; onFollow: () => void }) {
  const parts = text.replace(/\*\*/g, "").split(LINK);
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    nodes.push(parts[i]);
    if (parts[i + 1]) nodes.push(<Link key={i} href={parts[i + 2]} onClick={onFollow}>{parts[i + 1]}</Link>);
  }
  return <>{nodes}</>;
}

/** Nút nổi góc dưới phải, bấm vào mở hộp thoại hỏi đáp. Đóng lại rồi mở ra vẫn còn cuộc trò chuyện. */
export default function Assistant() {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns, isBusy, error]);

  async function ask(question: string) {
    if (isBusy || !question.trim()) return;
    const next: ChatTurn[] = [...turns, { role: "user", text: question.trim() }];
    setTurns(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const result = await askAssistant(next);
      if (result.ok) setTurns([...next, { role: "assistant", text: result.message }]);
      else setError(result.message);
    } catch {
      setError(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="ask-fab" onClick={() => dialog.current?.showModal()} aria-label={t("Hỏi đáp Thăng Bình")} title={t("Hỏi đáp Thăng Bình")}>
        <MessageCircle size={24} aria-hidden="true" />
      </button>
      {/* Bấm ra nền mờ thì đóng. */}
      <dialog ref={dialog} className="ask" aria-label={t("Hỏi đáp Thăng Bình")} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="ask-panel">
          <header>
            <b>{t("Hỏi đáp Thăng Bình")}</b>
            <button type="button" onClick={close} aria-label={t("Đóng")}><X size={20} /></button>
          </header>
          <div className="ask-log" aria-live="polite">
            {!turns.length && (
              <div className="ask-hints">
                {SUGGESTIONS.map((s) => <button type="button" key={s} onClick={() => void ask(t(s))}>{t(s)}</button>)}
              </div>
            )}
            {turns.map((turn, i) => (
              <p key={i} className={"ask-" + turn.role}>
                {turn.role === "assistant" ? <Answer text={turn.text} onFollow={close} /> : turn.text}
              </p>
            ))}
            {isBusy && <p className="ask-assistant">{t("Đang trả lời…")}</p>}
            {error && <p className="ask-error" role="alert">{error}</p>}
            <div ref={end} />
          </div>
          <form className="ask-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={400} aria-label={t("Câu hỏi")} placeholder={t("Bạn muốn hỏi gì?")} />
            <button type="submit" disabled={isBusy || !text.trim()} aria-label={t("Gửi")}><SendHorizontal size={18} /></button>
          </form>
          <small className="ask-note">{t("AI có thể trả lời sai. Đừng nhập thông tin cá nhân.")}</small>
        </div>
      </dialog>
    </>
  );
}
