"use client";
import { useT } from "@/shared/i18n/client";
import { useEffect } from "react";
import { useSubmit } from "@/shared/hooks/use-submit";
import { Send, CheckCircle2 } from "lucide-react";
import { submitNote } from "@/modules/cong-dong/actions";
import type { Place } from "@/shared/types/database";
export default function NoteForm({ places, initial }: { places: Pick<Place, "id" | "name">[]; initial?: string }) {
  const t = useT();

  const { send, reset, isSending, isSent, message } = useSubmit(submitNote);
  // Trang được giữ lại khi rời đi: gửi xong rồi thì lần sau mở ra là biểu mẫu mới.
  // reset chỉ đổi state nên chỉ cần chạy lúc rời trang.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => reset, []);
  // Đang ở trang của một địa điểm thì không cần hỏi lại địa điểm hay đặt thêm tiêu đề.
  const isPlaceFixed = places.length === 1 && places[0].id === initial;
  if (isSent)
    return (
      <div role="status" className="form-panel">
        <CheckCircle2 />
        <h2>{t("Cảm ơn bạn đã chia sẻ")}</h2>
        <p>
          {t(
            "Bài viết đã vào hàng chờ duyệt. Sau khi được duyệt, bài sẽ xuất hiện tại địa điểm và trong góc cộng đồng.",
          )}
        </p>
        <button className="outline" onClick={reset}>
          {t("Viết chia sẻ khác")}
        </button>
      </div>
    );
  return (
    <form
      id="viet-chia-se"
      className="form-panel note-form"
      onSubmit={(event) => {
        event.preventDefault();
        void send(new FormData(event.currentTarget));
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
      <button disabled={isSending || !places.length} className="btn">
        <Send size={15} />
        {isSending ? t("Đang gửi…") : t("Gửi chia sẻ")}
      </button>
    </form>
  );
}
