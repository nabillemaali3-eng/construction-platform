'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface KPIData {
  projects: { total: number; active: number; delayed: number };
  tasks: { total: number; todo: number; inProgress: number; completed: number; completionPct: number; dueToday: number; overdue: number };
  members: number;
  meetingsUpcoming: number;
  openApprovals: number;
  teamWorkload: { max: number; avg: number; total: number };
  safetyIncidents: number;
  materialRequests: number;
}

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [kpi, setKpi] = useState<KPIData | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [kpiRes, tRes] = await Promise.all([
          fetch('/api/v1/dashboard/kpi'),
          fetch('/api/v1/tasks?limit=5'),
        ]);
        if (kpiRes.ok) setKpi(await kpiRes.json());
        const tasksData = tRes.ok ? await tRes.json() : [];
        setRecentTasks((Array.isArray(tasksData) ? tasksData : tasksData.data || []).slice(0, 5));
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (authLoading || loading) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 lg:p-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome back{user?.firstName ? `, ${user.firstName}` : ''}</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening across your projects.</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Active Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpi?.projects.active ?? 0}</p>
            <p className="text-xs text-muted-foreground">{kpi?.projects.total ?? 0} total &middot; {kpi?.projects.delayed ?? 0} delayed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Tasks Due Today</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpi?.tasks.dueToday ?? 0}</p>
            <p className="text-xs text-muted-foreground">{kpi?.tasks.overdue ?? 0} overdue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpi?.tasks.completionPct ?? 0}%</p>
            <div className="mt-2 h-1.5 w-full rounded-full bg-secondary">
              <div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${kpi?.tasks.completionPct ?? 0}%` }} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Open Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpi?.openApprovals ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{kpi?.meetingsUpcoming ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Team Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{kpi?.members ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Team Workload</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{kpi?.teamWorkload.avg ?? 0} <span className="text-sm font-normal text-muted-foreground">avg/person</span></p>
            <p className="text-xs text-muted-foreground">{kpi?.teamWorkload.total ?? 0} assigned members</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Safety Incidents</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{kpi?.safetyIncidents ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">Material Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{kpi?.materialRequests ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Tasks</CardTitle>
            <Link href="/dashboard/tasks" className="text-xs text-primary hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks yet.</p>
            ) : (
              <div className="space-y-2">
                {recentTasks.map((task: any) => (
                  <Link key={task.id} href="/dashboard/tasks"
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      {task.project && <p className="text-xs text-muted-foreground">{task.project.name}</p>}
                    </div>
                    <span className={`shrink-0 ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      task.status === 'completed' ? 'bg-green-100 text-green-700' :
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      task.status === 'todo' ? 'bg-gray-100 text-gray-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{task.status?.replace(/_/g, ' ')}</span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard/projects"><Button className="w-full justify-start" variant="outline">+ New Project</Button></Link>
            <Link href="/dashboard/tasks"><Button className="w-full justify-start" variant="outline">+ New Task</Button></Link>
            <Link href="/dashboard/meetings"><Button className="w-full justify-start" variant="outline">+ Schedule Meeting</Button></Link>
            <Link href="/dashboard/employees"><Button className="w-full justify-start" variant="outline">+ Invite Team Member</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
