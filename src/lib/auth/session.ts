// Signed admin session cookie. Uses Web Crypto and no Next.js request APIs, so
// both the middleware and server code can import it.

export const ADMIN_COOKIE_NAME = "admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

/**
 * The signing key comes from ADMIN_PASSWORD, so changing the password signs
 * out every existing session. Without a password there is no key, and no
 * session can be created or accepted.
 */
async function getKey(): Promise<CryptoKey | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(`admin-session:${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/** Token format: "<expiry in ms>.<HMAC of the expiry, hex>" */
export async function createSessionToken(): Promise<string | null> {
  const key = await getKey();
  if (!key) return null;

  const expires = String(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(expires)));
  const hex = Array.from(signature, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${expires}.${hex}`;
}

export async function verifySessionToken(token?: string): Promise<boolean> {
  const match = token?.match(/^(\d{13})\.([0-9a-f]{64})$/);
  if (!match) return false;

  const [, expires, hex] = match;
  if (Number(expires) <= Date.now()) return false;

  const key = await getKey();
  if (!key) return false;

  const signature = Uint8Array.from(hex.match(/../g)!, (pair) => parseInt(pair, 16));
  return crypto.subtle.verify("HMAC", key, signature, encoder.encode(expires));
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return (process.env.ADMIN_EMAILS || "asepirfans.9c@gmail.com")
    .split(",")
    .map((allowed) => allowed.trim().toLowerCase())
    .includes(email.trim().toLowerCase());
}
