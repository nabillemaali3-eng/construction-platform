'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Assignee {
  id: string;
  user: { id: string; firstName: string; lastName: string; photoUrl: string | null; email: string };
}

interface TaskAssigneesProps {
  taskId: string;
  projectId: string;
}

export function TaskAssignees({ taskId, projectId }: TaskAssigneesProps) {
  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  async function loadAssignees() {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}/assignments`);
      if (res.ok) setAssignees(await res.json());
    } catch {
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAssignees(); }, [taskId]);

  async function handleUnassign(userId: string) {
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}/assignments`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) throw new Error();
      addToast('User unassigned', 'success');
      loadAssignees();
    } catch {
      addToast('Failed to unassign', 'error');
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-2">
      <h3 className="font-semibold">Assignees ({assignees.length})</h3>
      {assignees.length === 0 ? (
        <p className="text-sm text-muted-foreground">No one assigned yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {assignees.map((a) => (
            <div key={a.id} className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm">
              <span>{a.user.firstName} {a.user.lastName}</span>
              <button onClick={() => handleUnassign(a.user.id)} className="text-muted-foreground hover:text-foreground">&times;</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
