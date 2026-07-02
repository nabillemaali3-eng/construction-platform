import { prisma } from '@construction/database';
import type { PunchItemSeverity, PunchItemStatus } from '@construction/types';

interface CreatePunchItemData {
  projectId: string;
  taskId?: string;
  title: string;
  description?: string;
  severity: PunchItemSeverity;
  location?: string;
  dueDate?: string;
  assignedTo?: string;
  notes?: string;
}

interface UpdatePunchItemData {
  projectId?: string;
  taskId?: string | null;
  title?: string;
  description?: string | null;
  severity?: PunchItemSeverity;
  location?: string | null;
  dueDate?: string | null;
  assignedTo?: string | null;
  notes?: string | null;
}

export async function getPunchItems(
  companyId: string,
  projectId?: string,
  status?: PunchItemStatus,
  severity?: PunchItemSeverity,
) {
  return prisma.punchItem.findMany({
    where: {
      companyId,
      ...(projectId && { projectId }),
      ...(status && { status }),
      ...(severity && { severity }),
    },
    include: { assignee: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getPunchItem(id: string, companyId: string) {
  return prisma.punchItem.findUnique({
    where: { id, companyId },
    include: { assignee: true },
  });
}

export async function createPunchItem(companyId: string, data: CreatePunchItemData) {
  return prisma.punchItem.create({
    data: {
      companyId,
      projectId: data.projectId,
      taskId: data.taskId,
      title: data.title,
      description: data.description,
      severity: data.severity,
      location: data.location,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      assignedTo: data.assignedTo,
      notes: data.notes,
    },
    include: { assignee: true },
  });
}

export async function updatePunchItem(id: string, companyId: string, data: UpdatePunchItemData) {
  return prisma.punchItem.update({
    where: { id, companyId },
    data: {
      ...(data.projectId !== undefined && { projectId: data.projectId }),
      ...(data.taskId !== undefined && { taskId: data.taskId }),
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.severity !== undefined && { severity: data.severity }),
      ...(data.location !== undefined && { location: data.location }),
      ...(data.dueDate !== undefined && { dueDate: data.dueDate ? new Date(data.dueDate) : null }),
      ...(data.assignedTo !== undefined && { assignedTo: data.assignedTo }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
    include: { assignee: true },
  });
}

export async function deletePunchItem(id: string, companyId: string) {
  return prisma.punchItem.delete({
    where: { id, companyId },
  });
}

export async function updatePunchItemStatus(id: string, companyId: string, status: PunchItemStatus) {
  return prisma.punchItem.update({
    where: { id, companyId },
    data: {
      status,
      ...(status === 'resolved' ? { resolvedAt: new Date() } : {}),
    },
    include: { assignee: true },
  });
}
