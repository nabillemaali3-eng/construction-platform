'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MaterialList } from '@/components/materials/material-list';
import { MaterialForm } from '@/components/materials/material-form';
import type { Project } from '@construction/types';

export default function MaterialsPage() {
  const [projectId, setProjectId] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/v1/projects');
        if (res.ok) setProjects(await res.json());
      } catch {}
    }
    load();
  }, []);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Materials</h2>
          <p className="text-muted-foreground">Manage materials, stock levels, and transactions</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>Add Material</Button>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="project-select" className="text-sm font-medium">Project:</label>
        <select
          id="project-select"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="flex h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <MaterialList projectId={projectId || undefined} />

      {formOpen && (
        <MaterialForm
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
