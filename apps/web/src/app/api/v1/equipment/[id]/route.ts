import { NextResponse } from 'next/server';
import { getEquipment, updateEquipment, deleteEquipment } from '@/lib/equipment-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const companyId = await getCurrentCompanyId();
    const equipment = await getEquipment(id, companyId);
    if (!equipment) return NextResponse.json({ error: 'Equipment not found' }, { status: 404 });
    return NextResponse.json(equipment);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch equipment' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.edit');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    await updateEquipment(id, companyId, body);
    const equipment = await getEquipment(id, companyId);
    return NextResponse.json(equipment);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update equipment' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.delete');
    const companyId = await getCurrentCompanyId();
    await deleteEquipment(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete equipment' }, { status: 500 });
  }
}
