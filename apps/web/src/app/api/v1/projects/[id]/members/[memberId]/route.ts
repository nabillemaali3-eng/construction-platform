import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { prisma } from '@construction/database';
import { updateMemberRole, removeMember } from '@/lib/project-member-service';
import { requirePermission } from '@/lib/permissions';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; memberId: string }> },
) {
  try {
    const { id, memberId } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    await requirePermission(authUser.id, 'projects.edit');

    const existing = await prisma.projectMember.findFirst({
      where: { id: memberId, projectId: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Member not found' } },
        { status: 404 },
      );
    }

    const body = await request.json();

    if (!body.role || typeof body.role !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Role is required' } },
        { status: 400 },
      );
    }

    const member = await updateMemberRole(memberId, body.role);
    return NextResponse.json({ data: member });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update member';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; memberId: string }> },
) {
  try {
    const { id, memberId } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    await requirePermission(authUser.id, 'projects.edit');

    const existing = await prisma.projectMember.findFirst({
      where: { id: memberId, projectId: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Member not found' } },
        { status: 404 },
      );
    }

    await removeMember(memberId);
    return NextResponse.json({ data: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove member';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
