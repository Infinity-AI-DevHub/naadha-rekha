import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from './app';
import { Database } from './database';
import { PrelaunchRepository } from './prelaunch.repository';

describe('NR-005 prelaunch HTTP security', () => {
  let app: Awaited<ReturnType<typeof createApp>>;
  const consume = vi.fn().mockResolvedValue(0);
  const health = vi.spyOn(PrelaunchRepository.prototype, 'health');
  const signup = vi.spyOn(PrelaunchRepository.prototype, 'addSignup');
  const event = vi.spyOn(PrelaunchRepository.prototype, 'addEvent');

  beforeAll(async () => {
    vi.spyOn(Database.prototype, 'onModuleInit').mockResolvedValue();
    vi.spyOn(Database.prototype, 'onModuleDestroy').mockResolvedValue();
    health.mockResolvedValue();
    signup.mockResolvedValue();
    event.mockResolvedValue();
    app = await createApp({
      production: true,
      rateLimiter: { consume },
      trustedProxyIps: ['192.0.2.10'],
    });
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app?.close();
    vi.restoreAllMocks();
  });

  const inject = (
    options: Parameters<Awaited<ReturnType<typeof createApp>>['inject']>[0],
  ) => app.inject(options);

  it('applies private response and browser hardening headers', async () => {
    const response = await inject({ method: 'GET', url: '/api/health' });
    expect(response.statusCode).toBe(200);
    expect(response.headers).toMatchObject({
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
    });
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it.each(['/api/docs', '/api/docs-json', '/api/docs-yaml'])(
    'keeps %s unavailable in production',
    async (url) => {
      expect((await inject({ method: 'GET', url })).statusCode).toBe(404);
    },
  );

  it('accepts same-origin JSON with a charset and sends only validated fields to persistence', async () => {
    const response = await inject({
      method: 'POST',
      url: '/api/alerts',
      headers: {
        'content-type': 'application/json; charset=UTF-8',
        'sec-fetch-site': 'same-origin',
      },
      payload: {
        channel: 'email',
        contact: 'Visitor@Example.test',
        consent: true,
      },
    });
    expect(response.statusCode).toBe(200);
    expect(signup).toHaveBeenLastCalledWith({
      channel: 'email',
      contact: 'visitor@example.test',
      consent: true,
      source: 'direct',
    });
  });

  it('rejects cross-site writes, other media types, malformed or oversized JSON and unknown fields before persistence', async () => {
    event.mockClear();
    const json = { 'content-type': 'application/json' };
    const cases = [
      {
        headers: { ...json, 'sec-fetch-site': 'cross-site' },
        payload: '{"event":"visits"}',
        status: 403,
      },
      {
        headers: { 'content-type': 'text/plain' },
        payload: '{"event":"visits"}',
        status: 415,
      },
      { headers: json, payload: '{"event":', status: 400 },
      {
        headers: json,
        payload: JSON.stringify({ event: 'visits', source: 'a'.repeat(4096) }),
        status: 413,
      },
      {
        headers: json,
        payload: '{"event":"visits","status":"paid"}',
        status: 400,
      },
    ];

    for (const { headers, payload, status } of cases) {
      const response = await inject({
        method: 'POST',
        url: '/api/events',
        headers,
        payload,
      });
      expect(response.statusCode).toBe(status);
      expect(response.headers['cache-control']).toBe('no-store');
    }
    expect(event).not.toHaveBeenCalled();
  });

  it('uses forwarding information only from an explicitly trusted proxy', async () => {
    const options = {
      method: 'POST' as const,
      url: '/api/events',
      headers: { 'x-forwarded-for': '198.51.100.9' },
      payload: { event: 'visits' },
    };
    expect(
      (await inject({ ...options, remoteAddress: '192.0.2.20' })).statusCode,
    ).toBe(200);
    expect(consume).toHaveBeenLastCalledWith('/api/events', '192.0.2.20');

    expect(
      (await inject({ ...options, remoteAddress: '192.0.2.10' })).statusCode,
    ).toBe(200);
    expect(consume).toHaveBeenLastCalledWith('/api/events', '198.51.100.9');
  });

  it('returns retryable 429 and 503 responses before persistence', async () => {
    event.mockClear();
    consume
      .mockResolvedValueOnce(1_001)
      .mockRejectedValueOnce(new Error('private-redis-marker'));
    const options = {
      method: 'POST' as const,
      url: '/api/events',
      payload: { event: 'visits' },
    };
    const limited = await inject(options);
    expect(limited.statusCode).toBe(429);
    expect(limited.headers).toMatchObject({
      'retry-after': '2',
      'cache-control': 'no-store',
    });
    const unavailable = await inject(options);
    expect(unavailable.statusCode).toBe(503);
    expect(unavailable.headers).toMatchObject({
      'retry-after': '5',
      'cache-control': 'no-store',
    });
    expect(unavailable.body).not.toContain('private-redis-marker');
    expect(event).not.toHaveBeenCalled();
  });

  it('returns a generic response if persistence fails', async () => {
    health.mockRejectedValueOnce(
      new Error('synthetic-sensitive-database-marker'),
    );
    const response = await inject({
      method: 'GET',
      url: '/api/health?private=synthetic-query-marker',
    });
    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      statusCode: 500,
      message: 'Internal server error',
    });
    expect(response.headers['cache-control']).toBe('no-store');
  });
});
