const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit = 5, windowMs = 60 * 60 * 1000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function looksLikeSpam(body: {
  company?: string;
  startedAt?: number;
}): boolean {
  if (body.company && body.company.trim()) return true;
  if (!body.startedAt || Date.now() - body.startedAt < 2500) return true;
  return false;
}
