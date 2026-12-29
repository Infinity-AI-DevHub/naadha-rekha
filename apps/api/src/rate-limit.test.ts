import { randomBytes } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { normalizeClientIp, RedisRateLimiter } from './rate-limit';

it('normalizes equivalent IPv6 and IPv4-mapped addresses and rejects invalid input', () => {
  expect(normalizeClientIp('2001:0DB8:0:0::1')).toBe('2001:db8::1');
  expect(normalizeClientIp('::FFFF:c000:201')).toBe('192.0.2.1');
  expect(normalizeClientIp('192.0.2.1')).toBe('192.0.2.1');
  expect(normalizeClientIp('bad-address')).toBeUndefined();
  expect(normalizeClientIp('fe80::1%en0')).toBeUndefined();
});

const testRedisUrl = process.env.TEST_RATE_LIMIT_REDIS_URL;

describe.skipIf(!testRedisUrl)('NR-005 Redis integration', () => {
  it('shares an atomic quota across independent connections and isolates IPs and routes', async () => {
    const secret = randomBytes(32);
    const first = new RedisRateLimiter(testRedisUrl!, secret);
    const second = new RedisRateLimiter(testRedisUrl!, secret);
    try {
      await vi.waitFor(() => first.consume('/api/events', '192.0.2.99'));
      await vi.waitFor(() => second.consume('/api/events', '192.0.2.99'));
      const results = await Promise.all(
        Array.from({ length: 24 }, (_, index) =>
          (index % 2 ? first : second).consume('/api/alerts', '192.0.2.1'),
        ),
      );
      expect(results.filter((wait) => wait === 0)).toHaveLength(10);
      expect(results.filter((wait) => wait > 0 && wait <= 60_000)).toHaveLength(
        14,
      );
      expect(await first.consume('/api/events', '192.0.2.1')).toBe(0);
      expect(await second.consume('/api/alerts', '192.0.2.2')).toBe(0);
    } finally {
      first.close();
      second.close();
    }
  });

  it('expires a full window without extending it on rejection', async () => {
    const limiter = new RedisRateLimiter(testRedisUrl!, randomBytes(32), 1_000);
    try {
      await vi.waitFor(() => limiter.consume('/api/events', '192.0.2.99'));
      const firstWindow = await Promise.all(
        Array.from({ length: 11 }, () =>
          limiter.consume('/api/alerts', '192.0.2.1'),
        ),
      );
      expect(firstWindow.filter((wait) => wait === 0)).toHaveLength(10);
      await vi.waitFor(
        async () => {
          expect(await limiter.consume('/api/alerts', '192.0.2.1')).toBe(0);
        },
        { timeout: 2_000 },
      );
    } finally {
      limiter.close();
    }
    await expect(limiter.consume('/api/alerts', '192.0.2.1')).rejects.toThrow();
  });
});
