import { NextRequest, NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { requirePermission } from '@/lib/permissions';
import { listCompanies } from '@/lib/admin-service';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(authUser.id, 'admin.access');

    const { searchParams } = new URL(request.url);
    const result = await listCompanies({
      search: searchParams.get('search') ?? undefined,
      plan: searchParams.get('plan') ?? undefined,
      status: searchParams.get('status') ?? undefined,
      isActive: searchParams.has('isActive') ? searchParams.get('isActive') === 'true' : undefined,
      page: Number(searchParams.get('page') ?? '1'),
      pageSize: Number(searchParams.get('pageSize') ?? '20'),
    });

    return NextResponse.json({ data: result.data, meta: { total: result.total } });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } }, { status: 403 });
    }
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch companies' } }, { status: 500 });
  }
}
