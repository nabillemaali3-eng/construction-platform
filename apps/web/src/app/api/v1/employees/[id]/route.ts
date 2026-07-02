import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getEmployee, updateEmployee, deactivateEmployee, getCurrentCompanyId } from '@/lib/employee-service';
import { requirePermission } from '@/lib/permissions';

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

    const employee = await getEmployee(id);

    if (!employee) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Employee not found' } },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: employee });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch employee';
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

    await requirePermission(authUser.id, 'users.manage');

    const body = await request.json();
    const employee = await updateEmployee(id, {
      jobTitle: body.jobTitle,
      phone: body.phone,
      preferredLanguage: body.preferredLanguage,
      isActive: body.isActive,
      roleId: body.roleId,
    });

    return NextResponse.json({ data: employee });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update employee';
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

    await requirePermission(authUser.id, 'users.manage');

    await deactivateEmployee(id);

    return NextResponse.json({ data: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to deactivate employee';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
