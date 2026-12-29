import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AlertSignup, TrackedEvent } from './contracts';
import { Database } from './database';

const consentNotice = 'I agree to receive ticket updates from Naada Rekha.';

@Injectable()
export class PrelaunchRepository {
  constructor(private readonly database: Database) {}

  private increment(
    client: Prisma.TransactionClient,
    source: string,
    event: string,
  ) {
    return client.$executeRaw`
      INSERT INTO CampaignCount (source, event, count) VALUES (${source}, ${event}, 1)
      ON DUPLICATE KEY UPDATE count = count + 1
    `;
  }

  async addSignup({ channel, contact, source }: AlertSignup) {
    await this.database.$transaction(async (client) => {
      const inserted = await client.ticketAlert.createMany({
        data: { channel, contact, source, consent: consentNotice },
        skipDuplicates: true,
      });
      if (inserted.count === 1) await this.increment(client, source, 'signups');
    });
  }

  async addEvent({ source, event }: TrackedEvent) {
    await this.increment(this.database, source, event);
  }
  async health() {
    await this.database.$queryRaw`SELECT 1 FROM CampaignCount LIMIT 1`;
  }
}
