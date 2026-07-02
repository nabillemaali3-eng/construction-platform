import { NextResponse } from 'next/server';
import { listApprovals, createApproval } from '@/lib/approval-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const companyId = await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const approvals = await listApprovals(companyId, status);
    return NextResponse.json(approvals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch approvals' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.approve');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const approval = await createApproval({ ...body, companyId, requestedBy: userId });
    return NextResponse.json(approval, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create approval' }, { status: 500 });
  }
}
