import { NextResponse } from 'next/server';
import { getPour, updatePour, deletePour, getCurrentCompanyId } from '@/lib/concrete-service';
import { requirePermission } from '@/lib/permissions';
import { getCurrentUserId } from '@/lib/task-service';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const companyId = await getCurrentCompanyId();
    const pour = await getPour(id, companyId);
    if (!pour) return NextResponse.json({ error: 'Pour not found' }, { status: 404 });
    return NextResponse.json(pour);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch pour' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.edit');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const pour = await updatePour(id, companyId, body);
    return NextResponse.json(pour);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update pour' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.delete');
    const companyId = await getCurrentCompanyId();
    await deletePour(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete pour' }, { status: 500 });
  }
}
