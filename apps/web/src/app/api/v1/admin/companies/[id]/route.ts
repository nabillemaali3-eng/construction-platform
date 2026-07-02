import { NextRequest, NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { requirePermission } from '@/lib/permissions';
import { getCompanyDetail, updateCompany } from '@/lib/admin-service';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(authUser.id, 'admin.access');

    const { id } = await params;
    const company = await getCompanyDetail(id);

    if (!company) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Company not found' } }, { status: 404 });
    }

    return NextResponse.json({ data: company });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } }, { status: 403 });
    }
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch company' } }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(authUser.id, 'admin.access');

    const { id } = await params;
    const body = await request.json();

    const allowedFields = ['name', 'website', 'phone', 'address', 'subscriptionPlan', 'subscriptionStatus', 'trialEndsAt', 'isActive'];
    const updateData: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) updateData[field] = body[field];
    }

    const company = await updateCompany(id, updateData as any);
    return NextResponse.json({ data: company });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } }, { status: 403 });
    }
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to update company' } }, { status: 500 });
  }
}
