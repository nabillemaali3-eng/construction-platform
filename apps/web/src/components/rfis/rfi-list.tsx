'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { Rfi } from '@construction/types';

interface RfiListProps {
  projectId?: string;
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  sent: 'bg-blue-100 text-blue-700',
  answered: 'bg-green-100 text-green-700',
  closed: 'bg-slate-100 text-slate-700',
};

const FILTERS = ['all', 'draft', 'sent', 'answered', 'closed'] as const;

export function RfiList({ projectId }: RfiListProps) {
  const [filter, setFilter] = useState<string>('all');
  const [answerDialog, setAnswerDialog] = useState<{ id: string; subject: string } | null>(null);
  const [answerText, setAnswerText] = useState('');
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  const { data: rfis = [], isLoading } = useQuery<Rfi[]>({
    queryKey: ['rfis', projectId],
    queryFn: async () => {
      const url = projectId ? `/api/v1/rfis?projectId=${projectId}` : '/api/v1/rfis';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load RFIs');
      return res.json();
    },
  });

  const filteredRfis = filter === 'all' ? rfis : rfis.filter((r) => r.status === filter);

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, response }: { id: string; status: string; response?: string }) => {
      const res = await fetch(`/api/v1/rfis/${id}/submit${status === 'sent' ? '' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, response }),
      });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: (_data, variables) => {
      const label = variables.status === 'sent' ? 'submitted' : variables.status === 'answered' ? 'answered' : 'closed';
      addToast(`RFI ${label}`, 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis', projectId] });
    },
    onError: () => {
      addToast('Failed to update RFI', 'error');
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/rfis/${id}/submit`, { method: 'POST' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      addToast('RFI submitted', 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis', projectId] });
    },
    onError: () => addToast('Failed to submit RFI', 'error'),
  });

  const answerMutation = useMutation({
    mutationFn: async ({ id, response }: { id: string; response: string }) => {
      const res = await fetch(`/api/v1/rfis/${id}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      addToast('RFI answered', 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis', projectId] });
      setAnswerDialog(null);
      setAnswerText('');
    },
    onError: () => addToast('Failed to answer RFI', 'error'),
  });

  const closeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/rfis/${id}/close`, { method: 'POST' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      addToast('RFI closed', 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis', projectId] });
    },
    onError: () => addToast('Failed to close RFI', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/rfis/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      addToast('RFI deleted', 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis', projectId] });
    },
    onError: () => addToast('Failed to delete RFI', 'error'),
  });

  function handleSubmit(id: string) {
    submitMutation.mutate(id);
  }

  function handleAnswer() {
    if (!answerDialog || !answerText.trim()) return;
    answerMutation.mutate({ id: answerDialog.id, response: answerText.trim() });
  }

  function handleClose(id: string) {
    closeMutation.mutate(id);
  }

  function handleDelete(id: string) {
    const rfi = rfis.find((r) => r.id === id);
    if (!confirm(`Delete RFI #${rfi?.number}?`)) return;
    deleteMutation.mutate(id);
  }

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      {filteredRfis.length === 0 ? (
        <p className="text-center py-8 text-muted-foreground">No RFIs found</p>
      ) : (
        <div className="space-y-3">
          {filteredRfis.map((rfi) => (
            <div key={rfi.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <p className="font-medium">#{rfi.number} &mdash; {rfi.subject}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>Requester: {rfi.requestedBy || 'Unknown'}</span>
                    {rfi.assignedTo && <span>Assigned to: {rfi.assignedTo}</span>}
                    <span>{new Date(rfi.createdAt).toLocaleDateString()}</span>
                  </div>
                  {rfi.response && (
                    <p className="mt-2 text-sm text-muted-foreground bg-muted rounded p-2">
                      Response: {rfi.response}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[rfi.status] || 'bg-gray-100 text-gray-700'}`}>
                    {rfi.status}
                  </span>
                  {rfi.status === 'draft' && (
                    <>
                      <Button size="sm" onClick={() => handleSubmit(rfi.id)} disabled={submitMutation.isPending}>Submit</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(rfi.id)} disabled={deleteMutation.isPending}>Delete</Button>
                    </>
                  )}
                  {rfi.status === 'sent' && (
                    <Button size="sm" onClick={() => setAnswerDialog({ id: rfi.id, subject: rfi.subject })}>Answer</Button>
                  )}
                  {rfi.status === 'answered' && (
                    <Button size="sm" onClick={() => handleClose(rfi.id)} disabled={closeMutation.isPending}>Close</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {answerDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => { setAnswerDialog(null); setAnswerText(''); }}>
          <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Answer RFI: {answerDialog.subject}</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Response</label>
                <textarea value={answerText} onChange={(e) => setAnswerText(e.target.value)}
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Type your response..." rows={4} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setAnswerDialog(null); setAnswerText(''); }}>Cancel</Button>
                <Button onClick={handleAnswer} disabled={!answerText.trim() || answerMutation.isPending}>
                  {answerMutation.isPending ? 'Sending...' : 'Send Response'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
