FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
#no install scripts, blocks postinstall supply chain attacks
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

#nginx as non-root user on port 8080
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
