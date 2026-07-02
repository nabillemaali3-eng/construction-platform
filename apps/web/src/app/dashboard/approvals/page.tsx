'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const { addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    const url = filter ? `/api/v1/approvals?status=${filter}` : '/api/v1/approvals';
    fetch(url)
      .then(r => r.ok && r.json())
      .then(setApprovals)
      .catch(() => addToast('Failed to load approvals', 'error'))
      .finally(() => setLoading(false));
  }, [filter]);

  async function handleAction(id: string, action: 'approve' | 'reject') {
    const rejectionReason = action === 'reject' ? prompt('Rejection reason:') : undefined;
    if (action === 'reject' && !rejectionReason) return;
    try {
      const res = await fetch(`/api/v1/approvals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...(rejectionReason ? { rejectionReason } : {}) }),
      });
      if (!res.ok) throw new Error();
      addToast(`Request ${action}d`, 'success');
      setApprovals((prev) => prev.map((a) => a.id === id ? { ...a, status: action === 'approve' ? 'approved' : 'rejected' } : a));
    } catch {
      addToast(`Failed to ${action}`, 'error');
    }
  }

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Approvals</h2>
          <p className="text-muted-foreground">Review and manage approval requests</p>
        </div>
        <div className="flex gap-2">
          {['', 'pending', 'approved', 'rejected'].map((s) => (
            <Button key={s} variant={filter === s ? 'default' : 'outline'} size="sm" onClick={() => setFilter(s)}>
              {s || 'All'}
            </Button>
          ))}
        </div>
      </div>
      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : approvals.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">No approval requests yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {approvals.map((approval) => (
            <div key={approval.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{approval.task?.title || 'Task Approval'}</p>
                  <p className="text-xs text-muted-foreground">
                    Requested by {approval.requester?.firstName} {approval.requester?.lastName}
                    {' — '}{new Date(approval.createdAt).toLocaleString()}
                  </p>
                  {approval.note && <p className="mt-1 text-sm text-muted-foreground">{approval.note}</p>}
                  {approval.rejectionReason && <p className="mt-1 text-sm text-red-600">Reason: {approval.rejectionReason}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    approval.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    approval.status === 'approved' ? 'bg-green-100 text-green-700' :
                    'bg-red-100 text-red-700'
                  }`}>{approval.status}</span>
                  {approval.status === 'pending' && (
                    <div className="flex gap-1">
                      <Button size="sm" onClick={() => handleAction(approval.id, 'approve')}>Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => handleAction(approval.id, 'reject')}>Reject</Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
