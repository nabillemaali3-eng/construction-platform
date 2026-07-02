'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Site {
  id: string;
  name: string;
  code: string | null;
  address: string | null;
  status: string;
}

interface SiteListProps {
  projectId: string;
  refreshKey?: number;
}

export function SiteList({ projectId, refreshKey }: SiteListProps) {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/sites?projectId=${projectId}`)
      .then(r => r.ok && r.json())
      .then(setSites)
      .catch(() => addToast('Failed to load sites', 'error'))
      .finally(() => setLoading(false));
  }, [projectId, refreshKey]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this site?')) return;
    try {
      const res = await fetch(`/api/v1/sites/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Site deleted', 'success');
      setSites((prev) => prev.filter((s) => s.id !== id));
    } catch {
      addToast('Failed to delete site', 'error');
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (sites.length === 0) return <p className="text-muted-foreground">No sites yet.</p>;

  return (
    <div className="space-y-2">
      {sites.map((site) => (
        <div key={site.id} className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <p className="font-medium">{site.name} {site.code && <span className="text-muted-foreground">({site.code})</span>}</p>
            {site.address && <p className="text-xs text-muted-foreground">{site.address}</p>}
          </div>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
              site.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
            }`}>{site.status}</span>
            <Button variant="ghost" size="sm" onClick={() => handleDelete(site.id)}>Delete</Button>
          </div>
        </div>
      ))}
    </div>
  );
}
