"use client";
import Crumbs from "@/shared/ui/Crumbs";
import { useT } from "@/shared/i18n/client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, X, Send, ImagePlus, Check, MapPin } from "lucide-react";
import { contribute } from "@/modules/dia-diem/controllers/place.controller";
import { uploadPhoto, maxBytes } from "@/shared/lib/cloudinary";
import { parseMapsURL, coordinates } from "@/shared/lib/geo";
import { categories } from "@/modules/dia-diem/models/categories";
import { oldCommunesOf } from "@/shared/content/communes";
import LocationFields from "@/modules/ban-do/views/LocationFields";
import PageHero from "@/shared/ui/PageHero";
import { useSite } from "@/shared/content/site-context";
type Photo = {
  id: string;
  name: string;
  progress: number;
  url?: string;
  error?: string;
};
export default function Contribute() {
  const t = useT();
  const site = useSite();
  const communeNames = site.communes.map((c) => c.name);

  const [short, setShort] = useState(""),
    [commune, setCommune] = useState(""),
    [name, setName] = useState(""),
    [category, setCategory] = useState(""),
    [address, setAddress] = useState(""),
    [story, setStory] = useState(""),
    [who, setWho] = useState(""),
    [hoursMode, setHoursMode] = useState(""),
    [openAt, setOpenAt] = useState("06:00"),
    [closeAt, setCloseAt] = useState("21:00"),
    [lat, setLat] = useState(""),
    [lng, setLng] = useState(""),
    [hint, setHint] = useState(""),
    [photos, setPhotos] = useState<Photo[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  const lock = useRef(false);
  const point: [number, number] | null = lat && lng && coordinates(+lat, +lng) ? [+lat, +lng] : null;
  function pick([a, b]: [number, number]) {
    setLat(a.toFixed(6));
    setLng(b.toFixed(6));
    setHint("");
  }
  async function upload(files: File[]) {
    setError("");
    if (photos.length + files.length > 3) {
      setError(t("Mỗi địa điểm được gửi tối đa 3 ảnh."));
      return;
    }
    if (
      files.some((f) => f.size > maxBytes || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(f.type))
    ) {
      setError(t("Mỗi ảnh phải là JPG, PNG, WebP hoặc AVIF và tối đa 3 MB."));
      return;
    }
    const items = files.map((f) => ({
      id: crypto.randomUUID(),
      name: f.name,
      progress: 0,
    }));
    setPhotos((v) => [...v, ...items]);
    await Promise.all(
      files.map(async (f, i) => {
        const update = (v: Partial<Photo>) =>
          setPhotos((s) => s.map((p) => (p.id === items[i].id ? { ...p, ...v } : p)));
        try {
          update({
            url: await uploadPhoto(f, (n) => update({ progress: n })),
            progress: 100,
          });
        } catch (e) {
          update({
            error: e instanceof Error ? e.message : t("Tải ảnh thất bại."),
          });
        }
      }),
    );
  }
  // Trang được giữ lại khi rời đi: gửi xong rồi thì lần sau mở ra là biểu mẫu mới.
  useEffect(
    () => () => {
      if (done) resetForm();
    },
    [done],
  );
  function resetForm() {
    setDone(false);
    setShort("");
    setName("");
    setCategory("");
    setAddress("");
    setStory("");
    setWho("");
    setCommune("");
    setHoursMode("");
    setPhotos([]);
    setLat("");
    setLng("");
    setHint("");
  }
  if (done)
    return (
      <main className="document narrow success">
        <CheckCircle2 />
        <h1>{t("Cảm ơn bạn đã góp một địa điểm!")}</h1>
        <p>
          {t(
            "Địa điểm đang trong hàng Chờ duyệt. Sau khi quản trị viên duyệt, mọi người sẽ tìm thấy địa điểm trên bản đồ.",
          )}
        </p>
        <div className="actions">
          <Link className="outline" href="/">
            {t("Quay lại khám phá")}
          </Link>
          <button className="btn" onClick={resetForm}>
            {t("Gửi địa điểm khác")}
          </button>
        </div>
      </main>
    );
  const cat = category ? categories[category as keyof typeof categories] : null,
    cover = photos.find((x) => x.url)?.url,
    checks: [string, boolean][] = [
      ["Tên và danh mục", Boolean(name.trim() && category)],
      ["Mô tả ngắn và câu chuyện", Boolean(short.trim() && story.trim())],
      ["Xã và địa chỉ", Boolean(commune && address.trim())],
      ["Vị trí trên bản đồ", Boolean(point)],
    ],
    ready = checks.every(([, ok]) => ok),
    uploading = photos.some((x) => !x.url && !x.error);
  return (
    <>
      <Crumbs path="/dong-gop" />
      <main className="document ct">
        <PageHero
          kicker={t("Đóng góp")}
          title={t("Ghi lại một địa điểm")}
          lead={t(
            "Một quán ăn, một góc quê hay một điểm đến bạn yêu thích ở Thăng Bình. Quản trị viên sẽ đọc rồi mới đăng.",
          )}
          image={site.banners["contribute"]?.image ?? ""}
          position={site.banners["contribute"]?.crop}
        />
        <div className="ct-grid">
          <form
            id="contribute-form"
            className="ct-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (lock.current) return;
              lock.current = true;
              setBusy(true);
              setError("");
              try {
                const f = new FormData(e.currentTarget);
                photos.forEach((p) => p.url && f.append("image", p.url));
                const r = await contribute(f);
                if (r.ok) {
                  setDone(true);
                  window.scrollTo(0, 0);
                } else setError(r.message);
              } catch {
                setError(t("Chưa gửi được địa điểm. Hãy thử lại."));
              } finally {
                lock.current = false;
                setBusy(false);
              }
            }}
          >
            <section className="ct-step">
              <h2>
                <span>1</span>
                {t("Giới thiệu địa điểm")}
              </h2>
              <div className="form-grid">
                <label className="wide">
                  {t("Tên địa điểm *")}
                  <input
                    required
                    maxLength={180}
                    name="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("Ví dụ: Mì Quảng bà Hai")}
                  />
                </label>
                <label className="wide">
                  {t("Danh mục *")}
                  <select name="category" required value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="">{t("Chọn danh mục")}</option>
                    {Object.entries(categories).map(([k, c]) => (
                      <option key={k} value={k}>
                        {t(c.label)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wide">
                  {t("Mô tả ngắn *")}
                  <textarea
                    required
                    maxLength={160}
                    rows={2}
                    name="short_description"
                    value={short}
                    onChange={(e) => setShort(e.target.value)}
                    placeholder={t("Một hai câu để người đọc biết đây là nơi nào, có gì đặc biệt.")}
                  />
                  <small>{t("{n}/160 ký tự", { n: short.length })}</small>
                </label>
                <label className="wide">
                  {t("Trải nghiệm, câu chuyện hoặc món ngon *")}
                  <textarea
                    required
                    name="description"
                    maxLength={10000}
                    rows={5}
                    value={story}
                    onChange={(e) => setStory(e.target.value)}
                    placeholder={t(
                      "Nên ghé lúc nào, gọi món gì, đi đường nào, có điều gì chỉ người địa phương mới biết.",
                    )}
                  />
                </label>
              </div>
            </section>
            <section className="ct-step">
              <h2>
                <span>2</span>
                {t("Ở đâu, khi nào")}
              </h2>
              <div className="form-grid">
                <label>
                  {t("Xã mới *")}
                  <select name="commune_new" required value={commune} onChange={(e) => setCommune(e.target.value)}>
                    <option value="">{t("Chọn xã")}</option>
                    {communeNames.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Xã cũ")}
                  <select
                    name="commune_old"
                    aria-label={t("Xã cũ trước sáp nhập")}
                    key={commune}
                    defaultValue=""
                    disabled={!commune}
                  >
                    <option value="">{commune ? t("Không rõ / không chọn") : t("Chọn xã mới trước")}</option>
                    {oldCommunesOf(site.communes, commune).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wide">
                  {t("Địa chỉ hiện tại *")}
                  <input
                    name="address_new"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("Số nhà, thôn, đường…")}
                  />
                </label>
                <label>
                  {t("Khoảng giá")}
                  <input name="price_range" placeholder="20.000đ – 40.000đ" />
                </label>
                <label>
                  {t("Giờ mở cửa")}
                  <select value={hoursMode} onChange={(e) => setHoursMode(e.target.value)}>
                    <option value="">{t("Không rõ")}</option>
                    <option value="all">{t("Cả ngày")}</option>
                    <option value="range">{t("Giờ cụ thể")}</option>
                    <option value="call">{t("Liên hệ trước")}</option>
                  </select>
                </label>
                {hoursMode === "range" && (
                  <>
                    <label>
                      {t("Mở lúc")}
                      <input type="time" required value={openAt} onChange={(e) => setOpenAt(e.target.value)} />
                    </label>
                    <label>
                      {t("Đóng lúc")}
                      <input type="time" required value={closeAt} onChange={(e) => setCloseAt(e.target.value)} />
                    </label>
                  </>
                )}
                <input
                  type="hidden"
                  name="opening_hours"
                  value={
                    hoursMode === "all"
                      ? "Cả ngày"
                      : hoursMode === "call"
                        ? "Liên hệ trước"
                        : hoursMode === "range"
                          ? openAt + " – " + closeAt
                          : ""
                  }
                />
              </div>
            </section>
            <section className="ct-step">
              <h2>
                <span>3</span>
                {t("Vị trí trên bản đồ")}
              </h2>
              <div className="form-grid">
                <LocationFields
                  lat={lat}
                  lng={lng}
                  required
                  onChange={(a, b) => {
                    setLat(a);
                    setLng(b);
                    setHint("");
                  }}
                />
                <details className="wide ct-map-link">
                  <summary>{t("Dán liên kết Google Maps")}</summary>
                  <label>
                    <input
                      type="text"
                      aria-label={t("Liên kết Google Maps")}
                      placeholder={t("https://maps.google.com/…")}
                      onChange={(e) => {
                        const v = e.target.value,
                          p = parseMapsURL(v);
                        if (p) pick(p);
                        else setHint(v ? t("Liên kết chưa có tọa độ. Mở Google Maps rồi sao chép URL đầy đủ.") : "");
                      }}
                    />
                  </label>
                  {hint && <small role="status">{hint}</small>}
                </details>
              </div>
            </section>
            <section className="ct-step">
              <h2>
                <span>4</span>
                {t("Ảnh và người đóng góp")}
              </h2>
              <label className={"ct-drop" + (photos.length >= 3 ? " full" : "")}>
                <ImagePlus size={28} />
                <b>{t("Thêm ảnh")}</b>
                <small>{t("Tối đa 3 ảnh JPG, PNG, WebP hoặc AVIF, mỗi ảnh tối đa 3 MB.")}</small>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  multiple
                  disabled={photos.length >= 3}
                  onChange={(e) => {
                    void upload(Array.from(e.target.files || []));
                    e.target.value = "";
                  }}
                />
              </label>
              {photos.length > 0 && (
                <div className="ct-photos">
                  {photos.map((p) => (
                    <div key={p.id} className="ct-photo">
                      {p.url ? (
                        <img src={p.url} alt={t("Ảnh đã tải")} />
                      ) : (
                        <div className="ct-photo-wait">{p.error ? t("Lỗi") : p.progress + "%"}</div>
                      )}
                      <button
                        type="button"
                        aria-label={t("Bỏ ") + p.name}
                        onClick={() => setPhotos((s) => s.filter((x) => x.id !== p.id))}
                      >
                        <X size={14} />
                      </button>
                      {p.error && <small>{p.error}</small>}
                    </div>
                  ))}
                </div>
              )}
              <div className="form-grid">
                <label className="wide">
                  {t("Tên người đóng góp")}
                  <input
                    name="contributor_name"
                    value={who}
                    onChange={(e) => setWho(e.target.value)}
                    placeholder={t("Người con Thăng Bình")}
                  />
                </label>
                <label className="wide">
                  {t("Ghi chú thổ địa")}
                  <textarea
                    name="contributor_note"
                    rows={2}
                    placeholder={t("Mẹo nhỏ mà chỉ người địa phương biết (không bắt buộc).")}
                  />
                </label>
              </div>
            </section>
            <label className="trap" aria-hidden="true">
              {t("Website")}
              <input name="website_url" autoComplete="off" tabIndex={-1} />
            </label>
          </form>
          <aside className="ct-side">
            <div className="ct-preview">
              <p className="ct-label">{t("Xem trước")}</p>
              <div className="ct-card">
                <div className="ct-cover">
                  {cover ? (
                    <img src={cover} alt="" />
                  ) : (
                    <span>{cat ? <cat.icon size={34} /> : <ImagePlus size={34} />}</span>
                  )}
                </div>
                <small>
                  {cat ? cat.label : t("Danh mục")} · {commune || t("Xã")}
                </small>
                <h3>{name.trim() || t("Tên địa điểm")}</h3>
                <p>{short.trim() || t("Mô tả ngắn của địa điểm sẽ hiện ở đây.")}</p>
                <span className="ct-by">
                  {t("Ghi bởi")} {who.trim() || t("Người con Thăng Bình")}
                </span>
              </div>
            </div>
            <div className="ct-check">
              <p className="ct-label">
                {t("Hoàn thành {n}/{n2}", { n: checks.filter(([, ok]) => ok).length, n2: checks.length })}
              </p>
              <ul>
                {checks.map(([step, ok]) => (
                  <li key={step} className={ok ? "ok" : ""}>
                    <span>{ok ? <Check size={13} /> : <MapPin size={11} />}</span>
                    {t(step)}
                  </li>
                ))}
              </ul>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button form="contribute-form" className="btn" disabled={busy || uploading || !ready}>
                <Send size={16} />
                {busy ? t("Đang gửi…") : uploading ? t("Đang tải ảnh…") : t("Gửi địa điểm để duyệt")}
              </button>
              {!ready && <small>{t("Hoàn thành các mục bắt buộc để gửi.")}</small>}
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
