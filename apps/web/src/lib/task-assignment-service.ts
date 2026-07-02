import { prisma } from '@construction/database';
import type { TaskAssignment } from '@construction/types';

export async function getAssignments(taskId: string): Promise<TaskAssignment[]> {
  return prisma.taskAssignment.findMany({
    where: { taskId },
    include: { user: { select: { id: true, firstName: true, lastName: true, photoUrl: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function assignUser(taskId: string, userId: string): Promise<TaskAssignment> {
  return prisma.taskAssignment.create({ data: { taskId, userId } }) as any;
}

export async function unassignUser(taskId: string, userId: string): Promise<void> {
  await prisma.taskAssignment.deleteMany({ where: { taskId, userId } });
}
