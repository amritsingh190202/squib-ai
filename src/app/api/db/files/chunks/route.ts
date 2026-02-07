// Database Chunks API - Get document chunks for AI context
import { NextRequest, NextResponse } from 'next/server';
import { aiPodService, userService } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/files/chunks - Get all chunks for user's ready files
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fileIds = searchParams.get('fileIds');

    const user = await userService.getOrCreateDefaultUser();

    let chunks;
    if (fileIds) {
      const ids = fileIds.split(',').filter(Boolean);
      chunks = await aiPodService.getChunkContents(user.id, ids);
    } else {
      chunks = await aiPodService.getChunkContents(user.id);
    }

    return NextResponse.json({ 
      chunks,
      count: chunks.length,
    });
  } catch (error) {
    console.error('Failed to get chunks:', error);
    return NextResponse.json(
      { error: 'Failed to get chunks' },
      { status: 500 }
    );
  }
}
