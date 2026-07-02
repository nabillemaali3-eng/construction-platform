import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { prisma } from '@construction/database';
import { listEmployees, getCurrentCompanyId } from '@/lib/employee-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const companyId = await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const filters = {
      search: searchParams.get('search') ?? undefined,
      roleId: searchParams.get('roleId') ?? undefined,
      isActive: searchParams.get('isActive') !== null ? searchParams.get('isActive') === 'true' : undefined,
    };

    const employees = await listEmployees(companyId, filters);
    return NextResponse.json({ data: employees });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch employees';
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

    await requirePermission(authUser.id, 'users.manage');

    const companyId = await getCurrentCompanyId();
    const body = await request.json();

    if (!body.email || typeof body.email !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Email is required' } },
        { status: 400 },
      );
    }

    if (!body.firstName || typeof body.firstName !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'First name is required' } },
        { status: 400 },
      );
    }

    if (!body.lastName || typeof body.lastName !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Last name is required' } },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'A user with this email already exists' } },
        { status: 409 },
      );
    }

    const user = await prisma.user.create({
      data: {
        id: crypto.randomUUID(),
        companyId,
        email: body.email,
        firstName: body.firstName,
        lastName: body.lastName,
        phone: body.phone ?? null,
        jobTitle: body.jobTitle ?? null,
        roleId: body.roleId ?? null,
        preferredLanguage: body.preferredLanguage ?? 'en',
      },
      include: { role: true },
    });

    return NextResponse.json({ data: user }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create employee';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
