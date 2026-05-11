# ==============
# BUILD STAGE
# ==============
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# ==============
# PRODUCTION STAGE
# ==============
FROM node:20-alpine AS production

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S mynd -u 1001

# Copy built assets
COPY --from=builder --chown=mynd:nodejs /app/dist ./dist
COPY --from=builder --chown=mynd:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=mynd:nodejs /app/package.json ./package.json
COPY --from=builder --chown=mynd:nodejs /app/prisma ./prisma

# Switch to non-root user
USER mynd

EXPOSE 8080

CMD ["node", "dist/server.js"]

# ==============
# DEVELOPMENT STAGE
# ==============
FROM node:20-alpine AS development

WORKDIR /app

# Install system dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY package*.json ./

# Install all dependencies
RUN npm install

# Copy source
COPY . .

# Generate Prisma client
RUN npx prisma generate

EXPOSE 8080

CMD ["npm", "run", "dev"]
