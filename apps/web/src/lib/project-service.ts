import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';
import type { Project } from '@construction/types';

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

interface CreateProjectData {
  name: string;
  description?: string;
  location?: string;
  clientName?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  currency?: string;
  projectManagerId?: string;
}

interface UpdateProjectData {
  name?: string;
  description?: string;
  location?: string;
  clientName?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  budget?: number;
  currency?: string;
  projectManagerId?: string;
}

interface ProjectManagerInfo {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  email?: string;
}

interface ProjectCounts {
  members: number;
  tasks: number;
  sites?: number;
}

export interface ProjectWithRelations {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  location: string | null;
  clientName: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  endDate: string | null;
  completedAt: string | null;
  budget: number | null;
  currency: string;
  projectManagerId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  projectManager: ProjectManagerInfo | null;
  _count: ProjectCounts;
}

function toProjectBase(project: {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  location: string | null;
  clientName: string | null;
  status: string;
  priority: string;
  startDate: Date | null;
  endDate: Date | null;
  completedAt: Date | null;
  budget: { toString: () => string } | null;
  currency: string;
  projectManagerId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}): Project {
  return {
    id: project.id,
    companyId: project.companyId,
    name: project.name,
    description: project.description,
    location: project.location,
    clientName: project.clientName,
    status: project.status as Project['status'],
    priority: project.priority as Project['priority'],
    startDate: project.startDate?.toISOString() ?? null,
    endDate: project.endDate?.toISOString() ?? null,
    completedAt: project.completedAt?.toISOString() ?? null,
    budget: project.budget ? Number(project.budget) : null,
    currency: project.currency,
    projectManagerId: project.projectManagerId,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export async function listProjects(companyId: string): Promise<ProjectWithRelations[]> {
  const projects = await prisma.project.findMany({
    where: { companyId, deletedAt: null },
    include: {
      projectManager: { select: { id: true, firstName: true, lastName: true, photoUrl: true } },
      _count: { select: { members: true, tasks: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return projects.map((p) => ({
    ...toProjectBase(p),
    projectManager: p.projectManager
      ? { id: p.projectManager.id, firstName: p.projectManager.firstName, lastName: p.projectManager.lastName, photoUrl: p.projectManager.photoUrl }
      : null,
    _count: p._count,
  })) as unknown as ProjectWithRelations[];
}

export async function getProject(id: string): Promise<ProjectWithRelations | null> {
  const project = await prisma.project.findFirst({
    where: { id, deletedAt: null },
    include: {
      projectManager: { select: { id: true, firstName: true, lastName: true, photoUrl: true, email: true } },
      _count: { select: { members: true, tasks: true, sites: true } },
    },
  });

  if (!project) return null;

  const pm = project.projectManager as unknown as ProjectManagerInfo | null;
  return {
    ...toProjectBase(project as any),
    projectManager: pm,
    _count: project._count,
  } as ProjectWithRelations;
}

export async function createProject(
  companyId: string,
  userId: string,
  data: CreateProjectData,
): Promise<Project> {
  const project = await prisma.project.create({
    data: {
      companyId,
      name: data.name,
      description: data.description ?? null,
      location: data.location ?? null,
      clientName: data.clientName ?? null,
      status: data.status ?? 'planning',
      priority: data.priority ?? 'medium',
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      budget: data.budget ?? null,
      currency: data.currency ?? 'MAD',
      projectManagerId: data.projectManagerId ?? null,
    },
  });

  return toProjectBase(project);
}

export async function updateProject(
  id: string,
  data: UpdateProjectData,
): Promise<Project> {
  const updateData: Record<string, unknown> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.location !== undefined) updateData.location = data.location;
  if (data.clientName !== undefined) updateData.clientName = data.clientName;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.startDate !== undefined) updateData.startDate = data.startDate ? new Date(data.startDate) : null;
  if (data.endDate !== undefined) updateData.endDate = data.endDate ? new Date(data.endDate) : null;
  if (data.budget !== undefined) updateData.budget = data.budget;
  if (data.currency !== undefined) updateData.currency = data.currency;
  if (data.projectManagerId !== undefined) updateData.projectManagerId = data.projectManagerId;

  const project = await prisma.project.update({
    where: { id },
    data: updateData,
  });

  return toProjectBase(project);
}

export async function deleteProject(id: string): Promise<void> {
  await prisma.project.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
