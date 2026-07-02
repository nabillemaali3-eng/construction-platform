'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { BoqItemList } from '@/components/boq/boq-item-list';
import { BoqItemForm } from '@/components/boq/boq-item-form';
import type { Project } from '@construction/types';

export default function BoqPage() {
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [itemFormOpen, setItemFormOpen] = useState(false);
  const [sectionPrompt, setSectionPrompt] = useState(false);
  const [sectionName, setSectionName] = useState('');
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await fetch('/api/v1/projects');
      if (!res.ok) throw new Error('Failed to fetch projects');
      const json = await res.json();
      return json.data;
    },
  });

  const sectionMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await fetch('/api/v1/boq/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boq-sections'] });
      addToast('Section created', 'success');
      setSectionPrompt(false);
      setSectionName('');
    },
    onError: () => addToast('Failed to create section', 'error'),
  });

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Bill of Quantities (BOQ)</h2>
          <p className="text-muted-foreground">Manage BOQ sections, items, and variations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSectionPrompt(true)}>Add Section</Button>
          <Button onClick={() => setItemFormOpen(true)} disabled={!selectedProjectId}>Add Item</Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="project-select" className="text-sm font-medium">Project:</label>
        <select
          id="project-select"
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="flex h-10 rounded-md border border-input bg-transparent px-3 py-2 text-sm w-72"
        >
          <option value="">Select a project</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {selectedProjectId && (
        <BoqItemList projectId={selectedProjectId} />
      )}

      {!selectedProjectId && (
        <p className="text-muted-foreground">Select a project above to view its BOQ.</p>
      )}

      {itemFormOpen && selectedProjectId && (
        <BoqItemForm
          projectId={selectedProjectId}
          onSave={() => setItemFormOpen(false)}
          onCancel={() => setItemFormOpen(false)}
        />
      )}

      {sectionPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setSectionPrompt(false)}>
          <div className="w-full max-w-sm rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Add Section</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="sectionName" className="text-sm font-medium">Section Name</label>
                <input id="sectionName" value={sectionName} onChange={(e) => setSectionName(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="e.g. Earthworks" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => { setSectionPrompt(false); setSectionName(''); }}>Cancel</Button>
                <Button type="button" onClick={() => { if (sectionName.trim()) sectionMutation.mutate(sectionName.trim()); }}
                  disabled={sectionMutation.isPending || !sectionName.trim()}>
                  {sectionMutation.isPending ? 'Saving...' : 'Create'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <Link href="/dashboard" className="text-sm text-primary hover:underline">&larr; Back to Dashboard</Link>
      </div>
    </div>
  );
}
