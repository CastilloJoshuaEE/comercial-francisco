# Contexto de construccion: raiz del repositorio
FROM node:20-alpine
WORKDIR /app/src/backend
COPY src/backend/package.json ./
RUN npm install --omit=dev
COPY src/backend ./
COPY database /app/database
ENV NODE_ENV=production
EXPOSE 4000
CMD ["sh", "-c", "node scripts/migrate.js && node server.js"]
