import { prisma } from '@construction/database';

export const PERMISSIONS = [
  // Admin
  'admin.access',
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
  // Categories
  'categories.manage',
  'categories.view',
  // Comments
  'comments.create',
  'comments.manage',
  // Attachments
  'attachments.upload',
  'attachments.view',
  'attachments.delete',
  // Sites
  'sites.create',
  'sites.edit',
  'sites.delete',
  'sites.view',
  // Daily Reports
  'reports.create',
  'reports.edit',
  'reports.delete',
  'reports.view',
  'reports.export',
  // Meetings
  'meetings.create',
  'meetings.edit',
  'meetings.delete',
  'meetings.view',
  // Notifications
  'notifications.view',
  'notifications.manage',
  // Settings
  'settings.access',
  'billing.access',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_GROUPS: Record<string, Permission[]> = {
  admin: ['admin.access'],
  general: ['company.manage', 'company.view'],
  users: ['users.invite', 'users.manage', 'users.view'],
  roles: ['roles.manage', 'roles.view'],
  projects: ['projects.create', 'projects.edit', 'projects.delete', 'projects.view'],
  tasks: ['tasks.create', 'tasks.edit', 'tasks.delete', 'tasks.view', 'tasks.assign', 'tasks.approve'],
  categories: ['categories.manage', 'categories.view'],
  comments: ['comments.create', 'comments.manage'],
  attachments: ['attachments.upload', 'attachments.view', 'attachments.delete'],
  sites: ['sites.create', 'sites.edit', 'sites.delete', 'sites.view'],
  reports: ['reports.create', 'reports.edit', 'reports.delete', 'reports.view', 'reports.export'],
  meetings: ['meetings.create', 'meetings.edit', 'meetings.delete', 'meetings.view'],
  notifications: ['notifications.view', 'notifications.manage'],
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
