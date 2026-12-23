import Link from "next/link";
import { photo } from "@/lib/img";
import { initials, type Person } from "@/lib/people";

function Avatar({ p, size }: { p: Person; size?: "lg" }) {
  if (p.photo) {
    return (
      <span className={"person-avatar photo" + (size ? " " + size : "")}>
        <img src={photo(p.photo, 480)} alt="" loading="lazy" />
      </span>
    );
  }
  return (
    <span className={"person-avatar" + (size ? " " + size : "")}>
      {initials(p.name)}
    </span>
  );
}

export default function PersonCard({ p, i }: { p: Person; i: number }) {
  return (
    <Link
      href={`/gioi-thieu/${p.slug}`}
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
