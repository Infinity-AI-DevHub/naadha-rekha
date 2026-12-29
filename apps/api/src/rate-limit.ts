import { createHmac } from 'node:crypto';
import { isIP, SocketAddress } from 'node:net';
import Redis from 'ioredis';

const limits = {
  '/api/alerts': 10,
  '/api/events': 120,
} as const;

type PrelaunchRoute = keyof typeof limits;

// A positive result is the remaining wait in milliseconds. Accepted calls
// return zero. Once a window is full, rejected calls do not extend it.
const consumeWindow = `
  local count = redis.call('GET', KEYS[1])
  if not count then
    redis.call('SET', KEYS[1], 1, 'PX', ARGV[2])
    return 0
  end
  local remaining = redis.call('PTTL', KEYS[1])
  if remaining < 0 then
    return redis.error_reply('rate limit key has no expiry')
  end
  if tonumber(count) >= tonumber(ARGV[1]) then
    return math.max(remaining, 1)
  end
  redis.call('INCR', KEYS[1])
  return 0
`;

export function normalizeClientIp(address: string): string | undefined {
  const family = isIP(address);
  if (family === 4) return address;
  if (family !== 6 || address.includes('%')) return;

  const normalized = new SocketAddress({ address, family: 'ipv6' }).address;
  return normalized.startsWith('::ffff:')
    ? normalized.slice('::ffff:'.length)
    : normalized;
}

export class RedisRateLimiter {
  private readonly redis: Redis;

  constructor(
    redisUrl: string,
    private readonly keySecret: Buffer,
    private readonly windowMs = 60_000,
  ) {
    this.redis = new Redis(redisUrl, {
      enableReadyCheck: false,
      disableClientInfo: true,
      enableOfflineQueue: false,
      autoResendUnfulfilledCommands: false,
      maxRetriesPerRequest: 0,
      connectTimeout: 1_000,
      commandTimeout: 300,
      socketTimeout: 2_000,
    });
  }

  async consume(route: PrelaunchRoute, ip: string): Promise<number> {
    const client = createHmac('sha256', this.keySecret)
      .update(ip)
      .digest('hex');
    const key = `naada:prelaunch:rate:v1:${route}:${client}`;
    const wait = await this.redis.eval(
      consumeWindow,
      1,
      key,
      limits[route],
      this.windowMs,
    );
    if (typeof wait !== 'number' || !Number.isSafeInteger(wait) || wait < 0) {
      throw new Error('Unexpected rate limit response');
    }
    return wait;
  }

  close() {
    this.redis.disconnect();
  }
}
