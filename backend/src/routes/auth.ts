import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma, redis } from '../server';
import config from '../config';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  organization_name: z.string(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const refreshSchema = z.object({
  refresh_token: z.string(),
});

export async function authRoutes(fastify: FastifyInstance) {
  // Register
  fastify.post('/register', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = registerSchema.parse(request.body);

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return reply.status(409).send({
        error: {
          code: 'CONFLICT',
          message: 'User with this email already exists',
        },
      });
    }

    // Create organization
    const organization = await prisma.organization.create({
      data: {
        name: body.organization_name,
        slug: body.organization_name.toLowerCase().replace(/\s+/g, '-'),
      },
    });

    // Create user
    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await prisma.user.create({
      data: {
        email: body.email,
        passwordHash,
        firstName: body.first_name,
        lastName: body.last_name,
        organizationId: organization.id,
        role: 'owner',
      },
    });

    // Generate tokens
    const accessToken = fastify.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: config.jwt.accessTokenExpiry }
    );

    const refreshToken = fastify.jwt.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: config.jwt.refreshTokenExpiry }
    );

    // Store refresh token
    await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

    return reply.status(201).send({
      user: {
        id: user.id,
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        role: user.role,
      },
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
      },
      tokens: {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
    });
  });

  // Login
  fastify.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: { organization: true },
    });

    if (!user || !user.passwordHash) {
      return reply.status(401).send({
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Invalid credentials',
        },
      });
    }

    const validPassword = await bcrypt.compare(body.password, user.passwordHash);
    if (!validPassword) {
      return reply.status(401).send({
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Invalid credentials',
        },
      });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const accessToken = fastify.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: config.jwt.accessTokenExpiry }
    );

    const refreshToken = fastify.jwt.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: config.jwt.refreshTokenExpiry }
    );

    // Store refresh token
    await redis.set(`refresh:${user.id}`, refreshToken, 'EX', 7 * 24 * 60 * 60);

    return reply.send({
      user: {
        id: user.id,
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        role: user.role,
      },
      organization: user.organization,
      tokens: {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
    });
  });

  // Refresh token
  fastify.post('/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = refreshSchema.parse(request.body);

    try {
      const decoded = fastify.jwt.verify(body.refresh_token) as { sub: string; type: string };
      
      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type');
      }

      // Check if token is valid in Redis
      const storedToken = await redis.get(`refresh:${decoded.sub}`);
      if (storedToken !== body.refresh_token) {
        throw new Error('Token revoked');
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.sub },
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Generate new tokens
      const accessToken = fastify.jwt.sign(
        { sub: user.id, email: user.email, role: user.role },
        { expiresIn: config.jwt.accessTokenExpiry }
      );

      const newRefreshToken = fastify.jwt.sign(
        { sub: user.id, type: 'refresh' },
        { expiresIn: config.jwt.refreshTokenExpiry }
      );

      await redis.set(`refresh:${user.id}`, newRefreshToken, 'EX', 7 * 24 * 60 * 60);

      return reply.send({
        access_token: accessToken,
        refresh_token: newRefreshToken,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      });
    } catch (error) {
      return reply.status(401).send({
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Invalid or expired refresh token',
        },
      });
    }
  });

  // Logout
  fastify.post('/logout', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const userId = (request as any).user?.sub;
      if (userId) {
        await redis.del(`refresh:${userId}`);
      }
    } catch (e) {
      // Ignore errors
    }
    return reply.status(204).send();
  });

  // OAuth - Google
  fastify.get('/oauth/google', async (request: FastifyRequest, reply: FastifyReply) => {
    // Implementation would redirect to Google OAuth
    return reply.send({ message: 'Google OAuth endpoint' });
  });

  // OAuth - GitHub
  fastify.get('/oauth/github', async (request: FastifyRequest, reply: FastifyReply) => {
    // Implementation would redirect to GitHub OAuth
    return reply.send({ message: 'GitHub OAuth endpoint' });
  });
}
