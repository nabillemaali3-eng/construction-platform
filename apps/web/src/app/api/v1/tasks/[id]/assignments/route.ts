import { NextResponse } from 'next/server';
import { getAssignments, assignUser, unassignUser } from '@/lib/task-assignment-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';
import { notifyUser } from '@/lib/notify';
import { prisma } from '@construction/database';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const assignees = await getAssignments(id);
    return NextResponse.json(assignees);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch assignees' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.assign');
    const { userId: assigneeId } = await request.json();
    const assignment = await assignUser(id, assigneeId);
    const companyId = await getCurrentCompanyId();
    const task = await prisma.task.findUnique({ where: { id }, select: { title: true } });
    if (task) {
      notifyUser({
        companyId,
        userId: assigneeId,
        type: 'task.assigned',
        title: `You were assigned to "${task.title}"`,
        relatedId: id,
      });
    }
    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to assign user' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.assign');
    const { userId: assigneeId } = await request.json();
    await unassignUser(id, assigneeId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unassign user' }, { status: 500 });
  }
}
