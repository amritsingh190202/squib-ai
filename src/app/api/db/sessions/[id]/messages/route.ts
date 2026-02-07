// Database Messages API - Message operations for sessions
import { NextRequest, NextResponse } from 'next/server';
import { chatService } from '@/lib/services';

export const runtime = 'nodejs';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/db/sessions/[id]/messages - Get messages for session
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit');

    let messages;
    if (limit) {
      messages = await chatService.getRecentMessages(id, parseInt(limit));
    } else {
      messages = await chatService.getMessages(id);
    }

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Failed to get messages:', error);
    return NextResponse.json(
      { error: 'Failed to get messages' },
      { status: 500 }
    );
  }
}

// POST /api/db/sessions/[id]/messages - Add message to session
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { role, content, metadata } = body;

    if (!role || !content) {
      return NextResponse.json(
        { error: 'Role and content are required' },
        { status: 400 }
      );
    }

    const message = await chatService.addMessage({
      sessionId: id,
      role,
      content,
      metadata,
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error('Failed to add message:', error);
    return NextResponse.json(
      { error: 'Failed to add message' },
      { status: 500 }
    );
  }
}
