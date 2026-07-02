import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { getPunchItems, createPunchItem } from '@/lib/punch-item-service';
import type { PunchItemStatus, PunchItemSeverity } from '@construction/types';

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
    const status = searchParams.get('status') as PunchItemStatus | undefined;
    const severity = searchParams.get('severity') as PunchItemSeverity | undefined;

    const punchItems = await getPunchItems(companyId, projectId, status, severity);
    return NextResponse.json({ data: punchItems });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch punch items';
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

    if (!body.projectId || !body.title) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'projectId and title are required' } },
        { status: 400 },
      );
    }

    const punchItem = await createPunchItem(companyId, body);
    return NextResponse.json({ data: punchItem }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create punch item';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
