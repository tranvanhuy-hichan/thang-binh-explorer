import { getFestival } from "@/modules/le-hoi/models/festival.model";
import { nextOccurrence } from "@/modules/le-hoi/models/events";

const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1");
const day = (iso: string, plus = 0) =>
  new Date(Date.parse(iso) + plus * 864e5).toISOString().slice(0, 10).replace(/-/g, "");

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const f = await getFestival((await params).slug);
  const next = f && nextOccurrence(f);
  if (!f || !next) return new Response("Not found", { status: 404 });
  const url = new URL(`/le-hoi/${f.slug}`, process.env.SITE_URL || req.url);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Thang Binh Explorer//VI",
    "BEGIN:VEVENT",
    `UID:${f.slug}-${next.start}@thangbinh`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${day(next.start)}`,
    `DTEND;VALUE=DATE:${day(next.end, 1)}`,
    `SUMMARY:${esc(f.name)}`,
    `LOCATION:${esc(f.location_text)}`,
    `DESCRIPTION:${esc(f.summary + "\n" + url.href)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(f.name)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${f.slug}.ics"`,
    },
  });
}
