'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Meeting {
  id: string;
  title: string;
  meetingDate: string;
  durationMinutes: number | null;
  location: string | null;
  meetingLink: string | null;
  status: string;
  organizer: { id: string; firstName: string; lastName: string } | null;
}

interface MeetingListProps {
  projectId?: string;
  refreshKey?: number;
}

export function MeetingList({ projectId, refreshKey }: MeetingListProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    const url = projectId ? `/api/v1/meetings?projectId=${projectId}` : '/api/v1/meetings';
    fetch(url)
      .then(r => r.ok && r.json())
      .then(setMeetings)
      .catch(() => addToast('Failed to load meetings', 'error'))
      .finally(() => setLoading(false));
  }, [projectId, refreshKey]);

  async function handleDelete(id: string) {
    if (!confirm('Cancel this meeting?')) return;
    try {
      const res = await fetch(`/api/v1/meetings/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Meeting cancelled', 'success');
      setMeetings((prev) => prev.filter((m) => m.id !== id));
    } catch {
      addToast('Failed to cancel meeting', 'error');
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (meetings.length === 0) return <p className="text-muted-foreground">No meetings yet.</p>;

  return (
    <div className="space-y-3">
      {meetings.map((meeting) => (
        <div key={meeting.id} className="rounded-lg border p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-medium">{meeting.title}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(meeting.meetingDate).toLocaleString()}
                {meeting.durationMinutes && ` (${meeting.durationMinutes} min)`}
                {meeting.organizer && ` — ${meeting.organizer.firstName} ${meeting.organizer.lastName}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                meeting.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
              }`}>{meeting.status}</span>
              <Button variant="ghost" size="sm" onClick={() => handleDelete(meeting.id)}>Cancel</Button>
            </div>
          </div>
          {(meeting.location || meeting.meetingLink) && (
            <div className="mt-2 flex gap-3 text-xs text-muted-foreground">
              {meeting.location && <span>📍 {meeting.location}</span>}
              {meeting.meetingLink && <span>🔗 <a href={meeting.meetingLink} target="_blank" rel="noopener noreferrer" className="underline">{meeting.meetingLink}</a></span>}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
