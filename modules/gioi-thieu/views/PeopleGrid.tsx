"use client";
import { usePathname, useRouter } from "next/navigation";
import { useT } from "@/shared/i18n/client";
import { usePageParams } from "@/shared/lib/nav";
import { firstYear, isLiving, type Person } from "@/modules/gioi-thieu/models/people";
import PersonCard from "./PersonCard";
import PersonDialog from "./PersonDialog";

const PARAM = "nguoi";

/** Lưới danh nhân. Người đang xem nằm trên URL (?nguoi=…) để chia sẻ được và nút quay lại đóng được hộp thoại. */
export default function PeopleGrid({ people }: { people: Person[] }) {
  const t = useT();
  const router = useRouter();
  const inPath = usePathname().match(/^\/gioi-thieu\/([^/]+)$/)?.[1];
  // Bấm thẻ thì tên nằm ở ?nguoi=; vào thẳng địa chỉ riêng của một người thì nằm ngay trong đường dẫn.
  const slug = usePageParams().get(PARAM) ?? inPath;
  const selected = people.find((p) => p.slug === slug);

  // Tách người đã khuất và người đang sống để người xem không nhầm, mỗi nhóm xếp theo thời gian.
  const sorted = [...people].sort((a, b) => firstYear(a) - firstYear(b));
  const groups = [
    { title: "Tưởng nhớ tiền nhân", list: sorted.filter((p) => !isLiving(p)) },
    { title: "Gương mặt đương thời", list: sorted.filter((p) => isLiving(p)) },
  ];

  function open(next: string) {
    history.pushState({ personDialog: true }, "", `/gioi-thieu?${PARAM}=${encodeURIComponent(next)}`);
  }

  function close() {
    // Mở bằng cách bấm thẻ thì lùi lại; vào thẳng bằng liên kết thì chỉ bỏ tham số, tránh rời trang.
    if (history.state?.personDialog) {
      history.back();
      return;
    }
    // Đang ở địa chỉ riêng của một người thì phải chuyển hẳn về trang danh sách, chỉ đổi thanh địa chỉ thì các thẻ khác không mở được.
    if (inPath) {
      router.replace("/gioi-thieu", { scroll: false });
      return;
    }
    history.replaceState(null, "", location.pathname);
  }

  return (
    <>
      {groups.map((group) => {
        if (group.list.length === 0) return null;
        return (
          <div className="person-group" key={group.title}>
            <h3>{t(group.title)}</h3>
            <div className="person-grid" data-stagger data-reveal>
              {group.list.map((p, i) => (
                <PersonCard key={p.slug} p={p} i={i} onOpen={() => open(p.slug)} />
              ))}
            </div>
          </div>
        );
      })}
      {selected && <PersonDialog key={selected.slug} person={selected} closeLabel={t("Đóng")} onClose={close} />}
    </>
  );
}
