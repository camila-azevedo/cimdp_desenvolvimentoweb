# Paginação, filtros e ordenação

Use paginação em listagens administrativas ou históricas com potencial de crescimento. Antes de mudar uma rota existente, verifique consumidores no frontend e mantenha compatibilidade quando possível.

## Contrato recomendado

- `page`: inteiro >= 1, padrão 1.
- `limit`: inteiro >= 1, com teto explícito (por exemplo 100); nunca aceitar tamanho ilimitado.
- filtros: somente campos conhecidos e validados por DTO.
- ordenação: lista permitida de campos e direção (`asc`/`desc`); nunca interpolar nome de coluna recebido livremente.
- resposta: itens e metadados (`page`, `limit`, `total`, `totalPages`), ou cursor quando o caso de uso exigir paginação eficiente em grandes volumes.

## Prisma

Para paginação por deslocamento, combine `skip`/`take` com `where` e ordenação determinística. Use um segundo critério único (normalmente `id`) para desempatar. Avalie `count` e consulta de itens dentro de transação quando a consistência do total for importante.

Para volumes altos ou feeds com inserções frequentes, considere paginação por cursor com ordenação estável e cursor indexado.

## Segurança e desempenho

- Faça whitelist de filtros e campos de ordenação.
- Limite `limit` no servidor, mesmo que o DTO valide.
- Evite `include` indiscriminado; selecione somente campos necessários.
- Indexe combinações de filtro/ordenação justificadas por consultas reais.
- Teste página vazia, última página, parâmetros inválidos, limites e filtros combinados.
