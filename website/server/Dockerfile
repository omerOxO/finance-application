FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies and generate Prisma client
COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

# Prune dev dependencies for smaller production image
RUN npm prune --omit=dev

COPY src ./src

ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "src/index.js"]
