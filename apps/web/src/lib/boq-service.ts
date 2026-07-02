import { prisma } from '@construction/database';

interface CreateBoqItemData {
  projectId: string;
  sectionId: string;
  code: string;
  description: string;
  unit: string;
  quantity: number;
  unitRate: number;
  currency?: string;
  taskId?: string;
}

interface UpdateBoqItemData {
  projectId?: string;
  sectionId?: string;
  code?: string;
  description?: string;
  unit?: string;
  quantity?: number;
  unitRate?: number;
  currency?: string;
  taskId?: string | null;
}

export async function getBoqSections(companyId: string) {
  return prisma.boqSection.findMany({
    where: { companyId },
    orderBy: { sortOrder: 'asc' },
  });
}

export async function createBoqSection(companyId: string, name: string, sortOrder: number) {
  return prisma.boqSection.create({
    data: { companyId, name, sortOrder },
  });
}

export async function deleteBoqSection(id: string, companyId: string) {
  return prisma.boqSection.delete({
    where: { id, companyId },
  });
}

export async function getBoqItems(companyId: string, projectId?: string, sectionId?: string) {
  return prisma.boqItem.findMany({
    where: {
      companyId,
      ...(projectId && { projectId }),
      ...(sectionId && { sectionId }),
    },
    include: { section: true, variations: true },
    orderBy: { code: 'asc' },
  });
}

export async function getBoqItem(id: string, companyId: string) {
  return prisma.boqItem.findUnique({
    where: { id, companyId },
    include: { section: true, variations: true },
  });
}

export async function createBoqItem(companyId: string, data: CreateBoqItemData) {
  const total = data.quantity * data.unitRate;
  return prisma.boqItem.create({
    data: {
      companyId,
      projectId: data.projectId,
      sectionId: data.sectionId,
      code: data.code,
      description: data.description,
      unit: data.unit,
      quantity: data.quantity,
      unitRate: data.unitRate,
      total,
      currency: data.currency ?? 'MAD',
      taskId: data.taskId,
    },
    include: { section: true, variations: true },
  });
}

export async function updateBoqItem(id: string, companyId: string, data: UpdateBoqItemData) {
  const updateData: any = {
    ...(data.projectId !== undefined && { projectId: data.projectId }),
    ...(data.sectionId !== undefined && { sectionId: data.sectionId }),
    ...(data.code !== undefined && { code: data.code }),
    ...(data.description !== undefined && { description: data.description }),
    ...(data.unit !== undefined && { unit: data.unit }),
    ...(data.quantity !== undefined && { quantity: data.quantity }),
    ...(data.unitRate !== undefined && { unitRate: data.unitRate }),
    ...(data.currency !== undefined && { currency: data.currency }),
    ...(data.taskId !== undefined && { taskId: data.taskId }),
  };

  if (data.quantity !== undefined || data.unitRate !== undefined) {
    const existing = await prisma.boqItem.findUnique({ where: { id, companyId }, select: { quantity: true, unitRate: true } });
    if (existing) {
      const qty = data.quantity !== undefined ? data.quantity : Number(existing.quantity);
      const rate = data.unitRate !== undefined ? data.unitRate : Number(existing.unitRate);
      updateData.total = qty * rate;
    }
  }

  return prisma.boqItem.update({
    where: { id, companyId },
    data: updateData,
    include: { section: true, variations: true },
  });
}

export async function deleteBoqItem(id: string, companyId: string) {
  return prisma.boqItem.delete({
    where: { id, companyId },
  });
}

export async function getBoqVariations(boqItemId: string) {
  return prisma.boqVariation.findMany({
    where: { boqItemId },
    orderBy: { variationNumber: 'asc' },
    include: { requester: { select: { id: true, firstName: true, lastName: true } } },
  });
}

export async function createBoqVariation(
  boqItemId: string,
  userId: string,
  data: { description: string; deltaQuantity: number; deltaUnitRate: number; reason?: string },
) {
  const lastVariation = await prisma.boqVariation.findFirst({
    where: { boqItemId },
    orderBy: { variationNumber: 'desc' },
    select: { variationNumber: true },
  });
  const variationNumber = (lastVariation?.variationNumber ?? 0) + 1;

  return prisma.boqVariation.create({
    data: {
      boqItemId,
      variationNumber,
      description: data.description,
      deltaQuantity: data.deltaQuantity,
      deltaUnitRate: data.deltaUnitRate,
      reason: data.reason,
      status: 'draft',
      requestedBy: userId,
    },
    include: { requester: { select: { id: true, firstName: true, lastName: true } } },
  });
}

export async function approveBoqVariation(id: string, approvedBy: string) {
  return prisma.boqVariation.update({
    where: { id },
    data: { status: 'approved', approvedBy, approvedAt: new Date() },
  });
}

export async function rejectBoqVariation(id: string) {
  return prisma.boqVariation.update({
    where: { id },
    data: { status: 'rejected' },
  });
}
