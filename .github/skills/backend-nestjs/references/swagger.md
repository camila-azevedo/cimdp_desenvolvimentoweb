# Swagger e OpenAPI

O backend expõe documentação Swagger em `/api/docs`. Mantenha documentação alinhada ao contrato real.

## Para cada endpoint

- Use `@ApiTags` para agrupar por domínio.
- Use `@ApiOperation` com resumo claro e comportamento relevante.
- Documente autenticação com `@ApiBearerAuth` quando exigir JWT.
- Documente query/path/body, enums, DTOs, respostas de sucesso e erros esperados.
- Garanta que os exemplos não contenham credenciais ou dados reais.
- Não documente como público um endpoint protegido, nem omita a exigência de perfil.

## OpenAPI

A especificação deve poder ser exportada em JSON e YAML para revisão, integração e entrega acadêmica. Antes de criar mecanismo novo, inspecione a configuração Swagger existente em `main.ts`/`configurar-app.ts` e as dependências instaladas. Preserve a URL `/api/docs` e o prefixo `/api`.

## Checklist

- [ ] Todos os endpoints novos/alterados estão documentados.
- [ ] DTOs e enums aparecem corretamente.
- [ ] Bearer auth e perfis estão explícitos.
- [ ] Status e respostas de erro correspondem ao código.
- [ ] JSON/YAML OpenAPI exportáveis.
