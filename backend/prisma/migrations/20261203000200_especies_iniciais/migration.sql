-- Espécies e culturas atendidas pela loja: dado de referência, não fictício.
-- Antes vinham só do seed de demonstração, que não roda em produção. Sem elas
-- não há como cadastrar regras de dosagem (não existe tela nem rota para criar
-- espécies), e a calculadora ficaria sem produtos.
INSERT INTO tbl_002_especies (id, nome, tipo) VALUES
  (1, 'Cão', 'ANIMAL'),
  (2, 'Gato', 'ANIMAL'),
  (3, 'Galinha', 'ANIMAL'),
  (4, 'Horta - folhosas (alface, couve)', 'CULTURA'),
  (5, 'Horta - tomate', 'CULTURA')
ON CONFLICT DO NOTHING;

-- O SERIAL precisa continuar depois dos IDs fixos
SELECT setval(pg_get_serial_sequence('tbl_002_especies', 'id'), (SELECT max(id) FROM tbl_002_especies));
