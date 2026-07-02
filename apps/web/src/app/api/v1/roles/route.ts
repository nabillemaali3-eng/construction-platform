import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { prisma } from '@construction/database';

export async function GET() {
  try {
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

    const roles = await prisma.role.findMany({
      where: { companyId: dbUser.companyId },
      include: {
        permissions: { select: { permission: true } },
        _count: { select: { users: true } },
      },
      orderBy: { priorityLevel: 'desc' },
    });

    return NextResponse.json({ data: roles });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch roles';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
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

    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.length < 2) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Role name must be at least 2 characters' } },
        { status: 400 },
      );
    }

    if (!body.slug || typeof body.slug !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Role slug is required' } },
        { status: 400 },
      );
    }

    const existing = await prisma.role.findUnique({
      where: { companyId_slug: { companyId: dbUser.companyId, slug: body.slug } },
    });

    if (existing) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'A role with this slug already exists' } },
        { status: 409 },
      );
    }

    const role = await prisma.role.create({
      data: {
        companyId: dbUser.companyId,
        name: body.name,
        slug: body.slug,
        description: body.description ?? null,
      },
      include: {
        permissions: { select: { permission: true } },
      },
    });

    return NextResponse.json({ data: role }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create role';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
