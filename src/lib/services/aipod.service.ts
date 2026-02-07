// AI Pod Service - Database operations for file management and document processing
import { db } from '../db';
import { v4 as uuidv4 } from 'uuid';

export type FileStatus = 'processing' | 'ready' | 'error';
export type FileType = 'pdf' | 'docx' | 'xlsx' | 'txt' | 'csv';

// Inferred types for files and chunks
interface ChunkData {
  id: string;
  fileId: string;
  content: string;
  chunkIndex: number;
  embedding: string | null;
  tokenCount: number | null;
  createdAt: Date;
}

interface FileData {
  id: string;
  filename: string;
  fileType: string;
  chunks: ChunkData[];
}

interface FileWithChunkContent {
  chunks: { content: string }[];
}

export interface CreateFileInput {
  userId: string;
  filename: string;
  fileType: FileType;
  fileSize: number;
  mimeType?: string;
}

export interface CreateChunkInput {
  fileId: string;
  content: string;
  chunkIndex: number;
  embedding?: number[];
  tokenCount?: number;
}

export interface AIPodSessionInput {
  userId: string;
  title?: string;
  fileIds?: string[];
}

export const aiPodService = {
  // ============================================
  // File Operations
  // ============================================

  // Create new file record
  async createFile(input: CreateFileInput) {
    return db.aIPodFile.create({
      data: {
        id: uuidv4(),
        userId: input.userId,
        filename: input.filename,
        fileType: input.fileType,
        fileSize: input.fileSize,
        mimeType: input.mimeType,
        status: 'processing',
      },
    });
  },

  // Get file by ID
  async getFileById(id: string) {
    return db.aIPodFile.findUnique({
      where: { id },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
    });
  },

  // Get all files for user
  async getFilesByUser(userId: string, status?: FileStatus) {
    return db.aIPodFile.findMany({
      where: {
        userId,
        ...(status && { status }),
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  // Get ready files for user (for AI Pod queries)
  async getReadyFiles(userId: string) {
    return db.aIPodFile.findMany({
      where: {
        userId,
        status: 'ready',
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  // Update file status
  async updateFileStatus(id: string, status: FileStatus, errorMessage?: string) {
    return db.aIPodFile.update({
      where: { id },
      data: {
        status,
        ...(errorMessage && { errorMessage }),
      },
    });
  },

  // Delete file and its chunks
  async deleteFile(id: string) {
    return db.aIPodFile.delete({
      where: { id },
    });
  },

  // Delete all files for user
  async deleteAllFiles(userId: string) {
    return db.aIPodFile.deleteMany({
      where: { userId },
    });
  },

  // ============================================
  // Chunk Operations
  // ============================================

  // Add chunk to file
  async addChunk(input: CreateChunkInput) {
    return db.aIPodChunk.create({
      data: {
        id: uuidv4(),
        fileId: input.fileId,
        content: input.content,
        chunkIndex: input.chunkIndex,
        embedding: input.embedding ? JSON.stringify(input.embedding) : null,
        tokenCount: input.tokenCount,
      },
    });
  },

  // Add multiple chunks at once
  async addChunks(fileId: string, chunks: Array<{ content: string; embedding?: number[]; tokenCount?: number }>) {
    const chunkData = chunks.map((chunk, index) => ({
      id: uuidv4(),
      fileId,
      content: chunk.content,
      chunkIndex: index,
      embedding: chunk.embedding ? JSON.stringify(chunk.embedding) : null,
      tokenCount: chunk.tokenCount,
    }));

    await db.aIPodChunk.createMany({
      data: chunkData,
    });

    // Update file status to ready
    await db.aIPodFile.update({
      where: { id: fileId },
      data: { status: 'ready' },
    });

    return chunkData.length;
  },

  // Get chunks for file
  async getChunks(fileId: string) {
    return db.aIPodChunk.findMany({
      where: { fileId },
      orderBy: { chunkIndex: 'asc' },
    });
  },

  // Get all chunks for user's ready files
  async getAllChunksForUser(userId: string) {
    const files = await db.aIPodFile.findMany({
      where: {
        userId,
        status: 'ready',
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
    });

    return (files as FileData[]).flatMap((file: FileData) => 
      file.chunks.map((chunk: ChunkData) => ({
        ...chunk,
        filename: file.filename,
        fileType: file.fileType,
      }))
    );
  },

  // Get chunk content as array of strings (for AI context)
  async getChunkContents(userId: string, fileIds?: string[]) {
    const whereClause = {
      userId,
      status: 'ready' as const,
      ...(fileIds && fileIds.length > 0 && { id: { in: fileIds } }),
    };

    const files = await db.aIPodFile.findMany({
      where: whereClause,
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
          select: { content: true },
        },
      },
    });

    return (files as FileWithChunkContent[]).flatMap(
      (file: FileWithChunkContent) => file.chunks.map((chunk: { content: string }) => chunk.content)
    );
  },

  // ============================================
  // Session Operations
  // ============================================

  // Create AI Pod session
  async createSession(input: AIPodSessionInput) {
    return db.aIPodSession.create({
      data: {
        id: uuidv4(),
        userId: input.userId,
        title: input.title || 'AI Pod Session',
        fileIds: JSON.stringify(input.fileIds || []),
        isActive: true,
      },
    });
  },

  // Get active session for user
  async getActiveSession(userId: string) {
    return db.aIPodSession.findFirst({
      where: {
        userId,
        isActive: true,
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  // Update session files
  async updateSessionFiles(sessionId: string, fileIds: string[]) {
    return db.aIPodSession.update({
      where: { id: sessionId },
      data: {
        fileIds: JSON.stringify(fileIds),
      },
    });
  },

  // Deactivate session
  async deactivateSession(sessionId: string) {
    return db.aIPodSession.update({
      where: { id: sessionId },
      data: { isActive: false },
    });
  },

  // ============================================
  // Stats & Utilities
  // ============================================

  // Get file stats for user
  async getFileStats(userId: string) {
    const files = await db.aIPodFile.groupBy({
      by: ['status'],
      where: { userId },
      _count: { id: true },
      _sum: { fileSize: true },
    });

    type FileStatItem = { status: string; _count: { id: number }; _sum: { fileSize: number | null } };

    return {
      byStatus: files.reduce(
        (acc: Record<string, { count: number; totalSize: number }>, file: FileStatItem) => {
          acc[file.status] = {
            count: file._count.id,
            totalSize: file._sum.fileSize || 0,
          };
          return acc;
        }, 
        {} as Record<string, { count: number; totalSize: number }>
      ),
      total: files.reduce((acc: number, file: FileStatItem) => acc + file._count.id, 0),
      totalSize: files.reduce((acc: number, file: FileStatItem) => acc + (file._sum.fileSize || 0), 0),
    };
  },

  // Get total chunk count for user
  async getTotalChunkCount(userId: string) {
    const result = await db.aIPodChunk.count({
      where: {
        file: { userId },
      },
    });
    return result;
  },
};

export default aiPodService;
