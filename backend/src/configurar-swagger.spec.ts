import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';
import { configurarSwagger } from './configurar-swagger';

describe('OpenAPI', () => {
  let app: INestApplication;
  const ambienteAnterior = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    CORS_ORIGINS: process.env.CORS_ORIGINS,
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = 'postgresql://cimdp_app:local-test@localhost:5432/cimdp';
    process.env.JWT_SECRET = 'swagger-test-secret-not-for-deployment';
    process.env.CORS_ORIGINS = 'http://localhost:5173';

    const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    configurarSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    for (const [chave, valor] of Object.entries(ambienteAnterior)) {
      if (valor === undefined) delete process.env[chave];
      else process.env[chave] = valor;
    }
  });

  it('serve a UI existente e exporta OpenAPI em JSON e YAML', async () => {
    await request(app.getHttpServer()).get('/api/docs').expect(200);

    const json = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(json.body.info.title).toBe('CIMDP API');
    expect(json.body.paths).toBeDefined();

    const yaml = await request(app.getHttpServer()).get('/api/docs-yaml').expect(200);
    expect(yaml.text).toContain('openapi: 3.0.0');
    expect(yaml.text).toContain('CIMDP API');
  });

  it('documenta todas as operações, seus schemas, parâmetros, respostas e controles de acesso', async () => {
    const { body: documento } = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    const metodosHttp = new Set(['get', 'post', 'put', 'patch', 'delete']);
    const operacoes = Object.entries(documento.paths).flatMap(([path, pathItem]) =>
      Object.entries(pathItem as Record<string, Record<string, unknown>>)
        .filter(([metodo]) => metodosHttp.has(metodo))
        .map(([metodo, operacao]) => ({ path, metodo, operacao: operacao as Record<string, any> })),
    );

    expect(operacoes).toHaveLength(23);
    for (const { operacao } of operacoes) {
      expect(operacao.summary).toBeTruthy();
      expect(Object.keys(operacao.responses).some((status) => status.startsWith('2'))).toBe(true);
      for (const resposta of Object.values(operacao.responses) as Array<{ description?: string; content?: Record<string, unknown> }>) {
        expect(resposta.description).toBeTruthy();
        const conteudoJson = resposta.content?.['application/json'] as { schema?: { example?: unknown }; examples?: Record<string, unknown> } | undefined;
        expect(conteudoJson).toBeDefined();
        expect(conteudoJson?.schema?.example ?? conteudoJson?.examples).toBeDefined();
      }
    }

    const comCorpo = operacoes.filter(({ metodo, operacao }) => ['post', 'patch', 'put'].includes(metodo) && operacao.requestBody);
    expect(comCorpo).toHaveLength(7);
    for (const { operacao } of comCorpo) {
      expect(operacao.requestBody.content['application/json'].schema).toBeDefined();
    }

    const comParametroRota = operacoes.filter(({ path }) => path.includes('{'));
    expect(comParametroRota.length).toBeGreaterThan(0);
    for (const { path, operacao } of comParametroRota) {
      const parametros = operacao.parameters ?? [];
      for (const [, nome] of path.matchAll(/\{([^}]+)\}/g)) {
        expect(parametros.some((parametro: { name: string }) => parametro.name === nome)).toBe(true);
      }
    }

    const listarRegras = operacoes.find(({ operacao }) => operacao.summary === 'Lista regras de dosagem')!.operacao;
    expect(listarRegras.security).toContainEqual({ bearer: [] });
    expect(listarRegras.description).toContain('ADMIN ou FUNCIONARIO');
    expect(listarRegras.parameters.map((parametro: { name: string }) => parametro.name)).toEqual(
      expect.arrayContaining(['produtoId', 'page', 'limit']),
    );

    const desativarQr = operacoes.find(({ operacao }) => operacao.summary === 'Desativa QR Code')!.operacao;
    expect(desativarQr.description).toContain('perfil ADMIN');
    expect(desativarQr.security).toContainEqual({ bearer: [] });

    const abrirQr = operacoes.find(({ operacao }) => operacao.summary === 'Resolve QR Code escaneado')!.operacao;
    expect(abrirQr.responses).toHaveProperty('404');
    expect(abrirQr.responses).not.toHaveProperty('400');

    const resumosProtegidos = [
      'Dados do usuário autenticado',
      'Indicadores do painel',
      'Lista lembretes',
      'Processa lembretes vencidos agora',
      'Lista mensagens do WhatsApp simulado',
      'Lista todos os produtos do painel',
      'Cadastra produto',
      'Atualiza ou desativa produto',
      'Lista regras de dosagem',
      'Cadastra regra de dosagem',
      'Desativa regra de dosagem',
      'Lista QR Codes para impressão',
      'Gera QR Code',
      'Desativa QR Code',
    ];
    for (const resumo of resumosProtegidos) {
      const operacao = operacoes.find(({ operacao }) => operacao.summary === resumo)!.operacao;
      expect(operacao.security).toContainEqual({ bearer: [] });
    }

    for (const resumo of [
      'Lista todos os produtos do painel',
      'Lista regras de dosagem',
      'Lista QR Codes para impressão',
      'Lista lembretes',
    ]) {
      const operacao = operacoes.find(({ operacao }) => operacao.summary === resumo)!.operacao;
      expect(operacao.responses['200'].headers['X-Pagination']).toBeDefined();
    }

    const produtosTodos = operacoes.find(({ operacao }) => operacao.summary === 'Lista todos os produtos do painel')!.operacao;
    expect(produtosTodos.parameters.map((parametro: { name: string }) => parametro.name)).toEqual(
      expect.arrayContaining(['page', 'limit']),
    );

    const listarQr = operacoes.find(({ operacao }) => operacao.summary === 'Lista QR Codes para impressão')!.operacao;
    expect(listarQr.responses['200'].headers['X-Pagination']).toBeDefined();

    expect(documento.components.securitySchemes.bearer).toMatchObject({ type: 'http', scheme: 'bearer' });
    expect(documento.components.schemas).toEqual(expect.objectContaining({
      LoginDto: expect.any(Object),
      CalcularDto: expect.any(Object),
      PedidoLembreteDto: expect.any(Object),
      CriarProdutoDto: expect.any(Object),
      AtualizarProdutoDto: expect.any(Object),
      CriarRegraDto: expect.any(Object),
      CriarQrCodeDto: expect.any(Object),
    }));
  });
});