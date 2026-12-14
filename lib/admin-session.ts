// Phiên quản trị bằng cookie ký HMAC. Dùng được cả ở middleware (edge) lẫn máy chủ Node.
export const ADMIN_COOKIE = "tb_admin";
const enc = new TextEncoder();
const b64u = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
async function mac(data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(process.env.ADMIN_SESSION_SECRET || ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const ready = () =>
  (process.env.ADMIN_SESSION_SECRET || "").length >= 32 &&
  Boolean(process.env.ADMIN_EMAIL) &&
  Boolean(process.env.ADMIN_PASSWORD);
export const adminConfigured = ready;
export async function signSession(ttlSec = 8 * 3600) {
  const p = b64u(
    enc.encode(
      JSON.stringify({
        e: process.env.ADMIN_EMAIL!.toLowerCase(),
        x: Math.floor(Date.now() / 1000) + ttlSec,
      }),
    ),
  );
  return p + "." + (await mac(p));
}
export async function verifySession(token?: string | null) {
  if (!token || !ready()) return false;
  const [p, s] = token.split(".");
  if (!p || !s || !same(s, await mac(p))) return false;
  try {
    const j = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
    return (
      j.e === process.env.ADMIN_EMAIL!.toLowerCase() &&
      j.x > Date.now() / 1000
    );
  } catch {
    return false;
  }
}
