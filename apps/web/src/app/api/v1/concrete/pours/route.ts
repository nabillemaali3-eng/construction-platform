import { NextResponse } from 'next/server';
import { getPours, createPour, getCurrentCompanyId } from '@/lib/concrete-service';
import { requirePermission } from '@/lib/permissions';
import { getCurrentUserId } from '@/lib/task-service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = await getCurrentCompanyId();
    const pours = await getPours(
      companyId,
      searchParams.get('projectId') || undefined,
      searchParams.get('status') || undefined
    );
    return NextResponse.json(pours);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch pours' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'tasks.create');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const pour = await createPour(companyId, userId, body);
    return NextResponse.json(pour, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create pour' }, { status: 500 });
  }
}
