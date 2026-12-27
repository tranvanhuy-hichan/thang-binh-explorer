"use client";
import { useT } from "@/shared/i18n/client";
import { useEffect, useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { submitNote } from "@/modules/dia-diem/controllers/place.controller";
import type { Place } from "@/shared/types/database";
export default function NoteForm({ places, initial }: { places: Pick<Place, "id" | "name">[]; initial?: string }) {
  const t = useT();

  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [sent, setSent] = useState(false);
  // Trang được giữ lại khi rời đi: gửi xong rồi thì lần sau mở ra là biểu mẫu mới.
  useEffect(() => () => setSent(false), []);
  // Đang ở trang của một địa điểm thì không cần hỏi lại địa điểm hay đặt thêm tiêu đề.
  const isPlaceFixed = places.length === 1 && places[0].id === initial;
  if (sent)
    return (
      <div role="status" className="form-panel">
        <CheckCircle2 />
        <h2>{t("Cảm ơn bạn đã chia sẻ")}</h2>
        <p>
          {t(
            "Bài viết đã vào hàng chờ duyệt. Sau khi được duyệt, bài sẽ xuất hiện tại địa điểm và trong góc cộng đồng.",
          )}
        </p>
        <button
          className="outline"
          onClick={() => {
            setSent(false);
            setMessage("");
          }}
        >
          {t("Viết chia sẻ khác")}
        </button>
      </div>
    );
  return (
    <form
      id="viet-chia-se"
      className="form-panel note-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setMessage("");
        try {
          const r = await submitNote(f);
          if (r.ok) setSent(true);
          else setMessage(r.message);
        } catch {
          setMessage(t("Chưa gửi được. Bạn có thể thử lại."));
        } finally {
          setBusy(false);
        }
      }}
    >
      {!isPlaceFixed && <h2>{t("Viết chia sẻ của bạn")}</h2>}
      <div className="form-grid">
        {isPlaceFixed ? (
          <input type="hidden" name="place_id" value={initial} />
        ) : (
          <label>
            {t("Địa điểm")}
            <select name="place_id" required defaultValue={initial || ""}>
              <option value="">{t("Chọn một địa điểm")}</option>
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t("Tên hiển thị")}
          <input name="author" maxLength={80} required placeholder={t("Tên hoặc biệt danh")} />
        </label>
      </div>
      <label>
        {t("Câu chuyện hoặc kinh nghiệm")}
        <textarea
          name="body"
          required
          minLength={10}
          maxLength={1500}
          rows={4}
          placeholder={t("Bạn nhớ điều gì nhất khi ghé nơi này?")}
        />
      </label>
      <input className="trap" tabIndex={-1} aria-hidden="true" name="website_url" autoComplete="off" />
      <p>{t("Chia sẻ sẽ được quản trị viên đọc trước khi đăng.")}</p>
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
      <button disabled={busy || !places.length} className="btn">
        <Send size={15} />
        {busy ? t("Đang gửi…") : t("Gửi chia sẻ")}
      </button>
    </form>
  );
}
