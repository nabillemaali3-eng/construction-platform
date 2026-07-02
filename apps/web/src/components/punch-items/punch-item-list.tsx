'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { PunchItem, PunchItemSeverity, PunchItemStatus } from '@construction/types';

interface PunchItemListProps {
  projectId?: string;
}

const STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
  { label: 'Closed', value: 'closed' },
];

const SEVERITY_FILTERS: { label: string; value: string }[] = [
  { label: 'All', value: '' },
  { label: 'Critical', value: 'critical' },
  { label: 'Major', value: 'major' },
  { label: 'Minor', value: 'minor' },
];

const SEVERITY_COLORS: Record<PunchItemSeverity, string> = {
  critical: 'bg-red-100 text-red-700',
  major: 'bg-orange-100 text-orange-700',
  minor: 'bg-yellow-100 text-yellow-700',
};

const STATUS_COLORS: Record<PunchItemStatus, string> = {
  open: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-emerald-100 text-emerald-700',
};

export function PunchItemList({ projectId }: PunchItemListProps) {
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: items = [], isLoading } = useQuery<PunchItem[]>({
    queryKey: ['punch-items', projectId, statusFilter, severityFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      if (statusFilter) params.set('status', statusFilter);
      if (severityFilter) params.set('severity', severityFilter);
      const res = await fetch(`/api/v1/punch-items?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/punch-items/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['punch-items'] });
      addToast('Punch item deleted', 'success');
    },
    onError: () => addToast('Failed to delete punch item', 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/v1/punch-items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['punch-items'] });
      addToast('Status updated', 'success');
    },
    onError: () => addToast('Failed to update status', 'error'),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <Button key={tab.value} variant={statusFilter === tab.value ? 'default' : 'outline'} size="sm" onClick={() => setStatusFilter(tab.value)}>
            {tab.label}
          </Button>
        ))}
        <span className="mx-2 w-px bg-border" />
        {SEVERITY_FILTERS.map((f) => (
          <Button key={f.value} variant={severityFilter === f.value ? 'default' : 'outline'} size="sm" onClick={() => setSeverityFilter(f.value)}>
            {f.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">No punch items found.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{item.title}</h4>
                  {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${SEVERITY_COLORS[item.severity]}`}>
                      {item.severity}
                    </span>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[item.status]}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                    {item.location && <span className="inline-flex items-center text-xs text-muted-foreground">{item.location}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {item.assignedTo && <span>Assigned to: {item.assignedTo}</span>}
                    {item.dueDate && <span>Due: {new Date(item.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={item.status}
                    onChange={(e) => statusMutation.mutate({ id: item.id, status: e.target.value })}
                    className="h-8 rounded-md border border-input bg-transparent px-2 text-xs"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete this punch item?')) deleteMutation.mutate(item.id); }}>
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
