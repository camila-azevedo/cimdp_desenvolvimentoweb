import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function configurarSwagger(app: INestApplication): void {
  const documento = new DocumentBuilder()
    .setTitle('CIMDP API')
    .setDescription('Calculadora Inteligente de Manejo e Dosagem Preditiva')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, documento), {
    jsonDocumentUrl: 'api/docs-json',
    yamlDocumentUrl: 'api/docs-yaml',
    raw: ['json', 'yaml'],
  });
}