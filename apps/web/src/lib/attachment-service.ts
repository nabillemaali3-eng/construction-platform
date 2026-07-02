import { prisma } from '@construction/database';
import type { Attachment } from '@construction/types';

export async function getAttachments(taskId?: string, projectId?: string): Promise<Attachment[]> {
  return prisma.attachment.findMany({
    where: { deletedAt: null, ...(taskId ? { taskId } : {}), ...(projectId ? { projectId } : {}) },
    include: { user: { select: { id: true, firstName: true, lastName: true } } },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function createAttachment(data: {
  companyId: string;
  taskId?: string;
  projectId?: string;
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
