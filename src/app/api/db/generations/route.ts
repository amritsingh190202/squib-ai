// Database Generations API - Document and presentation generation management
import { NextRequest, NextResponse } from 'next/server';
import { generationService, userService } from '@/lib/services';
import type { GenerationType } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/generations - Get all generations for user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as GenerationType | null;
    const limit = searchParams.get('limit');

    const user = await userService.getOrCreateDefaultUser();

    let generations;
    if (limit) {
      generations = await generationService.getRecent(user.id, parseInt(limit));
    } else if (type) {
      generations = await generationService.getByUser(user.id, type);
    } else {
      generations = await generationService.getByUser(user.id);
    }

    return NextResponse.json({ generations });
  } catch (error) {
    console.error('Failed to get generations:', error);
    return NextResponse.json(
      { error: 'Failed to get generations' },
      { status: 500 }
    );
  }
}

// POST /api/db/generations - Create new generation record
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, title, inputPrompt, output, metadata } = body;

    if (!type || !inputPrompt) {
      return NextResponse.json(
        { error: 'Type and inputPrompt are required' },
        { status: 400 }
      );
    }

    const user = await userService.getOrCreateDefaultUser();

    const generation = await generationService.create({
      userId: user.id,
      type,
      title,
      inputPrompt,
      output: output || '',
      metadata,
    });

    return NextResponse.json({ generation });
  } catch (error) {
    console.error('Failed to create generation:', error);
    return NextResponse.json(
      { error: 'Failed to create generation' },
      { status: 500 }
    );
  }
}

// DELETE /api/db/generations - Delete all generations for user
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as GenerationType | null;

    const user = await userService.getOrCreateDefaultUser();

    if (type) {
      await generationService.deleteByType(user.id, type);
    } else {
      await generationService.deleteAll(user.id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete generations:', error);
    return NextResponse.json(
      { error: 'Failed to delete generations' },
      { status: 500 }
    );
  }
}
