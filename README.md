# CIMDP — Calculadora Inteligente de Manejo e Dosagem Preditiva

Sistema web para agropecuárias de pequeno porte. O cliente lê um **QR Code** no balcão, informa o peso do animal (ou a área da horta) e recebe a **dose certa** de ração, medicamento, suplemento ou adubo, além de **quanto tempo a embalagem dura**. Se quiser, recebe um **lembrete no WhatsApp** alguns dias antes de o produto acabar.

> Projeto construído para fins didáticos, aplicado na disciplina de Desenvolvimento Web (CEUB). A aplicação é publicada em um servidor com Dokploy (ver [Publicar na internet](#publicar-na-internet-dokploy)).
> **Produtos, marcas e doses do seed são fictícios.** Não use como orientação real.

**Documento de arquitetura:** [docs/Documento-de-Arquitetura.pdf](docs/Documento-de-Arquitetura.pdf) (Camila, Marcia, Marcela e Giovana).

## Stack (orientações do professor)
> Projeto construído para fins didáticos, aplicado na disciplina de Desenvolvimento Web (CEUB). A aplicação está disponível e hospedada em  https://cimdp-dw-site.onrender.com/loja/entrar e https://cimdp-dw-site.onrender.com/.
> **Produtos, marcas e doses do seed são fictícios.** Não use como orientação real.

## Stack 

| Camada | Tecnologia |
|---|---|
| Back-end | **NestJS 11**, **TypeScript**, Node.js 22, API REST |
| Validação e transformação | `class-validator`, `class-transformer` e `ValidationPipe` global |
| Persistência | **Prisma 7** com adapter PostgreSQL; migrations versionadas |
| Banco | **PostgreSQL 16**, tabelas no padrão **`tbl_001_nome`** |
| Autenticação | Passport/JWT no cabeçalho `Authorization` + perfis (ADMIN e FUNCIONARIO) |
| Segurança | Helmet, CORS configurável, throttling e hashes bcryptjs |
| Documentação API | `@nestjs/swagger`, UI e especificações OpenAPI JSON/YAML |
| Testes backend | Jest/ts-jest, mocks/fakes e E2E com PostgreSQL via Supertest |
| Front-end | **React 19 + Vite + Tailwind CSS 4**, **PWA**, mobile e acessível |
| Testes | Jest (mock e fake), testes de integração com banco real, Vitest, **Cypress**; meta de **80%** de cobertura |

### Requisitos de ambiente

- Backend: Node.js 22, npm e PostgreSQL 16. Para desenvolvimento local, o PostgreSQL é iniciado pelo Docker Compose.
- Frontend: Node.js 22 e npm.
- CI: Node.js 22 e PostgreSQL 16. Os testes de integração usam um banco separado chamado `cimdp_test`.
- Instale dependências com `npm ci` dentro de cada pasta de aplicação (`backend/` e, se necessário, `frontend/`).

## Variáveis de ambiente

O `.env.example` contém somente placeholders para uso local. Copie-o para `.env` na raiz, substitua os valores-placeholder e copie-o também para `backend/.env`. Não versione arquivos `.env` nem use os valores de exemplo em produção.

| Variável | Finalidade | Obrigatoriedade/valor padrão |
|---|---|---|
| `POSTGRES_PASSWORD` | Senha inicial do superusuário do container PostgreSQL local. | Obrigatória no primeiro início do volume Docker. |
| `DB_OWNER_PASSWORD` | Senha da role `cimdp_owner`, proprietária do schema e usada para migrations. | Obrigatória no primeiro início do volume. |
| `DB_APP_PASSWORD` | Senha da role `cimdp_app`, usada pela API com leitura/escrita e sem DDL. | Obrigatória no primeiro início do volume. |
| `DATABASE_URL` | Conexão da API em runtime e do provisionador do administrador. | Obrigatória para iniciar a API/provisionar; deve usar `cimdp_app`. |
| `DATABASE_URL_MIGRATIONS` | Conexão do Prisma CLI, do seed de demonstração e da preparação E2E. | Obrigatória para Prisma; deve usar `cimdp_owner`. |
| `JWT_SECRET` | Segredo para assinar e validar JWTs. | Obrigatória para iniciar a API; use valor aleatório forte. |
| `CORS_ORIGINS` | Origens web autorizadas, separadas por vírgula e sem caminhos. | Opcional; local usa `http://localhost:5173`. |
| `FRONTEND_URL` | Base dos links de QR Code e descadastro enviados em mensagens. | Opcional; local usa `http://localhost:5173`. |
| `PORT` | Porta HTTP da API. | Opcional; padrão `3000` (também no Dokploy). |
| `CIMDP_DEMO_PASSWORD` | Senha comum das contas fictícias criadas pelo seed. | Necessária somente ao executar o seed; mínimo 12 caracteres e máximo 72 bytes. |
| `NODE_ENV` | O seed permite somente os valores `development` e `test`. | Jest define `test`; configure `development` apenas para seed manual local. |
| `CIMDP_ALLOW_DEMO_SEED` | Opt-in explícito para rodar o seed fictício. | Defina temporariamente como `true`; ausente por padrão e nunca usar em produção. |
| `CIMDP_ADMIN_NAME`, `CIMDP_ADMIN_EMAIL`, `CIMDP_ADMIN_PASSWORD` | Dados temporários para provisionar o primeiro ADMIN. | Necessários apenas no provisionamento; senha de 12 a 72 bytes. Não incluídos nos templates. |
| `WHATSAPP_TOKEN` | Presença ativa o envio pela WhatsApp Cloud API. | Opcional; sem token, usa-se o mensageiro simulado. |
| `WHATSAPP_PHONE_NUMBER_ID` | ID do número usado no endpoint de envio da WhatsApp Cloud API. | Necessária junto com `WHATSAPP_TOKEN`. |
| `WHATSAPP_API_VERSION` | Versão da Graph API. | Opcional; padrão `v21.0`. |
| `WHATSAPP_TEMPLATE` | Nome do template aprovado pela Meta. | Opcional; padrão `lembrete_recompra`. |
| `VITE_API_URL` | URL base da API usada pelo site, terminada em `/api`. | Opcional; padrão `/api` (no Dokploy o nginx repassa `/api`, então não é preciso definir); não é variável do backend. |
| `TRUST_PROXY` | Quantos proxies ficam na frente da API, para o limite de requisições usar o IP real do cliente. | `2` no Dokploy (Traefik + nginx), já definido no compose; `0` localmente. |
| `CYPRESS_INSTALL_BINARY` | Controla a instalação do binário Cypress durante `npm ci` do frontend. | O CI e o Dockerfile do site definem `0` porque o build não executa Cypress. |

O provisionamento do primeiro administrador usa temporariamente as três variáveis acima e `DATABASE_URL`. Defina-as por um mecanismo seguro somente durante a execução e remova-as depois. As flags de seed não entram nos templates para que a carga fictícia permaneça desativada por padrão: o seed exige `NODE_ENV=development` ou `test` e `CIMDP_ALLOW_DEMO_SEED=true`; nunca habilite essa flag em produção.

## Estrutura do repositório

```
cimdp/
├── docker-compose.yml          PostgreSQL para desenvolvimento
├── .env.example                modelo das variáveis (o .env não vai para o Git)
├── infra/postgres/             cria o banco e os usuários cimdp_owner / cimdp_app
├── .github/workflows/ci.yml    roda todos os testes a cada push
├── backend/
│   ├── .env.test.example       placeholders para testes E2E (banco cimdp_test)
│   ├── package.json            scripts e dependências do backend
│   ├── prisma/
│   │   ├── schema.prisma       modelo de dados (tbl_001 a tbl_008)
│   │   ├── migrations/         1) tabelas  2) regras de integridade
│   │   └── seed.ts             dados fictícios
│   ├── src/                    módulos NestJS (auth, calculos, lembretes...)
│   └── test/                   testes de integração e fakes
└── frontend/
    ├── src/paginas/            calculadora, QR, descadastro e painel da loja
    └── cypress/e2e/            testes no navegador
```

## Como rodar localmente

```powershell
# Na raiz do repositório, copie e preencha os placeholders locais.
Copy-Item .env.example .env
docker compose up -d
docker compose ps

# API
Set-Location backend
Copy-Item ..\.env .env
npm ci
npm run prisma:generate
npm run prisma:migrate            # aplica migrations com DATABASE_URL_MIGRATIONS
npm run start:dev                 # http://localhost:3000/api
# Swagger: http://localhost:3000/api/docs

# Seed fictício opcional. Preencha CIMDP_DEMO_PASSWORD em backend/.env primeiro.
# Só funciona em development/test e exige opt-in explícito.
$env:NODE_ENV = 'development'
$env:CIMDP_ALLOW_DEMO_SEED = 'true'
npm run prisma:seed
Remove-Item Env:NODE_ENV, Env:CIMDP_ALLOW_DEMO_SEED

# Frontend (outro terminal; opcional para executar a API)
Set-Location ..\frontend
npm ci
npm run dev                       # http://localhost:5173
```

### Usuários de demonstração

O seed local cria estes usuários usando a senha temporária definida por `CIMDP_DEMO_PASSWORD` no `.env`:

| E-mail | Perfil |
|---|---|
| dona@cimdp.app | ADMIN: pode processar lembretes e desativar QR Codes; outras ações seguem as permissões das rotas |
| balcao@cimdp.app | FUNCIONARIO: pode cadastrar produtos/regras, criar QR Codes e consultar lembretes |

QR Codes de teste: <http://localhost:5173/q/BALCAO01> (todos os produtos) e <http://localhost:5173/q/RACAOCAO> (abre direto na ração para cães).

### Roteiro de demonstração

1. Abra `/q/RACAOCAO` no celular (ou com o DevTools em modo celular), escolha **Cão**, peso **15** e calcule.
2. Peça o lembrete no WhatsApp, marcando a autorização.
3. Entre no painel como `dona@cimdp.app`, vá em **Lembretes** e clique em **Enviar os vencidos agora**. A mensagem da cliente de exemplo aparece no **WhatsApp simulado**.
4. Em **Produtos e doses**, tente cadastrar uma dose de 20 a 30 kg para a ração de cão: o **banco** recusa, porque a faixa se sobrepõe a outra.
5. Mostre o Swagger em `/api/docs`.

## Publicar na internet (Dokploy)

Tudo roda em um servidor com [Dokploy](https://dokploy.com): banco, API e site, definidos em `docker-compose.dokploy.yml`.

| Container | O que faz |
|---|---|
| `banco` | PostgreSQL 16; na primeira subida cria o banco e as roles `cimdp_owner` (migrations) e `cimdp_app` (runtime) |
| `api` | NestJS; a cada subida aplica as migrations e inicia a API. **Não executa o seed**: produção não recebe dados nem contas fictícias |
| `site` | nginx com o React; repassa `/api` para a API, então site e API ficam no **mesmo domínio** (sem `VITE_API_URL` nem CORS entre domínios) |

1. No Dokploy: *Create Project* → *Create Service* → **Compose**. Em *Provider*, escolha o repositório do GitHub, a branch e o arquivo `docker-compose.dokploy.yml`.
2. Na aba **Environment**, cole as variáveis do modelo `infra/dokploy/env.example`, preenchidas. Gere senhas e segredos com `openssl rand -hex 32`.
3. Na aba **Domains**, adicione um domínio no serviço **`site`**, porta **80**:
   - **Domínio próprio:** aponte o DNS (registro **A**) para o IP do servidor, ative HTTPS (Let's Encrypt) e use `PROTOCOLO=https`.
   - **Sem domínio próprio:** use **Generate Domain** (endereço gratuito gerado pelo Dokploy) e `PROTOCOLO=http`. Esse endereço não tem HTTPS: serve para testes e apresentação, não para uso real (senhas trafegam sem criptografia e o PWA não instala).
4. Clique em **Deploy** e confira em `PROTOCOLO://DOMINIO/api/saude`.
5. **Primeiro administrador:** preencha `CIMDP_ADMIN_NAME`, `CIMDP_ADMIN_EMAIL` e `CIMDP_ADMIN_PASSWORD` (mínimo de 12 caracteres) antes do primeiro deploy. Na subida, a API executa `prisma/provisionar-admin.ts`, que grava só o hash bcrypt e recusa criar outro administrador se já existir um. Depois do primeiro deploy, **apague essas três variáveis** do Dokploy.

O banco e a API não recebem domínio: só o site fica exposto. Configure também o backup do volume `cimdp-dados` (ou um `pg_dump` agendado) no Dokploy.

## Funcionalidades da API

A lista completa de parâmetros, DTOs, respostas e erros está no Swagger. Os módulos atualmente expostos são:

| Área | Funcionalidades existentes |
|---|---|
| Autenticação | Login público e consulta do perfil do usuário autenticado. |
| Calculadora | Cria cálculo histórico; permite solicitar lembrete para cálculo recente, com consentimento explícito. |
| Produtos | Consulta pública de produtos ativos com regra; painel autenticado para listar todos; cadastro, atualização parcial e desativação. |
| Regras | Listagem com filtro por `produtoId`, cadastro e desativação. Regras não são editadas/apagadas para preservar o histórico. |
| QR Codes | Abertura pública do código, listagem autenticada, criação e desativação exclusiva de ADMIN. |
| Lembretes | Consulta para ADMIN/FUNCIONARIO; processamento e simulador exclusivos de ADMIN. |
| Outras rotas | Espécies, dashboard, descadastro público de lembretes e health check. |

Não existe endpoint CRUD de usuários. O provisionador é uma operação única de bootstrap para criar o primeiro ADMIN, não substitui uma tela ou API de gestão de usuários. O dashboard e algumas listagens exigem JWT, mas não aplicam restrição adicional de perfil; confira a descrição de cada operação no Swagger.

## Paginação e Swagger

As listagens administrativas de `GET /api/produtos/todos`, `GET /api/regras`, `GET /api/qrcodes` e `GET /api/lembretes` aceitam `page` (padrão `1`, mínimo `1`, máximo `1000000`) e `limit` (padrão `50`, mínimo `1`, máximo `100`). Parâmetros inválidos ou query desconhecida retornam HTTP 400. Os filtros existentes continuam disponíveis: `categoria` em `GET /api/produtos` aceita `RACAO`, `MEDICAMENTO`, `ADUBO` ou `SUPLEMENTO`; `produtoId` em `GET /api/regras` deve ser UUID. A ordenação é determinada pelo servidor; não há parâmetro de ordenação livre.

O corpo dessas quatro respostas permanece um array para compatibilidade com os consumidores existentes. A paginação é informada no cabeçalho `X-Pagination`, em JSON, por exemplo: `{"page":1,"limit":50,"total":125,"totalPages":3}`.

Em desenvolvimento, acesse `http://localhost:3000/api/docs`; os documentos OpenAPI estão em `http://localhost:3000/api/docs-json` e `http://localhost:3000/api/docs-yaml`. Em produção (Dokploy), use os mesmos caminhos no domínio do site, porque o nginx repassa `/api` para a API.

## Testes

Os testes E2E usam exclusivamente `cimdp_test`. **O setup apaga e recria o schema `public` desse banco antes de rodar migrations e seed. Nunca configure `DATABASE_URL_MIGRATIONS` para desenvolvimento compartilhado ou produção ao executar E2E/cobertura.**

```powershell
# Na raiz, crie o banco de teste uma vez no PostgreSQL local do Docker.
docker compose exec -T postgres psql -U postgres -d postgres -c "CREATE DATABASE cimdp_test OWNER cimdp_owner"
docker compose exec -T postgres psql -U postgres -d cimdp_test -c "GRANT CONNECT ON DATABASE cimdp_test TO cimdp_app"

# Backend
Set-Location backend
Copy-Item .env.test.example .env.test   # substitua os placeholders pelas credenciais locais das roles
# Garanta que backend/.env também exista para o Prisma CLI e contenha DATABASE_URL_MIGRATIONS.
npm ci
npm run prisma:generate
npm test                                # somente unitários; não precisa do banco
npm run test:e2e                        # E2E; prepara/recria cimdp_test
npm run test:cov                        # todos os projetos Jest com cobertura e thresholds configurados
npx tsc --noEmit
npm run build

# Frontend (scripts disponíveis em frontend/package.json)
Set-Location ..\frontend
npm ci
npm test
npm run test:cov
npm run cypress:run                     # exige API/frontend ativos e seed de demonstração local
```

`npm run test:cov` aplica os thresholds globais atuais do backend: 80% para linhas, statements e funções e 70% para branches. O relatório HTML fica em `backend/coverage/`.

| Técnica | Onde |
|---|---|
| **Mock** (`jest.fn`, `vi.fn`) | WhatsApp e banco em `lembretes.service.spec.ts`; `fetch` em `mensageiro-whatsapp-cloud.spec.ts` e nos testes do front |
| **Fake** (implementação em memória) | `test/fakes/calculos-repositorio.fake.ts`, usado em `calculos.service.spec.ts` |
| **Integração com banco real** | `test/api.e2e-spec.ts`: sobe a API inteira contra o PostgreSQL |
| **Ponta a ponta no navegador** | `frontend/cypress/e2e/` |

## Segurança (OWASP)

| Item | Como foi feito |
|---|---|
| SQL Injection | Prisma usa consultas parametrizadas; `$queryRaw` só com template seguro |
| XSS | React escapa todo texto; cabeçalho **CSP** via Helmet |
| CSRF | O JWT vai no cabeçalho `Authorization`, nunca em cookie; o navegador não o envia sozinho |
| CORS | Só o endereço do front (`CORS_ORIGINS`) pode chamar a API |
| Validação de entrada | `ValidationPipe` rejeita campos desconhecidos e tipos errados; CHECK no banco |
| Senhas | Hash **bcrypt**; mensagem de login genérica; tempo de resposta igual para e-mail inexistente |
| Força bruta | Rate limit: 5 logins/min, 20 cálculos/min, 100 requisições/min por IP |
| Segredos | `.env` fora do Git; token do WhatsApp e `JWT_SECRET` só em variável de ambiente |
| Menor privilégio | A API usa `cimdp_app` (só lê e grava); migrations usam `cimdp_owner` |
| LGPD | Consentimento explícito com data; link de descadastro em toda mensagem; telefone mascarado nos logs |
| Erros | Detalhes do banco ficam só no log; o cliente recebe mensagem clara |

## WhatsApp

Sem `WHATSAPP_TOKEN` no `.env`, a API usa o **WhatsApp simulado**: as mensagens aparecem no painel em **Lembretes**. Com as credenciais da WhatsApp Cloud API (Meta) e um template aprovado chamado `lembrete_recompra`, as mensagens são enviadas de verdade.

## Criando novas migrations

```bash
# Em desenvolvimento, após editar prisma/schema.prisma:
npx prisma migrate dev --name descricao_da_mudanca

# Para CHECK, trigger ou função (que o Prisma não escreve sozinho):
npx prisma migrate dev --create-only --name minha_regra
# edite o migration.sql gerado e depois:
npx prisma migrate dev
```

Para aplicar migrations já criadas em ambiente de deploy, use `npm run prisma:migrate` (executa `prisma migrate deploy` com `DATABASE_URL_MIGRATIONS`). Uma migration já aplicada **nunca é editada**: qualquer mudança vira um arquivo novo. O seed é separado de migrations e não roda automaticamente em produção (Dokploy).
