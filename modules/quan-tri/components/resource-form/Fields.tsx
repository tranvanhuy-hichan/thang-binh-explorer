"use client";
import { Fragment } from "react";
import type { Field } from "@/modules/quan-tri/types";
import ImageEditor from "@/modules/quan-tri/components/place-image-editor";
import ImageField from "./ImageField";
import ListInput from "./ListInput";
import LocationInput from "./LocationInput";
import { text, type State } from "./state";
import TextInput from "./TextInput";

type Props = {
  fields: Field[];
  state: State;
  set: (update: (state: State) => State) => void;
  onBusy: (key: string, busy: boolean) => void;
  editing: boolean;
};

/** Chọn ô nhập phù hợp cho từng trường đã khai báo trong resources.ts. */
export default function Fields({ fields, state, set, onBusy, editing }: Props) {
  const setVi = (name: string, v: unknown) => set((s) => ({ ...s, vi: { ...s.vi, [name]: v } }));

  function renderField(f: Field) {
    const label = f.label + (f.required ? " *" : "");
    if (f.type === "location") return <LocationInput label={label} state={state} set={set} />;
    if (f.type === "images") {
      return (
        <div className="af-wide">
          <ImageEditor
            title={f.label}
            max={f.max}
            images={state.vi[f.name] as string[]}
            onChange={(list) => setVi(f.name, list)}
            onBlockedChange={(b) => onBusy(f.name, b)}
          />
        </div>
      );
    }
    if (f.type === "image") {
      const crop = fields.find((x) => x.cropOf === f.name)?.name ?? "";
      return (
        <div className="af-wide">
          <b>{label}</b>
          <ImageField
            label={f.label}
            crop={text(state.vi[crop])}
            value={text(state.vi[f.name])}
            onChange={(v) => setVi(f.name, v)}
            onBusy={(b) => onBusy(f.name, b)}
          />
        </div>
      );
    }
    if (f.type === "list") {
      return <ListInput f={f} label={label} state={state} set={set} onBusy={onBusy} editing={editing} />;
    }
    return <TextInput f={f} label={label} state={state} set={set} editing={editing} />;
  }

  return (
    <div className="af-fields">
      {fields.map((f) => (
        <Fragment key={f.name}>{renderField(f)}</Fragment>
      ))}
    </div>
  );
}
