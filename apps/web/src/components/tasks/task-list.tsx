'use client';

import { useState, useEffect } from 'react';
import { TaskCard } from './task-card';
import { Button } from '@/components/ui/button';

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  progressPercentage: number;
  dueDate: string | null;
  projectId: string;
  category: { id: string; name: string; color: string } | null;
  _count: { comments: number; attachments: number; subTasks: number };
  assignees: { user: { id: string } }[];
}

interface TaskListProps {
  projectId?: string;
  refreshKey?: number;
}

export function TaskList({ projectId, refreshKey }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  async function loadTasks() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/v1/tasks?${params}`);
      if (res.ok) setTasks(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, [projectId, statusFilter, refreshKey]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['', 'todo', 'in_progress', 'under_review', 'completed'].map((s) => (
          <Button key={s} variant={statusFilter === s ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(s)}>
            {s ? s.replace('_', ' ') : 'All'}
          </Button>
        ))}
      </div>
      {loading ? (
        <p className="text-muted-foreground">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className="text-muted-foreground">No tasks found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} id={task.id} title={task.title} status={task.status} priority={task.priority}
              progressPercentage={task.progressPercentage} dueDate={task.dueDate} category={task.category}
              assigneeCount={task.assignees.length} commentCount={task._count.comments} projectId={task.projectId} />
          ))}
        </div>
      )}
    </div>
  );
}
