'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { TaskList } from '@/components/tasks/task-list';
import { TaskForm } from '@/components/tasks/task-form';
import { Button } from '@/components/ui/button';

export default function ProjectTasksPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    fetch(`/api/v1/projects/${projectId}`).then(r => r.ok && r.json()).then(p => setProjectName(p.name)).catch(() => {});
  }, [projectId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Tasks {projectName && `- ${projectName}`}</h2>
          <p className="text-muted-foreground">Manage tasks for this project</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Task'}
        </Button>
      </div>
      {showForm && (
        <div className="rounded-lg border p-4">
          <TaskForm projectId={projectId} onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }} onCancel={() => setShowForm(false)} />
        </div>
      )}
      <TaskList projectId={projectId} refreshKey={refreshKey} />
    </div>
  );
}
