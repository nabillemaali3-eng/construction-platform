import { prisma } from '@construction/database';

interface CreateDrawingData {
  projectId: string;
  discipline: string;
  number: string;
  title: string;
  status?: string;
}

interface UpdateDrawingData {
  projectId?: string;
  discipline?: string;
  number?: string;
  title?: string;
  status?: string;
}

interface CreateRevisionData {
  date: string;
  description: string;
  fileUrl: string;
  fileSize?: number;
  comments?: string;
}

export async function getDrawings(
  companyId: string,
  projectId?: string,
  discipline?: string
) {
  const where: any = { companyId };
  if (projectId) where.projectId = projectId;
  if (discipline) where.discipline = discipline;
  return prisma.drawing.findMany({
    where,
    include: {
      revisions: {
        orderBy: { revision: 'desc' },
        take: 1,
      },
    },
    orderBy: { number: 'asc' },
  }) as any;
}

export async function getDrawing(id: string, companyId: string) {
  return prisma.drawing.findFirst({
    where: { id, companyId },
    include: {
      revisions: {
        orderBy: { revision: 'desc' },
      },
    },
  }) as any;
}

export async function createDrawing(companyId: string, data: CreateDrawingData) {
  return prisma.drawing.create({
    data: {
      companyId,
      projectId: data.projectId,
      discipline: data.discipline,
      number: data.number,
      title: data.title,
      status: data.status ?? 'draft',
      currentRevision: 0,
    },
  }) as any;
}

export async function updateDrawing(id: string, companyId: string, data: UpdateDrawingData) {
  const existing = await prisma.drawing.findFirst({ where: { id, companyId } });
  if (!existing) throw new Error('Drawing not found');
  return prisma.drawing.update({
    where: { id },
    data: {
      projectId: data.projectId,
      discipline: data.discipline,
      number: data.number,
      title: data.title,
      status: data.status,
    },
  }) as any;
}

export async function deleteDrawing(id: string, companyId: string) {
  const existing = await prisma.drawing.findFirst({ where: { id, companyId } });
  if (!existing) throw new Error('Drawing not found');
  return prisma.drawing.delete({ where: { id } }) as any;
}

export async function getRevisions(drawingId: string) {
  return prisma.drawingRevision.findMany({
    where: { drawingId },
    orderBy: { revision: 'desc' },
  }) as any;
}

export async function createRevision(drawingId: string, userId: string, data: CreateRevisionData) {
  const last = await prisma.drawingRevision.findFirst({
    where: { drawingId },
    orderBy: { revision: 'desc' },
    select: { revision: true },
  });
  const revision = (last?.revision ?? 0) + 1;
  const rev = await prisma.drawingRevision.create({
    data: {
      drawingId,
      revision,
      date: new Date(data.date),
      description: data.description,
      fileUrl: data.fileUrl,
      fileSize: data.fileSize,
      uploadedBy: userId,
      status: 'pending',
      comments: data.comments,
    },
  });
  await prisma.drawing.update({
    where: { id: drawingId },
    data: { currentRevision: revision },
  });
  return rev as any;
}

export async function approveRevision(id: string, approvedBy: string) {
  return prisma.drawingRevision.update({
    where: { id },
    data: { status: 'approved', approvedBy },
  }) as any;
}

export async function rejectRevision(id: string) {
  return prisma.drawingRevision.update({
    where: { id },
    data: { status: 'rejected' },
  }) as any;
}
