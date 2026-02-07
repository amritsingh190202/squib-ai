// Generation Service - Database operations for presentations and documents
import { db } from '../db';
import { v4 as uuidv4 } from 'uuid';

export type GenerationType = 'ppt' | 'doc' | 'summary' | 'notes' | 'report' | 'outline';
export type GenerationStatus = 'pending' | 'completed' | 'error';

export interface CreateGenerationInput {
  userId: string;
  type: GenerationType;
  title?: string;
  inputPrompt: string;
  output: string;
  metadata?: Record<string, unknown>;
  status?: GenerationStatus;
}

export interface UpdateGenerationInput {
  title?: string;
  output?: string;
  status?: GenerationStatus;
  metadata?: Record<string, unknown>;
}

export const generationService = {
  // ============================================
  // Creation Operations
  // ============================================

  // Create new generation record
  async create(input: CreateGenerationInput) {
    return db.generation.create({
      data: {
        id: uuidv4(),
        userId: input.userId,
        type: input.type,
        title: input.title,
        inputPrompt: input.inputPrompt,
        output: input.output,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
        status: input.status || 'completed',
      },
    });
  },

  // Create pending generation (for async processing)
  async createPending(userId: string, type: GenerationType, inputPrompt: string, title?: string) {
    return db.generation.create({
      data: {
        id: uuidv4(),
        userId,
        type,
        title,
        inputPrompt,
        output: '',
        status: 'pending',
      },
    });
  },

  // ============================================
  // Read Operations
  // ============================================

  // Get generation by ID
  async getById(id: string) {
    return db.generation.findUnique({
      where: { id },
    });
  },

  // Get all generations for user
  async getByUser(userId: string, type?: GenerationType) {
    return db.generation.findMany({
      where: {
        userId,
        ...(type && { type }),
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  // Get presentations for user
  async getPresentations(userId: string) {
    return db.generation.findMany({
      where: {
        userId,
        type: 'ppt',
        status: 'completed',
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  // Get documents for user
  async getDocuments(userId: string) {
    return db.generation.findMany({
      where: {
        userId,
        type: { in: ['doc', 'summary', 'notes', 'report', 'outline'] },
        status: 'completed',
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  // Get recent generations
  async getRecent(userId: string, limit = 10) {
    return db.generation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },

  // ============================================
  // Update Operations
  // ============================================

  // Update generation
  async update(id: string, input: UpdateGenerationInput) {
    return db.generation.update({
      where: { id },
      data: {
        ...(input.title && { title: input.title }),
        ...(input.output && { output: input.output }),
        ...(input.status && { status: input.status }),
        ...(input.metadata && { metadata: JSON.stringify(input.metadata) }),
      },
    });
  },

  // Complete generation
  async complete(id: string, output: string, title?: string) {
    return db.generation.update({
      where: { id },
      data: {
        output,
        status: 'completed',
        ...(title && { title }),
      },
    });
  },

  // Mark generation as error
  async markError(id: string, errorMessage: string) {
    return db.generation.update({
      where: { id },
      data: {
        status: 'error',
        metadata: JSON.stringify({ error: errorMessage }),
      },
    });
  },

  // ============================================
  // Delete Operations
  // ============================================

  // Delete generation
  async delete(id: string) {
    return db.generation.delete({
      where: { id },
    });
  },

  // Delete all generations for user
  async deleteAll(userId: string) {
    return db.generation.deleteMany({
      where: { userId },
    });
  },

  // Delete generations by type
  async deleteByType(userId: string, type: GenerationType) {
    return db.generation.deleteMany({
      where: { userId, type },
    });
  },

  // ============================================
  // Stats & Utilities
  // ============================================

  // Get generation stats for user
  async getStats(userId: string) {
    const stats = await db.generation.groupBy({
      by: ['type', 'status'],
      where: { userId },
      _count: { id: true },
    });

    type StatItem = { type: string; status: string; _count: { id: number } };
    type StatResult = Record<string, { total: number; completed: number; pending: number; error: number }>;

    return stats.reduce(
      (acc: StatResult, stat: StatItem) => {
        if (!acc[stat.type]) {
          acc[stat.type] = { total: 0, completed: 0, pending: 0, error: 0 };
        }
        acc[stat.type][stat.status as GenerationStatus] = stat._count.id;
        acc[stat.type].total += stat._count.id;
        return acc;
      }, 
      {} as StatResult
    );
  },

  // Search generations by prompt
  async search(userId: string, query: string) {
    return db.generation.findMany({
      where: {
        userId,
        OR: [
          { inputPrompt: { contains: query } },
          { title: { contains: query } },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  },

  // Parse output as JSON (for presentations)
  parseOutput<T>(generation: { output: string }): T | null {
    try {
      return JSON.parse(generation.output) as T;
    } catch {
      return null;
    }
  },
};

export default generationService;
