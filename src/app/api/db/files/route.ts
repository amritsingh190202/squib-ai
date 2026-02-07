// Database Files API - AI Pod file management
import { NextRequest, NextResponse } from 'next/server';
import { aiPodService, userService } from '@/lib/services';
import { chunkText } from '@/lib/utils';

export const runtime = 'nodejs';

// GET /api/db/files - Get all files for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'processing' | 'ready' | 'error' | null;

    const user = await userService.getOrCreateDefaultUser();
    const files = await aiPodService.getFilesByUser(user.id, status || undefined);

    return NextResponse.json({ files });
  } catch (error) {
    console.error('Failed to get files:', error);
    return NextResponse.json(
      { error: 'Failed to get files' },
      { status: 500 }
    );
  }
}

// POST /api/db/files - Create file record and process content
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filename, fileType, fileSize, mimeType, content } = body;

    if (!filename || !fileType || !content) {
      return NextResponse.json(
        { error: 'Filename, fileType, and content are required' },
        { status: 400 }
      );
    }

    const user = await userService.getOrCreateDefaultUser();

    // Create file record
    const file = await aiPodService.createFile({
      userId: user.id,
      filename,
      fileType,
      fileSize: fileSize || content.length,
      mimeType,
    });

    // Chunk the content and store
    const chunks = chunkText(content, 1000, 200);
    
    // Add chunks to database
    const chunkData = chunks.map(chunkContent => ({
      content: chunkContent,
      tokenCount: Math.ceil(chunkContent.length / 4), // Rough token estimate
    }));

    await aiPodService.addChunks(file.id, chunkData);

    // Get updated file with chunks
    const updatedFile = await aiPodService.getFileById(file.id);

    return NextResponse.json({ file: updatedFile });
  } catch (error) {
    console.error('Failed to create file:', error);
    return NextResponse.json(
      { error: 'Failed to create file' },
      { status: 500 }
    );
  }
}

// DELETE /api/db/files - Delete all files for user
export async function DELETE() {
  try {
    const user = await userService.getOrCreateDefaultUser();
    await aiPodService.deleteAllFiles(user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete files:', error);
    return NextResponse.json(
      { error: 'Failed to delete files' },
      { status: 500 }
    );
  }
}
