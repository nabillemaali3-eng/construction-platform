import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';
import type { User, Role } from '@construction/types';

interface EmployeeWithRole extends User {
  role: Role | null;
}

interface EmployeeFilters {
  search?: string;
  roleId?: string;
  isActive?: boolean;
}

function toEmployee(user: {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  jobTitle: string | null;
  photoUrl: string | null;
  roleId: string | null;
  preferredLanguage: string;
  isActive: boolean;
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  role: { id: string; companyId: string; name: string; slug: string; description: string | null; isSystem: boolean; priorityLevel: number; createdAt: Date; updatedAt: Date } | null;
}): EmployeeWithRole {
  return {
    id: user.id,
    companyId: user.companyId,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    jobTitle: user.jobTitle,
    photoUrl: user.photoUrl,
    roleId: user.roleId,
    preferredLanguage: user.preferredLanguage as EmployeeWithRole['preferredLanguage'],
    isActive: user.isActive,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    role: user.role
      ? {
          id: user.role.id,
          companyId: user.role.companyId,
          name: user.role.name,
          slug: user.role.slug,
          description: user.role.description,
          isSystem: user.role.isSystem,
          priorityLevel: user.role.priorityLevel,
          createdAt: user.role.createdAt.toISOString(),
          updatedAt: user.role.updatedAt.toISOString(),
        }
      : null,
  };
}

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

export async function listEmployees(
  companyId: string,
  filters?: EmployeeFilters,
): Promise<EmployeeWithRole[]> {
  const where: Record<string, unknown> = { companyId };

  if (filters?.search) {
    where.OR = [
      { firstName: { contains: filters.search, mode: 'insensitive' } },
      { lastName: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters?.roleId !== undefined) {
    where.roleId = filters.roleId;
  }

  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }

  const users = await prisma.user.findMany({
    where: where as any,
    include: { role: true },
    orderBy: { createdAt: 'desc' },
  });

  return users.map(toEmployee);
}

export async function getEmployee(userId: string): Promise<EmployeeWithRole | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true },
  });

  return user ? toEmployee(user) : null;
}

export async function updateEmployee(
  userId: string,
  data: {
    jobTitle?: string;
    phone?: string;
    preferredLanguage?: string;
    isActive?: boolean;
    roleId?: string;
  },
): Promise<EmployeeWithRole> {
  const updateData: Record<string, unknown> = {};
  if (data.jobTitle !== undefined) updateData.jobTitle = data.jobTitle;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.preferredLanguage !== undefined) updateData.preferredLanguage = data.preferredLanguage;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.roleId !== undefined) updateData.roleId = data.roleId;

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    include: { role: true },
  });

  return toEmployee(user);
}

export async function deactivateEmployee(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { isActive: false },
  });
}
