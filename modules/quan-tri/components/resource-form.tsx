"use client";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteResource, saveResource } from "@/modules/quan-tri/resource-actions";
import type { Section, Values } from "@/modules/quan-tri/types";
import Fields from "./resource-form/Fields";
import { toPayload, toState, type State } from "./resource-form/state";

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
