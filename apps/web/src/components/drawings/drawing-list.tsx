'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { RevisionUploadForm } from '@/components/drawings/revision-upload-form';
import type { Drawing, DrawingRevision } from '@construction/types';

interface DrawingListProps {
  projectId?: string;
}

const DISCIPLINE_FILTERS = [
  { label: 'All', value: '' },
  { label: 'Architectural', value: 'architectural' },
  { label: 'Structural', value: 'structural' },
  { label: 'Civil', value: 'civil' },
  { label: 'Mechanical', value: 'mechanical' },
  { label: 'Electrical', value: 'electrical' },
  { label: 'Plumbing', value: 'plumbing' },
];

const DISCIPLINE_COLORS: Record<string, string> = {
  architectural: 'bg-purple-100 text-purple-700',
  structural: 'bg-blue-100 text-blue-700',
  civil: 'bg-cyan-100 text-cyan-700',
  mechanical: 'bg-orange-100 text-orange-700',
  electrical: 'bg-yellow-100 text-yellow-700',
  plumbing: 'bg-teal-100 text-teal-700',
  other: 'bg-gray-100 text-gray-700',
};

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  issued_for_construction: 'bg-blue-100 text-blue-700',
  revised: 'bg-orange-100 text-orange-700',
  superseded: 'bg-red-100 text-red-700',
  approved: 'bg-green-100 text-green-700',
};

export function DrawingList({ projectId }: DrawingListProps) {
  const [disciplineFilter, setDisciplineFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [uploadDrawingId, setUploadDrawingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: drawings = [], isLoading } = useQuery<Drawing[]>({
    queryKey: ['drawings', projectId, disciplineFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      if (disciplineFilter) params.set('discipline', disciplineFilter);
      const res = await fetch(`/api/v1/drawings?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json().then((r) => r.data);
    },
  });

  const { data: revisions = [] } = useQuery<DrawingRevision[]>({
    queryKey: ['revisions', expandedId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/drawings/${expandedId}/revisions`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json().then((r) => r.data);
    },
    enabled: !!expandedId,
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/drawings/revisions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve' }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
      queryClient.invalidateQueries({ queryKey: ['drawings'] });
      addToast('Revision approved', 'success');
    },
    onError: () => addToast('Failed to approve revision', 'error'),
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/drawings/revisions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject' }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['revisions'] });
      addToast('Revision rejected', 'success');
    },
    onError: () => addToast('Failed to reject revision', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/drawings/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drawings'] });
      addToast('Drawing deleted', 'success');
    },
    onError: () => addToast('Failed to delete drawing', 'error'),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DISCIPLINE_FILTERS.map((f) => (
          <Button key={f.value} variant={disciplineFilter === f.value ? 'default' : 'outline'} size="sm" onClick={() => setDisciplineFilter(f.value)}>
            {f.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : drawings.length === 0 ? (
        <p className="text-muted-foreground">No drawings found.</p>
      ) : (
        <div className="space-y-3">
          {drawings.map((drawing) => (
            <div key={drawing.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${DISCIPLINE_COLORS[drawing.discipline] || DISCIPLINE_COLORS.other}`}>
                      {drawing.discipline.replace('_', ' ')}
                    </span>
                    <span className="text-sm font-mono text-muted-foreground">{drawing.number}</span>
                  </div>
                  <h4 className="font-medium">{drawing.title}</h4>
                  <div className="mt-1 flex flex-wrap gap-2 items-center">
                    <span className="text-xs text-muted-foreground">Rev {drawing.currentRevision}</span>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[drawing.status] || STATUS_COLORS.draft}`}>
                      {drawing.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => setExpandedId(expandedId === drawing.id ? null : drawing.id)}>
                    {expandedId === drawing.id ? 'Hide Revisions' : 'Revisions'}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete this drawing?')) deleteMutation.mutate(drawing.id); }}>
                    Delete
                  </Button>
                </div>
              </div>

              {expandedId === drawing.id && (
                <div className="mt-4 border-t pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-semibold">Revision History</h5>
                    <Button size="sm" onClick={() => setUploadDrawingId(drawing.id)}>Add Revision</Button>
                  </div>
                  {revisions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No revisions yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b text-left text-muted-foreground">
                            <th className="pb-2 pr-4 font-medium">Rev #</th>
                            <th className="pb-2 pr-4 font-medium">Date</th>
                            <th className="pb-2 pr-4 font-medium">Description</th>
                            <th className="pb-2 pr-4 font-medium">Status</th>
                            <th className="pb-2 font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {revisions.map((rev) => (
                            <tr key={rev.id} className="border-b last:border-b-0">
                              <td className="py-2 pr-4 font-mono">{rev.revision}</td>
                              <td className="py-2 pr-4">{new Date(rev.date).toLocaleDateString()}</td>
                              <td className="py-2 pr-4 max-w-[200px] truncate">{rev.description}</td>
                              <td className="py-2 pr-4">
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[rev.status] || 'bg-gray-100 text-gray-700'}`}>
                                  {rev.status.replace(/_/g, ' ')}
                                </span>
                              </td>
                              <td className="py-2 flex gap-1">
                                {rev.status === 'pending' && (
                                  <>
                                    <Button variant="ghost" size="sm" onClick={() => approveMutation.mutate(rev.id)} disabled={approveMutation.isPending}>
                                      Approve
                                    </Button>
                                    <Button variant="ghost" size="sm" onClick={() => rejectMutation.mutate(rev.id)} disabled={rejectMutation.isPending}>
                                      Reject
                                    </Button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {uploadDrawingId && (
        <RevisionUploadForm
          drawingId={uploadDrawingId}
          onSave={() => { setUploadDrawingId(null); queryClient.invalidateQueries({ queryKey: ['revisions'] }); }}
          onCancel={() => setUploadDrawingId(null)}
        />
      )}
    </div>
  );
}
