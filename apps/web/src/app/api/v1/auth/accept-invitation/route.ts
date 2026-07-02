import { NextResponse } from 'next/server';
import { acceptInvitationSchema } from '@/lib/validations/auth';
import { acceptInvitation } from '@/lib/auth-service';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = acceptInvitationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid request data' } },
        { status: 400 },
      );
    }

    await acceptInvitation(parsed.data);

    return NextResponse.json({
      data: { message: 'Account created successfully. Please sign in.' },
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to accept invitation';
    const isExpired = message.toLowerCase().includes('invitation has expired') ||
                       message.toLowerCase().includes('invalid');
    return NextResponse.json(
      { error: { code: 'INVITATION_FAILED', message } },
      { status: isExpired ? 410 : 400 },
    );
  }
}
