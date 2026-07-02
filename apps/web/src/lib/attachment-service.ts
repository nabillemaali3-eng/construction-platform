import { prisma } from '@construction/database';
import type { Attachment } from '@construction/types';

export async function getAttachments(params?: {
  taskId?: string;
  projectId?: string;
  dailyReportId?: string;
  punchItemId?: string;
  concretePourId?: string;
}): Promise<Attachment[]> {
  const where: Record<string, unknown> = { deletedAt: null };
  if (params?.taskId) where.taskId = params.taskId;
  if (params?.projectId) where.projectId = params.projectId;
  if (params?.dailyReportId) where.dailyReportId = params.dailyReportId;
  if (params?.punchItemId) where.punchItemId = params.punchItemId;
  if (params?.concretePourId) where.concretePourId = params.concretePourId;
  return prisma.attachment.findMany({
    where: where as any,
    include: { user: { select: { id: true, firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function createAttachment(data: {
  companyId: string;
  taskId?: string;
  projectId?: string;
  dailyReportId?: string;
  punchItemId?: string;
  concretePourId?: string;
  userId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
}): Promise<Attachment> {
  return prisma.attachment.create({ data }) as any;
}

export async function deleteAttachment(id: string): Promise<void> {
  await prisma.attachment.update({ where: { id }, data: { deletedAt: new Date() } });
}
