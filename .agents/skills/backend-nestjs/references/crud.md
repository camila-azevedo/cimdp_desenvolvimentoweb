# REST/CRUD no CIMDP

## Convenções

- Controllers tratam HTTP; services coordenam casos de uso e regras; DTOs validam entrada; repositórios encapsulam persistência quando o módulo já usa essa abstração.
- Use substantivos plurais nos recursos (`/produtos`, `/regras`, `/calculos`).
- `GET` consulta sem alterar estado; `POST` cria ou executa uma ação; `PUT` substitui integralmente quando o recurso suporta substituição; `PATCH` altera parcialmente; `DELETE` remove apenas quando a exclusão física é permitida pelo domínio.
- Não introduza endpoint apenas para cumprir uma lista de verbos. Escolha o método conforme semântica e histórico do domínio.

## Status HTTP sugeridos

| Situação | Status |
|---|---:|
| Consulta/criação/atualização bem-sucedida | 200 |
| Criação bem-sucedida | 201 |
| Ação sem corpo de resposta | 204 |
| Entrada inválida | 400 |
| Não autenticado | 401 |
| Sem permissão | 403 |
| Recurso inexistente | 404 |
| Conflito/duplicidade | 409 |
| Regra de negócio não processável | 422 |
| Limite de requisições excedido | 429 |
| Falha inesperada | 500 |

Use `@HttpCode` quando o padrão do NestJS não corresponder ao contrato escolhido. Padronize o corpo dos erros e não exponha SQL, stack trace ou dados internos.

## Regras específicas do CIMDP

- Produtos: podem ser desativados; não apagar fisicamente porque cálculos antigos precisam continuar referenciando o produto.
- Regras de dosagem: nunca editar ou apagar a regra validada; desative a regra antiga e cadastre uma nova, mantendo a fonte e o responsável pela validação.
- Cálculos: são registros históricos. Não permitir edição ou exclusão comum sem requisito explícito de auditoria.
- Clientes/lembretes: respeitar consentimento e descadastro LGPD.
- Recursos administrativos devem exigir JWT e perfil adequado.

## Paginação

Para coleções que possam crescer, adote contrato explícito e estável, por exemplo `page`, `limit`, filtros e ordenação permitida. Defina limite máximo e retorno consistente com itens e metadados. Consulte `pagination.md`. Antes de alterar endpoint já consumido pelo frontend, verifique e preserve compatibilidade ou planeje migração coordenada.

## Checklist por endpoint

- [ ] Verbo e URL refletem a semântica.
- [ ] DTO valida corpo, query e parâmetros.
- [ ] UUIDs são validados com pipe apropriado.
- [ ] Autenticação/autorização estão corretas.
- [ ] Status HTTP e erros são coerentes.
- [ ] Swagger descreve operação, parâmetros e respostas.
- [ ] Testes cobrem sucesso, validação, ausência, conflito e acesso negado.
