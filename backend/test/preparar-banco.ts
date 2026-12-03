/**
 * Antes dos testes de integração: recria o banco de TESTE do zero, aplica as
 * mesmas migrations de produção e carrega o seed. Assim todo teste parte de
 * um estado conhecido. Usa o usuário dono (cimdp_owner).
 */
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { config } from 'dotenv';
import { Client } from 'pg';

interface AlvoBanco {
  banco: string;
  host: string;
  porta: string;
}

function lerAlvoBanco(url: string | undefined, variavel: string): AlvoBanco {
  if (!url) throw new Error(`${variavel} não está configurada para os testes E2E.`);

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${variavel} não contém uma URL PostgreSQL válida.`);
  }

  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error(`${variavel} deve usar o protocolo PostgreSQL.`);
  }

  let banco: string;
  try {
    banco = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''));
  } catch {
    throw new Error(`${variavel} contém um nome de banco inválido.`);
  }

  const host = (parsed.searchParams.get('host') ?? parsed.hostname).toLowerCase();
  const porta = parsed.searchParams.get('port') ?? (parsed.port || '5432');
  if (!banco || !host) throw new Error(`${variavel} deve especificar host e banco.`);

  return { banco, host, porta };
}

export function validarUrlsBancoTeste(urlApp: string | undefined, urlMigrations: string | undefined): string {
  const app = lerAlvoBanco(urlApp, 'DATABASE_URL');
  const migrations = lerAlvoBanco(urlMigrations, 'DATABASE_URL_MIGRATIONS');

  if (app.banco !== 'cimdp_test' || migrations.banco !== 'cimdp_test') {
    throw new Error('Testes E2E destrutivos só podem usar o banco cimdp_test nas duas URLs.');
  }
  if (app.host !== migrations.host || app.porta !== migrations.porta) {
    throw new Error('DATABASE_URL e DATABASE_URL_MIGRATIONS devem apontar ao mesmo host e porta de cimdp_test.');
  }

  return urlMigrations!;
}

export default async function prepararBanco() {
  config({ path: '.env.test', override: true });
  const url = validarUrlsBancoTeste(process.env.DATABASE_URL, process.env.DATABASE_URL_MIGRATIONS);

  const db = new Client({ connectionString: url });
  await db.connect();
  await db.query(`DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;
    GRANT USAGE ON SCHEMA public TO cimdp_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO cimdp_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO cimdp_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO cimdp_app;`);

  const pasta = join(__dirname, '..', 'prisma', 'migrations');
  for (const migration of readdirSync(pasta).filter((n) => /^\d+_/.test(n)).sort()) {
    await db.query(readFileSync(join(pasta, migration, 'migration.sql'), 'utf8'));
  }
  await db.end();

  execSync('npx tsx prisma/seed.ts', {
    stdio: 'ignore',
    env: { ...process.env, NODE_ENV: 'test', CIMDP_ALLOW_DEMO_SEED: 'true' },
  });
}
