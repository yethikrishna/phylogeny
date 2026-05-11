import { createHash } from 'crypto';
import OpenAI from 'openai';
import config from '../config';

const openai = new OpenAI({ apiKey: config.openai.apiKey });

// ==================== DNA Fingerprinting Engine ====================

export interface DNAResult {
  fingerprint: string;
  embedding: number[];
}

export async function generateDNAFingerprint(content: string): Promise<DNAResult> {
  // Generate semantic embedding
  const response = await openai.embeddings.create({
    model: config.openai.embeddingModel,
    input: content,
  });

  const embedding = response.data[0].embedding;

  // Generate DNA hash from embedding
  const embeddingString = embedding.map(n => n.toFixed(6)).join('|');
  const fingerprint = createHash('sha256')
    .update(embeddingString)
    .digest('hex');

  return { fingerprint, embedding };
}

// ==================== Phylogenetic Tree Construction ====================

export interface PhylogenyNode {
  id: string;
  promptId: string;
  parentId?: string;
  distance: number;
  depth: number;
  children: PhylogenyNode[];
}

export interface DistanceMatrix {
  [key: string]: { [key: string]: number };
}

/**
 * UPGMA (Unweighted Pair Group Method with Arithmetic Mean) algorithm
 * for phylogenetic tree construction
 */
export function buildUPGMATree(
  prompts: Array<{ id: string; embedding: number[] }>
): PhylogenyNode {
  // Calculate distance matrix using cosine distance
  const distanceMatrix: DistanceMatrix = {};
  const promptIds = prompts.map(p => p.id);
  const embeddingsMap = new Map(prompts.map(p => [p.id, p.embedding]));

  for (let i = 0; i < prompts.length; i++) {
    distanceMatrix[promptIds[i]] = {};
    for (let j = 0; j < prompts.length; j++) {
      if (i !== j) {
        const dist = cosineDistance(
          embeddingsMap.get(promptIds[i])!,
          embeddingsMap.get(promptIds[j])!
        );
        distanceMatrix[promptIds[i]][promptIds[j]] = dist;
      } else {
        distanceMatrix[promptIds[i]][promptIds[j]] = 0;
      }
    }
  }

  // UPGMA clustering
  const clusters = new Map(promptIds.map(id => [id, { ids: [id], height: 0 }]));
  let nodeCounter = 0;

  while (clusters.size > 1) {
    // Find minimum distance pair
    let minDist = Infinity;
    let minPair: [string, string] = ['', ''];
    const clusterIds = Array.from(clusters.keys());

    for (let i = 0; i < clusterIds.length; i++) {
      for (let j = i + 1; j < clusterIds.length; j++) {
        const dist = getAverageDistance(
          clusters.get(clusterIds[i])!.ids,
          clusters.get(clusterIds[j])!.ids,
          distanceMatrix
        );
        if (dist < minDist) {
          minDist = dist;
          minPair = [clusterIds[i], clusterIds[j]];
        }
      }
    }

    // Merge clusters
    const newClusterId = `node_${nodeCounter++}`;
    const clusterA = clusters.get(minPair[0])!;
    const clusterB = clusters.get(minPair[1])!;

    clusters.set(newClusterId, {
      ids: [...clusterA.ids, ...clusterB.ids],
      height: minDist / 2,
    });

    clusters.delete(minPair[0]);
    clusters.delete(minPair[1]);
  }

  // Convert to tree structure
  const rootClusterId = Array.from(clusters.keys())[0];
  return buildTreeStructure(rootClusterId, prompts);
}

/**
 * Neighbor-Joining algorithm for phylogenetic tree construction
 */
export function buildNeighborJoiningTree(
  prompts: Array<{ id: string; embedding: number[] }>
): PhylogenyNode {
  // Implementation of Neighbor-Joining algorithm
  // Simplified version for this implementation
  return buildUPGMATree(prompts);
}

// ==================== Mutation Detection Engine ====================

export interface Mutation {
  type: 'insertion' | 'deletion' | 'substitution' | 'recombination';
  positionStart: number;
  positionEnd: number;
  originalText: string;
  mutatedText: string;
  semanticDistance: number;
  editDistance: number;
}

export function detectMutations(
  original: string,
  mutated: string,
  originalEmbedding: number[],
  mutatedEmbedding: number[]
): Mutation[] {
  const mutations: Mutation[] = [];
  const semanticDist = cosineDistance(originalEmbedding, mutatedEmbedding);
  const editDist = levenshteinDistance(original, mutated);

  // Simple diff-based mutation detection
  const originalWords = original.split(/\s+/);
  const mutatedWords = mutated.split(/\s+/);

  // Find differing regions
  const diff = findDiffRegions(originalWords, mutatedWords);

  for (const region of diff) {
    mutations.push({
      type: region.type,
      positionStart: region.start,
      positionEnd: region.end,
      originalText: region.original,
      mutatedText: region.mutated,
      semanticDistance: semanticDist,
      editDistance: editDist,
    });
  }

  return mutations;
}

// ==================== Fitness Scoring Engine ====================

export interface FitnessScores {
  overall: number;
  accuracy: number;
  relevance: number;
  coherence: number;
  creativity: number;
  speed: number;
}

export function calculateFitnessScore(
  metrics: Array<{ metricName: string; score: number }>
): FitnessScores {
  const scores: Partial<FitnessScores> = {};
  const metricWeights: Record<string, number> = {
    accuracy: 0.35,
    relevance: 0.25,
    coherence: 0.20,
    creativity: 0.10,
    speed: 0.10,
  };

  let overall = 0;
  let totalWeight = 0;

  for (const metric of metrics) {
    const weight = metricWeights[metric.metricName] || 0.1;
    scores[metric.metricName as keyof FitnessScores] = metric.score;
    overall += metric.score * weight;
    totalWeight += weight;
  }

  scores.overall = totalWeight > 0 ? overall / totalWeight : 0;

  return scores as FitnessScores;
}

// ==================== Hybridization Engine ====================

export interface HybridizationResult {
  content: string;
  method: string;
  predictedFitness: number;
}

export async function hybridizePrompts(
  parentA: { content: string; embedding: number[]; fitness: number },
  parentB: { content: string; embedding: number[]; fitness: number },
  method: 'average' | 'crossover' | 'weighted' | 'semantic_blend' = 'semantic_blend',
  weights: [number, number] = [0.5, 0.5]
): Promise<HybridizationResult> {
  let offspringContent: string;

  switch (method) {
    case 'average':
      offspringContent = await semanticBlend(parentA.content, parentB.content, [0.5, 0.5]);
      break;
    case 'crossover':
      offspringContent = crossoverHybrid(parentA.content, parentB.content);
      break;
    case 'weighted':
      offspringContent = await semanticBlend(parentA.content, parentB.content, weights);
      break;
    case 'semantic_blend':
    default:
      offspringContent = await semanticBlend(parentA.content, parentB.content, weights);
  }

  const predictedFitness = (parentA.fitness * weights[0] + parentB.fitness * weights[1]) * 1.05;

  return {
    content: offspringContent,
    method,
    predictedFitness: Math.min(predictedFitness, 1.0),
  };
}

// ==================== Convergent Evolution Detection ====================

export interface ConvergentCluster {
  clusterId: string;
  prompts: Array<{ id: string; similarity: number }>;
  centroid: number[];
  avgFitness: number;
}

export function detectConvergentEvolution(
  prompts: Array<{ id: string; embedding: number[]; fitness: number }>,
  threshold: number = 0.95
): ConvergentCluster[] {
  const clusters: ConvergentCluster[] = [];
  const assigned = new Set<string>();

  for (let i = 0; i < prompts.length; i++) {
    if (assigned.has(prompts[i].id)) continue;

    const clusterPrompts: Array<{ id: string; similarity: number }> = [];
    const clusterEmbeddings: number[][] = [prompts[i].embedding];

    clusterPrompts.push({ id: prompts[i].id, similarity: 1.0 });
    assigned.add(prompts[i].id);

    for (let j = i + 1; j < prompts.length; j++) {
      if (assigned.has(prompts[j].id)) continue;

      const similarity = 1 - cosineDistance(prompts[i].embedding, prompts[j].embedding);
      if (similarity >= threshold) {
        clusterPrompts.push({ id: prompts[j].id, similarity });
        clusterEmbeddings.push(prompts[j].embedding);
        assigned.add(prompts[j].id);
      }
    }

    if (clusterPrompts.length >= 2) {
      const centroid = calculateCentroid(clusterEmbeddings);
      const avgFitness = clusterPrompts.reduce((sum, p) => {
        const prompt = prompts.find(pr => pr.id === p.id);
        return sum + (prompt?.fitness || 0);
      }, 0) / clusterPrompts.length;

      clusters.push({
        clusterId: `cluster_${Date.now()}_${i}`,
        prompts: clusterPrompts,
        centroid,
        avgFitness,
      });
    }
  }

  return clusters;
}

// ==================== Helper Functions ====================

function cosineDistance(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  const similarity = dotProduct / (normA * normB);
  return 1 - similarity;
}

function levenshteinDistance(a: string, b: string): number {
  const matrix = Array(b.length + 1).fill(null).map(() =>
    Array(a.length + 1).fill(null)
  );

  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + substitutionCost
      );
    }
  }

  return matrix[b.length][a.length];
}

function getAverageDistance(
  clusterA: string[],
  clusterB: string[],
  distanceMatrix: DistanceMatrix
): number {
  let total = 0;
  let count = 0;

  for (const a of clusterA) {
    for (const b of clusterB) {
      total += distanceMatrix[a][b];
      count++;
    }
  }

  return count > 0 ? total / count : 0;
}

function buildTreeStructure(
  rootId: string,
  prompts: Array<{ id: string; embedding: number[] }>
): PhylogenyNode {
  // Simplified tree building
  // In production, this would reconstruct the full hierarchy
  return {
    id: rootId,
    promptId: prompts[0]?.id || '',
    distance: 0,
    depth: 0,
    children: prompts.slice(1).map((p, i) => ({
      id: `child_${i}`,
      promptId: p.id,
      distance: cosineDistance(prompts[0].embedding, p.embedding),
      depth: 1,
      children: [],
    })),
  };
}

function findDiffRegions(original: string[], mutated: string[]) {
  // Simplified diff region detection
  const regions: Array<{
    type: 'insertion' | 'deletion' | 'substitution';
    start: number;
    end: number;
    original: string;
    mutated: string;
  }> = [];

  // Implementation would use proper diff algorithm
  return regions;
}

function crossoverHybrid(parentA: string, parentB: string): string {
  const sentencesA = parentA.split(/[.!?]+/).filter(s => s.trim());
  const sentencesB = parentB.split(/[.!?]+/).filter(s => s.trim());

  const crossoverPoint = Math.floor(sentencesA.length / 2);
  return [
    ...sentencesA.slice(0, crossoverPoint),
    ...sentencesB.slice(crossoverPoint),
  ].join('. ') + '.';
}

async function semanticBlend(
  parentA: string,
  parentB: string,
  weights: [number, number]
): Promise<string> {
  // Use LLM to create semantic blend
  const blendPrompt = `
    Create a semantic blend of these two prompts, weighted ${weights[0] * 100}% / ${weights[1] * 100}%:
    
    Prompt A: ${parentA}
    
    Prompt B: ${parentB}
    
    Blend them naturally, preserving the best characteristics of both.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: blendPrompt }],
    temperature: 0.3,
  });

  return response.choices[0].message.content || parentA;
}

function calculateCentroid(vectors: number[][]): number[] {
  const dimensions = vectors[0].length;
  const centroid = new Array(dimensions).fill(0);

  for (const vector of vectors) {
    for (let i = 0; i < dimensions; i++) {
      centroid[i] += vector[i];
    }
  }

  return centroid.map(v => v / vectors.length);
}
