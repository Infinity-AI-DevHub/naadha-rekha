import 'reflect-metadata';
import helmet from '@fastify/helmet';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Module,
  Post,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ApiBody, DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { readConfig } from './config';
import { alertSignup, trackedEvent } from './contracts';
import { Database } from './database';
import { PrelaunchRepository } from './prelaunch.repository';

@Controller('api')
class PrelaunchController {
  constructor(private readonly repository: PrelaunchRepository) {}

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

async function bootstrap() {
  const config = readConfig();
  const adapter = new FastifyAdapter({
    bodyLimit: 4096,
    logger: {
      redact: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers.set-cookie',
      ],
    },
  });
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    adapter,
  );
  await app.register(helmet);
  app.enableShutdownHooks();
  if (process.env.NODE_ENV !== 'production') {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('Naada Rekha API')
        .setVersion('0.1.0')
        .build(),
    );
    SwaggerModule.setup('api/docs', app, document, { ui: false });
  }
  await app.listen(config.API_PORT, config.API_HOST);
}

void bootstrap();
