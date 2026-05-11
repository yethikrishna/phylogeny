import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

import config from './config';
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { projectRoutes } from './routes/projects';
import { promptRoutes } from './routes/prompts';
import { treeRoutes } from './routes/trees';
import { hybridRoutes } from './routes/hybrids';
import { fitnessRoutes } from './routes/fitness';
import { testRoutes } from './routes/tests';
import { billingRoutes } from './routes/billing';

// Initialize Prisma client
export const prisma = new PrismaClient({
  log: config.isDevelopment ? ['query', 'error', 'warn'] : ['error'],
});

// Initialize Redis client
export const redis = new Redis(config.redis.url, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
});

// Create Fastify instance
const server = fastify({
  logger: config.isDevelopment,
  disableRequestLogging: !config.isDevelopment,
});

// Register security plugins
server.register(helmet, {
  contentSecurityPolicy: config.isProduction,
});

server.register(cors, {
  origin: config.cors.origins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
});

// Register JWT plugin
server.register(jwt, {
  secret: config.jwt.secret,
  sign: {
    expiresIn: config.jwt.accessTokenExpiry,
  },
});

// Register rate limiting
server.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  keyGenerator: (request) => {
    return request.user?.sub || request.ip;
  },
  skipOnError: false,
});

// Register Swagger/OpenAPI
if (config.isDevelopment) {
  server.register(swagger, {
    openapi: {
      info: {
        title: 'MYND Prompt Phylogeny API',
        description: 'Prompt Phylogeny Engine API',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${config.port}/v1`,
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
          apiKeyAuth: {
            type: 'apiKey',
            name: 'X-API-Key',
            in: 'header',
          },
        },
      },
    },
  });

  server.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });
}

// Register routes
server.register(authRoutes, { prefix: '/v1/auth' });
server.register(userRoutes, { prefix: '/v1/users' });
server.register(projectRoutes, { prefix: '/v1/projects' });
server.register(promptRoutes, { prefix: '/v1/projects/:projectId/prompts' });
server.register(treeRoutes, { prefix: '/v1/projects/:projectId/trees' });
server.register(hybridRoutes, { prefix: '/v1/projects/:projectId/hybrids' });
server.register(fitnessRoutes, { prefix: '/v1/prompts/:promptId/fitness' });
server.register(testRoutes, { prefix: '/v1/projects/:projectId/test-runs' });
server.register(billingRoutes, { prefix: '/v1/billing' });

// Health check endpoint
server.get('/health', async (request, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping();
    
    return reply.send({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected',
      },
    });
  } catch (error) {
    return reply.status(503).send({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: (error as Error).message,
    });
  }
});

// Graceful shutdown
const shutdown = async () => {
  console.log('Shutting down gracefully...');
  await server.close();
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start server
const start = async () => {
  try {
    await server.listen({
      port: config.port,
      host: '0.0.0.0',
    });
    
    console.log(`🚀 Server running on http://localhost:${config.port}`);
    console.log(`📚 API docs: http://localhost:${config.port}/docs`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
