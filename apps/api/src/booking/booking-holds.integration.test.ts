import { PrismaClient } from '@prisma/client';
import { afterAll, describe, expect, it } from 'vitest';
import { BookingHolds, HoldKeyConflict } from './booking-holds';

const url = process.env.BOOKING_TEST_DATABASE_URL;
if (url) {
  const target = new URL(url);
  if (
    target.hostname !== '127.0.0.1' ||
    target.pathname !== '/naada_booking_test'
  ) {
    throw new Error('Use a fresh isolated MySQL database on loopback.');
  }
}

describe.skipIf(!url)('NR-004 booking holds on MySQL', () => {
  const db = new PrismaClient({ datasourceUrl: url });
  const holds = new BookingHolds(db);
  afterAll(() => db.$disconnect());

  it('awards the final ticket to one request and rejects all other buyers', async () => {
    await db.bookingInventoryPool.create({
      data: { id: 'final', capacity: 1, available: 1 },
    });
    const results = await Promise.all(
      Array.from({ length: 24 }, (_, index) =>
        holds.reserve({
          subjectId: `buyer-${index}`,
          key: 'final',
          poolId: 'final',
          quantity: 1,
        }),
      ),
    );
    expect(results.filter(({ status }) => status === 'reserved')).toHaveLength(
      1,
    );
    expect(
      results.filter(({ status }) => status === 'unavailable'),
    ).toHaveLength(23);
    expect(await db.bookingHold.count({ where: { poolId: 'final' } })).toBe(1);
    expect(
      await db.bookingInventoryPool.findUnique({ where: { id: 'final' } }),
    ).toMatchObject({ available: 0, held: 1 });
  });

  it('replays one allocation across duplicate requests, rejects parameter changes, and releases once', async () => {
    await db.bookingInventoryPool.create({
      data: { id: 'replay', capacity: 2, available: 2 },
    });
    const command = {
      subjectId: 'replay-buyer',
      key: 'same-key',
      poolId: 'replay',
      quantity: 2,
    };
    const results = await Promise.all(
      Array.from({ length: 12 }, () => holds.reserve(command)),
    );
    const first = results[0];
    if (first?.status !== 'reserved') throw new Error('Expected an allocation');
    expect(
      results.every(
        (result) =>
          result.status === 'reserved' && result.hold.id === first.hold.id,
      ),
    ).toBe(true);
    expect(
      first.hold.expiresAt.getTime() - first.hold.createdAt.getTime(),
    ).toBe(15 * 60_000);
    await expect(
      holds.reserve({ ...command, quantity: 1 }),
    ).rejects.toBeInstanceOf(HoldKeyConflict);
    expect(await holds.expireDue()).toBe(0);

    await db.$executeRaw`
      UPDATE BookingHold SET createdAt = UTC_TIMESTAMP(3) - INTERVAL 16 MINUTE,
        expiresAt = UTC_TIMESTAMP(3) - INTERVAL 1 MINUTE WHERE id = ${first.hold.id}
    `;
    const releases = await Promise.all(
      Array.from({ length: 8 }, () => holds.expireDue()),
    );
    expect(releases.reduce((total, count) => total + count, 0)).toBe(1);
    expect(
      await db.bookingInventoryPool.findUnique({ where: { id: 'replay' } }),
    ).toMatchObject({ available: 2, held: 0 });
    expect(await holds.reserve(command)).toMatchObject({
      status: 'reserved',
      hold: { id: first.hold.id, state: 'EXPIRED' },
    });
    expect(await holds.reserve({ ...command, key: 'new-key' })).toMatchObject({
      status: 'reserved',
      hold: { state: 'HELD' },
    });
  });
});
