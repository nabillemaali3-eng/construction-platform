import { NextResponse } from 'next/server';
import { updateComment, deleteComment } from '@/lib/task-comment-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string; commentId: string }> }) {
  const { commentId } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'comments.manage');
    const { content } = await request.json();
    const comment = await updateComment(commentId, content);
    return NextResponse.json(comment);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; commentId: string }> }) {
  const { commentId } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'comments.manage');
    await deleteComment(commentId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
}
