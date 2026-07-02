import { prisma } from '@construction/database';
import type { Site } from '@construction/types';

export interface SiteData {
  name: string;
  code?: string;
  description?: string;
  address?: string;
  geoLat?: number;
  geoLng?: number;
  status?: string;
}

export async function listSites(projectId: string): Promise<Site[]> {
  return prisma.site.findMany({
    where: { projectId },
    orderBy: { name: 'asc' },
  }) as any;
}

export async function getSite(id: string): Promise<Site | null> {
  return prisma.site.findUnique({ where: { id } }) as any;
}

export async function createSite(companyId: string, projectId: string, data: SiteData): Promise<Site> {
  return prisma.site.create({
    data: { companyId, projectId, ...data },
  }) as any;
}

export async function updateSite(id: string, data: Partial<SiteData>): Promise<Site> {
  return prisma.site.update({ where: { id }, data }) as any;
}

export async function deleteSite(id: string): Promise<void> {
  await prisma.site.delete({ where: { id } });
}
