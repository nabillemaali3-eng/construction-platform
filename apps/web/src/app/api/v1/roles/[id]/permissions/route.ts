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
    });

    if (!role) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Role not found' } },
        { status: 404 },
      );
    }

    const permissions = await prisma.rolePermission.findMany({
      where: { roleId: id },
      select: { permission: true },
    });

    return NextResponse.json({ data: permissions.map((p) => p.permission) });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch permissions';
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
        { error: { code: 'FORBIDDEN', message: 'System role permissions cannot be modified' } },
        { status: 403 },
      );
    }

    const body = await request.json();

    if (!Array.isArray(body.permissions)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Permissions must be an array of strings' } },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId: id } });

      if (body.permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: body.permissions.map((permission: string) => ({
            roleId: id,
            permission,
          })),
        });
      }
    });

    return NextResponse.json({ data: body.permissions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update permissions';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
