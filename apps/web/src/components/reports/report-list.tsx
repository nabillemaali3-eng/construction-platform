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
  windSpeed: string | null;
  laborCount: number | null;
  overtimeHours: number | null;
  workDone: string | null;
  issuesEncountered: string | null;
  plannedNextDay: string | null;
  supervisorNotes: string | null;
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
          {(report.weather || report.temperature || report.windSpeed) && (
            <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
              {report.weather && <span>☀️ {report.weather}</span>}
              {report.temperature && <span>🌡️ {report.temperature}°C</span>}
              {report.windSpeed && <span>💨 {report.windSpeed}</span>}
            </div>
          )}
          {(report.laborCount !== null || report.overtimeHours !== null || report.workDone || report.issuesEncountered || report.plannedNextDay) && (
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
              {(report.laborCount !== null || report.overtimeHours !== null) && (
                <span>Labor: {report.laborCount ?? '—'} workers, Overtime: {report.overtimeHours ?? '—'}h</span>
              )}
              {report.workDone && <span>Work Done: {report.workDone.length > 100 ? report.workDone.slice(0, 100) + '…' : report.workDone}</span>}
              {report.issuesEncountered && (
                <span>
                  Issues: <span className="inline-flex items-center rounded-md bg-red-50 px-1.5 py-0.5 text-xs font-medium text-red-700 ring-1 ring-red-600/20">{report.issuesEncountered.length > 100 ? report.issuesEncountered.slice(0, 100) + '…' : report.issuesEncountered}</span>
                </span>
              )}
              {report.plannedNextDay && <span>Tomorrow: {report.plannedNextDay.length > 100 ? report.plannedNextDay.slice(0, 100) + '…' : report.plannedNextDay}</span>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
