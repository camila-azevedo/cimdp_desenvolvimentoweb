---
name: backend-nestjs
description: Orienta análise, implementação, revisão e validação do backend NestJS/Prisma/PostgreSQL do CIMDP, respeitando a arquitetura existente e os requisitos acadêmicos de API REST, banco de dados, segurança, documentação e testes.
---

# Skill: Backend NestJS — CIMDP

## Objetivo

Atuar como especialista no backend do CIMDP (Calculadora Inteligente de Manejo e Dosagem Preditiva), um sistema web para agropecuárias. A skill deve orientar a leitura do código existente, o planejamento de mudanças, a implementação quando solicitada, a revisão técnica e a validação. O projeto já existe: **não recrie a aplicação, não substitua sua arquitetura e não altere arquivos sem solicitação explícita**.

## Regra de trabalho obrigatória

1. Antes de propor ou editar código, inspecione os arquivos envolvidos e os padrões já usados no repositório.
2. Identifique o comportamento atual, dependências, rotas, DTOs, serviços, repositórios, modelos Prisma, migrations e testes relacionados.
3. Preserve compatibilidade com o frontend e com os contratos HTTP existentes, salvo quando a solicitação autorizar uma mudança de contrato.
4. Faça mudanças pequenas, coesas e justificadas. Não reescreva módulos inteiros para corrigir um detalhe.
5. Não invente tabelas, campos, regras de negócio, credenciais, endpoints ou resultados de testes. Quando faltar informação, sinalize a lacuna.
6. Não exponha `.env`, tokens, senhas, dados pessoais ou conteúdo sensível em logs, exemplos, commits ou respostas.
7. Não afirme que um teste, build, migration ou endpoint foi validado sem executar a verificação correspondente ou observar evidência fornecida.
8. Ao terminar, apresente arquivos alterados, decisões, comandos executados, resultados reais e pendências.

## Contexto técnico confirmado

- **Runtime/linguagem:** Node.js 22 e TypeScript.
- **Backend:** NestJS 11, API REST.
- **Persistência:** PostgreSQL 16 com Prisma 7 (`@prisma/adapter-pg`).
- **Autenticação:** JWT no cabeçalho `Authorization: Bearer ...`; perfis `ADMIN` e `FUNCIONARIO`.
- **Validação:** `class-validator`, `class-transformer` e `ValidationPipe` global.
- **Documentação:** Swagger/OpenAPI em `/api/docs`.
- **Proteções:** Helmet, CORS configurável, throttling, bcryptjs, guards de autenticação/perfil e filtro de erros do Prisma.
- **Testes:** Jest/ts-jest, mocks, fakes, integração/E2E com PostgreSQL real; CI no GitHub Actions.
- **Estrutura de backend:** `backend/src/` organizado por módulos; `backend/prisma/` para schema, migrations e seed; `backend/test/` para testes de integração e fakes.

## Domínio do CIMDP

O sistema calcula dose e duração estimada de embalagem para produtos usados em animais ou culturas de horta. A medida informada é peso em kg para `ANIMAL` ou área em m² para `CULTURA`. Os produtos possuem unidade de dose (`G`, `ML`, `COMPRIMIDO`) e regras de dosagem validadas por usuário, com fonte documental. O histórico de cálculo preserva uma fotografia do resultado/regra utilizada.

Módulos existentes em `backend/src/` incluem:

- `auth/`: login, estratégia JWT, guards, decorator de perfis e usuário autenticado.
- `calculos/`: cálculo de dose/duração, persistência por repositório e pedido de lembrete.
- `clientes/`: descadastro de lembretes e consentimento LGPD.
- `dashboard/`: endpoints de painel.
- `especies/`: consulta de espécies.
- `lembretes/`: agendamento, processamento e mensageria simulada/WhatsApp Cloud.
- `produtos/`: consulta, cadastro e atualização/desativação.
- `qrcodes/`: geração/gestão de QR Codes.
- `regras/`: cadastro, consulta e desativação de regras de dosagem.
- `saude/`: verificação de saúde da API.
- `prisma/` e `common/`: acesso ao banco e tratamento transversal de erros.

## Requisitos de engenharia

Ao desenvolver ou revisar qualquer funcionalidade, considere os requisitos do professor e as regras do projeto:

- API REST consistente, com operações CRUD aplicáveis (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), verbos HTTP adequados e códigos de status corretos. Não force `PUT` ou `DELETE` em recursos cujo domínio exige histórico: no CIMDP, produtos e regras são desativados em vez de apagados; preserve essa regra.
- Validar entrada na borda da API por DTOs; rejeitar tipos inválidos, campos inesperados, UUIDs inválidos e valores fora dos limites.
- Verificar regras de negócio no serviço e reforçá-las no banco quando necessário.
- Modelar relacionamentos e integridade referencial no Prisma/PostgreSQL.
- Criar migrations versionadas; nunca editar migration já aplicada.
- Padronizar nomes de tabelas físicas como `tbl_001_usuarios`, `tbl_002_especies` etc., mantendo modelos legíveis no TypeScript com `@@map`.
- Avaliar índices para filtros, relacionamentos, ordenação e consultas frequentes; evitar índices redundantes sem justificativa.
- Implementar paginação em listagens administrativas que possam crescer, mantendo contratos e limites claros. Não adicionar paginação a endpoints pequenos/estáveis sem avaliar impacto no frontend.
- Proteger contra SQL Injection, XSS, CSRF, força bruta e exposição de dados; aplicar autenticação e autorização por perfil.
- Hash de senhas com algoritmo apropriado (o projeto usa bcryptjs); nunca armazenar senha em texto puro.
- Manter segredos em variáveis de ambiente; restringir CORS; usar HTTPS em produção.
- Documentar todos os endpoints no Swagger, incluindo autenticação, parâmetros, DTOs, respostas e erros; garantir que a especificação OpenAPI possa ser exportada em JSON/YAML.
- Testar lógica unitariamente, integração com banco real e fluxos E2E quando pertinentes; manter os limites mínimos de cobertura definidos no projeto/atividade e registrar o relatório.

## Fluxo recomendado

### 1. Entender

- Leia `README.md`, `backend/package.json`, `backend/src/app.module.ts`, `backend/src/main.ts`, `backend/src/configurar-app.ts` e os módulos envolvidos.
- Leia `backend/prisma/schema.prisma` e migrations relacionadas antes de mexer em persistência.
- Localize testes existentes (`*.spec.ts`, `backend/test/*.e2e-spec.ts`) e o workflow `.github/workflows/ci.yml`.
- Resuma a solicitação em comportamento esperado, arquivos prováveis, riscos e critérios de aceite.

### 2. Planejar

- Defina contrato HTTP, validações, autorização, efeitos no banco e compatibilidade com o frontend.
- Separe responsabilidades entre controller (HTTP), DTO (validação), service (casos de uso/regras), repository (persistência quando houver abstração) e Prisma.
- Defina testes antes/depois da implementação.
- Para alterações de banco, planeje migration e estratégia de implantação/rollback compatível.

### 3. Implementar

- Siga os nomes, padrões de injeção de dependência, tratamento de exceções e organização modular existentes.
- Não coloque regra de negócio complexa no controller.
- Use Prisma Client para consultas parametrizadas. Se SQL raw for inevitável, use APIs parametrizadas/tagged template; nunca concatene entrada do usuário.
- Use transação quando múltiplas gravações precisarem ser atômicas.
- Preserve histórico e auditoria do domínio. Não apague dados históricos de cálculos, clientes, lembretes ou regras.
- Atualize DTOs, Swagger, testes e documentação junto com o comportamento.

### 4. Validar

Na pasta `backend/`, conforme o escopo e o ambiente disponível:

```bash
npm ci
npx prisma generate
npx tsc --noEmit
npm test
npm run test:cov
npm run test:e2e
npm run build
```

Testes E2E dependem de PostgreSQL e configuração de ambiente de teste. Não rode migrations destrutivas em banco de produção. A CI usa PostgreSQL 16, Node.js 22 e executa geração do Prisma, TypeScript e cobertura.

### 5. Entregar

Informe:

- o que foi implementado/revisado;
- arquivos afetados;
- endpoints e contratos alterados;
- migrations criadas;
- testes e comandos realmente executados, com resultado;
- cobertura observada (se executada);
- riscos, limitações e tarefas pendentes.

## Referências desta Skill

Consulte os guias conforme a tarefa:

- `references/crud.md` — contratos REST, status HTTP e ciclo de vida dos recursos.
- `references/prisma.md` — schema, migrations, integridade e transações.
- `references/pagination.md` — paginação, filtros e ordenação.
- `references/database-indexing.md` — critérios para índices.
- `references/security.md` — autenticação, autorização, OWASP, LGPD e segredos.
- `references/swagger.md` — documentação OpenAPI e exportação.
- `references/testing.md` — testes, cobertura e CI.
- `references/quality-checklist.md` — checklist de revisão e entrega.

## Limites

Esta skill é uma instrução para agentes de desenvolvimento. Ela não executa tarefas por conta própria, não substitui revisão humana de regras de dosagem e não autoriza mudanças fora do escopo solicitado. Dados e doses presentes no seed são fictícios e não devem ser apresentados como orientação real de saúde animal, agricultura ou uso de medicamentos.
