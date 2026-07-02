import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { inviteSchema } from '@/lib/validations/auth';
import { createInvitation } from '@/lib/auth-service';
import { prisma } from '@construction/database';

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: { code: 'USER_NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    const body = await request.json();
    const parsed = inviteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Invalid request data' } },
        { status: 400 },
      );
    }

    const invitation = await createInvitation({
      companyId: currentUser.companyId,
      email: parsed.data.email,
      roleId: parsed.data.roleId,
      createdBy: authUser.id,
    });

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invitation?token=${invitation.token}`;

    return NextResponse.json({
      data: {
        id: invitation.id,
        inviteUrl,
        message: 'Invitation created successfully',
      },
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create invitation';
    return NextResponse.json(
      { error: { code: 'INVITE_FAILED', message } },
      { status: 500 },
    );
  }
}
