import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ymv_admin";

function secret(): string | null {
  return process.env.ADMIN_SESSION_SECRET?.trim() || null;
}

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim() && secret());
}

function sign(value: string): string {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set.");
  return createHmac("sha256", key).update(value).digest("hex");
}

export function passwordsMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    timingSafeEqual(Buffer.alloc(32), Buffer.alloc(32));
    return false;
  }
  return timingSafeEqual(a, b);
}

export function createAdminSessionValue(): string {
  const nonce = randomBytes(16).toString("hex");
  const issued = Date.now().toString();
  const payload = `${issued}.${nonce}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSessionValue(value: string | undefined): boolean {
  if (!value || !secret()) return false;
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = sign(payload);
  const given = parts[2];
  if (expected.length !== given.length) return false;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(given))) return false;
  const issued = Number(parts[0]);
  if (!Number.isFinite(issued)) return false;
  return Date.now() - issued < 1000 * 60 * 60 * 12;
}

export async function isAdminRequest(): Promise<boolean> {
  const jar = await cookies();
  return verifyAdminSessionValue(jar.get(COOKIE)?.value);
}

export function adminCookieName(): string {
  return COOKIE;
}
