import "server-only";
import { listFestivals } from "./festival.model";
import { nextOccurrence } from "./events";

/** Lễ hội có ngày cụ thể, gần nhất đứng trước. */
export async function listUpcoming(limit: number) {
  const festivals = await listFestivals();
  const upcoming = [];
  for (const festival of festivals) {
    const when = nextOccurrence(festival);
    if (when) upcoming.push({ festival, when });
  }
  return upcoming.sort((a, b) => a.when.daysLeft - b.when.daysLeft).slice(0, limit);
}
