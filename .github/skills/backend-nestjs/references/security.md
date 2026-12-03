# Segurança, autenticação, autorização e LGPD

## Autenticação e autorização

- Use JWT no cabeçalho `Authorization: Bearer <token>`; não coloque tokens em URL.
- Proteja rotas administrativas com `JwtAuthGuard` e `PerfisGuard` e declare perfis via `@Perfis(...)`.
- Aplique menor privilégio: `ADMIN` e `FUNCIONARIO` não devem receber permissões além das necessárias.
- Nunca confie em `perfil`, `usuarioId` ou identidade enviados pelo cliente; derive identidade do token validado.
- Senhas devem ser armazenadas somente como hash bcrypt (o projeto usa `bcryptjs`). Mensagens de login devem evitar revelar se o e-mail existe.

## OWASP e proteção de dados

- SQL Injection: Prisma parametrizado; SQL raw apenas em tagged template parametrizado. Nunca concatenar entrada.
- XSS: não retornar HTML não confiável; frontend deve escapar conteúdo. Mantenha Helmet/CSP.
- CSRF: o projeto usa JWT em Authorization, não cookie automático; reavalie a estratégia se a autenticação mudar para cookies.
- CORS: restrinja a origens configuradas em `CORS_ORIGINS`; não use wildcard com credenciais.
- Força bruta: mantenha throttling por IP e limites adequados por endpoint.
- Validação: `ValidationPipe` global com whitelist e rejeição de propriedades desconhecidas; DTOs específicos.
- Erros: respostas sem stack trace, SQL, nomes internos de tabela ou segredos. Detalhes técnicos somente em logs protegidos.
- Segredos: `.env`, `JWT_SECRET`, tokens de WhatsApp e credenciais nunca entram no Git. Use segredos do ambiente de deploy.
- Produção: HTTPS obrigatório; atualize dependências e restrinja permissões do banco.

## LGPD no CIMDP

- Colete apenas dados necessários para a funcionalidade.
- O lembrete exige consentimento explícito e registro temporal do consentimento.
- Toda mensagem deve incluir link de descadastro.
- Descadastro deve impedir novos envios e cancelar lembretes pendentes conforme regras do banco.
- Mascarar telefone e dados pessoais nos logs.
- Não usar dados reais em seeds, exemplos ou testes.

## Checklist

- [ ] Autenticação e perfil verificados no servidor.
- [ ] DTO valida e rejeita dados inesperados.
- [ ] Rate limit adequado.
- [ ] Nenhum segredo ou dado pessoal em logs/respostas.
- [ ] Consultas parametrizadas.
- [ ] CORS/Helmet/HTTPS conforme ambiente.
- [ ] Consentimento e descadastro respeitados.
