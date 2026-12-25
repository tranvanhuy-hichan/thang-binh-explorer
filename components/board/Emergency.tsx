import { getT } from "@/lib/i18n/server";

const EMERGENCY = [
  ["112", "Cứu nạn, cứu hộ"],
  ["113", "Công an"],
  ["114", "Cứu hỏa, cứu sập"],
  ["115", "Cấp cứu y tế"],
];

export default async function Emergency() {
  const t = await getT();
  return (
    <div className="cm-sos">
      {EMERGENCY.map(([number, name]) => (
        <a key={number} href={"tel:" + number}><b>{number}</b><span>{t(name)}</span></a>
      ))}
    </div>
  );
}
