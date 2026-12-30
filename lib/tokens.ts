import { randomBytes } from "node:crypto";

export function createPublicToken(): string {
  return randomBytes(24).toString("hex");
}

export function tokensMatch(given: string, expected: string): boolean {
  if (!given || !expected || given.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < given.length; i += 1) {
    mismatch |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}
