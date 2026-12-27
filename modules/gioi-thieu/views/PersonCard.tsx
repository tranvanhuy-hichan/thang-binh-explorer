import Link from "next/link";
import { photo } from "@/shared/lib/img";
import { initials, type Person } from "@/modules/gioi-thieu/models/people";

function Avatar({ p, size }: { p: Person; size?: "lg" }) {
  if (p.photo) {
    return (
      <span className={"person-avatar photo" + (size ? " " + size : "")}>
        <img src={photo(p.photo, 480)} alt="" loading="lazy" />
      </span>
    );
  }
  return <span className={"person-avatar" + (size ? " " + size : "")}>{initials(p.name)}</span>;
}

export default function PersonCard({ p, i, onOpen }: { p: Person; i: number; onOpen: () => void }) {
  return (
    // Vẫn là thẻ liên kết để mở được ở thẻ mới; bấm thường thì mở hộp thoại.
    <Link
      href={`/gioi-thieu/${p.slug}`}
      data-dialog
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen();
      }}
      className="person-card"
      style={{ "--i": i } as React.CSSProperties}
    >
      <Avatar p={p} />
      <b>{p.name}</b>
      <small>{p.years}</small>
      <span className="person-role">{p.role}</span>
    </Link>
  );
}
