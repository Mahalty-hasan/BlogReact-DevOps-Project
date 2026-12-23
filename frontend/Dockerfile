
# Stage 1: Build the React application
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve the application with unprivileged Nginx
FROM nginx/nginx-unprivileged:1.30.9-alpine AS production

COPY --from=build /app/dist /usr/share/nginx/html

COPY default.conf.template /etc/nginx/templates/default.conf.template

ENV BACKEND_HOST=blogapp-backend
ENV BACKEND_PORT=5000

EXPOSE 8080

USER root

RUN apk upgrade --no-cache

USER nginx

CMD ["nginx", "-g", "daemon off;"]
