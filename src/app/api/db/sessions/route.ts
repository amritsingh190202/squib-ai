// Database Sessions API - Chat session management
import { NextRequest, NextResponse } from 'next/server';
import { chatService, userService } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/sessions - Get all sessions for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get('mode') as 'chat' | 'presentation' | 'document' | 'aipod' | null;
    const limit = searchParams.get('limit');

    // Get or create default user
    const user = await userService.getOrCreateDefaultUser();

    let sessions;
    if (limit) {
      sessions = await chatService.getRecentSessions(user.id, parseInt(limit));
    } else {
      sessions = await chatService.getSessionsByUser(user.id, mode || undefined);
    }

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Failed to get sessions:', error);
    return NextResponse.json(
      { error: 'Failed to get sessions' },
      { status: 500 }
    );
  }
}

// POST /api/db/sessions - Create new session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mode, title } = body;

    // Get or create default user
    const user = await userService.getOrCreateDefaultUser();

    const session = await chatService.createSession({
      userId: user.id,
      mode: mode || 'chat',
      title: title || 'New Chat',
    });

    return NextResponse.json({ session });
  } catch (error) {
    console.error('Failed to create session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
