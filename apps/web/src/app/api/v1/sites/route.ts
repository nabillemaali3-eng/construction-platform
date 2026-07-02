import { NextResponse } from 'next/server';
import { listSites, createSite } from '@/lib/site-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 });
    const sites = await listSites(projectId);
    return NextResponse.json(sites);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch sites' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'sites.create');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const site = await createSite(companyId, body.projectId, body);
    return NextResponse.json(site, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create site' }, { status: 500 });
  }
}
