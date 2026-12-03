# Checklist de qualidade e entrega

## Antes de alterar
- [ ] Entendi o pedido e os critérios de aceite.
- [ ] Li os módulos, DTOs, serviços, repositórios e testes relacionados.
- [ ] Conferi schema Prisma e migrations.
- [ ] Verifiquei consumidores frontend e contrato atual.

## API e arquitetura
- [ ] Controller fino; regra de negócio no service.
- [ ] DTOs e validação global respeitados.
- [ ] Verbos, URLs e status HTTP coerentes.
- [ ] CRUD aplicado conforme semântica do recurso.
- [ ] Paginação/filtros/ordenação seguros quando necessários.
- [ ] Swagger atualizado para cada endpoint.

## Banco
- [ ] Relacionamentos e integridade preservados.
- [ ] Tabelas seguem `tbl_NNN_nome`.
- [ ] Migration nova, sem editar migration aplicada.
- [ ] Índices justificados e sem redundância.
- [ ] Histórico preservado; desativar quando o domínio exigir.

## Segurança
- [ ] JWT e RBAC aplicados corretamente.
- [ ] Senhas com hash; segredos fora do Git.
- [ ] Sem SQL concatenado ou exposição de dados.
- [ ] CORS, Helmet, throttling e erros tratados.
- [ ] Consentimento e descadastro LGPD respeitados.

## Validação
- [ ] Testes unitários atualizados.
- [ ] Integração/E2E atualizados quando aplicável.
- [ ] Cobertura conferida contra thresholds configurados.
- [ ] TypeScript e build executados.
- [ ] CI considerada.

## Resposta final
- [ ] Listei arquivos modificados.
- [ ] Informei comandos realmente executados e resultados.
- [ ] Registrei decisões, limitações e pendências.
- [ ] Não afirmei sucesso sem evidência.
