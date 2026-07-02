import { prisma } from '@construction/database';
import type { TaskCategory } from '@construction/types';

export interface CategoryData {
  name: string;
  color: string;
  icon?: string;
  sortOrder?: number;
}

export async function getCategories(companyId: string): Promise<TaskCategory[]> {
  return prisma.taskCategory.findMany({
    where: { companyId },
    orderBy: { sortOrder: 'asc' },
  }) as any;
}

export async function getCategory(id: string): Promise<TaskCategory | null> {
  return prisma.taskCategory.findUnique({ where: { id } }) as any;
}

export async function createCategory(companyId: string, data: CategoryData): Promise<TaskCategory> {
  const maxOrder = await prisma.taskCategory.findFirst({
    where: { companyId },
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  });
  return prisma.taskCategory.create({
    data: {
      companyId,
      name: data.name,
      color: data.color,
      icon: data.icon,
      sortOrder: data.sortOrder ?? (maxOrder ? maxOrder.sortOrder + 1 : 0),
    },
  }) as any;
}

export async function updateCategory(id: string, data: Partial<CategoryData>): Promise<TaskCategory> {
  return prisma.taskCategory.update({ where: { id }, data }) as any;
}

export async function deleteCategory(id: string): Promise<void> {
  await prisma.taskCategory.delete({ where: { id } });
}
