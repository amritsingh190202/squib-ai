// Database User Settings API
import { NextRequest, NextResponse } from 'next/server';
import { userService } from '@/lib/services';

export const runtime = 'nodejs';

// GET /api/db/user/settings - Get user settings
export async function GET() {
  try {
    const user = await userService.getOrCreateDefaultUser();
    const settings = await userService.getSettings(user.id);
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Failed to get settings:', error);
    return NextResponse.json(
      { error: 'Failed to get settings' },
      { status: 500 }
    );
  }
}

// PATCH /api/db/user/settings - Update user settings
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme, fontSize, animationsEnabled, soundEnabled } = body;

    const user = await userService.getOrCreateDefaultUser();
    const settings = await userService.updateSettings(user.id, {
      theme,
      fontSize,
      animationsEnabled,
      soundEnabled,
    });

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
