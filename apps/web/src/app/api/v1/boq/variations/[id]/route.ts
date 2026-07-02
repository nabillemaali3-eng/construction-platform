import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentUserId } from '@/lib/task-service';
import { approveBoqVariation, rejectBoqVariation } from '@/lib/boq-service';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const userId = await getCurrentUserId();
    const { id } = await params;
    const body = await request.json();

    if (!body.action || !['approve', 'reject'].includes(body.action)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'action must be "approve" or "reject"' } },
        { status: 400 },
      );
    }

    let variation;
    if (body.action === 'approve') {
      variation = await approveBoqVariation(id, userId);
    } else {
      variation = await rejectBoqVariation(id);
    }

    return NextResponse.json({ data: variation });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update BOQ variation';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
