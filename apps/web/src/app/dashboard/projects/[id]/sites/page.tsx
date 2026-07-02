'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { SiteForm } from '@/components/sites/site-form';
import { SiteList } from '@/components/sites/site-list';
import { Button } from '@/components/ui/button';

export default function ProjectSitesPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sites</h2>
          <p className="text-muted-foreground">Manage construction sites for this project</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Site'}
        </Button>
      </div>
      {showForm && (
        <div className="rounded-lg border p-4">
          <SiteForm projectId={projectId} onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }} onCancel={() => setShowForm(false)} />
        </div>
      )}
      <SiteList projectId={projectId} refreshKey={refreshKey} />
    </div>
  );
}
