import { prisma } from '@construction/database';
import type { TaskComment } from '@construction/types';

export async function getComments(taskId: string): Promise<TaskComment[]> {
  return prisma.taskComment.findMany({
    where: { taskId, deletedAt: null },
    include: { user: { select: { id: true, firstName: true, lastName: true, photoUrl: true } } },
    orderBy: { createdAt: 'asc' },
  }) as any;
}

export async function createComment(data: {
  taskId: string;
  userId: string;
  content: string;
}): Promise<TaskComment> {
  return prisma.taskComment.create({ data }) as any;
}

export async function updateComment(id: string, content: string): Promise<TaskComment> {
  return prisma.taskComment.update({ where: { id }, data: { content } }) as any;
}

export async function deleteComment(id: string): Promise<void> {
  await prisma.taskComment.update({ where: { id }, data: { deletedAt: new Date() } });
}
