"use server";
import { after } from "next/server";
import { listCommunes } from "@/shared/content/queries";
import { connected } from "@/shared/db/config";
import { getT } from "@/shared/i18n/server";
import { reviewPost } from "@/shared/lib/ai-review";
import { HOUR_MS, SUCCESS, failure, isSpamBot, type ActionResult } from "@/shared/lib/form";
import { notify } from "@/shared/lib/notify";
import { clientIp, limited } from "@/shared/lib/rate";
import { insertProducer } from "./queries";
import { checkProducer } from "./service";

const SUBMITS_PER_HOUR = 3;
const DUPLICATE_KEY = "23505";

export async function submitProducer(form: FormData): Promise<ActionResult> {
  const t = await getT();
  if (isSpamBot(form)) return SUCCESS;
  if (!connected) return failure(t("Chưa kết nối cơ sở dữ liệu nên chưa thể nhận tin."));

  const communes = await listCommunes();
  const checked = checkProducer(
    form,
    communes.map((commune) => commune.name),
  );
  if ("error" in checked) return failure(t(checked.error));
  if (limited("producer:" + (await clientIp()), SUBMITS_PER_HOUR, HOUR_MS)) {
    return failure(t("Bạn gửi quá nhiều tin. Vui lòng thử lại sau."));
  }

  const { producer } = checked;
  let id: string;
  try {
    id = await insertProducer(producer);
  } catch (error) {
    if ((error as { code?: string }).code === DUPLICATE_KEY) return failure(t("Số điện thoại này đã đăng ký một hộ."));
    console.warn("submitProducer", error);
    return failure(t("Kết nối bị gián đoạn. Vui lòng thử lại."));
  }
  after(() => notify("🧺 Chợ quê chờ duyệt · " + producer.commune + "\n" + producer.name + ": " + producer.products));
  after(() => reviewPost("producers", id, producer.name + "\n" + producer.products));
  return SUCCESS;
}
