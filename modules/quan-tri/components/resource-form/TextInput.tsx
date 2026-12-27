"use client";
import type { Field } from "@/modules/quan-tri/types";
import Input from "./Input";
import { text, type State } from "./state";

type Props = {
  f: Field;
  label: string;
  state: State;
  set: (update: (state: State) => State) => void;
  editing: boolean;
};

/** Một ô chữ, số hoặc lựa chọn; kèm ô tiếng Anh nếu trường có bản dịch. */
export default function TextInput({ f, label, state, set, editing }: Props) {
  const setVi = (name: string, v: unknown) => set((s) => ({ ...s, vi: { ...s.vi, [name]: v } }));
  const locked = editing && f.lockOnEdit;
  const wide = f.en || f.type === "textarea" || f.type === "lines";
  return (
    <div className={"af-field" + (wide ? " af-wide" : "")}>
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
}
