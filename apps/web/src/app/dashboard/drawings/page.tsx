'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DrawingList } from '@/components/drawings/drawing-list';
import { DrawingForm } from '@/components/drawings/drawing-form';

const PROJECTS = [
  { id: '1', name: 'Riverside Tower' },
  { id: '2', name: 'Greenfield School' },
  { id: '3', name: 'Harbor Bridge' },
];

export default function DrawingsPage() {
  const [projectId, setProjectId] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Drawing Revisions</h2>
          <p className="text-muted-foreground">Manage project drawings and revision history</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="">Select project</option>
            {PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <Button onClick={() => setFormOpen(true)} disabled={!projectId}>Add Drawing</Button>
        </div>
      </div>
      {projectId && <DrawingList projectId={projectId} />}
      {formOpen && projectId && (
        <DrawingForm
          projectId={projectId}
          onSave={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      )}
      <div>
        <Link href="/dashboard" className="text-sm text-primary hover:underline">&larr; Back to Dashboard</Link>
      </div>
    </div>
  );
}
