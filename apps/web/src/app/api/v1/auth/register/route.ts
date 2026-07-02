import { NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validations/auth';
import { registerCompany } from '@/lib/auth-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid request data', details: parsed.error.flatten() } },
        { status: 400 },
      );
    }

    const result = await registerCompany(parsed.data);

    return NextResponse.json({
      data: {
        message: 'Account created successfully',
        user: result.user,
        company: result.company,
      },
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return NextResponse.json(
      { error: { code: 'REGISTRATION_FAILED', message } },
      { status: 400 },
    );
  }
}
