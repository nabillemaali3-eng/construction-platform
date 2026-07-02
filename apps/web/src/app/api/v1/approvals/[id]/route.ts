import { NextResponse } from 'next/server';
import { getApproval, approveApproval, rejectApproval } from '@/lib/approval-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const approval = await getApproval(id);
    if (!approval) return NextResponse.json({ error: 'Approval not found' }, { status: 404 });
    return NextResponse.json(approval);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch approval' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.approve');
    const { action, note, rejectionReason } = await request.json();
    if (action === 'approve') {
      const approval = await approveApproval(id, userId, note);
      return NextResponse.json(approval);
    } else if (action === 'reject') {
      if (!rejectionReason) return NextResponse.json({ error: 'Rejection reason required' }, { status: 400 });
      const approval = await rejectApproval(id, userId, rejectionReason);
      return NextResponse.json(approval);
    }
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update approval' }, { status: 500 });
  }
}
