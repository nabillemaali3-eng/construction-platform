import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { getTransactions, createTransaction } from '@/lib/material-service';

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

    await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const stockId = searchParams.get('stockId') ?? undefined;

    const transactions = await getTransactions(stockId);
    return NextResponse.json({ data: transactions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch transactions';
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

    const userId = await getCurrentUserId();
    const body = await request.json();

    if (!body.stockId || !body.type || body.quantity === undefined) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'stockId, type, and quantity are required' } },
        { status: 400 },
      );
    }

    if (!['in', 'out', 'adjustment', 'return'].includes(body.type)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'type must be in|out|adjustment|return' } },
        { status: 400 },
      );
    }

    const transaction = await createTransaction(body.stockId, userId, body);
    return NextResponse.json({ data: transaction }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create transaction';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
