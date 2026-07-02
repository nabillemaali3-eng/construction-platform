import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getUserPermissions } from '@/lib/permissions';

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

    const permissions = await getUserPermissions(authUser.id);
    return NextResponse.json({ data: permissions });
  } catch {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Failed to fetch permissions' } },
      { status: 500 },
    );
  }
}
