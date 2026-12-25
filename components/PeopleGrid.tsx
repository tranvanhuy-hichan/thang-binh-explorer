"use client";
import { useT } from "@/lib/i18n/client";
import { usePageParams } from "@/lib/nav";
import type { Person } from "@/lib/people";
import PersonCard from "./PersonCard";
import PersonDialog from "./PersonDialog";

const PARAM = "nguoi";

/** Lưới danh nhân. Người đang xem nằm trên URL (?nguoi=…) để chia sẻ được và nút quay lại đóng được hộp thoại. */
export default function PeopleGrid({ people }: { people: Person[] }) {
  const t = useT();
  const slug = usePageParams().get(PARAM);
  const selected = people.find((p) => p.slug === slug);

  function open(next: string) {
    history.pushState({ personDialog: true }, "", `?${PARAM}=${encodeURIComponent(next)}`);
  }

  function close() {
    // Mở bằng cách bấm thẻ thì lùi lại; vào thẳng bằng liên kết thì chỉ bỏ tham số, tránh rời trang.
    if (history.state?.personDialog) {
      history.back();
      return;
    }
    history.replaceState(null, "", location.pathname);
  }

  return (
    <>
      <div className="person-grid" data-stagger data-reveal>
        {people.map((p, i) => (
          <PersonCard key={p.slug} p={p} i={i} onOpen={() => open(p.slug)} />
        ))}
      </div>
      {selected && <PersonDialog key={selected.slug} person={selected} closeLabel={t("Đóng")} onClose={close} />}
    </>
  );
}
