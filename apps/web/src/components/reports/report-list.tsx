'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Report {
  id: string;
  title: string;
  date: string;
  weather: string | null;
  temperature: number | null;
  description: string | null;
  creator: { id: string; firstName: string; lastName: string } | null;
}

interface ReportListProps {
  projectId: string;
  refreshKey?: number;
}

export function ReportList({ projectId, refreshKey }: ReportListProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/reports?projectId=${projectId}`)
      .then(r => r.ok && r.json())
      .then(setReports)
      .catch(() => addToast('Failed to load reports', 'error'))
      .finally(() => setLoading(false));
  }, [projectId, refreshKey]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this report?')) return;
    try {
      const res = await fetch(`/api/v1/reports/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Report deleted', 'success');
      setReports((prev) => prev.filter((r) => r.id !== id));
    } catch {
      addToast('Failed to delete report', 'error');
    }
  }

  function handleDownload(id: string) {
    window.open(`/api/v1/reports/${id}/export`, '_blank');
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (reports.length === 0) return <p className="text-muted-foreground">No reports yet.</p>;

  return (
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
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => handleDownload(report.id)}>PDF</Button>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(report.id)}>Delete</Button>
            </div>
          </div>
          {report.description && <p className="mt-2 text-sm text-muted-foreground">{report.description}</p>}
          {(report.weather || report.temperature) && (
            <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
              {report.weather && <span>☀️ {report.weather}</span>}
              {report.temperature && <span>🌡️ {report.temperature}°C</span>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
