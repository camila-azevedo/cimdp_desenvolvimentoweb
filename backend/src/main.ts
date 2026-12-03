import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';
import { configurarSwagger } from './configurar-swagger';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('json', { limit: '100kb' });
  configurarApp(app);

  configurarSwagger(app);

  const porta = Number(process.env.PORT ?? 3000);
    await app.listen(porta, '0.0.0.0');
  console.log(`API em http://localhost:${porta}/api  |  Swagger em http://localhost:${porta}/api/docs`);
}
bootstrap();
