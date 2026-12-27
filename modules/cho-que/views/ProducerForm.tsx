"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Send, Store, X } from "lucide-react";
import { submitProducer } from "@/modules/cho-que/controllers/producer.controller";
import PhotoPicker from "@/modules/cong-dong/views/PhotoPicker";
import { useT } from "@/shared/i18n/client";
import { useSite } from "@/shared/content/site-context";
import {
  ADDRESS_MAX,
  NAME_MAX,
  PRICE_MAX,
  PRODUCER_MAX_IMAGES,
  PRODUCTS_MAX,
  producerKinds,
} from "@/modules/cho-que/models/producer-kinds";

export default function ProducerForm({ className }: { className: string }) {
  const t = useT();
  const site = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const label = t("Đăng hộ của tôi");
  // Luôn chừa một ô trống để chọn thêm ảnh cho tới khi đủ số lượng.
  const slots = images.length < PRODUCER_MAX_IMAGES ? [...images, ""] : images;

  function open() {
    setImages([]);
    setMessage("");
    setIsSent(false);
    setIsAgreed(false);
    setIsOpen(true);
    dialog.current?.showModal();
  }
  function close() {
    dialog.current?.close();
  }
  function changeImage(index: number, url: string) {
    const next = [...slots];
    next[index] = url;
    setImages(next.filter(Boolean));
  }
  async function send(form: FormData) {
    setIsSending(true);
    setMessage("");
    try {
      const result = await submitProducer(form);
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
        <Store size={16} aria-hidden="true" /> {label}
      </button>
      <dialog ref={dialog} className="pf mk-form" aria-label={label} onClose={() => setIsOpen(false)}>
        <header className="pf-head">
          <span className="cm-ico" aria-hidden="true">
            <Store size={22} />
          </span>
          <h2>{label}</h2>
          <button type="button" className="pf-x" aria-label={t("Đóng")} onClick={close}>
            <X size={20} />
          </button>
        </header>
        {isOpen && isSent && (
          <div className="pf-done" role="status">
            <CheckCircle2 size={44} aria-hidden="true" />
            <h3>{t("Đã gửi hồ sơ")}</h3>
            <p>{t("Hồ sơ đang chờ duyệt, duyệt xong sẽ hiện ở Chợ quê.")}</p>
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
              <label className="pf-field">
                <span>{t("Tên hộ")}</span>
                <input name="name" required maxLength={NAME_MAX} placeholder={t("Ví dụ: Lò bánh tráng cô Ba")} />
              </label>
              <label className="pf-field">
                <span>{t("Món bán")}</span>
                <textarea
                  name="products"
                  required
                  maxLength={PRODUCTS_MAX}
                  rows={3}
                  placeholder={t("Ví dụ: Bánh tráng nướng, bánh tráng cuốn, làm theo đặt hàng.")}
                />
              </label>
              <div className="pf-row">
                <label className="pf-field">
                  <span>{t("Loại hàng")}</span>
                  <select name="category" required defaultValue="">
                    <option value="" disabled>
                      {t("Chọn loại hàng")}
                    </option>
                    {Object.entries(producerKinds).map(([key, name]) => (
                      <option key={key} value={key}>
                        {t(name)}
                      </option>
                    ))}
                  </select>
                </label>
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
              </div>
              <label className="pf-field">
                <span>{t("Địa chỉ (không bắt buộc)")}</span>
                <input name="address" maxLength={ADDRESS_MAX} />
              </label>
              <div className="pf-row">
                <label className="pf-field">
                  <span>{t("Số điện thoại")}</span>
                  <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} />
                </label>
                <label className="pf-field">
                  <span>{t("Giá tham khảo (không bắt buộc)")}</span>
                  <input name="price" maxLength={PRICE_MAX} />
                </label>
              </div>
              {slots.map((image, index) => (
                <PhotoPicker
                  key={image || "new"}
                  image={image}
                  onChange={(url) => changeImage(index, url)}
                  onBusy={setIsUploading}
                />
              ))}
              {images.map((image) => (
                <input key={image} type="hidden" name="image" value={image} />
              ))}
              <label className="mk-consent">
                <input
                  type="checkbox"
                  name="consent"
                  value="yes"
                  required
                  checked={isAgreed}
                  onChange={(event) => setIsAgreed(event.target.checked)}
                />
                <span>{t("Tôi đồng ý công khai tên hộ và số điện thoại trên trang.")}</span>
              </label>
              <input className="trap" name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </div>
            <footer className="pf-foot">
              {message && (
                <p role="alert" className="error">
                  {message}
                </p>
              )}
              <button className="pf-send" disabled={!isAgreed || isSending || isUploading}>
                <Send size={16} aria-hidden="true" /> {isSending ? t("Đang gửi…") : t("Gửi hồ sơ")}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </>
  );
}
