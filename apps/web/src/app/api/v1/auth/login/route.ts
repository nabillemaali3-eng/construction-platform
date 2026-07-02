import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { loginSchema } from '@/lib/validations/auth';
import { getCurrentUser, updateLastLogin } from '@/lib/auth-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid request data' } },
        { status: 400 },
      );
    }

    const supabase = await createServerAuthClient();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (authError || !authData.session) {
      return NextResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        { status: 401 },
      );
    }

    const userProfile = await getCurrentUser();
    if (!userProfile) {
      return NextResponse.json(
        { error: { code: 'USER_NOT_FOUND', message: 'User profile not found' } },
        { status: 404 },
      );
    }

    await updateLastLogin(userProfile.id);

    return NextResponse.json({
      data: {
        user: userProfile,
        session: {
          accessToken: authData.session.access_token,
          refreshToken: authData.session.refresh_token,
          expiresAt: authData.session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
        },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    return NextResponse.json(
      { error: { code: 'LOGIN_FAILED', message } },
      { status: 500 },
    );
  }
}
