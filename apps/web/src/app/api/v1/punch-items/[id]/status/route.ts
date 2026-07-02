import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { updatePunchItemStatus } from '@/lib/punch-item-service';
import type { PunchItemStatus } from '@construction/types';

export async function PATCH(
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

    const companyId = await getCurrentCompanyId();
    const { status } = await request.json();

    if (!status || typeof status !== 'string') {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'status is required' } },
        { status: 400 },
      );
    }

    const punchItem = await updatePunchItemStatus(id, companyId, status as PunchItemStatus);
    return NextResponse.json({ data: punchItem });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update punch item status';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
