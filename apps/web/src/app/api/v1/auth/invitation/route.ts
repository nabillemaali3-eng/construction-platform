import { NextResponse } from 'next/server';
import { getInvitationByToken } from '@/lib/auth-service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: { code: 'MISSING_TOKEN', message: 'Invitation token is required' } },
        { status: 400 },
      );
    }

    const invitation = await getInvitationByToken(token);

    if (!invitation) {
      return NextResponse.json(
        { error: { code: 'INVALID_INVITATION', message: 'Invalid or expired invitation' } },
        { status: 410 },
      );
    }

    return NextResponse.json({ data: invitation });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to verify invitation';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
