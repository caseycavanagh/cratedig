import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";

// Keeps what people put in their 2026 lists unreadable in Upstash, even to Casey (Casey, 2026-11-30: "i just want to protect data and privacy").
// Set up when LIST_SECRET is set in Vercel (any long random string; changing it later loses every short link). Without it, lists are kept as before, in plain text.
//   tag(kind, s)  a name in a key, hashed with the secret: list26:h:<tag> instead of list26:s:casey, so the Data Browser shows no names
//   seal / open   a value, encrypted with AES-256-GCM: "v1.<iv+tag+ciphertext>"; open() also reads a value from before, in plain text
const secret = () => process.env.LIST_SECRET?.trim() || "";
export const locked = () => !!secret();
const key = () => createHash("sha256").update(`crate-dig-lists:${secret()}`).digest();

export const tag = (kind: string, s: string) => createHmac("sha256", secret()).update(`${kind}:${s}`).digest("base64url").slice(0, 32);

export function seal(text: string) {
  if (!locked()) return text;
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return `v1.${Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64url")}`;
}
export function open(v: string | null) {
  if (v == null || !v.startsWith("v1.")) return v;
  if (!locked()) return null;
  try {
    const b = Buffer.from(v.slice(3), "base64url"), d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
// an IP in a rate-limit key: hashed, so Upstash never holds an address (they expire within the hour either way)
export const ipKey = (prefix: string, ip: string) => `${prefix}:${createHash("sha256").update(`ip:${secret()}:${ip}`).digest("base64url").slice(0, 22)}`;
