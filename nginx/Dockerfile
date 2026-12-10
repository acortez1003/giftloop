FROM node:20-slim AS build
WORKDIR /app
ARG VITE_API_URL
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN echo "VITE_API_URL=${VITE_API_URL}" > .env
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
