import { sql, isUUID } from "@/shared/db/db";
import { connected } from "@/shared/db/config";
import { clientIp, limited } from "@/shared/lib/rate";

const actions = new Set(["save", "checkin", "want", "worth", "tasty", "directions"]);
const PUBLIC_PATH =
  /^\/(?:(?:kham-pha|ban-do|gan-toi|cong-dong|tien-ich|co-quan|cua-toi|dong-gop)|(?:dia-diem|le-hoi|lich-trinh|cam-nang|gioi-thieu)(?:\/[a-z0-9-]{1,120})?)?$/;
const done = () => new Response(null, { status: 204 });

export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (!connected || (site && site !== "same-origin")) return done();
  if (limited("stats:" + (await clientIp()), 120, 10 * 60_000)) return done();
  try {
    const raw = await req.text();
    if (raw.length > 500) return done();
    const { kind, ref } = JSON.parse(raw) as { kind?: string; ref?: string };
    if (typeof kind !== "string" || typeof ref !== "string") return done();
    if (kind === "view" ? !PUBLIC_PATH.test(ref) : !actions.has(kind) || !isUUID(ref)) return done();
    await sql(
      `insert into thangbinh.stats_daily(day,kind,ref,count) values((now() at time zone 'Asia/Ho_Chi_Minh')::date,$1,$2,1)
       on conflict(day,kind,ref) do update set count=thangbinh.stats_daily.count+1`,
      [kind, ref],
    );
  } catch {}
  return done();
}
