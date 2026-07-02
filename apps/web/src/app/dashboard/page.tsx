'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();
  const [stats, setStats] = useState({ projects: 0, tasks: 0, members: 0, meetings: 0 });
  const [recentTasks, setRecentTasks] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [pRes, tRes, mRes] = await Promise.all([
          fetch('/api/v1/projects'),
          fetch('/api/v1/tasks?limit=5'),
          fetch('/api/v1/meetings'),
        ]);
        const projects = pRes.ok ? await pRes.json() : [];
        const tasksData = tRes.ok ? await tRes.json() : [];
        const meetings = mRes.ok ? await mRes.json() : [];
        const tasks = Array.isArray(tasksData) ? tasksData : tasksData.data || [];
        setStats({
          projects: Array.isArray(projects) ? projects.length : (projects.data?.length || 0),
          tasks: tasks.length,
          members: 0,
          meetings: Array.isArray(meetings) ? meetings.length : (meetings.data?.length || 0),
        });
        setRecentTasks(tasks.slice(0, 5));
      } catch {
      } finally {
        setLoadingStats(false);
      }
    }
    load();
  }, []);

  if (isLoading || loadingStats) {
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

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Total Projects</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.projects}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Open Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.tasks}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Team Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.members}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.meetings}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {recentTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tasks yet.</p>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task: any) => (
                  <Link key={task.id} href={`/dashboard/tasks`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-accent">
                    <div>
                      <p className="text-sm font-medium">{task.title}</p>
                      {task.project && <p className="text-xs text-muted-foreground">{task.project.name}</p>}
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      task.status === 'completed' ? 'bg-green-100 text-green-700' :
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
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
            <Link href="/dashboard/projects">
              <Button className="w-full justify-start" variant="outline">+ New Project</Button>
            </Link>
            <Link href="/dashboard/tasks">
              <Button className="w-full justify-start" variant="outline">+ New Task</Button>
            </Link>
            <Link href="/dashboard/meetings">
              <Button className="w-full justify-start" variant="outline">+ Schedule Meeting</Button>
            </Link>
            <Link href="/dashboard/employees">
              <Button className="w-full justify-start" variant="outline">+ Invite Team Member</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
