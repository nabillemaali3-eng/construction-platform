import { prisma } from '@construction/database';

interface ProjectMemberWithUser {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
    jobTitle: string | null;
  };
}

function toProjectMember(member: {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    photoUrl: string | null;
    jobTitle: string | null;
  };
}): ProjectMemberWithUser {
  return {
    id: member.id,
    projectId: member.projectId,
    userId: member.userId,
    role: member.role,
    createdAt: member.createdAt.toISOString(),
    updatedAt: member.updatedAt.toISOString(),
    user: member.user,
  };
}

export async function listProjectMembers(projectId: string): Promise<ProjectMemberWithUser[]> {
  const members = await prisma.projectMember.findMany({
    where: { projectId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
          jobTitle: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  return members.map(toProjectMember);
}

export async function addMember(
  projectId: string,
  userId: string,
  role: string = 'member',
): Promise<ProjectMemberWithUser> {
  const member = await prisma.projectMember.create({
    data: { projectId, userId, role },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
          jobTitle: true,
        },
      },
    },
  });

  return toProjectMember(member);
}

export async function updateMemberRole(
  id: string,
  role: string,
): Promise<ProjectMemberWithUser> {
  const member = await prisma.projectMember.update({
    where: { id },
    data: { role },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
          jobTitle: true,
        },
      },
    },
  });

  return toProjectMember(member);
}

export async function removeMember(id: string): Promise<void> {
  await prisma.projectMember.delete({ where: { id } });
}
