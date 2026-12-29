import { isIP } from 'node:net';
import { z } from 'zod';

const env = z.object({
  DATABASE_URL: z.url({ protocol: /^mysql$/ }),
  REDIS_URL: z.url({ protocol: /^rediss?$/ }).refine((value) => {
    const url = URL.parse(value);
    return (
      !!url?.hostname &&
      !url.search &&
      !url.hash &&
      /^(?:\/\d*|)$/.test(url.pathname)
    );
  }),
  RATE_LIMIT_KEY_SECRET: z.string().regex(/^[a-f0-9]{64}$/i),
  TRUSTED_PROXY_IPS: z
    .string()
    .default('')
    .transform((value) =>
      value.trim() ? value.split(',').map((address) => address.trim()) : [],
    )
    .pipe(
      z.array(
        z
          .string()
          .refine((address) => isIP(address) !== 0 && !address.includes('%')),
      ),
    ),
  API_HOST: z.string().default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
});

export function readConfig() {
  const parsed = env.safeParse(process.env);
  if (!parsed.success)
    throw new Error(
      'Invalid configuration: ' +
        parsed.error.issues.map((issue) => issue.path.join('.')).join(', '),
    );
  return parsed.data;
}
