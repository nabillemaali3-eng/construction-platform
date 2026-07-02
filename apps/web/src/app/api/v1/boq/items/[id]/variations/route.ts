import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { getBoqVariations, createBoqVariation } from '@/lib/boq-service';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    await getCurrentCompanyId();
    const { id } = await params;

    const variations = await getBoqVariations(id);
    return NextResponse.json({ data: variations });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch BOQ variations';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const userId = await getCurrentUserId();
    const { id } = await params;
    const body = await request.json();

    if (!body.description || body.deltaQuantity === undefined || body.deltaUnitRate === undefined) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'description, deltaQuantity, and deltaUnitRate are required' } },
        { status: 400 },
      );
    }

    const variation = await createBoqVariation(id, userId, body);
    return NextResponse.json({ data: variation }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create BOQ variation';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
