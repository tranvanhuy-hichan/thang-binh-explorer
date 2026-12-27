"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import NoteForm from "./note-form";
import { useT } from "@/shared/i18n/client";
import { boardIcons } from "@/modules/cong-dong/board-kinds.icons";
import type { Place } from "@/shared/types/database";

type Props = {
  places: Pick<Place, "id" | "name">[];
  initial?: string;
  className: string;
  children: React.ReactNode;
};

/** Mở biểu mẫu kể chuyện trong hộp thoại. Vào từ trang địa điểm (có initial) thì mở sẵn. */
export default function StoryDialog({ places, initial, className, children }: Props) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const Icon = boardIcons.story;

  function open() {
    setIsOpen(true);
    dialog.current?.showModal();
  }
  useEffect(() => {
    if (initial && !dialog.current?.open) open();
  }, [initial]);

  return (
    <>
      <button type="button" className={className} onClick={open}>
        {children}
      </button>
      <dialog
        ref={dialog}
        className="pf pf-story cm-story"
        aria-label={t("Kể chuyện quê")}
        onClose={() => setIsOpen(false)}
      >
        <header className="pf-head">
          <span className="cm-ico" aria-hidden="true">
            <Icon size={22} />
          </span>
          <h2>{t("Kể chuyện quê")}</h2>
          <button type="button" className="pf-x" aria-label={t("Đóng")} onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </header>
        {isOpen && <NoteForm places={places} initial={initial} />}
      </dialog>
    </>
  );
}
