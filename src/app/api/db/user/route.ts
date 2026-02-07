// Database User API - User and settings management
import { NextRequest, NextResponse } from 'next/server';
import { userService } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/user - Get current user
export async function GET() {
  try {
    const user = await userService.getOrCreateDefaultUser();
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Failed to get user:', error);
    return NextResponse.json(
      { error: 'Failed to get user' },
      { status: 500 }
    );
  }
}

// PATCH /api/db/user - Update user profile
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, avatarUrl } = body;

    const user = await userService.getOrCreateDefaultUser();
    const updatedUser = await userService.update(user.id, { name, avatarUrl });

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Failed to update user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
