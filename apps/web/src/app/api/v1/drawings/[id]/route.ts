import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { getDrawing, updateDrawing, deleteDrawing } from '@/lib/drawing-service';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    const drawing = await getDrawing(id, companyId);
    if (!drawing) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Drawing not found' } }, { status: 404 });
    return NextResponse.json({ data: drawing });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch drawing';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const drawing = await updateDrawing(id, companyId, body);
    return NextResponse.json({ data: drawing });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update drawing';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    await deleteDrawing(id, companyId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete drawing';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
