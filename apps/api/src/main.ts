import { createApp } from './app';
import { readConfig } from './config';
import { RedisRateLimiter } from './rate-limit';

async function bootstrap() {
  const config = readConfig();
  const rateLimiter = new RedisRateLimiter(
    config.REDIS_URL,
    Buffer.from(config.RATE_LIMIT_KEY_SECRET, 'hex'),
  );
  const app = await createApp({
    production: process.env.NODE_ENV === 'production',
    rateLimiter,
    trustedProxyIps: config.TRUSTED_PROXY_IPS,
  });
  app
    .getHttpAdapter()
    .getInstance()
    .addHook('onClose', async () => rateLimiter.close());
  await app.listen(config.API_PORT, config.API_HOST);
}

void bootstrap();
