import { z } from 'zod';

const env = z.object({
  DATABASE_URL: z.url({ protocol: /^mysql$/ }),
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
