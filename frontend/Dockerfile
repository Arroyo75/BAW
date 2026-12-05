FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
#no install scripts, blocks postinstall supply chain attacks
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

#nginx as non-root user on port 8080, nginxinc/ namespace is frozen since 1.30.6
FROM nginx/nginx-unprivileged:stable-alpine AS runtime
#security fixes newer than the base tag, then back to the nginx user
USER root
RUN apk upgrade --no-cache
USER 101
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
