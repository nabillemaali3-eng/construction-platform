import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { getDrawings, createDrawing } from '@/lib/drawing-service';

export async function GET(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') || undefined;
    const discipline = searchParams.get('discipline') || undefined;
    const drawings = await getDrawings(companyId, projectId, discipline);
    return NextResponse.json({ data: drawings });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch drawings';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    if (!body.projectId || !body.discipline || !body.number || !body.title) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'projectId, discipline, number, and title are required' } }, { status: 400 });
    }
    const drawing = await createDrawing(companyId, body);
    return NextResponse.json({ data: drawing }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create drawing';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
