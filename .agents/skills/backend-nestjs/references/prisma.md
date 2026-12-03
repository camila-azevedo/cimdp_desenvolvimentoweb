# Prisma, PostgreSQL e migrations

## Padrões do projeto

- PostgreSQL 16 e Prisma 7.
- Schema em `backend/prisma/schema.prisma`.
- Client gerado em `backend/src/generated/prisma`.
- Modelos TypeScript legíveis (`Usuario`, `Produto`, `RegraDosagem`); tabelas físicas no padrão `tbl_NNN_nome` via `@@map`.
- Campos físicos em snake_case via `@map` quando necessário.
- `DATABASE_URL` para a aplicação (`cimdp_app`, privilégio mínimo) e `DATABASE_URL_MIGRATIONS` para migrations (`cimdp_owner`).

## Regras

1. Inspecione schema e migrations antes de alterar modelo.
2. Defina tipos, nulabilidade, defaults, relações, `onDelete`/`onUpdate` e unicidade conscientemente.
3. Use Decimal para valores de dose, medida e conteúdo de embalagem; evite `float` para cálculos que exigem precisão decimal.
4. Regras críticas devem ter validação na aplicação e restrições no banco quando possível (`CHECK`, `UNIQUE`, FK, exclusion constraint, triggers).
5. Nomeie tabelas novas segundo o padrão sequencial `tbl_NNN_nome`; confirme o próximo número antes de criar.
6. Gere migration nova. Migration aplicada é imutável: nunca editar ou apagar para corrigir histórico.
7. Para recursos não suportados diretamente pelo Prisma (por exemplo CHECK, trigger, função), registre SQL explícito na migration e teste em PostgreSQL real.
8. Use transações para operações multi-etapas que precisam ser atômicas.
9. Prefira Prisma Client e filtros tipados. `$queryRaw` deve usar template parametrizado; `$executeRawUnsafe`/concatenação com dados externos são proibidos.
10. Não execute `migrate reset`, `db push` destrutivo ou comandos de limpeza contra produção.

## Comandos usuais

```bash
npx prisma generate
npx prisma migrate dev --name descricao_da_mudanca
npx prisma migrate deploy
npx prisma db seed
```

Para SQL customizado, crie migration `--create-only`, edite `migration.sql` e depois aplique em banco de desenvolvimento/teste. Valide constraints, índices, triggers e funções no PostgreSQL real.

## Checklist

- [ ] Schema e migration estão alinhados.
- [ ] Relações e integridade referencial estão corretas.
- [ ] Índices têm justificativa de consulta.
- [ ] Nomes físicos respeitam o padrão `tbl_NNN_nome`.
- [ ] Seeds não contêm dados reais ou segredos.
- [ ] Aplicação usa usuário de banco com privilégio mínimo.
- [ ] Testes cobrem constraints e casos de integridade.
