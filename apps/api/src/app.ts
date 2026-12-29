import 'reflect-metadata';
import helmet from '@fastify/helmet';
import {
  BadRequestException,
  Catch,
  HttpException,
  Inject,
  type ArgumentsHost,
  Body,
  Controller,
  Get,
  HttpCode,
  Module,
  Post,
} from '@nestjs/common';
import { BaseExceptionFilter, NestFactory } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ApiBody, DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { alertSignup, trackedEvent } from './contracts';
import { Database } from './database';
import { PrelaunchRepository } from './prelaunch.repository';
import { normalizeClientIp, type RedisRateLimiter } from './rate-limit';

@Controller('api')
class PrelaunchController {
  constructor(
    @Inject(PrelaunchRepository)
    private readonly repository: PrelaunchRepository,
  ) {}

  @Get('health')
  async health() {
    await this.repository.health();
    return { status: 'ok' };
  }

  @Post('alerts')
  @HttpCode(200)
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['channel', 'contact', 'consent'],
      properties: {
        channel: { type: 'string', enum: ['email', 'whatsapp'] },
        contact: { type: 'string' },
        consent: { type: 'boolean', enum: [true] },
        source: { type: 'string' },
      },
    },
  })
  async signup(@Body() body: unknown) {
    const result = alertSignup.safeParse(body);
    if (!result.success)
      throw new BadRequestException({
        error: 'Enter a valid contact and agree to receive ticket updates.',
      });
    await this.repository.addSignup(result.data);
    return { status: 'ok' };
  }

  @Post('events')
  @HttpCode(200)
  @ApiBody({
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['event'],
      properties: {
        event: { type: 'string', enum: ['visits', 'ticketClicks'] },
        source: { type: 'string' },
      },
    },
  })
  async track(@Body() body: unknown) {
    const result = trackedEvent.safeParse(body);
    if (!result.success)
      throw new BadRequestException({ error: 'Invalid campaign event.' });
    await this.repository.addEvent(result.data);
    return { status: 'ok' };
  }
}

@Module({
  controllers: [PrelaunchController],
  providers: [Database, PrelaunchRepository],
})
class AppModule {}

@Catch()
class ApiExceptionFilter extends BaseExceptionFilter {
  constructor(private readonly adapter: FastifyAdapter) {
    super(adapter);
  }

  override catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      super.catch(exception, host);
      return;
    }

    this.adapter.reply(
      host.switchToHttp().getResponse(),
      { statusCode: 500, message: 'Internal server error' },
      500,
    );
  }
}

export async function createApp({
  production,
  rateLimiter,
  trustedProxyIps = [],
}: {
  production: boolean;
  rateLimiter: Pick<RedisRateLimiter, 'consume'>;
  trustedProxyIps?: string[];
}) {
  const adapter = new FastifyAdapter({
    trustProxy: trustedProxyIps.length ? trustedProxyIps : false,
    bodyLimit: 4096,
    requestTimeout: 15_000,
    connectionTimeout: 30_000,
    requestIdHeader: false,
    genReqId: () => randomUUID(),
    disableRequestLogging: true,
    logger: true,
  });
  const server = adapter.getInstance();
  server.addHook('onRequest', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');

    const route = request.routeOptions.url;
    if (
      request.method !== 'POST' ||
      (route !== '/api/alerts' && route !== '/api/events')
    ) {
      return;
    }

    if (request.headers['sec-fetch-site'] === 'cross-site') {
      return reply
        .code(403)
        .send({ error: 'Cross-site requests are forbidden.' });
    }

    const mediaType = request.headers['content-type']
      ?.split(';', 1)[0]
      ?.trim()
      .toLowerCase();
    if (mediaType !== 'application/json') {
      return reply
        .code(415)
        .send({ error: 'Content-Type must be application/json.' });
    }

    const clientIp = normalizeClientIp(request.ip);
    if (!clientIp) {
      return reply.code(400).send({ error: 'Invalid client address.' });
    }

    let waitMs: number;
    try {
      waitMs = await rateLimiter.consume(route, clientIp);
    } catch {
      return reply
        .header('Retry-After', '5')
        .code(503)
        .send({ error: 'Please try again shortly.' });
    }

    if (waitMs > 0) {
      return reply
        .header('Retry-After', String(Math.ceil(waitMs / 1_000)))
        .code(429)
        .send({ error: 'Too many requests. Please try again shortly.' });
    }
  });
  server.addHook('onResponse', async (request, reply) => {
    request.log.info(
      {
        method: request.method,
        route: request.routeOptions.url,
        statusCode: reply.statusCode,
        durationMs: reply.elapsedTime,
      },
      'request completed',
    );
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    adapter,
  );
  app.useGlobalFilters(new ApiExceptionFilter(adapter));
  await app.register(helmet, { referrerPolicy: { policy: 'no-referrer' } });
  app.enableShutdownHooks();
  if (!production) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('Naada Rekha API')
        .setVersion('0.1.0')
        .build(),
    );
    SwaggerModule.setup('api/docs', app, document, { ui: false });
  }
  return app;
}
