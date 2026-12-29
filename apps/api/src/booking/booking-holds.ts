import { randomInt, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { Prisma, type PrismaClient } from '@prisma/client';
import { z } from 'zod';

const opaqueId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);
const holdCommand = z.object({
  subjectId: opaqueId,
  key: opaqueId,
  poolId: opaqueId,
  quantity: z.number().int().min(1).max(2_147_483_647),
});

export class HoldKeyConflict extends Error {
  constructor() {
    super('This hold request key was used for different parameters.');
  }
}

/** Internal NR-004 storage boundary. Callers must verify the buyer subject. */
export class BookingHolds {
  private readonly holdMinutes: number;

  constructor(
    private readonly db: PrismaClient,
    holdMinutes = 15,
  ) {
    this.holdMinutes = z.number().int().min(1).max(60).parse(holdMinutes);
  }

  async reserve(input: z.input<typeof holdCommand>) {
    const { subjectId, key, poolId, quantity } = holdCommand.parse(input);
    const requestId = { subjectId, key };
    const where = { subjectId_key: requestId };
    return this.transaction(async (tx) => {
      // The insert or existing primary-key write lock owns the request until commit.
      await tx.$executeRaw`
        INSERT INTO BookingHoldRequest (subjectId, \`key\`, poolId, quantity)
        VALUES (${subjectId}, ${key}, ${poolId}, ${quantity})
        ON DUPLICATE KEY UPDATE outcome = outcome
      `;
      const request = await tx.bookingHoldRequest.findUniqueOrThrow({
        where,
        include: { hold: true },
      });
      if (request.poolId !== poolId || request.quantity !== quantity) {
        throw new HoldKeyConflict();
      }
      if (request.outcome === 'RESERVED' && request.hold) {
        return { status: 'reserved' as const, hold: request.hold };
      }
      if (request.outcome === 'UNAVAILABLE') {
        return { status: 'unavailable' as const };
      }
      if (request.outcome !== null)
        throw new Error('Hold request has no allocation');

      const claimed = await tx.bookingInventoryPool.updateMany({
        where: { id: poolId, available: { gte: quantity } },
        data: {
          available: { decrement: quantity },
          held: { increment: quantity },
        },
      });
      if (claimed.count === 0) {
        await tx.bookingHoldRequest.update({
          where,
          data: { outcome: 'UNAVAILABLE' },
        });
        return { status: 'unavailable' as const };
      }

      const id = randomUUID();
      await tx.$executeRaw`
        INSERT INTO BookingHold (id, subjectId, requestKey, poolId, quantity, createdAt, expiresAt)
        VALUES (${id}, ${subjectId}, ${key}, ${poolId}, ${quantity}, UTC_TIMESTAMP(3),
          TIMESTAMPADD(MINUTE, ${this.holdMinutes}, UTC_TIMESTAMP(3)))
      `;
      await tx.bookingHoldRequest.update({
        where,
        data: { outcome: 'RESERVED' },
      });
      const hold = await tx.bookingHold.findUniqueOrThrow({ where: { id } });
      return { status: 'reserved' as const, hold };
    });
  }

  async expireDue(limit = 50) {
    z.number().int().min(1).max(250).parse(limit);
    const candidates = await this.db.$queryRaw<
      Array<{ id: string; poolId: string; quantity: number }>
    >`
      SELECT id, poolId, quantity FROM BookingHold
      WHERE state = 'HELD' AND expiresAt <= UTC_TIMESTAMP(3)
      ORDER BY expiresAt, id LIMIT ${limit}
    `;
    let expired = 0;
    for (const hold of candidates) {
      expired += await this.transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM BookingInventoryPool WHERE id = ${hold.poolId} FOR UPDATE`;
        const changed = await tx.$executeRaw`
          UPDATE BookingHold SET state = 'EXPIRED', expiredAt = UTC_TIMESTAMP(3)
          WHERE id = ${hold.id} AND state = 'HELD' AND expiresAt <= UTC_TIMESTAMP(3)
        `;
        if (changed) {
          await tx.bookingInventoryPool.update({
            where: { id: hold.poolId },
            data: {
              available: { increment: hold.quantity },
              held: { decrement: hold.quantity },
            },
          });
        }
        return changed;
      });
    }
    return expired;
  }

  private async transaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
  ) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await this.db.$transaction(operation, {
          isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
          maxWait: 2_000,
          timeout: 5_000,
        });
      } catch (error) {
        const retryable =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          (error.code === 'P2034' ||
            (error.code === 'P2010' &&
              ['1205', '1213'].includes(String(error.meta?.code))));
        if (!retryable || attempt === 3) throw error;
        await delay(randomInt(10, 31) * attempt);
      }
    }
  }
}
