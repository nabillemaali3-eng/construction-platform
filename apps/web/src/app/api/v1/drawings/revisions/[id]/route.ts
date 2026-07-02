import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentUserId } from '@/lib/task-service';
import { approveRevision, rejectRevision } from '@/lib/drawing-service';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const userId = await getCurrentUserId();
    const body = await request.json();
    if (!body.action || !['approve', 'reject'].includes(body.action)) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'action must be "approve" or "reject"' } }, { status: 400 });
    }
    const revision = body.action === 'approve'
      ? await approveRevision(id, userId)
      : await rejectRevision(id);
    return NextResponse.json({ data: revision });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update revision';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
