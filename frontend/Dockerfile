# --- Build Stage ---
FROM node:18-alpine AS build
WORKDIR /app

# Accept API URL as build argument
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Copy package descriptors and install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy all source assets and compile
COPY . .
RUN npm run build

# --- Runtime Stage ---
FROM nginx:alpine

# Copy built assets from build stage to Nginx HTML root
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration to override default rules
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
