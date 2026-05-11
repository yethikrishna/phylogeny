import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { prisma, redis } from '../server';
import { generateDNAFingerprint, detectMutations } from '../engines/phylogenyEngine';

const createPromptSchema = z.object({
  title: z.string(),
  content: z.string(),
  description: z.string().optional(),
  parent_id: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  max_tokens: z.number().int().positive().optional(),
  model: z.string().optional(),
});

export async function promptRoutes(fastify: FastifyInstance) {
  // List prompts
  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const { page = 1, limit = 20, search, sort = 'created_at', is_archived } = request.query as any;

    const where: any = {
      projectId,
      isArchived: is_archived === 'true',
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [prompts, total] = await Promise.all([
      prisma.prompt.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: sort.startsWith('-')
          ? { [sort.slice(1)]: 'desc' }
          : { [sort]: 'asc' },
        include: {
          _count: { select: { fitnessMetrics: true } },
        },
      }),
      prisma.prompt.count({ where }),
    ]);

    return reply.send({
      prompts: prompts.map(p => ({
        id: p.id,
        title: p.title,
        version: p.version,
        dna_fingerprint: p.dnaFingerprint,
        created_at: p.createdAt,
      })),
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  });

  // Create prompt
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const body = createPromptSchema.parse(request.body);
    const userId = (request as any).user?.sub;

    // Generate DNA fingerprint and embedding
    const { fingerprint, embedding } = await generateDNAFingerprint(body.content);

    // Check for existing parent
    let parentVersion = 1;
    if (body.parent_id) {
      const parent = await prisma.prompt.findUnique({
        where: { id: body.parent_id },
        select: { version: true, embedding: true, content: true },
      });
      if (parent) {
        parentVersion = parent.version + 1;

        // Detect mutations
        if (parent.embedding) {
          const parentEmbedding = JSON.parse(parent.embedding);
          const mutations = detectMutations(
            parent.content,
            body.content,
            parentEmbedding,
            embedding
          );

          // Record mutations
          for (const mutation of mutations) {
            await prisma.mutation.create({
              data: {
                promptId: '', // Will be set after prompt creation
                parentPromptId: body.parent_id,
                mutationType: mutation.type,
                positionStart: mutation.positionStart,
                positionEnd: mutation.positionEnd,
                originalText: mutation.originalText,
                mutatedText: mutation.mutatedText,
                semanticDistance: mutation.semanticDistance,
                editDistance: mutation.editDistance,
              },
            });
          }
        }
      }
    }

    // Create prompt
    const prompt = await prisma.prompt.create({
      data: {
        projectId,
        title: body.title,
        content: body.content,
        description: body.description,
        parentId: body.parent_id,
        version: parentVersion,
        dnaFingerprint: fingerprint,
        embedding: JSON.stringify(embedding),
        temperature: body.temperature,
        maxTokens: body.max_tokens,
        model: body.model,
        createdById: userId,
      },
    });

    // Cache embedding
    await redis.set(`embeddings:${prompt.id}`, JSON.stringify(embedding), 'EX', 604800);

    return reply.status(201).send({
      id: prompt.id,
      title: prompt.title,
      version: prompt.version,
      dna_fingerprint: prompt.dnaFingerprint,
      embedding_generated: true,
      parent_id: prompt.parentId,
      created_at: prompt.createdAt,
    });
  });

  // Get prompt details
  fastify.get('/:promptId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { promptId } = request.params as { promptId: string };

    const prompt = await prisma.prompt.findUnique({
      where: { id: promptId },
      include: {
        fitnessMetrics: true,
        _count: { select: { mutationsChild: true } },
      },
    });

    if (!prompt) {
      return reply.status(404).send({
        error: { code: 'NOT_FOUND', message: 'Prompt not found' },
      });
    }

    // Calculate average fitness
    const fitnessByMetric: Record<string, number[]> = {};
    for (const metric of prompt.fitnessMetrics) {
      if (!fitnessByMetric[metric.metricName]) {
        fitnessByMetric[metric.metricName] = [];
      }
      fitnessByMetric[metric.metricName].push(metric.score.toNumber());
    }

    const fitnessBreakdown: Record<string, number> = {};
    for (const [metric, scores] of Object.entries(fitnessByMetric)) {
      fitnessBreakdown[metric] = scores.reduce((a, b) => a + b, 0) / scores.length;
    }

    const avgFitness = Object.values(fitnessBreakdown).length > 0
      ? Object.values(fitnessBreakdown).reduce((a, b) => a + b, 0) / Object.values(fitnessBreakdown).length
      : 0;

    return reply.send({
      id: prompt.id,
      project_id: prompt.projectId,
      title: prompt.title,
      content: prompt.content,
      version: prompt.version,
      dna_fingerprint: prompt.dnaFingerprint,
      parent_id: prompt.parentId,
      avg_fitness: avgFitness,
      fitness_breakdown: fitnessBreakdown,
      mutation_count: prompt._count.mutationsChild,
      created_at: prompt.createdAt,
    });
  });

  // Get prompt lineage
  fastify.get('/:promptId/lineage', async (request: FastifyRequest, reply: FastifyReply) => {
    const { promptId } = request.params as { promptId: string };

    // Get ancestors (recursive query would be better, this is simplified)
    const ancestors = [];
    let currentId = promptId;

    while (currentId) {
      const prompt = await prisma.prompt.findUnique({
        where: { id: currentId },
        select: { id: true, version: true, parentId: true },
      });
      if (!prompt || !prompt.parentId) break;
      
      const parent = await prisma.prompt.findUnique({
        where: { id: prompt.parentId },
        select: { id: true, version: true, parentId: true },
      });
      if (parent) {
        ancestors.unshift({ id: parent.id, version: parent.version });
      }
      currentId = prompt.parentId;
    }

    const current = await prisma.prompt.findUnique({
      where: { id: promptId },
      select: { id: true, version: true },
    });

    return reply.send({
      ancestors,
      current,
      descendants: [],
    });
  });

  // Get prompt mutations
  fastify.get('/:promptId/mutations', async (request: FastifyRequest, reply: FastifyReply) => {
    const { promptId } = request.params as { promptId: string };

    const mutations = await prisma.mutation.findMany({
      where: { promptId },
      orderBy: { detectedAt: 'desc' },
    });

    return reply.send({
      mutations: mutations.map(m => ({
        id: m.id,
        mutation_type: m.mutationType,
        semantic_distance: m.semanticDistance,
        edit_distance: m.editDistance,
        original_text: m.originalText,
        mutated_text: m.mutatedText,
        detected_at: m.detectedAt,
      })),
    });
  });
}
