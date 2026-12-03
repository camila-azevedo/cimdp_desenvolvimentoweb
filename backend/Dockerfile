# API do CIMDP (NestJS + Prisma 7) - imagem usada no Dokploy
FROM node:22-bookworm-slim AS build
WORKDIR /app
# openssl: exigido pelo motor de migrations do Prisma
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# O prisma.config.ts exige a variável; no build ela não é usada para conectar
RUN DATABASE_URL_MIGRATIONS=postgresql://build:build@localhost:5432/build npx prisma generate \
 && npm run build

FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates wget && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
# Mantém as devDependencies: a CLI do Prisma e o tsx rodam as migrations e o provisionamento na subida
COPY --from=build --chown=node:node /app /app
USER node
EXPOSE 3000
# A cada subida: aplica migrations pendentes; se CIMDP_ADMIN_EMAIL estiver definida,
# tenta criar o primeiro ADMIN (o script recusa se já existir um); inicia a API.
# O seed de demonstração NUNCA roda em produção.
CMD ["sh", "-c", "npx prisma migrate deploy && { [ -z \"$CIMDP_ADMIN_EMAIL\" ] || npx tsx prisma/provisionar-admin.ts || echo 'Administrador não criado (já existe ou dados inválidos).'; } && node dist/main.js"]
