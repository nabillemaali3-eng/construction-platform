import { prisma } from '@construction/database';
import type { DailyReport } from '@construction/types';

export async function listReports(projectId?: string): Promise<DailyReport[]> {
  return prisma.dailyReport.findMany({
    where: { ...(projectId ? { projectId } : {}) },
    include: {
      creator: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { date: 'desc' },
  }) as any;
}

export async function getReport(id: string): Promise<DailyReport | null> {
  return prisma.dailyReport.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, firstName: true, lastName: true } },
    },
  }) as any;
}

export async function createReport(data: {
  companyId: string;
  projectId: string;
  createdBy: string;
  date: string;
  title: string;
  description?: string;
  weather?: string;
  temperature?: number;
  windSpeed?: string;
  laborCount?: number;
  overtimeHours?: number;
  supervisorNotes?: string;
  workDone?: string;
  issuesEncountered?: string;
  plannedNextDay?: string;
}): Promise<DailyReport> {
  return prisma.dailyReport.create({
    data: {
      companyId: data.companyId,
      projectId: data.projectId,
      createdBy: data.createdBy,
      date: new Date(data.date),
      title: data.title,
      description: data.description,
      weather: data.weather,
      temperature: data.temperature,
      windSpeed: data.windSpeed,
      laborCount: data.laborCount,
      overtimeHours: data.overtimeHours,
      supervisorNotes: data.supervisorNotes,
      workDone: data.workDone,
      issuesEncountered: data.issuesEncountered,
      plannedNextDay: data.plannedNextDay,
    },
  }) as any;
}

export async function updateReport(id: string, data: Partial<DailyReport>): Promise<DailyReport> {
  return prisma.dailyReport.update({ where: { id }, data: data as any }) as any;
}

export async function deleteReport(id: string): Promise<void> {
  await prisma.dailyReport.delete({ where: { id } });
}
