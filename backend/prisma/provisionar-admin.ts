import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const nome = process.env.CIMDP_ADMIN_NAME?.trim();
  const email = process.env.CIMDP_ADMIN_EMAIL?.trim().toLowerCase();
  const senha = process.env.CIMDP_ADMIN_PASSWORD;

  if (!databaseUrl || !nome || !email || !senha) {
    throw new Error('Configure DATABASE_URL e as variáveis CIMDP_ADMIN_NAME, CIMDP_ADMIN_EMAIL e CIMDP_ADMIN_PASSWORD.');
  }
  if (nome.length < 2 || nome.length > 120 || email.length > 160 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    throw new Error('Nome ou e-mail do administrador inválido.');
  }
  if (senha.length < 12 || Buffer.byteLength(senha, 'utf8') > 72) {
    throw new Error('A senha deve ter ao menos 12 caracteres e no máximo 72 bytes.');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl, options: '-c TimeZone=UTC' }),
  });

  try {
    const adminExistente = await prisma.usuario.findFirst({
      where: { perfil: 'ADMIN' },
      select: { id: true },
    });
    if (adminExistente) throw new Error('Já existe um administrador cadastrado.');

    await prisma.usuario.create({
      data: { nome, email, senhaHash: await bcrypt.hash(senha, 10), perfil: 'ADMIN' },
    });
    console.log('Administrador inicial provisionado.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error('Provisionamento não concluído. Verifique a configuração e se já existe administrador.');
  process.exitCode = 1;
});