import { NextResponse } from 'next/server';
import { getAssignments, assignUser, unassignUser } from '@/lib/task-assignment-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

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
