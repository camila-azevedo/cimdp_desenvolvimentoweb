# Índices de banco de dados

Crie índices para acelerar consultas reais, não por padrão em todas as colunas.

## Avaliação

1. Identifique consultas frequentes e seus `where`, `orderBy`, joins/relações.
2. Verifique seletividade, cardinalidade, volume e frequência de escrita.
3. Considere índices compostos na ordem adequada aos filtros e à ordenação.
4. Use índices únicos para regras de unicidade; use índices parciais/funcionais ou constraints PostgreSQL quando a regra exigir.
5. Avalie custo de escrita, espaço e redundância com índices existentes.
6. Valide com `EXPLAIN (ANALYZE, BUFFERS)` em dados representativos quando possível.

## No CIMDP

O schema já contém, entre outros, índices em `Produto(categoria, ativo)`, `RegraDosagem(produtoId, especieId)` e `Calculo(produtoId, criadoEm)`. Não replique índices equivalentes. Confira migrations customizadas, inclusive constraints de faixa de dosagem, antes de propor novos índices.

## Entrega

Explique qual consulta o índice atende, por que a ordem das colunas foi escolhida e como foi validado. Não alegue ganho de desempenho sem medição.
