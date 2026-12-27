import { EMERGENCY } from "@/shared/content/emergency";
import { getT } from "@/shared/i18n/server";

export default async function Emergency() {
  const t = await getT();
  return (
    <div className="cm-sos">
      {EMERGENCY.map(([number, name]) => (
        <a key={number} href={"tel:" + number}>
          <b>{number}</b>
          <span>{t(name)}</span>
        </a>
      ))}
    </div>
  );
}
