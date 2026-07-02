import { NextResponse } from 'next/server';
import { getUsageLogs, createUsageLog } from '@/lib/equipment-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { searchParams } = new URL(request.url);
    const assignmentId = searchParams.get('assignmentId') || undefined;
    const logs = await getUsageLogs(id, assignmentId);
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch usage logs' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.create');
    const body = await request.json();
    const log = await createUsageLog({ ...body, equipmentId: id });
    return NextResponse.json(log, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create usage log' }, { status: 500 });
  }
}
