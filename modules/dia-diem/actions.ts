"use server";
import { after } from "next/server";
import { listCommunes } from "@/shared/content/content";
import { connected } from "@/shared/db/config";
import { isUUID } from "@/shared/db/db";
import { getT } from "@/shared/i18n/server";
import { HOUR_MS, SUCCESS, failure, isSpamBot, type ActionResult } from "@/shared/lib/form";
import { notify } from "@/shared/lib/notify";
import { clientIp, limited } from "@/shared/lib/rate";
import { insertPendingPlace, insertReport } from "./queries";
import { checkPlace, checkReport } from "./service";

const PLACES_PER_HOUR = 5;
const REPORTS_PER_HOUR = 10;

export async function contribute(form: FormData): Promise<ActionResult> {
  const t = await getT();
  if (isSpamBot(form)) return SUCCESS;
  if (!connected) return failure(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận địa điểm."));
  if (limited("place:" + (await clientIp()), PLACES_PER_HOUR, HOUR_MS)) {
    return failure(t("Bạn gửi quá nhiều địa điểm. Vui lòng thử lại sau ít phút."));
  }

  const checked = checkPlace(form, await listCommunes());
  if ("error" in checked) return failure(t(checked.error));
  const { place } = checked;
  try {
    await insertPendingPlace(place);
  } catch {
    return failure(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("📍 Địa điểm chờ duyệt\n" + place.name + " · " + place.communeNew));
  return SUCCESS;
}

export async function reportPlace(form: FormData): Promise<ActionResult> {
  const t = await getT();
  if (isSpamBot(form)) return SUCCESS;
  if (!connected) return failure(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận báo cáo."));

  const checked = checkReport(form);
  if ("error" in checked) return failure(t(checked.error));
  const { report } = checked;
  if (!isUUID(report.placeId)) return failure(t("Địa điểm không hợp lệ."));
  if (limited("report:" + (await clientIp()), REPORTS_PER_HOUR, HOUR_MS)) {
    return failure(t("Bạn gửi quá nhiều báo cáo. Vui lòng thử lại sau ít phút."));
  }

  let isSaved: boolean;
  try {
    isSaved = await insertReport(report);
  } catch {
    return failure(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  if (!isSaved) return failure(t("Địa điểm không tồn tại hoặc chưa được duyệt."));
  after(() => notify("⚑ Báo cáo địa điểm\n" + report.reportType + " · " + report.placeId));
  return SUCCESS;
}
