import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { answerRfi } from '@/lib/rfi-service';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }
    const companyId = await getCurrentCompanyId();
    const userId = await getCurrentUserId();
    const { response } = await request.json();
    if (!response) return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Response is required' } }, { status: 400 });
    const rfi = await answerRfi(id, companyId, userId, response);
    return NextResponse.json({ data: rfi });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to answer RFI';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
