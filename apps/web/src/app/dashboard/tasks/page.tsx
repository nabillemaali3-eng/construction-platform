'use client';

import { TaskList } from '@/components/tasks/task-list';

export default function AllTasksPage() {
  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div>
        <h2 className="text-2xl font-bold">All Tasks</h2>
        <p className="text-muted-foreground">View and manage all tasks across your projects</p>
      </div>
      <TaskList />
    </div>
  );
}
