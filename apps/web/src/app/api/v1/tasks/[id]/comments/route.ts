import { NextResponse } from 'next/server';
import { getComments, createComment } from '@/lib/task-comment-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';
import { notifyTaskCreator } from '@/lib/notify';
import { prisma } from '@construction/database';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const comments = await getComments(id);
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'comments.create');
    const { content } = await request.json();
    const comment = await createComment({ taskId: id, userId, content });
    const companyId = await getCurrentCompanyId();
    const task = await prisma.task.findUnique({ where: { id }, select: { title: true } });
    if (task) {
      notifyTaskCreator(id, companyId, `New comment on "${task.title}"`, userId);
    }
    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}
