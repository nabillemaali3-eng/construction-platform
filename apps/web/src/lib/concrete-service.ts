import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';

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

interface CreatePourData {
  projectId: string;
  siteId?: string;
  taskId?: string;
  date: string;
  startTime: string;
  endTime?: string;
  volume: number;
  grade: string;
  slump?: number;
  concreteTemp?: number;
  airTemp?: number;
  supplier: string;
  truckCount?: number;
  pumpUsed?: boolean;
  location?: string;
  workability?: string;
  notes?: string;
}

interface UpdatePourData {
  siteId?: string;
  taskId?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  volume?: number;
  grade?: string;
  slump?: number;
  concreteTemp?: number;
  airTemp?: number;
  supplier?: string;
  truckCount?: number;
  pumpUsed?: boolean;
  location?: string;
  workability?: string;
  status?: string;
  notes?: string;
}

interface CreateTestSampleData {
  sampleNumber: number;
  takenAt: string;
  curedBy?: string;
  testAgeDays: number;
  notes?: string;
}

interface UpdateTestSampleData {
  testedAt?: string;
  result?: number;
  passed?: boolean;
  laboratory?: string;
  certificateUrl?: string;
  notes?: string;
}

export async function getPours(companyId: string, projectId?: string, status?: string) {
  const where: any = { companyId };
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  return prisma.concretePour.findMany({
    where,
    include: {
      creator: { select: { id: true, firstName: true, lastName: true } },
      site: { select: { id: true, name: true } },
      testSamples: true,
    },
    orderBy: { date: 'desc' },
  }) as any;
}

export async function getPour(id: string, companyId: string) {
  return prisma.concretePour.findFirst({
    where: { id, companyId },
    include: {
      creator: { select: { id: true, firstName: true, lastName: true } },
      site: { select: { id: true, name: true } },
      testSamples: true,
    },
  }) as any;
}

export async function createPour(companyId: string, userId: string, data: CreatePourData) {
  return prisma.concretePour.create({
    data: {
      companyId,
      projectId: data.projectId,
      siteId: data.siteId,
      taskId: data.taskId,
      date: new Date(data.date),
      startTime: new Date(data.startTime),
      endTime: data.endTime ? new Date(data.endTime) : null,
      volume: data.volume,
      grade: data.grade,
      slump: data.slump,
      concreteTemp: data.concreteTemp,
      airTemp: data.airTemp,
      supplier: data.supplier,
      truckCount: data.truckCount,
      pumpUsed: data.pumpUsed ?? false,
      location: data.location,
      workability: data.workability,
      notes: data.notes,
      createdBy: userId,
    },
  }) as any;
}

export async function updatePour(id: string, companyId: string, data: UpdatePourData) {
  const existing = await prisma.concretePour.findFirst({ where: { id, companyId } });
  if (!existing) throw new Error('Pour not found');
  return prisma.concretePour.update({
    where: { id },
    data: {
      siteId: data.siteId,
      taskId: data.taskId,
      date: data.date ? new Date(data.date) : undefined,
      startTime: data.startTime ? new Date(data.startTime) : undefined,
      endTime: data.endTime !== undefined ? (data.endTime ? new Date(data.endTime) : null) : undefined,
      volume: data.volume,
      grade: data.grade,
      slump: data.slump,
      concreteTemp: data.concreteTemp,
      airTemp: data.airTemp,
      supplier: data.supplier,
      truckCount: data.truckCount,
      pumpUsed: data.pumpUsed,
      location: data.location,
      workability: data.workability,
      status: data.status,
      notes: data.notes,
    },
  }) as any;
}

export async function deletePour(id: string, companyId: string) {
  const existing = await prisma.concretePour.findFirst({ where: { id, companyId } });
  if (!existing) throw new Error('Pour not found');
  await prisma.concretePour.delete({ where: { id } });
}

export async function getTestSamples(pourId: string) {
  return prisma.concreteTestSample.findMany({
    where: { pourId },
    orderBy: [{ sampleNumber: 'asc' }, { testAgeDays: 'asc' }],
  }) as any;
}

export async function createTestSample(pourId: string, data: CreateTestSampleData) {
  return prisma.concreteTestSample.create({
    data: {
      pourId,
      sampleNumber: data.sampleNumber,
      takenAt: new Date(data.takenAt),
      curedBy: data.curedBy,
      testAgeDays: data.testAgeDays,
      notes: data.notes,
    },
  }) as any;
}

export async function updateTestSample(id: string, data: UpdateTestSampleData) {
  return prisma.concreteTestSample.update({
    where: { id },
    data: {
      testedAt: data.testedAt ? new Date(data.testedAt) : undefined,
      result: data.result,
      passed: data.passed,
      laboratory: data.laboratory,
      certificateUrl: data.certificateUrl,
      notes: data.notes,
    },
  }) as any;
}

export async function deleteTestSample(id: string) {
  await prisma.concreteTestSample.delete({ where: { id } });
}
