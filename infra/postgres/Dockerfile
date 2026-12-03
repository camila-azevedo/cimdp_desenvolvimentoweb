# PostgreSQL do CIMDP para o Dokploy: cria o banco e os usuários
# cimdp_owner / cimdp_app na primeira subida (mesmo script do desenvolvimento)
FROM postgres:16-alpine
COPY 01-criar-banco.sh /docker-entrypoint-initdb.d/
# Garante fim de linha Unix mesmo se o repositório foi clonado no Windows
RUN sed -i 's/\r$//' /docker-entrypoint-initdb.d/01-criar-banco.sh
