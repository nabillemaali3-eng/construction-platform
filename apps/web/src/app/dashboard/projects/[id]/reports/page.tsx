'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ReportForm } from '@/components/reports/report-form';
import { ReportList } from '@/components/reports/report-list';
import { Button } from '@/components/ui/button';

export default function ProjectReportsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Daily Reports</h2>
          <p className="text-muted-foreground">Manage daily site reports for this project</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Report'}
        </Button>
      </div>
      {showForm && (
        <div className="rounded-lg border p-4">
          <ReportForm projectId={projectId} onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }} onCancel={() => setShowForm(false)} />
        </div>
      )}
      <ReportList projectId={projectId} refreshKey={refreshKey} />
    </div>
  );
}
