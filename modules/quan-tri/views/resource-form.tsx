"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import type { Field, Section, Values } from "@/modules/quan-tri/models/types";
import { parseMapsURL } from "@/shared/lib/geo";
import { photo } from "@/shared/lib/img";
import { maxBytes, uploadPhoto } from "@/shared/lib/cloudinary";
import LocationFields from "@/modules/ban-do/views/LocationFields";
import ImageEditor from "./place-image-editor";
import { deleteResource, saveResource } from "@/modules/quan-tri/controllers/resource.controller";

// Trạng thái biểu mẫu: tiếng Việt và tiếng Anh nằm cạnh nhau; dòng danh sách giữ cả hai nên đổi thứ tự không lệch bản dịch.
type Row = { id: number; vi: Values; en: Values };
type State = { vi: Values; en: Values };
let seq = 0;
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));

function toState(fields: Field[], data: Values, en: Values): State {
  const vi: Values = {},
    tr: Values = {};
  for (const f of fields) {
    if (f.type === "location") {
      vi.lat = text(data.lat);
      vi.lng = text(data.lng);
    } else if (f.type === "images") {
      vi[f.name] = Array.isArray(data[f.name]) ? data[f.name] : [];
    } else if (f.type === "list") {
      const rows = (Array.isArray(data[f.name]) ? data[f.name] : []) as Values[];
      const other = (Array.isArray(en[f.name]) ? en[f.name] : []) as Values[];
      vi[f.name] = rows.map((row, i): Row => ({ id: ++seq, ...toState(f.fields!, row, other[i] ?? {}) }));
    } else if (f.type === "lines") {
      vi[f.name] = ((data[f.name] as string[] | undefined) ?? []).join("\n");
      tr[f.name] = ((en[f.name] as string[] | undefined) ?? []).join("\n");
    } else {
      const fallback = f.type === "select" && f.required ? (f.options?.[0]?.[0] ?? "") : "";
      vi[f.name] = text(data[f.name] ?? fallback);
      if (f.en) tr[f.name] = text(en[f.name]);
    }
  }
  return { vi, en: tr };
}

function toPayload(fields: Field[], s: State): State {
  const vi = { ...s.vi },
    en = { ...s.en };
  for (const f of fields) {
    if (f.type !== "list") continue;
    const rows = (s.vi[f.name] as Row[]).map((r) => toPayload(f.fields!, r));
    vi[f.name] = rows.map((r) => r.vi);
    en[f.name] = rows.map((r) => r.en);
  }
  return { vi, en };
}

function ImageField({
  value,
  onChange,
  onBusy,
  label,
  crop,
}: {
  crop?: string;
  value: string;
  onChange: (v: string) => void;
  onBusy: (b: boolean) => void;
  label: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > maxBytes) return setError("Ảnh tối đa 3 MB.");
    setProgress(0);
    onBusy(true);
    try {
      onChange(await uploadPhoto(file, setProgress));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải ảnh thất bại.");
    } finally {
      setProgress(null);
      onBusy(false);
    }
  }
  return (
    <div className="af-image">
      <div className="af-image-preview">
        {value ? (
          <a href={value} target="_blank" rel="noreferrer">
            <img src={photo(value, 800)} alt="" style={{ objectPosition: crop || "center" }} />
          </a>
        ) : (
          <ImagePlus size={24} />
        )}
      </div>
      <div className="af-image-tools">
        <label className="outline af-file">
          {progress === null ? (value ? "Đổi ảnh" : "Tải ảnh lên") : `Đang tải ${progress}%`}
          <input
            type="file"
            aria-label={label}
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={progress !== null}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {value && (
          <button type="button" className="af-link" onClick={() => onChange("")}>
            Bỏ ảnh
          </button>
        )}
        <details className="af-url">
          <summary>Dùng đường dẫn ảnh có sẵn</summary>
          <input
            value={value}
            aria-label={label + " (đường dẫn)"}
            placeholder="https://res.cloudinary.com/…"
            onChange={(e) => onChange(e.target.value.trim())}
          />
        </details>
        {error && (
          <small className="adm-error" role="alert">
            {error}
          </small>
        )}
      </div>
    </div>
  );
}

function Input({
  f,
  value,
  onChange,
  label,
  locked,
}: {
  f: Field;
  value: string;
  onChange: (v: string) => void;
  label: string;
  locked?: boolean;
}) {
  const common = {
    value,
    "aria-label": label,
    maxLength: f.maxLength,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  if (f.type === "textarea" || f.type === "lines") return <textarea rows={f.rows ?? 3} {...common} />;
  if (f.type === "select")
    return (
      <select value={value} aria-label={label} onChange={(e) => onChange(e.target.value)}>
        {value && !f.options!.some(([v]) => v === value) && (
          <option value={value}>{value} (không còn trong danh sách)</option>
        )}
        {f.options!.map(([v, name]) => (
          <option key={v} value={v}>
            {name}
          </option>
        ))}
      </select>
    );
  return (
    <input type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"} readOnly={locked} {...common} />
  );
}

function Fields({
  fields,
  state,
  set,
  onBusy,
  editing,
}: {
  fields: Field[];
  state: State;
  set: (fn: (s: State) => State) => void;
  onBusy: (key: string, busy: boolean) => void;
  editing: boolean;
}) {
  const [link, setLink] = useState("");
  const setVi = (name: string, v: unknown) => set((s) => ({ ...s, vi: { ...s.vi, [name]: v } }));
  return (
    <div className="af-fields">
      {fields.map((f) => {
        const label = f.label + (f.required ? " *" : "");
        if (f.type === "location")
          return (
            <div key={f.name} className="af-wide af-location">
              <b>{label}</b>
              <label>
                Dán link Google Maps để lấy tọa độ
                <input
                  value={link}
                  placeholder="https://maps.google.com/…"
                  onChange={(e) => {
                    setLink(e.target.value);
                    const c = parseMapsURL(e.target.value);
                    if (c) set((s) => ({ ...s, vi: { ...s.vi, lat: c[0].toFixed(6), lng: c[1].toFixed(6) } }));
                  }}
                />
              </label>
              <div className="af-latlng">
                <LocationFields
                  lat={text(state.vi.lat)}
                  lng={text(state.vi.lng)}
                  onChange={(lat, lng) => set((s) => ({ ...s, vi: { ...s.vi, lat, lng } }))}
                />
              </div>
            </div>
          );
        if (f.type === "images")
          return (
            <div key={f.name} className="af-wide">
              <ImageEditor
                title={f.label}
                max={f.max}
                images={state.vi[f.name] as string[]}
                onChange={(list) => setVi(f.name, list)}
                onBlockedChange={(b) => onBusy(f.name, b)}
              />
            </div>
          );
        if (f.type === "image")
          return (
            <div key={f.name} className="af-wide">
              <b>{label}</b>
              <ImageField
                label={f.label}
                crop={text(state.vi[fields.find((x) => x.cropOf === f.name)?.name ?? ""])}
                value={text(state.vi[f.name])}
                onChange={(v) => setVi(f.name, v)}
                onBusy={(b) => onBusy(f.name, b)}
              />
            </div>
          );
        if (f.type === "list") {
          const rows = state.vi[f.name] as Row[];
          const change = (next: (rows: Row[]) => Row[]) =>
            set((s) => ({ ...s, vi: { ...s.vi, [f.name]: next(s.vi[f.name] as Row[]) } }));
          const move = (i: number, d: number) =>
            change((r) => {
              const out = [...r];
              [out[i], out[i + d]] = [out[i + d], out[i]];
              return out;
            });
          return (
            <div key={f.name} className="af-wide af-list">
              <b>{label}</b>
              {rows.map((row, i) => (
                <fieldset key={row.id}>
                  <legend>
                    {f.item} {i + 1}
                  </legend>
                  <div className="af-row-actions">
                    <button
                      type="button"
                      title="Chuyển lên"
                      aria-label="Chuyển lên"
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      title="Chuyển xuống"
                      aria-label="Chuyển xuống"
                      disabled={i === rows.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      title="Xóa dòng"
                      aria-label="Xóa dòng"
                      onClick={() => change((r) => r.filter((x) => x.id !== row.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <Fields
                    fields={f.fields!}
                    state={row}
                    editing={editing}
                    onBusy={(k, b) => onBusy(`${f.name}.${row.id}.${k}`, b)}
                    set={(fn) => change((r) => r.map((x) => (x.id === row.id ? { id: x.id, ...fn(x) } : x)))}
                  />
                </fieldset>
              ))}
              <button
                type="button"
                className="outline af-add"
                onClick={() => change((r) => [...r, { id: ++seq, ...toState(f.fields!, {}, {}) }])}
              >
                <Plus size={15} />
                Thêm {f.item}
              </button>
            </div>
          );
        }
        const locked = editing && f.lockOnEdit;
        const wide = f.en || f.type === "textarea" || f.type === "lines";
        return (
          <div key={f.name} className={"af-field" + (wide ? " af-wide" : "")}>
            <div className={f.en ? "af-pair" : undefined}>
              <label className={f.en ? "af-vi" : undefined}>
                <span>
                  {label}
                  {f.en && <i>Tiếng Việt</i>}
                </span>
                <Input
                  f={f}
                  label={f.label}
                  locked={locked}
                  value={text(state.vi[f.name])}
                  onChange={(v) => setVi(f.name, v)}
                />
              </label>
              {f.en && (
                <label className="af-en">
                  <span>
                    {f.label}
                    <i>English</i>
                  </span>
                  <Input
                    f={f}
                    label={f.label + " (English)"}
                    value={text(state.en[f.name])}
                    onChange={(v) => set((s) => ({ ...s, en: { ...s.en, [f.name]: v } }))}
                  />
                </label>
              )}
            </div>
            {(f.hint || locked) && <small>{locked ? "Không đổi được sau khi đã tạo." : f.hint}</small>}
          </div>
        );
      })}
    </div>
  );
}

export default function ResourceForm({
  slug,
  id,
  sections,
  data,
  en,
  singular,
  name,
  canDelete,
}: {
  slug: string;
  id: string;
  sections: Section[];
  data: Values;
  en: Values;
  singular: string;
  name?: string;
  canDelete?: boolean;
}) {
  const fields = sections.flatMap((s) => s.fields);
  const [state, setState] = useState<State>(() => toState(fields, data, en));
  const [message, setMessage] = useState<{ error?: string; ok?: string }>({});
  // Không dùng useTransition: máy chủ đã tự làm mới trang sau khi lưu, gộp vào dễ làm nút kẹt ở trạng thái chờ.
  const [busy, setBusy] = useState(false);
  async function start(work: () => Promise<void>) {
    setBusy(true);
    try {
      await work();
    } catch {
      setMessage({ error: "Không thể kết nối. Vui lòng thử lại." });
    } finally {
      setBusy(false);
    }
  }
  const uploading = useRef(new Set<string>());
  const [blocked, setBlocked] = useState(false);
  const saved = useRef("");
  // Sau khi thêm hoặc xóa thì tải trang mới hẳn: router.replace ngay sau revalidate đôi khi bị bỏ qua.
  const leaving = useRef(false);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const translated = fields.some((f) => f.en || f.fields?.some((x) => x.en));
  const snapshot = JSON.stringify(toPayload(fields, state));
  if (!saved.current) saved.current = snapshot;
  const dirty = snapshot !== saved.current;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      if (!leaving.current) e.preventDefault();
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  function onBusy(key: string, value: boolean) {
    if (value) uploading.current.add(key);
    else uploading.current.delete(key);
    setBlocked(uploading.current.size > 0);
  }

  return (
    <form
      data-lang={lang}
      className={"af" + (fields.some((f) => f.en || f.type === "list") ? "" : " af-narrow")}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (blocked || busy) return;
        void start(async () => {
          const result = await saveResource(slug, id, toPayload(fields, state));
          if (result.error) return setMessage(result);
          leaving.current = true;
          window.location.assign(`/admin/${slug}?da=luu`);
        });
      }}
    >
      {translated && (
        <div className="af-lang" role="group" aria-label="Ngôn ngữ đang sửa">
          {(["vi", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l === "vi" ? "Tiếng Việt" : "English"}
            </button>
          ))}
        </div>
      )}
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <Fields fields={section.fields} state={state} set={setState} onBusy={onBusy} editing={!!id} />
        </section>
      ))}
      <div className="af-bar">
        <button className="btn" disabled={busy || blocked}>
          {busy ? "Đang lưu…" : id ? "Lưu thay đổi" : "Thêm " + singular}
        </button>
        <span role="status" className={message.error ? "adm-error" : ""}>
          {message.error ||
            (blocked ? "Đang tải ảnh hoặc có ảnh lỗi." : !busy && (dirty ? "Có thay đổi chưa lưu." : message.ok))}
        </span>
        {canDelete && (
          <button
            type="button"
            className="af-link danger"
            disabled={busy}
            onClick={() => {
              if (
                !confirm(
                  `Xóa vĩnh viễn “${name}”?` +
                    (slug === "dia-diem" ? " Báo cáo và chia sẻ của địa điểm này cũng bị xóa." : ""),
                )
              )
                return;
              void start(async () => {
                await deleteResource(slug, id);
                leaving.current = true;
                window.location.replace(`/admin/${slug}`);
              });
            }}
          >
            <Trash2 size={15} />
            Xóa
          </button>
        )}
      </div>
    </form>
  );
}
