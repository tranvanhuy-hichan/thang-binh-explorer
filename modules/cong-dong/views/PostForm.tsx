"use client";
import { useRef, useState } from "react";
import { CheckCircle2, MapPin, Send, X } from "lucide-react";
import { submitPost } from "@/modules/cong-dong/controllers/board.controller";
import { LocationPickerModal } from "@/modules/ban-do/views/MapWrapper";
import { useT } from "@/shared/i18n/client";
import { useSite } from "@/shared/content/site-context";
import {
  BODY_MAX,
  BODY_MIN,
  RIDE_AHEAD_DAYS,
  boardSides,
  todayInVietnam,
  type BoardKind,
  type BoardSide,
} from "@/modules/cong-dong/models/board-kinds";
import { boardIcons } from "./board-kinds.icons";
import PhotoPicker from "./PhotoPicker";

const PLACEHOLDERS: Record<BoardKind, string> = {
  ride: "Ví dụ: Đi từ Đà Nẵng về Hà Lam chiều 27 Tết, còn 2 chỗ.",
  lost: "Ví dụ: Rơi ví màu đen đựng giấy tờ, đoạn gần chợ Được.",
  flood: "Ví dụ: Nước ngập ngang đầu gối ở cầu thôn 2, xe máy không qua được.",
};

type Props = { kind: BoardKind; label: string; className: string; children: React.ReactNode };

export default function PostForm({ kind, label, className, children }: Props) {
  const t = useT();
  const site = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [point, setPoint] = useState<[number, number] | null>(null);
  const [image, setImage] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const isFlood = kind === "flood";
  const Icon = boardIcons[kind];

  function open() {
    setPoint(null);
    setImage("");
    setBody("");
    setMessage("");
    setIsSent(false);
    setIsPicking(false);
    setIsOpen(true);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
  }
  async function send(form: FormData) {
    setIsSending(true);
    setMessage("");
    try {
      const result = await submitPost(form);
      if (result.ok) setIsSent(true);
      else setMessage(result.message);
    } catch {
      setMessage(t("Chưa gửi được. Bạn có thể thử lại."));
    }
    setIsSending(false);
  }

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {children}
      </button>
      <dialog ref={dialog} className={"pf cm-" + kind} aria-label={label} onClose={() => setIsOpen(false)}>
        <header className="pf-head">
          <span className="cm-ico" aria-hidden="true">
            <Icon size={22} />
          </span>
          <h2>{label}</h2>
          <button type="button" className="pf-x" aria-label={t("Đóng")} onClick={close}>
            <X size={20} />
          </button>
        </header>
        {isOpen && isSent && (
          <div className="pf-done" role="status">
            <CheckCircle2 size={44} aria-hidden="true" />
            <h3>{t("Đã gửi tin")}</h3>
            <p>
              {isFlood
                ? t("Tin báo ngập đã hiện trên bản đồ.")
                : t("Tin đang chờ duyệt, duyệt xong sẽ hiện trên bảng tin.")}
            </p>
            <button type="button" className="pf-send" onClick={close}>
              {t("Đóng")}
            </button>
          </div>
        )}
        {isOpen && !isSent && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send(new FormData(event.currentTarget));
            }}
          >
            <div className="pf-fields">
              <input type="hidden" name="kind" value={kind} />
              {kind !== "flood" && (
                <div className="pf-seg" role="radiogroup" aria-label={t("Loại tin")}>
                  {(Object.keys(boardSides[kind]) as BoardSide[]).map((side) => (
                    <label key={side}>
                      <input type="radio" name="side" value={side} required />
                      <span>{t(boardSides[kind][side])}</span>
                    </label>
                  ))}
                </div>
              )}
              <label className="pf-field">
                <span>
                  {t("Nội dung")}
                  <small>
                    {body.length}/{BODY_MAX}
                  </small>
                </span>
                <textarea
                  name="body"
                  required
                  minLength={BODY_MIN}
                  maxLength={BODY_MAX}
                  rows={4}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  placeholder={t(PLACEHOLDERS[kind])}
                />
              </label>
              <div className="pf-row">
                <label className="pf-field">
                  <span>{t("Xã")}</span>
                  <select name="commune" required defaultValue="">
                    <option value="" disabled>
                      {t("Chọn xã")}
                    </option>
                    {site.communes.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                {kind === "ride" && (
                  <label className="pf-field">
                    <span>{t("Ngày đi")}</span>
                    <input
                      type="date"
                      name="travel_date"
                      required
                      min={todayInVietnam()}
                      max={todayInVietnam(RIDE_AHEAD_DAYS)}
                    />
                  </label>
                )}
              </div>
              <div className="pf-row">
                <label className="pf-field">
                  <span>{isFlood ? t("Số điện thoại (không bắt buộc)") : t("Số điện thoại")}</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required={!isFlood}
                    maxLength={20}
                  />
                </label>
                <label className="pf-field">
                  <span>{t("Tên hiển thị")}</span>
                  <input name="author" autoComplete="name" maxLength={80} />
                </label>
              </div>
              <p className="pf-note">{t("Số điện thoại sẽ hiện công khai để bà con gọi.")}</p>
              <input type="hidden" name="consent" value="yes" />
              {isFlood && (
                <div>
                  <button type="button" className={point ? "pf-spot on" : "pf-spot"} onClick={() => setIsPicking(true)}>
                    <MapPin size={22} aria-hidden="true" />
                    <span>
                      <b>{point ? t("Đã chọn chỗ ngập") : t("Chọn chỗ ngập trên bản đồ")}</b>
                      <small>
                        {point ? t("Bấm để chỉnh lại vị trí") : t("Bản đồ mở toàn màn hình, có nút lấy vị trí của bạn")}
                      </small>
                    </span>
                  </button>
                  <input type="hidden" name="lat" value={point ? point[0].toFixed(6) : ""} />
                  <input type="hidden" name="lng" value={point ? point[1].toFixed(6) : ""} />
                </div>
              )}
              <PhotoPicker image={image} onChange={setImage} onBusy={setIsUploading} />
              <input className="trap" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </div>
            <footer className="pf-foot">
              {message && (
                <p role="alert" className="error">
                  {message}
                </p>
              )}
              <button className="pf-send" disabled={isSending || isUploading}>
                <Send size={16} aria-hidden="true" /> {isSending ? t("Đang gửi…") : t("Gửi tin")}
              </button>
            </footer>
          </form>
        )}
        {isPicking && (
          <LocationPickerModal
            open
            point={point}
            title={t("Chọn chỗ ngập")}
            container={dialog.current}
            onClose={() => setIsPicking(false)}
            onConfirm={(picked) => {
              setPoint(picked);
              setMessage("");
              setIsPicking(false);
            }}
          />
        )}
      </dialog>
    </>
  );
}
