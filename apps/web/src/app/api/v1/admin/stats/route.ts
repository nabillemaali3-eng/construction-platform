import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { requirePermission } from '@/lib/permissions';
import { getPlatformStats } from '@/lib/admin-service';

export async function GET() {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(authUser.id, 'admin.access');

    const stats = await getPlatformStats();
    return NextResponse.json({ data: stats });
  } catch (error) {
    if (error instanceof Error && error.message === 'Forbidden') {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Admin access required' } }, { status: 403 });
    }
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch stats' } }, { status: 500 });
  }
}
