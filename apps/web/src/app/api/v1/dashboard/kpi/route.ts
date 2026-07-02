import { NextResponse } from 'next/server';
import { prisma } from '@construction/database';
import { getCurrentCompanyId } from '@/lib/task-service';

export async function GET() {
  try {
    const companyId = await getCurrentCompanyId();

    const [
      projectStats,
      taskStats,
      memberCount,
      meetingsUpcoming,
      openApprovals,
      tasksDueToday,
      tasksOverdue,
    ] = await Promise.all([
      prisma.project.aggregate({
        where: { companyId, deletedAt: null },
        _count: true,
      }),
      prisma.task.aggregate({
        where: { companyId, deletedAt: null },
        _count: true,
      }),
      prisma.user.count({ where: { companyId, isActive: true, deletedAt: null } }),
      prisma.meeting.count({ where: { companyId, status: 'scheduled', meetingDate: { gte: new Date() } } }),
      prisma.approval.count({ where: { companyId, status: 'pending' } }),
      prisma.task.count({ where: { companyId, deletedAt: null, dueDate: { gte: new Date(new Date().toDateString()), lt: new Date(new Date().toDateString() + 'T24:00:00') } } }),
      prisma.task.count({ where: { companyId, deletedAt: null, dueDate: { lt: new Date() }, status: { notIn: ['completed', 'approved'] } } }),
    ]);

    const totalProjects = projectStats._count;
    const totalTasks = taskStats._count;

    const statusCounts = await prisma.task.groupBy({
      by: ['status'],
      where: { companyId, deletedAt: null },
      _count: true,
    });

    const projectStatusCounts = await prisma.project.groupBy({
      by: ['status'],
      where: { companyId, deletedAt: null },
      _count: true,
    });

    const activeProjects = projectStatusCounts.find((s) => s.status === 'in_progress')?._count ?? 0;
    const delayedProjects = await prisma.project.count({
      where: { companyId, deletedAt: null, status: { notIn: ['completed', 'cancelled'] }, endDate: { lt: new Date() } },
    });

    const todoCount = statusCounts.find((s) => s.status === 'todo')?._count ?? 0;
    const inProgressCount = statusCounts.find((s) => s.status === 'in_progress')?._count ?? 0;
    const completedCount = statusCounts.find((s) => s.status === 'completed')?._count ?? 0;
    const completionPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

    const taskAssigneeCounts = await prisma.taskAssignment.groupBy({
      by: ['userId'],
      where: { task: { companyId, deletedAt: null, status: { notIn: ['completed', 'approved'] } } },
      _count: true,
    });
    const maxWorkload = taskAssigneeCounts.length > 0 ? Math.max(...taskAssigneeCounts.map((a) => a._count)) : 0;
    const avgWorkload = taskAssigneeCounts.length > 0 ? Math.round(taskAssigneeCounts.reduce((s, a) => s + a._count, 0) / taskAssigneeCounts.length) : 0;

    return NextResponse.json({
      projects: { total: totalProjects, active: activeProjects, delayed: delayedProjects },
      tasks: { total: totalTasks, todo: todoCount, inProgress: inProgressCount, completed: completedCount, completionPct, dueToday: tasksDueToday, overdue: tasksOverdue },
      members: memberCount,
      meetingsUpcoming,
      openApprovals,
      teamWorkload: { max: maxWorkload, avg: avgWorkload, total: taskAssigneeCounts.length },
      safetyIncidents: 0,
      materialRequests: 0,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch KPIs' }, { status: 500 });
  }
}
