// Database Generations API - Single generation operations
import { NextRequest, NextResponse } from 'next/server';
import { generationService } from '@/lib/services';

export const runtime = 'nodejs';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/db/generations/[id] - Get generation by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const generation = await generationService.getById(id);

    if (!generation) {
      return NextResponse.json(
        { error: 'Generation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ generation });
  } catch (error) {
    console.error('Failed to get generation:', error);
    return NextResponse.json(
      { error: 'Failed to get generation' },
      { status: 500 }
    );
  }
}

// PATCH /api/db/generations/[id] - Update generation
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { title, output, status, metadata } = body;

    const generation = await generationService.update(id, {
      title,
      output,
      status,
      metadata,
    });

    return NextResponse.json({ generation });
  } catch (error) {
    console.error('Failed to update generation:', error);
    return NextResponse.json(
      { error: 'Failed to update generation' },
      { status: 500 }
    );
  }
}

// DELETE /api/db/generations/[id] - Delete generation
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    await generationService.delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete generation:', error);
    return NextResponse.json(
      { error: 'Failed to delete generation' },
      { status: 500 }
    );
  }
}
