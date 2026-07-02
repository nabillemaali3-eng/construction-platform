import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';

export async function POST() {
  try {
    const supabase = await createServerAuthClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json(
        { error: { code: 'LOGOUT_FAILED', message: error.message } },
        { status: 500 },
      );
    }

    return NextResponse.json({ data: { message: 'Signed out successfully' } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Logout failed';
    return NextResponse.json(
      { error: { code: 'LOGOUT_FAILED', message } },
      { status: 500 },
    );
  }
}
