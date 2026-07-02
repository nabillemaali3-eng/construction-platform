import { NextResponse } from 'next/server';
import { getMeeting, updateMeeting, deleteMeeting, addMeetingAttendee, removeMeetingAttendee } from '@/lib/meeting-service';
import { getCurrentUserId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const meeting = await getMeeting(id);
    if (!meeting) return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    return NextResponse.json(meeting);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch meeting' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'meetings.edit');
    const body = await request.json();
    if (body.action === 'addAttendee') {
      await addMeetingAttendee(id, body.userId);
      return NextResponse.json({ success: true });
    }
    if (body.action === 'removeAttendee') {
      await removeMeetingAttendee(id, body.userId);
      return NextResponse.json({ success: true });
    }
    const meeting = await updateMeeting(id, body);
    return NextResponse.json(meeting);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update meeting' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const userId = await getCurrentUserId();
    await requirePermission(userId, 'meetings.delete');
    await deleteMeeting(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete meeting' }, { status: 500 });
  }
}
