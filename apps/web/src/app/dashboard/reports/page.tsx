'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AllReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/reports')
      .then(r => r.ok && r.json())
      .then(setReports)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div>
        <h2 className="text-2xl font-bold">All Reports</h2>
        <p className="text-muted-foreground">View daily reports across all projects</p>
      </div>
      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">No reports yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{report.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(report.date).toLocaleDateString()}
                    {report.creator && ` — ${report.creator.firstName} ${report.creator.lastName}`}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => window.open(`/api/v1/reports/${report.id}/export`, '_blank')}>PDF</Button>
              </div>
              {report.description && <p className="mt-2 text-sm text-muted-foreground">{report.description}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
