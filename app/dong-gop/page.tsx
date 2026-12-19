"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { LocateFixed, CheckCircle2, X, Send, ImagePlus, Check, MapPin, MapPinned } from "lucide-react";
import { contribute } from "../actions";
import { uploadPhoto, maxBytes } from "@/lib/cloudinary";
import { parseMapsURL, coordinates } from "@/lib/geo";
import { categories } from "@/lib/categories";
import { communeNames, oldCommunesOf } from "@/lib/communes";
import { LocationPickerMap, LocationPickerModal } from "@/components/map/MapWrapper";
import PageHero from "@/components/PageHero";
type Photo = {
  id: string;
  name: string;
  progress: number;
  url?: string;
  error?: string;
};
export default function Contribute() {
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
    [locating, locate] = useState(false),
    [picker, setPicker] = useState(false),
    [photos, setPhotos] = useState<Photo[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  const lock = useRef(false);
  const point: [number, number] | null =
    lat && lng && coordinates(+lat, +lng) ? [+lat, +lng] : null;
  function pick([a, b]: [number, number]) {
    setLat(a.toFixed(6));
    setLng(b.toFixed(6));
    setHint("");
  }
  function here() {
    if (!navigator.geolocation) {
      setHint("Thiết bị chưa hỗ trợ định vị.");
      return;
    }
    locate(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        pick([p.coords.latitude, p.coords.longitude]);
        locate(false);
      },
      (e) => {
        setHint(
          e.code === 1
            ? "Bạn đã từ chối quyền vị trí. Hãy chọn trực tiếp trên bản đồ."
            : "Không lấy được vị trí. Hãy chạm vào bản đồ.",
        );
        locate(false);
      },
      { timeout: 12000 },
    );
  }
  async function upload(files: File[]) {
    setError("");
    if (photos.length + files.length > 3) {
      setError("Mỗi địa điểm được gửi tối đa 3 ảnh.");
      return;
    }
    if (
      files.some(
        (f) =>
          f.size > maxBytes ||
          !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
            f.type,
          ),
      )
    ) {
      setError("Mỗi ảnh phải là JPG, PNG, WebP hoặc AVIF và tối đa 3 MB.");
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
          setPhotos((s) =>
            s.map((p) => (p.id === items[i].id ? { ...p, ...v } : p)),
          );
        try {
          update({
            url: await uploadPhoto(f, (n) => update({ progress: n })),
            progress: 100,
          });
        } catch (e) {
          update({
            error: e instanceof Error ? e.message : "Tải ảnh thất bại.",
          });
        }
      }),
    );
  }
  if (done)
    return (
      <main className="document narrow success">
        <CheckCircle2 />
        <h1>Cảm ơn bạn đã góp một địa điểm!</h1>
        <p>
          Địa điểm đang trong hàng Chờ duyệt. Sau khi quản trị viên duyệt, mọi
          người sẽ tìm thấy địa điểm trên bản đồ.
        </p>
        <div className="actions">
          <Link className="outline" href="/">
            Quay lại khám phá
          </Link>
          <button
            className="btn"
            onClick={() => {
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
            }}
          >
            Gửi địa điểm khác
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
    <main className="document ct">
      <PageHero
        kicker="Đóng góp"
        title="Ghi lại một địa điểm"
        lead="Một quán ăn, một góc quê hay một điểm đến bạn yêu thích ở Thăng Bình. Quản trị viên sẽ đọc rồi mới đăng."
        image="/images/ha-lam.webp"
        position="center 40%"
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
              setError("Chưa gửi được địa điểm. Hãy thử lại.");
            } finally {
              lock.current = false;
              setBusy(false);
            }
          }}
        >
          <section className="ct-step">
            <h2>
              <span>1</span>Giới thiệu địa điểm
            </h2>
            <div className="form-grid">
              <label>
                Tên địa điểm *
                <input
                  required
                  maxLength={180}
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Mì Quảng bà Hai"
                />
              </label>
              <label>
                Danh mục *
                <select
                  name="category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Chọn danh mục</option>
                  {Object.entries(categories).map(([k, c]) => (
                    <option key={k} value={k}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wide">
                Mô tả ngắn *
                <textarea
                  required
                  maxLength={160}
                  rows={2}
                  name="short_description"
                  value={short}
                  onChange={(e) => setShort(e.target.value)}
                  placeholder="Một hai câu để người đọc biết đây là nơi nào, có gì đặc biệt."
                />
                <small>{short.length}/160 ký tự</small>
              </label>
              <label className="wide">
                Trải nghiệm, câu chuyện hoặc món ngon *
                <textarea
                  required
                  name="description"
                  maxLength={10000}
                  rows={5}
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Nên ghé lúc nào, gọi món gì, đi đường nào, có điều gì chỉ người địa phương mới biết."
                />
              </label>
            </div>
          </section>
          <section className="ct-step">
            <h2>
              <span>2</span>Ở đâu, khi nào
            </h2>
            <div className="form-grid">
              <label>
                Xã mới *
                <select
                  name="commune_new"
                  required
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                >
                  <option value="">Chọn xã</option>
                  {communeNames.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Xã cũ trước sáp nhập
                <select name="commune_old" key={commune} defaultValue="" disabled={!commune}>
                  <option value="">
                    {commune ? "Không rõ / không chọn" : "Chọn xã mới trước"}
                  </option>
                  {oldCommunesOf(commune).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wide">
                Địa chỉ hiện tại *
                <input
                  name="address_new"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, thôn, đường…"
                />
              </label>
              <label>
                Khoảng giá
                <input name="price_range" placeholder="20.000đ – 40.000đ" />
              </label>
              <div className="field-group">
                <label>
                  Giờ mở cửa
                  <select
                    value={hoursMode}
                    onChange={(e) => setHoursMode(e.target.value)}
                  >
                    <option value="">Không rõ</option>
                    <option value="all">Cả ngày</option>
                    <option value="range">Giờ cụ thể</option>
                    <option value="call">Liên hệ trước</option>
                  </select>
                </label>
                {hoursMode === "range" && (
                  <div className="time-range">
                    <label>
                      Mở lúc
                      <input
                        type="time"
                        required
                        value={openAt}
                        onChange={(e) => setOpenAt(e.target.value)}
                      />
                    </label>
                    <label>
                      Đóng lúc
                      <input
                        type="time"
                        required
                        value={closeAt}
                        onChange={(e) => setCloseAt(e.target.value)}
                      />
                    </label>
                  </div>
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
            </div>
          </section>
          <section className="ct-step">
            <h2>
              <span>3</span>Vị trí trên bản đồ
            </h2>
            <div className="ct-map">
              <div className="mini">
                <LocationPickerMap point={point} change={pick} />
              </div>
              <div className="ct-map-tools">
                <p>
                  Chạm vào bản đồ để đặt ghim, dán liên kết Google Maps hoặc
                  nhập tọa độ.
                </p>
                <button
                  type="button"
                  className="outline"
                  disabled={locating}
                  onClick={here}
                >
                  <LocateFixed size={16} />
                  {locating ? "Đang lấy vị trí…" : "Lấy vị trí hiện tại của tôi"}
                </button>
                <label>
                  Dán link Google Maps
                  <input
                    type="text"
                    placeholder="https://maps.google.com/…"
                    onChange={(e) => {
                      const v = e.target.value,
                        p = parseMapsURL(v);
                      if (p) pick(p);
                      else
                        setHint(
                          v
                            ? "Liên kết chưa có tọa độ. Mở Google Maps rồi sao chép URL đầy đủ."
                            : "",
                        );
                    }}
                  />
                </label>
                {hint && <p role="status">{hint}</p>}
                <div className="form-grid">
                  <label>
                    Vĩ độ *
                    <input
                      name="lat"
                      type="number"
                      required
                      step="any"
                      min={-90}
                      max={90}
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                    />
                  </label>
                  <label>
                    Kinh độ *
                    <input
                      name="lng"
                      type="number"
                      required
                      step="any"
                      min={-180}
                      max={180}
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                    />
                  </label>
                </div>
                <button type="button" className="btn ct-locate" onClick={() => setPicker(true)}>
                  <MapPinned size={17} /> Định vị
                </button>
                <LocationPickerModal
                  open={picker}
                  point={point}
                  onClose={() => setPicker(false)}
                  onConfirm={(p) => {
                    pick(p);
                    setPicker(false);
                  }}
                />
              </div>
            </div>
          </section>
          <section className="ct-step">
            <h2>
              <span>4</span>Ảnh và người đóng góp
            </h2>
            <label className={"ct-drop" + (photos.length >= 3 ? " full" : "")}>
              <ImagePlus size={28} />
              <b>Thêm ảnh</b>
              <small>Tối đa 3 ảnh JPG, PNG, WebP hoặc AVIF, mỗi ảnh tối đa 3 MB.</small>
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
                      <img src={p.url} alt="Ảnh đã tải" />
                    ) : (
                      <div className="ct-photo-wait">{p.error ? "Lỗi" : p.progress + "%"}</div>
                    )}
                    <button
                      type="button"
                      aria-label={"Bỏ " + p.name}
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
              <label>
                Tên người đóng góp
                <input
                  name="contributor_name"
                  value={who}
                  onChange={(e) => setWho(e.target.value)}
                  placeholder="Người con Thăng Bình"
                />
              </label>
              <label className="wide">
                Ghi chú thổ địa
                <textarea
                  name="contributor_note"
                  rows={2}
                  placeholder="Mẹo nhỏ mà chỉ người địa phương biết (không bắt buộc)."
                />
              </label>
            </div>
          </section>
          <label className="trap" aria-hidden="true">
            Website
            <input name="website_url" autoComplete="off" tabIndex={-1} />
          </label>
        </form>
        <aside className="ct-side">
          <div className="ct-preview">
            <p className="ct-label">Xem trước</p>
            <div className="ct-card">
              <div className="ct-cover">
                {cover ? (
                  <img src={cover} alt="" />
                ) : (
                  <span>{cat ? <cat.icon size={34} /> : <ImagePlus size={34} />}</span>
                )}
              </div>
              <small>
                {cat ? cat.label : "Danh mục"} · {commune || "Xã"}
              </small>
              <h3>{name.trim() || "Tên địa điểm"}</h3>
              <p>{short.trim() || "Mô tả ngắn của địa điểm sẽ hiện ở đây."}</p>
              <span className="ct-by">Ghi bởi {who.trim() || "Người con Thăng Bình"}</span>
            </div>
          </div>
          <div className="ct-check">
            <p className="ct-label">
              Hoàn thành {checks.filter(([, ok]) => ok).length}/{checks.length}
            </p>
            <ul>
              {checks.map(([t, ok]) => (
                <li key={t} className={ok ? "ok" : ""}>
                  <span>{ok ? <Check size={13} /> : <MapPin size={11} />}</span>
                  {t}
                </li>
              ))}
            </ul>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button
              form="contribute-form"
              className="btn"
              disabled={busy || uploading || !ready}
            >
              <Send size={16} />
              {busy ? "Đang gửi…" : uploading ? "Đang tải ảnh…" : "Gửi địa điểm để duyệt"}
            </button>
            {!ready && <small>Hoàn thành các mục bắt buộc để gửi.</small>}
          </div>
        </aside>
      </div>
    </main>
  );
}
