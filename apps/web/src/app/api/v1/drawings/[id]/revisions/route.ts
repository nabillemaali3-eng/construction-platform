import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { getRevisions, createRevision } from '@/lib/drawing-service';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const revisions = await getRevisions(id);
    return NextResponse.json({ data: revisions });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch revisions';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const userId = await getCurrentUserId();
    const body = await request.json();
    if (!body.date || !body.description || !body.fileUrl) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'date, description, and fileUrl are required' } }, { status: 400 });
    }
    const revision = await createRevision(id, userId, body);
    return NextResponse.json({ data: revision }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create revision';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
