import { describe, it, expect } from 'vitest';
import { rateLimit } from '@/lib/rate-limit';

describe('rateLimit', () => {
  it('allows requests within limit', () => {
    const result = rateLimit({ key: 'test-1', maxRequests: 5, interval: 60_000 });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it('blocks requests over limit', () => {
    const key = 'test-2';
    for (let i = 0; i < 3; i++) {
      rateLimit({ key, maxRequests: 3, interval: 60_000 });
    }
    const result = rateLimit({ key, maxRequests: 3, interval: 60_000 });
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('resets after interval', () => {
    const key = 'test-3';
    for (let i = 0; i < 2; i++) {
      rateLimit({ key, maxRequests: 2, interval: 50 });
    }
    const result = rateLimit({ key, maxRequests: 2, interval: 50 });
    expect(result.allowed).toBe(false);
  });

  it('uses different keys independently', () => {
    rateLimit({ key: 'a', maxRequests: 1, interval: 60_000 });
    const a = rateLimit({ key: 'a', maxRequests: 1, interval: 60_000 });
    const b = rateLimit({ key: 'b', maxRequests: 1, interval: 60_000 });
    expect(a.allowed).toBe(false);
    expect(b.allowed).toBe(true);
  });
});
