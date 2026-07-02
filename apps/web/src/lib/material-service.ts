import { prisma } from '@construction/database';

interface CreateMaterialData {
  name: string;
  category?: string;
  unit: string;
  unitPrice?: number;
}

interface UpdateMaterialData {
  name?: string;
  category?: string | null;
  unit?: string;
  unitPrice?: number | null;
}

interface CreateStockData {
  quantity: number;
  minStockLevel?: number;
  location?: string;
}

interface UpdateStockData {
  quantity?: number;
  minStockLevel?: number | null;
  location?: string | null;
}

interface CreateTransactionData {
  type: 'in' | 'out' | 'adjustment' | 'return';
  quantity: number;
  unitPrice?: number;
  reference?: string;
  description?: string;
  linkedTaskId?: string;
  linkedPourId?: string;
}

export async function getMaterials(companyId: string) {
  return prisma.material.findMany({
    where: { companyId },
    include: { _count: { select: { stocks: true } } },
    orderBy: { name: 'asc' },
  });
}

export async function getMaterial(id: string, companyId: string) {
  return prisma.material.findUnique({
    where: { id, companyId },
  });
}

export async function createMaterial(companyId: string, data: CreateMaterialData) {
  return prisma.material.create({
    data: {
      companyId,
      name: data.name,
      category: data.category,
      unit: data.unit,
      unitPrice: data.unitPrice,
    },
  });
}

export async function updateMaterial(id: string, companyId: string, data: UpdateMaterialData) {
  return prisma.material.update({
    where: { id, companyId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.unit !== undefined && { unit: data.unit }),
      ...(data.unitPrice !== undefined && { unitPrice: data.unitPrice }),
    },
  });
}

export async function deleteMaterial(id: string, companyId: string) {
  return prisma.material.delete({
    where: { id, companyId },
  });
}

export async function getStocks(companyId?: string, projectId?: string) {
  const where: any = {};
  if (projectId) where.projectId = projectId;
  if (companyId) where.material = { companyId };
  return prisma.materialStock.findMany({
    where,
    include: { material: true },
  });
}

export async function getStock(id: string) {
  return prisma.materialStock.findUnique({
    where: { id },
    include: { material: true },
  });
}

export async function createStock(materialId: string, projectId: string, data: CreateStockData) {
  return prisma.materialStock.create({
    data: {
      materialId,
      projectId,
      quantity: data.quantity,
      minStockLevel: data.minStockLevel,
      location: data.location,
    },
    include: { material: true },
  });
}

export async function updateStock(id: string, data: UpdateStockData) {
  return prisma.materialStock.update({
    where: { id },
    data: {
      ...(data.quantity !== undefined && { quantity: data.quantity }),
      ...(data.minStockLevel !== undefined && { minStockLevel: data.minStockLevel }),
      ...(data.location !== undefined && { location: data.location }),
    },
    include: { material: true },
  });
}

export async function deleteStock(id: string) {
  return prisma.materialStock.delete({
    where: { id },
  });
}

export async function getTransactions(stockId?: string) {
  const where: any = {};
  if (stockId) where.stockId = stockId;
  return prisma.materialTransaction.findMany({
    where,
    include: {
      performer: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { performedAt: 'desc' },
  });
}

export async function createTransaction(stockId: string, userId: string, data: CreateTransactionData) {
  let effectiveQuantity = data.quantity;
  if (data.type === 'out') {
    effectiveQuantity = -Math.abs(data.quantity);
  } else if (data.type === 'in') {
    effectiveQuantity = Math.abs(data.quantity);
  }

  await prisma.materialStock.update({
    where: { id: stockId },
    data: { quantity: { increment: effectiveQuantity } },
  });

  return prisma.materialTransaction.create({
    data: {
      stockId,
      type: data.type,
      quantity: effectiveQuantity,
      unitPrice: data.unitPrice,
      reference: data.reference,
      description: data.description,
      performedBy: userId,
      linkedTaskId: data.linkedTaskId,
      linkedPourId: data.linkedPourId,
    },
    include: {
      performer: { select: { id: true, firstName: true, lastName: true } },
    },
  });
}
