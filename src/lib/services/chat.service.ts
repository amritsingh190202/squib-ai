// Chat Service - Database operations for chat sessions and messages
import { db } from '../db';
import { v4 as uuidv4 } from 'uuid';

export type ChatMode = 'chat' | 'presentation' | 'document' | 'aipod';
export type MessageRole = 'user' | 'assistant' | 'system';

export interface CreateSessionInput {
  userId: string;
  mode?: ChatMode;
  title?: string;
}

export interface CreateMessageInput {
  sessionId: string;
  role: MessageRole;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateMessageInput {
  content?: string;
  metadata?: Record<string, unknown>;
}

export const chatService = {
  // ============================================
  // Session Operations
  // ============================================

  // Create new chat session
  async createSession(input: CreateSessionInput) {
    return db.chatSession.create({
      data: {
        id: uuidv4(),
        userId: input.userId,
        mode: input.mode || 'chat',
        title: input.title || 'New Chat',
      },
      include: { messages: true },
    });
  },

  // Get session by ID
  async getSessionById(id: string) {
    return db.chatSession.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  },

  // Get all sessions for user
  async getSessionsByUser(userId: string, mode?: ChatMode) {
    return db.chatSession.findMany({
      where: {
        userId,
        ...(mode && { mode }),
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 1, // Get only first message for preview
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  },

  // Get recent sessions
  async getRecentSessions(userId: string, limit = 10) {
    return db.chatSession.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
    });
  },

  // Update session title
  async updateSessionTitle(id: string, title: string) {
    return db.chatSession.update({
      where: { id },
      data: { title },
    });
  },

  // Delete session
  async deleteSession(id: string) {
    return db.chatSession.delete({
      where: { id },
    });
  },

  // Delete all sessions for user
  async deleteAllSessions(userId: string) {
    return db.chatSession.deleteMany({
      where: { userId },
    });
  },

  // ============================================
  // Message Operations
  // ============================================

  // Add message to session
  async addMessage(input: CreateMessageInput) {
    const message = await db.message.create({
      data: {
        id: uuidv4(),
        sessionId: input.sessionId,
        role: input.role,
        content: input.content,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      },
    });

    // Update session's updatedAt timestamp
    await db.chatSession.update({
      where: { id: input.sessionId },
      data: { updatedAt: new Date() },
    });

    return message;
  },

  // Get messages for session
  async getMessages(sessionId: string, limit?: number) {
    return db.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      ...(limit && { take: limit }),
    });
  },

  // Get recent messages (for context)
  async getRecentMessages(sessionId: string, limit = 20) {
    const messages = await db.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return messages.reverse(); // Return in chronological order
  },

  // Update message content
  async updateMessage(id: string, input: UpdateMessageInput) {
    return db.message.update({
      where: { id },
      data: {
        ...(input.content && { content: input.content }),
        ...(input.metadata && { metadata: JSON.stringify(input.metadata) }),
      },
    });
  },

  // Delete message
  async deleteMessage(id: string) {
    return db.message.delete({
      where: { id },
    });
  },

  // ============================================
  // Utility Operations
  // ============================================

  // Get session with message count
  async getSessionStats(userId: string) {
    const sessions = await db.chatSession.groupBy({
      by: ['mode'],
      where: { userId },
      _count: { id: true },
    });

    // Get total message count
    const messageCount = await db.message.count({
      where: { session: { userId } },
    });

    // Get total session count
    const totalSessions = await db.chatSession.count({
      where: { userId },
    });

    const byMode = sessions.reduce(
      (acc: Record<string, number>, session: { mode: string; _count: { id: number } }) => {
        acc[session.mode] = session._count.id;
        return acc;
      }, 
      {} as Record<string, number>
    );

    return {
      ...byMode,
      total: totalSessions,
      messages: messageCount,
    };
  },

  // Search messages by content
  async searchMessages(userId: string, query: string) {
    return db.message.findMany({
      where: {
        session: { userId },
        content: { contains: query },
      },
      include: { session: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  // Get or create session for mode
  async getOrCreateSession(userId: string, mode: ChatMode) {
    // Try to find existing active session
    const existingSession = await db.chatSession.findFirst({
      where: {
        userId,
        mode,
        isActive: true,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (existingSession) {
      return existingSession;
    }

    // Create new session
    return this.createSession({
      userId,
      mode,
      title: `New ${mode.charAt(0).toUpperCase() + mode.slice(1)} Session`,
    });
  },
};

export default chatService;
