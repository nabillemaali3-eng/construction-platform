'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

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
  const [saving, setSaving] = useState(false);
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
        }),
      });
      if (!res.ok) throw new Error();
      addToast('Report created', 'success');
      onSave();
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
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving || !title.trim()}>{saving ? 'Creating...' : 'Create Report'}</Button>
      </div>
    </form>
  );
}
