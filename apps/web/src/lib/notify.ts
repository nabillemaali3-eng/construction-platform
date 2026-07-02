import { prisma } from '@construction/database';

export async function notifyUser(data: {
  companyId: string;
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
  relatedId?: string;
}) {
  return prisma.notification.create({
    data: {
      companyId: data.companyId,
      userId: data.userId,
      type: data.type,
      title: data.title,
      body: data.body || null,
      data: data.link ? { link: data.link, relatedId: data.relatedId } : undefined,
    },
  });
}

export async function notifyTaskAssignees(taskId: string, companyId: string, message: string, link?: string) {
  const assignments = await prisma.taskAssignment.findMany({
    where: { taskId },
    select: { userId: true },
  });
  const userIds = [...new Set(assignments.map((a) => a.userId))];
  return Promise.all(
    userIds.map((userId) =>
      notifyUser({
        companyId,
        userId,
        type: 'task.assigned',
        title: message,
        link,
        relatedId: taskId,
      })
    )
  );
}

export async function notifyTaskCreator(taskId: string, companyId: string, message: string, excludeUserId?: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: { createdBy: true },
  });
  if (!task || task.createdBy === excludeUserId) return;
  return notifyUser({
    companyId,
    userId: task.createdBy,
    type: 'comment.added',
    title: message,
    relatedId: taskId,
  });
}
