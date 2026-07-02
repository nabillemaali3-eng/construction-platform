import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { forgotPasswordSchema } from '@/lib/validations/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid email' } },
        { status: 400 },
      );
    }

    const supabase = await createServerAuthClient();

    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password`,
    });

    if (error) {
      return NextResponse.json(
        { error: { code: 'RESET_FAILED', message: error.message } },
        { status: 400 },
      );
    }

    return NextResponse.json({
      data: { message: 'Check your email for the reset link' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to send reset email';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
