"use client";
import { useT } from "@/shared/i18n/client";
import { useRef, useState } from "react";
import { Flag, X } from "lucide-react";
import { reportPlace } from "@/modules/dia-diem/controllers/place.controller";
export default function ReportModal({ id }: { id: string }) {
  const t = useT();

  const dialog = useRef<HTMLDialogElement>(null),
    [message, setMessage] = useState(""),
    [done, setDone] = useState(false),
    [busy, setBusy] = useState(false);
  return (
    <>
      <button className="outline" onClick={() => dialog.current?.showModal()}>
        <Flag size={15} />
        {t("Báo cáo thông tin sai / Đã đóng cửa")}
      </button>
      <dialog ref={dialog} aria-labelledby="report-title">
        <button className="close" onClick={() => dialog.current?.close()} aria-label={t("Đóng")}>
          <X size={19} />
        </button>
        <h2 id="report-title">{done ? t("Đã nhận báo cáo") : t("Báo cáo thông tin địa điểm")}</h2>
        {done ? (
          <>
            <p>{t("Cảm ơn bạn. Quản trị viên sẽ kiểm tra thông tin này.")}</p>
            <button className="btn" onClick={() => dialog.current?.close()}>
              {t("Đóng")}
            </button>
          </>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setMessage("");
              try {
                const r = await reportPlace(new FormData(e.currentTarget));
                if (r.ok) setDone(true);
                else setMessage(r.message);
              } catch {
                setMessage(t("Chưa gửi được báo cáo. Hãy thử lại."));
              } finally {
                setBusy(false);
              }
            }}
          >
            <input type="hidden" name="place_id" value={id} />
            <label>
              {t("Lý do")}
              <select name="report_type">
                <option value="wrong_info">{t("Thông tin chưa đúng")}</option>
                <option value="closed">{t("Đã đóng cửa")}</option>
                <option value="wrong_address">{t("Sai địa chỉ")}</option>
                <option value="spam">{t("Nội dung rác")}</option>
              </select>
            </label>
            <label>
              {t("Mô tả sai sót *")}
              <textarea name="details" required maxLength={4000} />
            </label>
            <label>
              {t("Liên hệ của bạn (tùy chọn)")}
              <input name="reporter_contact" />
            </label>
            <input className="trap" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {message && (
              <p role="alert" className="error">
                {message}
              </p>
            )}
            <button disabled={busy} className="btn">
              {busy ? t("Đang gửi…") : t("Gửi báo cáo")}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
