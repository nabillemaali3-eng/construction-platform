import { prisma } from '@construction/database';
import type { AdminCompany, CompanyDetail, PlatformStats } from '@construction/types';

export async function listCompanies(params: {
  search?: string;
  plan?: string;
  status?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{ data: AdminCompany[]; total: number }> {
  const { search, plan, status, isActive, page = 1, pageSize = 20 } = params;

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { slug: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (plan) where.subscriptionPlan = plan;
  if (status) where.subscriptionStatus = status;
  if (isActive !== undefined) where.isActive = isActive;

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where: where as any,
      include: {
        _count: { select: { users: true, projects: true, tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.company.count({ where: where as any }),
  ]);

  return {
    data: companies.map((c) => ({
      ...c,
      trialEndsAt: c.trialEndsAt?.toISOString() ?? null,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
    total,
  };
}

export async function getCompanyDetail(companyId: string): Promise<CompanyDetail | null> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      _count: { select: { users: true, projects: true, tasks: true } },
      users: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          jobTitle: true,
          isActive: true,
          lastLoginAt: true,
          role: { select: { name: true, slug: true } },
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      projects: {
        select: { id: true, name: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  if (!company) return null;

  return {
    id: company.id,
    name: company.name,
    slug: company.slug,
    logoUrl: company.logoUrl,
    website: company.website,
    phone: company.phone,
    address: company.address,
    subscriptionPlan: company.subscriptionPlan,
    subscriptionStatus: company.subscriptionStatus,
    trialEndsAt: company.trialEndsAt?.toISOString() ?? null,
    isActive: company.isActive,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
    _count: company._count,
    users: company.users.map((u) => ({
      ...u,
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      createdAt: u.createdAt.toISOString(),
    })),
    projects: company.projects.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() })),
    subscriptionHistory: [],
  };
}

export async function updateCompany(
  companyId: string,
  data: {
    name?: string;
    website?: string;
    phone?: string;
    address?: string;
    subscriptionPlan?: string;
    subscriptionStatus?: string;
    trialEndsAt?: string;
    isActive?: boolean;
  },
): Promise<AdminCompany> {
  const company = await prisma.company.update({
    where: { id: companyId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.website !== undefined && { website: data.website }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.address !== undefined && { address: data.address }),
      ...(data.subscriptionPlan !== undefined && { subscriptionPlan: data.subscriptionPlan }),
      ...(data.subscriptionStatus !== undefined && { subscriptionStatus: data.subscriptionStatus }),
      ...(data.trialEndsAt !== undefined && { trialEndsAt: new Date(data.trialEndsAt) }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    },
    include: {
      _count: { select: { users: true, projects: true, tasks: true } },
    },
  });

  return {
    ...company,
    trialEndsAt: company.trialEndsAt?.toISOString() ?? null,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
  };
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const [
    totalCompanies,
    totalUsers,
    totalProjects,
    totalTasks,
    totalActiveCompanies,
    totalTrialingCompanies,
    totalPunchItems,
    totalRfis,
    totalAttachments,
    plansBreakdown,
  ] = await Promise.all([
    prisma.company.count(),
    prisma.user.count(),
    prisma.project.count(),
    prisma.task.count(),
    prisma.company.count({ where: { isActive: true } }),
    prisma.company.count({ where: { subscriptionStatus: 'trialing' } }),
    prisma.punchItem.count(),
    prisma.rfi.count(),
    prisma.attachment.count(),
    Promise.all([
      prisma.company.count({ where: { subscriptionPlan: 'free' } }),
      prisma.company.count({ where: { subscriptionPlan: 'starter' } }),
      prisma.company.count({ where: { subscriptionPlan: 'professional' } }),
      prisma.company.count({ where: { subscriptionPlan: 'enterprise' } }),
    ]),
  ]);

  const attachments = await prisma.attachment.findMany({ select: { fileSize: true } });
  const storageUsedBytes = attachments.reduce((sum, a) => sum + a.fileSize, 0);

  return {
    totalCompanies,
    totalUsers,
    totalProjects,
    totalTasks,
    totalActiveCompanies,
    totalTrialingCompanies,
    totalPunchItems,
    totalRfis,
    totalAttachments,
    storageUsedBytes,
    plansBreakdown: {
      free: plansBreakdown[0],
      starter: plansBreakdown[1],
      professional: plansBreakdown[2],
      enterprise: plansBreakdown[3],
    },
  };
}
