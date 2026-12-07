FROM node:26-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# next.config.mjs reads API_URL at build time for its rewrite, so it must be set before the build
ARG API_URL=http://backend:3001
ENV API_URL=$API_URL
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]