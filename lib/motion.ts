/** Hiệu ứng mở trang trên điện thoại. Dùng Web Animations nên chỉ chạy một lần, trang được giữ lại không chạy lại khi quay về. */

const MOBILE_QUERY = "(max-width: 768px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const EASE = "cubic-bezier(.22,.8,.2,1)";
const RISE_MS = 460;
const FLY_MS = 440;
const FADE_MS = 260;
const STEP_MS = 65;
/** Mạng chậm quá mức này thì bỏ ảnh đang bay, nhường chỗ cho khung chờ. */
const FLY_LIMIT_MS = 5000;
const MAX_STEPS = 8;
const MIN_IMAGE_WIDTH = 80;

const HERO = ".pg-hero, .fv-hero, .ab-hero, .hm-hero, .pl-stage";
const HERO_TEXT = ".pg-hero-in > *, .fv-hero-copy > *, .ab-hero-copy > *, .hm-inner > *, .pl-head > *";
const PICTURE = "article figure, .person-page-photo, .trip-map";
const BLOCKS =
  "main > *, article > *, .person-page-head > div, .person-page-body > *, .detail-main > *, .detail-side > *, .stop-list > li, .destination, .reading-grid > a, .my-list > li, .og";

/** Thẻ hiện nguyên khối, không tách ảnh và nút bên trong. */
const CARD = ".destination";

/** Khung ảnh đầu trang theo mục (cao, lề hai bên, khoảng hở dưới thanh đầu trang, bo góc) để ảnh bay tới đúng chỗ.
    Chiều cao được cập nhật theo lần mở gần nhất. */
const heroBoxes: Record<string, { height: number; side: number; gap: number; radius: number }> = {
  "dia-diem": { height: 380, side: 16, gap: 12, radius: 14 },
  "le-hoi": { height: 360, side: 0, gap: 0, radius: 0 },
};

type Flight = { node: HTMLElement; section: string; done: Promise<unknown>; endsAt: number };
let flight: Flight | null = null;

export function canAnimate() {
  return matchMedia(MOBILE_QUERY).matches && !matchMedia(REDUCED_QUERY).matches;
}

function isVisible(el: Element) {
  return el.getClientRects().length > 0;
}

/** Trang đang hiện và đã có nội dung thật (không phải khung chờ). */
export function getReadyMain() {
  const mains = [...document.querySelectorAll("main")];
  const main = mains.find(isVisible);
  if (!main || main.getAttribute("aria-busy") === "true") {
    return null;
  }
  return main;
}

function rise(el: Element, delay: number, distance = 22) {
  el.animate(
    [
      { opacity: 0, transform: `translateY(${distance}px)` },
      { opacity: 1, transform: "none" },
    ],
    { duration: RISE_MS, delay, easing: EASE, fill: "backwards" },
  );
}

function slidePicture(el: Element, delay: number) {
  el.animate(
    [
      { opacity: 0, transform: "translateY(56px) scale(1.06)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: RISE_MS + 140, delay, easing: EASE, fill: "backwards" },
  );
}

export function cancelFlight() {
  flight?.node.remove();
  flight = null;
}

/** Nhấc ảnh của thẻ vừa chạm, phóng lên chỗ ảnh đầu trang của trang chi tiết. */
export function startFlight(link: HTMLAnchorElement, path: string) {
  cancelFlight();
  const [section, slug] = path.split("/").filter(Boolean);
  const box = heroBoxes[section];
  const image = link.querySelector("img");
  if (!box || !slug || !image?.naturalWidth) {
    return;
  }
  const card = image.getBoundingClientRect();
  if (card.width < MIN_IMAGE_WIDTH) {
    return;
  }

  const top = document.querySelector(".mast")?.getBoundingClientRect().bottom ?? 0;
  const { height, side, gap, radius } = box;
  const width = document.documentElement.clientWidth - side * 2;
  const node = document.createElement("div");
  node.className = "fly";
  node.setAttribute("aria-hidden", "true");
  node.style.cssText = `top:${top + gap}px;left:${side}px;width:${width}px;height:${height}px`;
  const copy = document.createElement("img");
  copy.src = image.currentSrc || image.src;
  copy.alt = "";
  copy.style.objectPosition = getComputedStyle(image).objectPosition;
  node.append(copy);
  document.body.append(node);

  // Thu đều hai chiều rồi cắt bằng clip-path, để ảnh không bị méo khi khác tỉ lệ với thẻ.
  const scale = Math.max(card.width / width, card.height / height);
  const moveX = card.left + card.width / 2 - (side + width / 2);
  const moveY = card.top + card.height / 2 - (top + gap + height / 2);
  const cutX = (width - card.width / scale) / 2;
  const cutY = (height - card.height / scale) / 2;
  const motion = node.animate(
    [
      {
        transform: `translate(${moveX}px, ${moveY}px) scale(${scale})`,
        clipPath: `inset(${cutY}px ${cutX}px round ${16 / scale}px)`,
      },
      { transform: "none", clipPath: `inset(0px 0px round ${radius}px)` },
    ],
    { duration: FLY_MS, easing: EASE, fill: "both" },
  );
  const current: Flight = { node, section, done: motion.finished.catch(() => {}), endsAt: performance.now() + FLY_MS };
  flight = current;
  setTimeout(() => {
    if (flight === current) {
      cancelFlight();
    }
  }, FLY_LIMIT_MS);
}

/** Ảnh bay tới nơi thì tan vào ảnh đầu trang thật. */
async function landFlight(landing: Flight, image: HTMLImageElement) {
  // Ảnh lớn có thể chưa tải xong: lót sẵn ảnh của thẻ phía sau nên không phải chờ.
  const cardImage = landing.node.querySelector("img");
  if (cardImage && !image.complete) {
    image.style.background = `center / cover url("${cardImage.src}")`;
  }
  await landing.done;
  const fade = landing.node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, fill: "forwards" });
  await fade.finished.catch(() => {});
  landing.node.remove();
}

/** Hiệu ứng cho ảnh chính. Trả về thời điểm chữ bắt đầu hiện (ms). */
function animatePicture(main: HTMLElement) {
  const hero = main.querySelector<HTMLElement>(HERO);
  const landing = flight;
  flight = null;
  const heroImage = hero?.querySelector("img");
  if (hero && heroImage && landing) {
    heroBoxes[landing.section].height = hero.offsetHeight;
    void landFlight(landing, heroImage);
    return Math.max(0, landing.endsAt - performance.now());
  }
  landing?.node.remove();
  const picture = heroImage ?? main.querySelector(PICTURE);
  if (!picture) {
    return 0;
  }
  slidePicture(picture, 0);
  return 60;
}

/** Các khối nhỏ nhất cần hiện dần; bỏ khối bao ngoài và phần đã có hiệu ứng riêng. */
function getBlocks(main: HTMLElement) {
  const blocks: HTMLElement[] = [];
  for (const el of main.querySelectorAll<HTMLElement>(BLOCKS)) {
    const isInsideCard = el.parentElement?.closest(CARD) != null;
    const isWrapper = !el.matches(CARD) && el.querySelector(BLOCKS) !== null;
    const hasOwnEffect = el.closest("[data-reveal]") !== null || el.querySelector("[data-reveal]") !== null;
    const isPicture =
      el.matches(HERO) || el.closest(HERO) !== null || el.matches(PICTURE) || el.querySelector(PICTURE) !== null;
    if (!isInsideCard && !isWrapper && !hasOwnEffect && !isPicture) {
      blocks.push(el);
    }
  }
  return blocks;
}

/** Mở trang: ảnh lên trước, rồi chữ, rồi nội dung; phần còn lại hiện khi cuộn tới. Trả về hàm dọn dẹp. */
export function enterPage(main: HTMLElement) {
  const delay = animatePicture(main);
  main.querySelectorAll(HERO_TEXT).forEach((el, index) => rise(el, delay + index * STEP_MS));

  const observer = new IntersectionObserver((entries) => {
    let step = 0;
    for (const entry of entries) {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        rise(entry.target, Math.min(step, MAX_STEPS) * STEP_MS, 30);
        step += 1;
      }
    }
  });
  let step = 0;
  for (const el of getBlocks(main)) {
    if (el.getBoundingClientRect().top < innerHeight) {
      rise(el, delay / 2 + Math.min(step, MAX_STEPS) * STEP_MS);
      step += 1;
    } else {
      observer.observe(el);
    }
  }
  return () => observer.disconnect();
}
