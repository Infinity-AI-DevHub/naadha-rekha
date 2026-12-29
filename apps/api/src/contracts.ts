import { z } from 'zod';

const knownSources = [
  'direct',
  'instagram',
  'facebook',
  'whatsapp',
  'poster',
  'other',
];
const source = z
  .string()
  .max(80)
  .optional()
  .transform((value) => {
    const normalized = (value ?? 'direct').toLowerCase();
    return knownSources.includes(normalized) ? normalized : 'other';
  });

export const trackedEvent = z.strictObject({
  source,
  event: z.enum(['visits', 'ticketClicks']),
});

export const alertSignup = z.discriminatedUnion('channel', [
  z.strictObject({
    channel: z.literal('email'),
    contact: z
      .string()
      .trim()
      .max(254)
      .pipe(z.email())
      .transform((value) => value.toLowerCase()),
    source,
    consent: z.literal(true),
  }),
  z.strictObject({
    channel: z.literal('whatsapp'),
    contact: z
      .string()
      .trim()
      .regex(/^\+[0-9 ()-]{7,22}$/)
      .transform((value) => '+' + value.replace(/\D/g, ''))
      .pipe(z.string().regex(/^\+\d{8,15}$/)),
    source,
    consent: z.literal(true),
  }),
]);

export type AlertSignup = z.output<typeof alertSignup>;
export type TrackedEvent = z.output<typeof trackedEvent>;
