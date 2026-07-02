import { prisma } from '@construction/database';

export const PERMISSIONS = [
  // General / Company
  'company.manage',
  'company.view',
  // Users
  'users.invite',
  'users.manage',
  'users.view',
  // Roles
  'roles.manage',
  'roles.view',
  // Projects
  'projects.create',
  'projects.edit',
  'projects.delete',
  'projects.view',
  // Tasks
  'tasks.create',
  'tasks.edit',
  'tasks.delete',
  'tasks.view',
  'tasks.assign',
  'tasks.approve',
  // Reports
  'reports.view',
  'reports.export',
  // Settings
  'settings.access',
  'billing.access',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_GROUPS: Record<string, Permission[]> = {
  general: ['company.manage', 'company.view'],
  users: ['users.invite', 'users.manage', 'users.view'],
  roles: ['roles.manage', 'roles.view'],
  projects: ['projects.create', 'projects.edit', 'projects.delete', 'projects.view'],
  tasks: ['tasks.create', 'tasks.edit', 'tasks.delete', 'tasks.view', 'tasks.assign', 'tasks.approve'],
  reports: ['reports.view', 'reports.export'],
  settings: ['settings.access', 'billing.access'],
};

export async function hasPermission(userId: string, permission: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: {
        select: {
          permissions: {
            where: { permission },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!user?.role) return false;
  return user.role.permissions.length > 0;
}

export async function getUserPermissions(userId: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: {
        select: {
          permissions: {
            select: { permission: true },
          },
        },
      },
    },
  });

  if (!user?.role) return [];
  return user.role.permissions.map((p) => p.permission);
}

export async function requirePermission(userId: string, permission: string): Promise<void> {
  const has = await hasPermission(userId, permission);
  if (!has) {
    throw new Error('Forbidden');
  }
}
