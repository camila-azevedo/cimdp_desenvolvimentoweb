# Site do CIMDP (React + Vite) servido pelo nginx - imagem usada no Dokploy
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Sem VITE_API_URL o site chama /api no mesmo domínio (o nginx repassa para a API)
ARG VITE_NOME_LOJA
ENV VITE_NOME_LOJA=${VITE_NOME_LOJA}
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
