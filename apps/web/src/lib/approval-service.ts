import { prisma } from '@construction/database';
import type { Approval } from '@construction/types';

export async function listApprovals(companyId: string, status?: string): Promise<Approval[]> {
  return prisma.approval.findMany({
    where: { ...(status ? { status } : {}), companyId },
    include: {
      task: { select: { id: true, title: true } },
      requester: { select: { id: true, firstName: true, lastName: true } },
      approver: { select: { id: true, firstName: true, lastName: true } },
      rejecter: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'desc' },
  }) as any;
}

export async function getApproval(id: string): Promise<Approval | null> {
  return prisma.approval.findUnique({
    where: { id },
    include: {
      task: { select: { id: true, title: true } },
      requester: { select: { id: true, firstName: true, lastName: true } },
      approver: { select: { id: true, firstName: true, lastName: true } },
      rejecter: { select: { id: true, firstName: true, lastName: true } },
    },
  }) as any;
}

export async function createApproval(data: {
  companyId: string;
  projectId: string;
  taskId: string;
  requestedBy: string;
  note?: string;
}): Promise<Approval> {
  return prisma.approval.create({ data }) as any;
}

export async function approveApproval(id: string, userId: string, note?: string): Promise<Approval> {
  return prisma.approval.update({
    where: { id },
    data: { status: 'approved', approvedBy: userId, note, respondedAt: new Date() },
  }) as any;
}

export async function rejectApproval(id: string, userId: string, rejectionReason: string): Promise<Approval> {
  return prisma.approval.update({
    where: { id },
    data: { status: 'rejected', rejectedBy: userId, rejectionReason, respondedAt: new Date() },
  }) as any;
}
