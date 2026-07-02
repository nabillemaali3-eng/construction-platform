import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { getRfis, createRfi } from '@/lib/rfi-service';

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
    const status = searchParams.get('status') || undefined;
    const rfis = await getRfis(companyId, projectId, status);
    return NextResponse.json({ data: rfis });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch RFIs';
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
    const userId = await getCurrentUserId();
    const body = await request.json();
    if (!body.projectId || !body.subject) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'projectId and subject are required' } }, { status: 400 });
    }
    const rfi = await createRfi(companyId, userId, body);
    return NextResponse.json({ data: rfi }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create RFI';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
