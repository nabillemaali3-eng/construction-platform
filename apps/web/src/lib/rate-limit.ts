const rateMap = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(options: {
  interval?: number; // ms
  maxRequests?: number;
  key: string;
}) {
  const { interval = 60_000, maxRequests = 30, key } = options;
  const now = Date.now();

  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + interval });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count };
}

export function apiRateLimit(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? '127.0.0.1';
  return rateLimit({ key: `api:${ip}` });
}
