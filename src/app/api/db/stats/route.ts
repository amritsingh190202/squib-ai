// Database Stats API - Get usage statistics
import { NextResponse } from 'next/server';
import { chatService, aiPodService, generationService, userService } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/stats - Get all user statistics
export async function GET() {
  try {
    const user = await userService.getOrCreateDefaultUser();

    // Get stats from all services in parallel
    const [chatStats, fileStats, generationStats, chunkCount] = await Promise.all([
      chatService.getSessionStats(user.id),
      aiPodService.getFileStats(user.id),
      generationService.getStats(user.id),
      aiPodService.getTotalChunkCount(user.id),
    ]);

    return NextResponse.json({
      stats: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
        chat: chatStats,
        files: {
          ...fileStats,
          totalChunks: chunkCount,
        },
        generations: generationStats,
      },
    });
  } catch (error) {
    console.error('Failed to get stats:', error);
    return NextResponse.json(
      { error: 'Failed to get stats' },
      { status: 500 }
    );
  }
}
