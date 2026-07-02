'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PourList } from '@/components/concrete/pour-list';
import { PourForm } from '@/components/concrete/pour-form';

export default function ConcretePage() {
  const [projectId, setProjectId] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Concrete Pours</h2>
          <p className="text-muted-foreground">Record and track concrete pours and test samples</p>
        </div>
        <div className="flex items-center gap-3">
          <ProjectSelector value={projectId} onChange={setProjectId} />
          <Button onClick={() => setFormOpen(true)} disabled={!projectId}>Record Pour</Button>
        </div>
      </div>
      {formOpen && projectId && (
        <PourForm
          projectId={projectId}
          onSave={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      )}
      <PourList projectId={projectId || undefined} />
      <div>
        <Link href="/dashboard" className="text-sm text-primary hover:underline">&larr; Back to Dashboard</Link>
      </div>
    </div>
  );
}

function ProjectSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await fetch('/api/v1/projects');
      if (!res.ok) throw new Error();
      return res.json();
    },
  });

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
    >
      <option value="">Select a project...</option>
      {projects.map((p: { id: string; name: string }) => (
        <option key={p.id} value={p.id}>{p.name}</option>
      ))}
    </select>
  );
}
