import { NextResponse } from 'next/server';
import { getSite, updateSite, deleteSite } from '@/lib/site-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const site = await getSite(id);
    if (!site) return NextResponse.json({ error: 'Site not found' }, { status: 404 });
    return NextResponse.json(site);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch site' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'sites.edit');
    const body = await request.json();
    const site = await updateSite(id, body);
    return NextResponse.json(site);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update site' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'sites.delete');
    await deleteSite(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete site' }, { status: 500 });
  }
}
