import { NextResponse } from 'next/server';
import { listMeetings, createMeeting } from '@/lib/meeting-service';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const companyId = await getCurrentCompanyId();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') || undefined;
    const meetings = await listMeetings(companyId, projectId);
    return NextResponse.json(meetings);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch meetings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'meetings.create');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const meeting = await createMeeting({ ...body, companyId, organizerId: userId, meetingDate: body.meetingDate || body.startTime });
    return NextResponse.json(meeting, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create meeting' }, { status: 500 });
  }
}
