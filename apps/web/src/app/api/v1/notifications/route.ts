import { NextResponse } from 'next/server';
import { getUserNotifications, markAllAsRead } from '@/lib/notification-service';
import { getCurrentUserId } from '@/lib/task-service';

export async function GET() {
  try {
    const userId = await getCurrentUserId();
    const notifications = await getUserNotifications(userId);
    return NextResponse.json(notifications);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PUT() {
  try {
    const userId = await getCurrentUserId();
    await markAllAsRead(userId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to mark notifications as read' }, { status: 500 });
  }
}
