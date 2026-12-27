"use client";
import type { Field } from "@/modules/quan-tri/types";

export default function Input({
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
  const type = f.type === "number" || f.type === "url" ? f.type : "text";
  return <input type={type} readOnly={locked} {...common} />;
}
