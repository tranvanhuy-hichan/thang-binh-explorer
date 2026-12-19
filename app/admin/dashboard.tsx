"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, EyeOff, LogOut, MapPin, MapPinned, MapPinOff, Pencil, Search, Trash2, X } from "lucide-react";
import type { Place, Report, CommunityNote } from "@/types/database";
import { categories } from "@/lib/categories";
import { normalize, parseMapsURL, coordinates } from "@/lib/geo";
import { communeNames } from "@/lib/communes";
import type { Office } from "@/lib/guides";
import { LocationPickerMap, LocationPickerModal } from "@/components/map/MapWrapper";
import { ago } from "@/lib/time";
import { logout } from "../login/actions";
import { moderate, saveOffice } from "./actions";
type OfficeRow = Office & { key: string };
const pinned = (o: Office) => typeof o.lat === "number" && typeof o.lng === "number";
const reasons = {
  closed: "Đã đóng cửa",
  wrong_address: "Sai địa chỉ",
  wrong_info: "Sai thông tin",
  spam: "Nội dung rác",
};
const statusText: Record<string, string> = { pending: "Chờ duyệt", approved: "Đã đăng", rejected: "Từ chối" };
function LatLngFields({ lat: lat0, lng: lng0 }: { lat: string; lng: string }) {
  const [p, setP] = useState({ lat: lat0, lng: lng0 }),
    [open, setOpen] = useState(false);
  const point: [number, number] | null = p.lat && p.lng && coordinates(+p.lat, +p.lng) ? [+p.lat, +p.lng] : null;
  return (
    <>
      <label>Vĩ độ<input name="lat" value={p.lat} onChange={(e) => setP({ ...p, lat: e.target.value })} /></label>
      <label>Kinh độ<input name="lng" value={p.lng} onChange={(e) => setP({ ...p, lng: e.target.value })} /></label>
      <button type="button" className="btn ct-locate wide" onClick={() => setOpen(true)}><MapPinned size={17} /> Định vị</button>
      <LocationPickerModal
        open={open}
        point={point}
        onClose={() => setOpen(false)}
        onConfirm={([a, b]) => {
          setP({ lat: a.toFixed(6), lng: b.toFixed(6) });
          setOpen(false);
        }}
      />
    </>
  );
}

export default function Dashboard({
  places,
  reports,
  notes,
  offices,
}: {
  places: Place[];
  reports: Report[];
  notes: CommunityNote[];
  offices: OfficeRow[];
}) {
  const [tab, setTab] = useState("pending"),
    [q, setQ] = useState(""),
    [cat, setCat] = useState(""),
    [editing, edit] = useState<Place | null>(null),
    [office, editOffice] = useState<OfficeRow | null>(null),
    [oArea, setOArea] = useState(""),
    [oPin, setOPin] = useState(""),
    [pt, setPt] = useState({ lat: "", lng: "" }),
    [picker, setPicker] = useState(false),
    [link, setLink] = useState(""),
    [msg, setMsg] = useState(""),
    [busy, lock] = useState(false);
  const router = useRouter();
  useEffect(() => {
    if (!editing && !office) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        edit(null);
        editOffice(null);
      }
    };
    addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [editing, office]);
  async function run(f: FormData, action: string) {
    if (busy) return;
    if (action === "delete" && !confirm("Xóa vĩnh viễn địa điểm và các báo cáo liên quan?")) return;
    f.set("action", action);
    lock(true);
    try {
      const err = await moderate(f);
      setMsg(err || "Đã lưu thay đổi.");
      if (!err) {
        edit(null);
        router.refresh();
      }
    } catch {
      setMsg("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      lock(false);
    }
  }
  function short(id: string, action: string, status = "") {
    const f = new FormData();
    f.set("id", id);
    f.set("original_status", status);
    void run(f, action);
  }
  function openOffice(o: OfficeRow) {
    editOffice(o);
    setPt({ lat: pinned(o) ? String(o.lat) : "", lng: pinned(o) ? String(o.lng) : "" });
    setLink("");
    setMsg("");
  }
  async function runOffice(f: FormData) {
    if (busy) return;
    lock(true);
    try {
      const err = await saveOffice(f);
      setMsg(err || "Đã lưu cơ quan.");
      if (!err) {
        editOffice(null);
        router.refresh();
      }
    } catch {
      setMsg("Không thể kết nối. Vui lòng thử lại.");
    } finally {
      lock(false);
    }
  }
  /** Duyệt nhanh từ danh sách: gửi đủ thông tin hiện có để máy chủ kiểm tra như khi sửa. */
  function quick(p: Place, action: string) {
    const f = new FormData();
    f.set("id", p.id);
    f.set("original_status", p.status);
    f.set("category", p.category);
    for (const k of ["name", "short_description", "description", "commune_new", "commune_old", "address_new", "opening_hours", "price_range", "admin_note"] as const) f.set(k, p[k] ?? "");
    f.set("lat", String(p.lat));
    f.set("lng", String(p.lng));
    void run(f, action);
  }
  const count = (s: string) => places.filter((p) => p.status === s).length,
    openReports = reports.filter((r) => r.status === "open").length,
    pendingNotes = notes.filter((n) => n.status === "pending").length;
  const rows = useMemo(
    () =>
      places.filter(
        (p) =>
          p.status === tab &&
          (!cat || p.category === cat) &&
          normalize(p.name + " " + p.commune_new + " " + p.contributor_name).includes(normalize(q)),
      ),
    [places, tab, cat, q],
  );
  const tabs: [string, string, number][] = [
    ["pending", "Chờ duyệt", count("pending")],
    ["approved", "Đã đăng", count("approved")],
    ["rejected", "Từ chối", count("rejected")],
    ["reports", "Báo cáo", openReports],
    ["notes", "Chia sẻ", pendingNotes],
    ["offices", "Cơ quan", offices.filter((o) => !pinned(o)).length],
  ];
  const placeTab = ["pending", "approved", "rejected"].includes(tab);
  return (
    <main className="document ad">
      <header className="ad-head">
        <div>
          <h1>Quản trị</h1>
          <p>{count("approved")} địa điểm đang đăng · {count("pending")} chờ duyệt · {openReports} báo cáo mở · {pendingNotes} chia sẻ chờ duyệt</p>
        </div>
        <button className="outline" onClick={() => void logout()}>
          <LogOut size={15} />Đăng xuất
        </button>
      </header>
      <nav className="ad-tabs" aria-label="Mục quản trị">
        {tabs.map(([k, label, n]) => (
          <button
            key={k}
            className={tab === k ? "on" : ""}
            onClick={() => {
              setTab(k);
              setQ("");
              setMsg("");
            }}
          >
            {label}
            {n > 0 && <i className={k === "reports" || k === "notes" || k === "pending" ? "hot" : ""}>{n}</i>}
          </button>
        ))}
      </nav>
      {msg && <p className="ad-msg" role="status">{msg}</p>}
      {placeTab && (
        <>
          <div className="ad-filter">
            <label>
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên, xã, người đóng góp" />
            </label>
            <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Danh mục">
              <option value="">Mọi danh mục</option>
              {Object.entries(categories).map(([k, c]) => (
                <option key={k} value={k}>{c.label}</option>
              ))}
            </select>
          </div>
          {rows.length === 0 && <p className="ad-empty">Không có địa điểm phù hợp.</p>}
          <ul className="ad-list">
            {rows.map((p) => {
              const c = categories[p.category];
              return (
                <li key={p.id}>
                  <div className="ad-thumb" style={{ background: c.soft, color: c.color }}>
                    {p.images[0] ? <img src={p.images[0]} alt="" /> : <c.icon size={22} />}
                  </div>
                  <div className="ad-main">
                    <b>{p.name}</b>
                    <span>{c.label} · {p.commune_new}{p.commune_old ? " (" + p.commune_old + ")" : ""} · {p.contributor_name} · {ago(p.created_at)}</span>
                  </div>
                  <span className={"ad-badge " + p.status}>{statusText[p.status]}</span>
                  <div className="ad-act">
                    {p.status === "pending" && (
                      <>
                        <button className="btn" disabled={busy} onClick={() => quick(p, "approve")} title="Duyệt và đăng"><Check size={15} />Duyệt</button>
                        <button className="outline" disabled={busy} onClick={() => quick(p, "reject")}><X size={15} />Từ chối</button>
                      </>
                    )}
                    <button className="outline" onClick={() => edit(p)}><Pencil size={15} />Sửa</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {tab === "reports" && (
        <>
          {!reports.length && <p className="ad-empty">Chưa có báo cáo.</p>}
          <ul className="ad-list">
            {reports.map((r) => {
              const p = places.find((x) => x.id === r.place_id);
              return (
                <li key={r.id} className="ad-note">
                  <div className="ad-main">
                    <b>{p?.name ?? "Địa điểm đã xóa"} <em>{reasons[r.report_type]}</em></b>
                    <span>{ago(r.created_at)}{r.reporter_contact ? " · " + r.reporter_contact : ""}</span>
                    <p>{r.details}</p>
                  </div>
                  <span className={"ad-badge " + (r.status === "open" ? "pending" : "approved")}>{r.status === "open" ? "Đang mở" : r.status === "resolved" ? "Đã xử lý" : "Đã bỏ qua"}</span>
                  <div className="ad-act">
                    {p && <button className="outline" onClick={() => edit(p)}><Pencil size={15} />Sửa địa điểm</button>}
                    {r.status === "open" && (
                      <>
                        <button className="btn" disabled={busy} onClick={() => short(r.id, "resolved")}><Check size={15} />Đã xử lý</button>
                        <button className="outline" disabled={busy} onClick={() => short(r.id, "dismissed")}>Bỏ qua</button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {tab === "notes" && (
        <>
          {notes.filter((n) => n.status !== "rejected").length === 0 && <p className="ad-empty">Chưa có chia sẻ cần quản lý.</p>}
          <ul className="ad-list">
            {notes.filter((n) => n.status !== "rejected").map((n) => (
              <li key={n.id} className="ad-note">
                <div className="ad-main">
                  <b>{places.find((p) => p.id === n.place_id)?.name} <em>{n.author}</em></b>
                  <span>{ago(n.created_at)}</span>
                  <p>{n.body}</p>
                </div>
                <span className={"ad-badge " + n.status}>{statusText[n.status]}</span>
                <div className="ad-act">
                  {n.status === "pending" ? (
                    <>
                      <button className="btn" disabled={busy} onClick={() => short(n.id, "publish_note")}><Check size={15} />Duyệt</button>
                      <button className="outline" disabled={busy} onClick={() => short(n.id, "reject_note")}><X size={15} />Từ chối</button>
                    </>
                  ) : (
                    <button className="outline" disabled={busy} onClick={() => short(n.id, "hide_note")}><EyeOff size={15} />Ẩn</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {tab === "offices" && (
        <>
          <div className="ad-filter three">
            <label>
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên, địa chỉ, số điện thoại" />
            </label>
            <select value={oArea} onChange={(e) => setOArea(e.target.value)} aria-label="Xã">
              <option value="">Mọi xã</option>
              {communeNames.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select value={oPin} onChange={(e) => setOPin(e.target.value)} aria-label="Trạng thái ghim">
              <option value="">Ghim: tất cả</option>
              <option value="yes">Đã ghim</option>
              <option value="no">Chưa ghim</option>
            </select>
          </div>
          {(() => {
            const rowsO = offices.filter(
              (o) =>
                (!oArea || o.name === oArea) &&
                (!oPin || (oPin === "yes") === pinned(o)) &&
                normalize([o.title, o.name, o.address, o.phone, o.label].join(" ")).includes(normalize(q)),
            );
            return (
              <>
                <p className="ad-sub">{rowsO.length} cơ quan · {offices.filter(pinned).length}/{offices.length} đã ghim trên bản đồ. Chỉ cơ quan đã ghim mới hiện trên bản đồ.</p>
                {rowsO.length === 0 && <p className="ad-empty">Không có cơ quan phù hợp.</p>}
                <ul className="ad-list">
                  {rowsO.map((o) => (
                    <li key={o.key} className="ad-office">
                      <div className="ad-thumb ad-code">{o.code}</div>
                      <div className="ad-main">
                        <b>{o.title} <em>Xã {o.name}</em></b>
                        <span>{o.address || "Chưa có địa chỉ"} · {o.phone || (o as { via?: string }).via || "Chưa có số điện thoại"}</span>
                      </div>
                      <span className={"ad-badge " + (pinned(o) ? "approved" : "pending")}>
                        {pinned(o) ? <><MapPin size={12} />Đã ghim</> : <><MapPinOff size={12} />Chưa ghim</>}
                      </span>
                      <div className="ad-act">
                        <button className="outline" onClick={() => openOffice(o)}><Pencil size={15} />Sửa</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            );
          })()}
        </>
      )}
      {editing && (
        <div className="ad-drawer" role="dialog" aria-modal="true" aria-label={"Sửa " + editing.name}>
          <button className="ad-scrim" aria-label="Đóng" onClick={() => edit(null)} />
          <form
            key={editing.id}
            className="ad-panel"
            onSubmit={(e) => {
              e.preventDefault();
              void run(new FormData(e.currentTarget), ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement)?.value || "save");
            }}
          >
            <header>
              <div>
                <h2>Sửa địa điểm</h2>
                <span className={"ad-badge " + editing.status}>{statusText[editing.status]}</span>
              </div>
              <button type="button" className="ad-x" aria-label="Đóng" onClick={() => edit(null)}><X size={20} /></button>
            </header>
            <div className="ad-body">
              <input type="hidden" name="id" value={editing.id} />
              <input type="hidden" name="original_status" value={editing.status} />
              <section>
                <h3>Thông tin chính</h3>
                <label>Tên địa điểm<input name="name" defaultValue={editing.name} required /></label>
                <label>
                  Danh mục
                  <select name="category" defaultValue={editing.category}>
                    {Object.entries(categories).map(([k, c]) => (
                      <option key={k} value={k}>{c.label}</option>
                    ))}
                  </select>
                </label>
                <label>Mô tả ngắn <small>(tối đa 160 ký tự)</small><textarea name="short_description" rows={2} maxLength={160} defaultValue={editing.short_description} /></label>
                <label>Mô tả chi tiết<textarea name="description" rows={8} maxLength={10000} defaultValue={editing.description} /></label>
              </section>
              <section>
                <h3>Địa chỉ và vị trí</h3>
                <label>Xã mới<input name="commune_new" defaultValue={editing.commune_new} /></label>
                <label>Xã cũ<input name="commune_old" defaultValue={editing.commune_old ?? ""} /></label>
                <label className="wide">Địa chỉ<input name="address_new" defaultValue={editing.address_new} /></label>
                <LatLngFields key={editing.id} lat={String(editing.lat ?? "")} lng={String(editing.lng ?? "")} />
              </section>
              <section>
                <h3>Tham quan</h3>
                <label>Khoảng giá<input name="price_range" defaultValue={editing.price_range ?? ""} /></label>
                <label>Giờ mở cửa<input name="opening_hours" defaultValue={editing.opening_hours ?? ""} /></label>
              </section>
              <section>
                <h3>Quản trị</h3>
                <label className="wide">Ghi chú quản trị <small>(chỉ quản trị viên thấy)</small><textarea name="admin_note" rows={2} defaultValue={editing.admin_note ?? ""} /></label>
                <p className="ad-meta">Gửi bởi <b>{editing.contributor_name}</b> · {new Date(editing.created_at).toLocaleString("vi-VN")}</p>
                {editing.contributor_note && <blockquote>{editing.contributor_note}</blockquote>}
                {editing.images.length > 0 && (
                  <div className="ad-imgs">
                    {editing.images.map((s, i) => (
                      <a key={i} href={s} target="_blank" rel="noreferrer"><img src={s} alt={editing.name} /></a>
                    ))}
                  </div>
                )}
              </section>
            </div>
            <footer>
              <div>
                {editing.status === "approved" && (
                  <Link className="ad-link" href={"/dia-diem/" + editing.slug} target="_blank"><ExternalLink size={15} />Xem trang</Link>
                )}
                {editing.status === "approved" && (
                  <button type="button" className="ad-link" disabled={busy} onClick={() => short(editing.id, "hide", editing.status)}><EyeOff size={15} />Ẩn</button>
                )}
                <button type="button" className="ad-link danger" disabled={busy} onClick={() => short(editing.id, "delete")}><Trash2 size={15} />Xóa</button>
              </div>
              <div>
                {editing.status === "pending" && (
                  <>
                    <button className="outline" value="reject" disabled={busy}>Từ chối</button>
                    <button className="btn" value="approve" disabled={busy}>Duyệt và đăng</button>
                  </>
                )}
                <button className={editing.status === "pending" ? "outline" : "btn"} value="save" disabled={busy}>Lưu</button>
              </div>
            </footer>
          </form>
        </div>
      )}
      {office && (
        <div className="ad-drawer" role="dialog" aria-modal="true" aria-label={"Sửa " + office.title}>
          <button className="ad-scrim" aria-label="Đóng" onClick={() => editOffice(null)} />
          <form
            key={office.key}
            className="ad-panel"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if ((e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "unpin") {
                f.set("lat", "");
                f.set("lng", "");
              }
              void runOffice(f);
            }}
          >
            <header>
              <div>
                <h2>{office.title}</h2>
                <span className="ad-badge approved">Xã {office.name}</span>
              </div>
              <button type="button" className="ad-x" aria-label="Đóng" onClick={() => editOffice(null)}><X size={20} /></button>
            </header>
            <div className="ad-body">
              <input type="hidden" name="key" value={office.key} />
              <section>
                <h3>Liên hệ</h3>
                <label className="wide">Địa chỉ<input name="address" defaultValue={office.address} maxLength={200} placeholder="Số nhà, đường, thôn…" /></label>
                <label>Số điện thoại<input name="phone" defaultValue={office.phone} maxLength={40} /></label>
                <label>Mô tả đầu mối<input name="label" defaultValue={office.label} maxLength={200} /></label>
                <label className="wide">Phụ trách việc gì<textarea name="about" rows={3} maxLength={500} defaultValue={office.about} /></label>
                <label className="wide">Nguồn thông tin<input name="source" defaultValue={office.source} maxLength={500} placeholder="https://…" /></label>
              </section>
              <section>
                <h3>Vị trí trên bản đồ <small>{pt.lat && pt.lng ? "Đã ghim" : "Chưa ghim, cơ quan sẽ không hiện trên bản đồ"}</small></h3>
                <div className="ad-pick">
                  <LocationPickerMap
                    point={pt.lat && pt.lng && coordinates(+pt.lat, +pt.lng) ? [+pt.lat, +pt.lng] : null}
                    change={([a, b]) => setPt({ lat: a.toFixed(6), lng: b.toFixed(6) })}
                  />
                </div>
                <label className="wide">
                  Dán link Google Maps để lấy tọa độ
                  <input
                    value={link}
                    onChange={(e) => {
                      setLink(e.target.value);
                      const c = parseMapsURL(e.target.value);
                      if (c) setPt({ lat: c[0].toFixed(6), lng: c[1].toFixed(6) });
                    }}
                    placeholder="https://maps.google.com/…"
                  />
                </label>
                <label>Vĩ độ<input name="lat" value={pt.lat} onChange={(e) => setPt({ ...pt, lat: e.target.value })} /></label>
                <label>Kinh độ<input name="lng" value={pt.lng} onChange={(e) => setPt({ ...pt, lng: e.target.value })} /></label>
                <button type="button" className="btn ct-locate wide" onClick={() => setPicker(true)}><MapPinned size={17} /> Định vị</button>
                <LocationPickerModal
                  open={picker}
                  point={pt.lat && pt.lng && coordinates(+pt.lat, +pt.lng) ? [+pt.lat, +pt.lng] : null}
                  onClose={() => setPicker(false)}
                  onConfirm={([a, b]) => {
                    setPt({ lat: a.toFixed(6), lng: b.toFixed(6) });
                    setPicker(false);
                  }}
                />
                <p className="ad-meta">Chạm vào bản đồ để đặt ghim. Để trống cả hai ô để bỏ ghim.</p>
              </section>
            </div>
            <footer>
              <div>
                {pinned(office) && <button className="ad-link danger" value="unpin" disabled={busy}><MapPinOff size={15} />Bỏ ghim</button>}
              </div>
              <div>
                <button type="button" className="outline" onClick={() => editOffice(null)}>Hủy</button>
                <button className="btn" value="save" disabled={busy}>Lưu</button>
              </div>
            </footer>
          </form>
        </div>
      )}
    </main>
  );
}
