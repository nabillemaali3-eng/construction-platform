import { prisma } from '@construction/database';

interface CreateRfiData {
  projectId: string;
  taskId?: string;
  subject: string;
  description?: string;
  assignedTo?: string;
}

interface UpdateRfiData {
  projectId?: string;
  taskId?: string;
  subject?: string;
  description?: string;
  assignedTo?: string;
}

export async function getRfis(
  companyId: string,
  projectId?: string,
  status?: string
) {
  const where: any = { companyId };
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  return prisma.rfi.findMany({
    where,
    include: { requester: true, responder: true },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function getRfi(id: string, companyId: string) {
  return prisma.rfi.findFirst({
    where: { id, companyId },
    include: { requester: true, responder: true },
  }) as any;
}

export async function createRfi(
  companyId: string,
  userId: string,
  data: CreateRfiData
) {
  const last = await prisma.rfi.findFirst({
    where: { companyId },
    orderBy: { number: 'desc' },
    select: { number: true },
  });
  const number = (last?.number ?? 0) + 1;

  return prisma.rfi.create({
    data: {
      companyId,
      projectId: data.projectId,
      taskId: data.taskId,
      subject: data.subject,
      description: data.description,
      assignedTo: data.assignedTo,
      number,
      requestedBy: userId,
      status: 'draft',
    },
  }) as any;
}

export async function updateRfi(id: string, companyId: string, data: UpdateRfiData) {
  return prisma.rfi.update({
    where: { id },
    data: {
      projectId: data.projectId,
      taskId: data.taskId,
      subject: data.subject,
      description: data.description,
      assignedTo: data.assignedTo,
    },
  }) as any;
}

export async function deleteRfi(id: string, companyId: string) {
  const existing = await prisma.rfi.findFirst({ where: { id, companyId } });
  if (!existing) throw new Error('RFI not found');
  return prisma.rfi.delete({ where: { id } }) as any;
}

export async function submitRfi(id: string, companyId: string) {
  return prisma.rfi.update({
    where: { id },
    data: { status: 'sent' },
  }) as any;
}

export async function answerRfi(
  id: string,
  companyId: string,
  responderId: string,
  response: string
) {
  return prisma.rfi.update({
    where: { id },
    data: {
      status: 'answered',
      assignedTo: responderId,
      response,
      respondedAt: new Date(),
    },
  }) as any;
}

export async function closeRfi(id: string, companyId: string) {
  return prisma.rfi.update({
    where: { id },
    data: { status: 'closed' },
  }) as any;
}
