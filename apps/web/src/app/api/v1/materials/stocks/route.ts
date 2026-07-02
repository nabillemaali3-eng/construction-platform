import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { getStocks, createStock } from '@/lib/material-service';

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

    const stocks = await getStocks(companyId, projectId);
    return NextResponse.json({ data: stocks });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch stocks';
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

    await getCurrentCompanyId();
    const body = await request.json();

    if (!body.materialId || !body.projectId || body.quantity === undefined) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'materialId, projectId, and quantity are required' } },
        { status: 400 },
      );
    }

    const stock = await createStock(body.materialId, body.projectId, body);
    return NextResponse.json({ data: stock }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create stock';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
