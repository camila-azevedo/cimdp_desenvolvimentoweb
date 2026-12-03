import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';
import { configurarSwagger } from './configurar-swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('json', { limit: '100kb' });
  // Atrás de proxies (no Dokploy: Traefik + nginx), o IP real vem em X-Forwarded-For.
  // Sem isso o rate limiting veria todos os clientes com o mesmo IP (o do proxy)
  // e bloquearia todo mundo junto. TRUST_PROXY = número de proxies na frente.
  const proxies = Number(process.env.TRUST_PROXY ?? (process.env.RENDER ? 1 : 0));
  if (proxies > 0) app.set('trust proxy', proxies);
  configurarApp(app);

  configurarSwagger(app);

  const porta = Number(process.env.PORT ?? 3000);
  await app.listen(porta, '0.0.0.0');
  console.log(`API em http://localhost:${porta}/api  |  Swagger em http://localhost:${porta}/api/docs`);
}
bootstrap();
