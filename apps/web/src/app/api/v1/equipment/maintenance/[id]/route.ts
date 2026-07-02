import { NextResponse } from 'next/server';
import { updateMaintenance, deleteMaintenance } from '@/lib/equipment-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.edit');
    const body = await request.json();
    const record = await updateMaintenance(id, body);
    return NextResponse.json(record);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update maintenance record' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.delete');
    await deleteMaintenance(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete maintenance record' }, { status: 500 });
  }
}
