'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { RfiList } from '@/components/rfis/rfi-list';
import { RfiForm } from '@/components/rfis/rfi-form';

export default function RfisPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Requests for Information (RFIs)</h2>
          <p className="text-muted-foreground">Manage and respond to requests for information</p>
        </div>
        <Button onClick={() => setShowForm(true)}>Create RFI</Button>
      </div>

      {showForm && (
        <RfiForm
          projectId={undefined}
          onSave={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      )}

      <RfiList />

      <div className="pt-4">
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          &larr; Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
