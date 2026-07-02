import { prisma } from '@construction/database';
import type { Notification } from '@construction/types';

export async function getUserNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
  return prisma.notification.findMany({
    where: { userId, ...(unreadOnly ? { isRead: false } : {}) },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function createNotification(data: {
  companyId: string;
  userId: string;
  type: string;
  title: string;
  body?: string;
  link?: string;
  relatedId?: string;
}): Promise<Notification> {
  return prisma.notification.create({
    data: {
      companyId: data.companyId,
      userId: data.userId,
      type: data.type,
      title: data.title,
      body: data.body,
      data: data.link ? { link: data.link, relatedId: data.relatedId } : undefined,
    },
  }) as any;
}

export async function markAsRead(id: string): Promise<void> {
  await prisma.notification.update({ where: { id }, data: { isRead: true, readAt: new Date() } });
}

export async function markAllAsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true, readAt: new Date() } });
}

export async function deleteNotification(id: string): Promise<void> {
  await prisma.notification.delete({ where: { id } });
}
