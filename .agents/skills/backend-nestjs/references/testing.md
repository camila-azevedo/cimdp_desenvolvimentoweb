# Testes e cobertura do backend

## Ferramentas existentes

- Jest + ts-jest.
- Testes unitários em `backend/src/**/*.spec.ts`.
- Testes E2E em `backend/test/**/*.e2e-spec.ts`.
- `test/fakes/` contém implementações em memória para testes isolados.
- Integração usa PostgreSQL real e banco separado `cimdp_test`.
- CI usa Node.js 22 e PostgreSQL 16.

## Tipos de teste

- Unitário: regra pura, serviços, validações, cenários de erro; use mocks/fakes para dependências externas.
- Integração: Prisma, constraints, migrations, transações e persistência real.
- E2E: fluxo HTTP completo, guards, DTOs, status e contrato da API.
- Teste de segurança: usuário não autenticado, perfil sem permissão, payload inválido, rate limit e ausência de vazamento de detalhes.

## Cobertura configurada

O `backend/package.json` define thresholds globais de 80% para linhas, statements e funções, e 70% para branches. O README/atividade pode estabelecer meta geral de 80%; não confunda os limites: reporte os valores efetivamente configurados e os resultados obtidos. Não reduza thresholds para fazer a CI passar sem autorização explícita.

## Comandos

```bash
npm test
npm run test:cov
npm run test:e2e
npx tsc --noEmit
npm run build
```

Testes E2E precisam de `.env.test`, PostgreSQL disponível e preparação do banco. Nunca use banco de produção para testes. O setup pode recriar tabelas do banco de teste; confirme a URL antes de executar.

## Casos mínimos por alteração

- Caminho feliz.
- Entrada inválida/limites.
- Registro inexistente.
- Duplicidade/conflito e constraints.
- Não autenticado e sem permissão.
- Falha de dependência externa.
- Efeitos colaterais, transação e preservação de histórico.

Sempre reporte número de testes, resultado e cobertura real. Se não executou, diga que não executou e forneça o comando recomendado.
