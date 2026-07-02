import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { prisma } from '@construction/database';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    const role = await prisma.role.findFirst({
      where: { id, companyId: dbUser.companyId },
      include: {
        permissions: { select: { permission: true } },
        _count: { select: { users: true } },
      },
    });

    if (!role) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Role not found' } },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: role });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch role';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    const existing = await prisma.role.findFirst({
      where: { id, companyId: dbUser.companyId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Role not found' } },
        { status: 404 },
      );
    }

    if (existing.isSystem) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'System roles cannot be modified' } },
        { status: 403 },
      );
    }

    const body = await request.json();

    const role = await prisma.role.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
      },
      include: {
        permissions: { select: { permission: true } },
      },
    });

    return NextResponse.json({ data: role });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update role';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    const role = await prisma.role.findFirst({
      where: { id, companyId: dbUser.companyId },
    });

    if (!role) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Role not found' } },
        { status: 404 },
      );
    }

    if (role.isSystem) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'System roles cannot be deleted' } },
        { status: 403 },
      );
    }

    await prisma.role.delete({ where: { id } });

    return NextResponse.json({ data: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete role';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
