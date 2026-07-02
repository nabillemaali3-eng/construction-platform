import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { getBoqItems, createBoqItem } from '@/lib/boq-service';

export async function GET(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const companyId = await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') ?? undefined;
    const sectionId = searchParams.get('sectionId') ?? undefined;

    const items = await getBoqItems(companyId, projectId, sectionId);
    return NextResponse.json({ data: items });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch BOQ items';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const companyId = await getCurrentCompanyId();
    const body = await request.json();

    if (!body.projectId || !body.sectionId || !body.code || !body.description || !body.unit || body.quantity === undefined || body.unitRate === undefined) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'projectId, sectionId, code, description, unit, quantity, and unitRate are required' } },
        { status: 400 },
      );
    }

    const item = await createBoqItem(companyId, body);
    return NextResponse.json({ data: item }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create BOQ item';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
