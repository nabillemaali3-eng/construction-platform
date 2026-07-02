import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';
import type { Task } from '@construction/types';

export async function getCurrentCompanyId(): Promise<string> {
  const supabase = await createServerAuthClient();
  const { data: { user: authUser }, error } = await supabase.auth.getUser();
  if (error || !authUser) throw new Error('Not authenticated');
  const dbUser = await prisma.user.findUnique({
    where: { id: authUser.id },
    select: { companyId: true },
  });
  if (!dbUser) throw new Error('User not found');
  return dbUser.companyId;
}

export async function getCurrentUserId(): Promise<string> {
  const supabase = await createServerAuthClient();
  const { data: { user: authUser }, error } = await supabase.auth.getUser();
  if (error || !authUser) throw new Error('Not authenticated');
  return authUser.id;
}

interface CreateTaskData {
  projectId: string;
  categoryId?: string;
  parentTaskId?: string;
  title: string;
  description?: string;
  priority?: string;
  status?: string;
  startDate?: string;
  dueDate?: string;
  estimatedDurationMinutes?: number;
  requiresApproval?: boolean;
  location?: string;
  assigneeIds?: string[];
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  priority?: string;
  status?: string;
  progressPercentage?: number;
  startDate?: string;
  dueDate?: string;
  completedAt?: string;
  actualDurationMinutes?: number;
  categoryId?: string;
  parentTaskId?: string;
  requiresApproval?: boolean;
  location?: string;
}

export async function listTasks(
  companyId: string,
  filters?: { projectId?: string; status?: string; priority?: string; categoryId?: string; assigneeId?: string }
): Promise<Task[]> {
  const where: any = { companyId, deletedAt: null };
  if (filters?.projectId) where.projectId = filters.projectId;
  if (filters?.status) where.status = filters.status;
  if (filters?.priority) where.priority = filters.priority;
  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.assigneeId) {
    where.assignees = { some: { userId: filters.assigneeId } };
  }
  return prisma.task.findMany({
    where,
    include: {
      category: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, firstName: true, lastName: true } },
      assignees: {
        select: { user: { select: { id: true, firstName: true, lastName: true, photoUrl: true } } },
      },
      _count: { select: { comments: true, attachments: true, subTasks: true } },
    },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function getTask(id: string): Promise<Task | null> {
  const task = await prisma.task.findFirst({
    where: { id, deletedAt: null },
    include: {
      category: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, firstName: true, lastName: true } },
      assignees: {
        select: { user: { select: { id: true, firstName: true, lastName: true, photoUrl: true } } },
      },
      _count: { select: { comments: true, attachments: true, subTasks: true } },
    },
  });
  return task as any;
}

export async function createTask(companyId: string, userId: string, data: CreateTaskData): Promise<Task> {
  const task = await prisma.task.create({
    data: {
      companyId,
      projectId: data.projectId,
      categoryId: data.categoryId,
      parentTaskId: data.parentTaskId,
      title: data.title,
      description: data.description,
      priority: data.priority ?? 'medium',
      status: data.status ?? 'todo',
      startDate: data.startDate ? new Date(data.startDate) : null,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      estimatedDurationMinutes: data.estimatedDurationMinutes,
      requiresApproval: data.requiresApproval ?? false,
      location: data.location,
      createdBy: userId,
      assignedBy: userId,
    },
  });
  if (data.assigneeIds && data.assigneeIds.length > 0) {
    await prisma.taskAssignment.createMany({
      data: data.assigneeIds.map((uid) => ({ taskId: task.id, userId: uid })),
    });
  }
  return task as any;
}

export async function updateTask(id: string, data: UpdateTaskData): Promise<Task> {
  return prisma.task.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      priority: data.priority,
      status: data.status,
      progressPercentage: data.progressPercentage,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      completedAt: data.completedAt ? new Date(data.completedAt) : data.status === 'completed' ? new Date() : undefined,
      actualDurationMinutes: data.actualDurationMinutes,
      categoryId: data.categoryId,
      parentTaskId: data.parentTaskId,
      requiresApproval: data.requiresApproval,
      location: data.location,
    },
  }) as any;
}

export async function deleteTask(id: string): Promise<void> {
  await prisma.task.update({ where: { id }, data: { deletedAt: new Date() } });
}
