"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Field } from "@/modules/quan-tri/types";
import Fields from "./Fields";
import { nextRowId, toState, type Row, type State } from "./state";

type Props = {
  f: Field;
  label: string;
  state: State;
  set: (update: (state: State) => State) => void;
  onBusy: (key: string, busy: boolean) => void;
  editing: boolean;
};

/** Danh sách nhiều dòng (món ăn, mốc lịch sử…): thêm, xóa, đổi thứ tự. */
export default function ListInput({ f, label, state, set, onBusy, editing }: Props) {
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
    <div className="af-wide af-list">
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
        onClick={() => change((r) => [...r, { id: nextRowId(), ...toState(f.fields!, {}, {}) }])}
      >
        <Plus size={15} />
        Thêm {f.item}
      </button>
    </div>
  );
}
