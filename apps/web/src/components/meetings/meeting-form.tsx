'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface MeetingFormProps {
  projectId?: string;
  onSave: () => void;
  onCancel: () => void;
}

export function MeetingForm({ projectId, onSave, onCancel }: MeetingFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [location, setLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !meetingDate) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(projectId ? { projectId } : {}),
          title: title.trim(),
          description: description.trim() || undefined,
          meetingDate,
          durationMinutes: durationMinutes ? parseInt(durationMinutes) : undefined,
          location: location.trim() || undefined,
          meetingLink: meetingLink.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      addToast('Meeting scheduled', 'success');
      onSave();
    } catch {
      addToast('Failed to schedule meeting', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Meeting Title *</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Weekly Standup" required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Date & Time *</Label>
          <Input id="date" type="datetime-local" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Input id="duration" type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} placeholder="e.g. 60" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Agenda..." />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="loc">Location</Label>
          <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Conference Room A" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="link">Meeting Link</Label>
          <Input id="link" value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="e.g. https://meet.google.com/..." />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving || !title.trim() || !meetingDate}>{saving ? 'Scheduling...' : 'Schedule Meeting'}</Button>
      </div>
    </form>
  );
}
