'use client';

import { useState } from 'react';
import { MeetingForm } from '@/components/meetings/meeting-form';
import { MeetingList } from '@/components/meetings/meeting-list';
import { Button } from '@/components/ui/button';

export default function MeetingsPage() {
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Meetings</h2>
          <p className="text-muted-foreground">Schedule and manage meetings across your projects</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Schedule Meeting'}
        </Button>
      </div>
      {showForm && (
        <div className="rounded-lg border p-4">
          <MeetingForm onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }} onCancel={() => setShowForm(false)} />
        </div>
      )}
      <MeetingList refreshKey={refreshKey} />
    </div>
  );
}
