'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { PhotoCapture } from '@/components/media/photo-capture';
import { MediaGallery } from '@/components/media/media-gallery';

interface ReportFormProps {
  projectId: string;
  onSave: () => void;
  onCancel: () => void;
}

export function ReportForm({ projectId, onSave, onCancel }: ReportFormProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [weather, setWeather] = useState('');
  const [temperature, setTemperature] = useState('');
  const [windSpeed, setWindSpeed] = useState('');
  const [laborCount, setLaborCount] = useState('');
  const [overtimeHours, setOvertimeHours] = useState('');
  const [workDone, setWorkDone] = useState('');
  const [issuesEncountered, setIssuesEncountered] = useState('');
  const [plannedNextDay, setPlannedNextDay] = useState('');
  const [supervisorNotes, setSupervisorNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [createdReportId, setCreatedReportId] = useState<string | null>(null);
  const [photoRefresh, setPhotoRefresh] = useState(0);
  const { addToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title: title.trim(),
          date,
          description: description.trim() || undefined,
          weather: weather.trim() || undefined,
          temperature: temperature ? parseInt(temperature) : undefined,
          windSpeed: windSpeed.trim() || undefined,
          laborCount: laborCount ? parseInt(laborCount) : undefined,
          overtimeHours: overtimeHours ? parseFloat(overtimeHours) : undefined,
          workDone: workDone.trim() || undefined,
          issuesEncountered: issuesEncountered.trim() || undefined,
          plannedNextDay: plannedNextDay.trim() || undefined,
          supervisorNotes: supervisorNotes.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCreatedReportId(data.id);
      addToast('Report created', 'success');
    } catch {
      addToast('Failed to create report', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Report Title *</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Day 1 Progress" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Date *</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weather">Weather</Label>
          <Input id="weather" value={weather} onChange={(e) => setWeather(e.target.value)} placeholder="e.g. Sunny" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="temp">Temperature (°C)</Label>
        <Input id="temp" type="number" value={temperature} onChange={(e) => setTemperature(e.target.value)} placeholder="e.g. 28" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
          className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Describe the day's work..." />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="windSpeed">Wind Speed</Label>
          <Input id="windSpeed" value={windSpeed} onChange={(e) => setWindSpeed(e.target.value)} placeholder="e.g. 15 km/h" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="laborCount">Labor Count</Label>
          <Input id="laborCount" type="number" value={laborCount} onChange={(e) => setLaborCount(e.target.value)} placeholder="e.g. 12" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="overtimeHours">Overtime Hours</Label>
          <Input id="overtimeHours" type="number" step="0.5" value={overtimeHours} onChange={(e) => setOvertimeHours(e.target.value)} placeholder="e.g. 2.5" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="workDone">Work Done</Label>
        <textarea id="workDone" value={workDone} onChange={(e) => setWorkDone(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="What was accomplished today?" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="issuesEncountered">Issues Encountered</Label>
        <textarea id="issuesEncountered" value={issuesEncountered} onChange={(e) => setIssuesEncountered(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Any problems or delays?" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="plannedNextDay">Planned for Next Day</Label>
        <textarea id="plannedNextDay" value={plannedNextDay} onChange={(e) => setPlannedNextDay(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="What's planned for tomorrow?" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="supervisorNotes">Supervisor Notes</Label>
        <textarea id="supervisorNotes" value={supervisorNotes} onChange={(e) => setSupervisorNotes(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Notes from the supervisor..." />
      </div>
      {createdReportId && (
        <>
          <Separator className="my-4" />
          <div className="space-y-3">
            <Label>Photos</Label>
            <PhotoCapture
              dailyReportId={createdReportId}
              onPhotoCaptured={() => setPhotoRefresh((n) => n + 1)}
            />
            <MediaGallery dailyReportId={createdReportId} refreshKey={photoRefresh} />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>Close</Button>
          </div>
        </>
      )}
      {!createdReportId && (
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={saving || !title.trim()}>{saving ? 'Creating...' : 'Create Report'}</Button>
        </div>
      )}
    </form>
  );
}
