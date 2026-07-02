import { createAdminClient } from '@construction/auth/admin';
import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';
import type { UserProfile } from '@construction/types';
function toUserProfile(user: {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  jobTitle: string | null;
  photoUrl: string | null;
  preferredLanguage: string;
  isActive: boolean;
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  role: { id: string; name: string; slug: string } | null;
}): UserProfile {
  return {
    id: user.id,
    companyId: user.companyId,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    jobTitle: user.jobTitle,
    photoUrl: user.photoUrl,
    preferredLanguage: user.preferredLanguage,
    isActive: user.isActive,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    role: user.role,
  };
}

export async function registerCompany(data: {
  companyName: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}): Promise<{ user: UserProfile; company: { id: string; name: string; slug: string } }> {
  const supabaseAdmin = createAdminClient();

  const companySlug = data.companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: {
      first_name: data.firstName,
      last_name: data.lastName,
    },
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message ?? 'Failed to create auth user');
  }

  const company = await prisma.company.create({
    data: {
      name: data.companyName,
      slug: companySlug,
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
  });

  const directorRole = await prisma.role.create({
    data: {
      companyId: company.id,
      name: 'Director General',
      slug: 'director_general',
      description: 'Full access to all company features',
      isSystem: true,
      priorityLevel: 100,
    },
  });

  const permissions = [
    'company.manage', 'users.invite', 'users.manage', 'roles.manage',
    'projects.create', 'projects.edit', 'projects.delete', 'projects.view',
    'tasks.create', 'tasks.edit', 'tasks.delete', 'tasks.assign', 'tasks.approve',
    'reports.view', 'reports.export',
    'settings.access', 'billing.access',
  ];

  await prisma.rolePermission.createMany({
    data: permissions.map((permission) => ({
      roleId: directorRole.id,
      permission,
    })),
  });

  const user = await prisma.user.create({
    data: {
      id: authData.user.id,
      companyId: company.id,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone ?? null,
      roleId: directorRole.id,
    },
    include: { role: true },
  });

  return { user: toUserProfile(user), company: { id: company.id, name: company.name, slug: company.slug } };
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const supabase = await createServerAuthClient();
  const { data: { user: authUser }, error } = await supabase.auth.getUser();

  if (error || !authUser) return null;

  const user = await prisma.user.findUnique({
    where: { id: authUser.id },
    include: {
      role: {
        select: { id: true, name: true, slug: true },
      },
    },
  });

  if (!user || !user.isActive) return null;

  return toUserProfile(user);
}

export async function updateLastLogin(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() },
  });
}

export async function createInvitation(data: {
  companyId: string;
  email: string;
  roleId?: string;
  createdBy: string;
}): Promise<{ id: string; token: string }> {
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const invitation = await prisma.invitation.create({
    data: {
      companyId: data.companyId,
      email: data.email,
      roleId: data.roleId ?? null,
      token,
      expiresAt,
      createdBy: data.createdBy,
    },
  });

  return { id: invitation.id, token: invitation.token };
}

export async function acceptInvitation(data: {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
}): Promise<UserProfile> {
  const invitation = await prisma.invitation.findUnique({
    where: { token: data.token },
    include: { role: true },
  });

  if (!invitation || invitation.acceptedAt) {
    throw new Error('Invalid or already used invitation');
  }

  if (invitation.expiresAt < new Date()) {
    throw new Error('Invitation has expired');
  }

  const supabaseAdmin = createAdminClient();

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: invitation.email,
    password: data.password,
    email_confirm: true,
    user_metadata: {
      first_name: data.firstName,
      last_name: data.lastName,
    },
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message ?? 'Failed to create user');
  }

  const user = await prisma.user.create({
    data: {
      id: authData.user.id,
      companyId: invitation.companyId,
      email: invitation.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone ?? null,
      roleId: invitation.roleId ?? null,
      createdBy: invitation.createdBy,
    },
    include: { role: true },
  });

  await prisma.invitation.update({
    where: { id: invitation.id },
    data: { acceptedAt: new Date() },
  });

  return toUserProfile(user);
}

export async function getInvitationByToken(token: string) {
  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      company: { select: { name: true } },
      role: { select: { name: true } },
    },
  });

  if (!invitation || invitation.acceptedAt || invitation.expiresAt < new Date()) {
    return null;
  }

  return {
    id: invitation.id,
    companyId: invitation.companyId,
    companyName: invitation.company.name,
    email: invitation.email,
    roleId: invitation.roleId,
    roleName: invitation.role?.name ?? null,
    token: invitation.token,
    expiresAt: invitation.expiresAt.toISOString(),
    acceptedAt: null,
  };
}
