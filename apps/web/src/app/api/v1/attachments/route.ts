import { NextResponse } from 'next/server';
import { createAttachment } from '@/lib/attachment-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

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
