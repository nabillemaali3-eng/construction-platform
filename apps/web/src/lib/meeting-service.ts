import { prisma } from '@construction/database';
import type { Meeting } from '@construction/types';

export async function listMeetings(companyId: string, projectId?: string): Promise<Meeting[]> {
  return prisma.meeting.findMany({
    where: { companyId, ...(projectId ? { projectId } : {}) },
    include: {
      organizer: { select: { id: true, firstName: true, lastName: true } },
      attendees: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
    },
    orderBy: { meetingDate: 'asc' },
  }) as any;
}

export async function getMeeting(id: string): Promise<Meeting | null> {
  return prisma.meeting.findUnique({
    where: { id },
    include: {
      organizer: { select: { id: true, firstName: true, lastName: true } },
      attendees: { include: { user: { select: { id: true, firstName: true, lastName: true } } } },
    },
  }) as any;
}

export async function createMeeting(data: {
  companyId: string;
  projectId?: string;
  organizerId: string;
  title: string;
  description?: string;
  meetingDate: string;
  durationMinutes?: number;
  location?: string;
  meetingLink?: string;
}): Promise<Meeting> {
  return prisma.meeting.create({
    data: {
      companyId: data.companyId,
      projectId: data.projectId,
      organizerId: data.organizerId,
      title: data.title,
      description: data.description,
      meetingDate: new Date(data.meetingDate),
      durationMinutes: data.durationMinutes,
      location: data.location,
      meetingLink: data.meetingLink,
    },
  }) as any;
}

export async function updateMeeting(id: string, data: Partial<Meeting>): Promise<Meeting> {
  return prisma.meeting.update({
    where: { id },
    data: data as any,
  }) as any;
}

export async function deleteMeeting(id: string): Promise<void> {
  await prisma.meeting.delete({ where: { id } });
}

export async function addMeetingAttendee(meetingId: string, userId: string): Promise<void> {
  await prisma.meetingAttendee.create({ data: { meetingId, userId } });
}

export async function removeMeetingAttendee(meetingId: string, userId: string): Promise<void> {
  await prisma.meetingAttendee.deleteMany({ where: { meetingId, userId } });
}
