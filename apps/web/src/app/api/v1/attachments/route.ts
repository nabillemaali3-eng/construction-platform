import { NextRequest, NextResponse } from 'next/server';
import { getAttachments, createAttachment } from '@/lib/attachment-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'attachments.view');
    const { searchParams } = new URL(request.url);
    const attachments = await getAttachments({
      taskId: searchParams.get('taskId') ?? undefined,
      projectId: searchParams.get('projectId') ?? undefined,
      dailyReportId: searchParams.get('dailyReportId') ?? undefined,
      punchItemId: searchParams.get('punchItemId') ?? undefined,
      concretePourId: searchParams.get('concretePourId') ?? undefined,
    });
    return NextResponse.json({ data: attachments });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch attachments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'attachments.upload');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const attachment = await createAttachment({ ...body, companyId, userId });
    return NextResponse.json(attachment, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to upload attachment' }, { status: 500 });
  }
}
