import { describe, expect, it } from 'vitest';
import { alertSignup, trackedEvent } from './contracts';

describe('prelaunch contracts', () => {
  it('requires affirmative consent and normalizes email and source', () => {
    const input = {
      channel: 'email',
      contact: ' Visitor@Example.test ',
      source: 'Instagram',
    };
    expect(alertSignup.safeParse(input).success).toBe(false);
    expect(alertSignup.parse({ ...input, consent: true })).toMatchObject({
      contact: 'visitor@example.test',
      source: 'instagram',
      consent: true,
    });
  });

  it('requires an international WhatsApp number and normalizes punctuation', () => {
    const input = { channel: 'whatsapp', source: 'poster', consent: true };
    expect(
      alertSignup.safeParse({ ...input, contact: '0712345678' }).success,
    ).toBe(false);
    expect(
      alertSignup.parse({ ...input, contact: '+94 (71) 234-5678' }).contact,
    ).toBe('+94712345678');
  });

  it('rejects client-generated order events and normalizes unknown sources', () => {
    expect(trackedEvent.safeParse({ event: 'orders' }).success).toBe(false);
    expect(
      trackedEvent.parse({ event: 'visits', source: 'unknown' }).source,
    ).toBe('other');
  });
});
