'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PunchItemList } from '@/components/punch-items/punch-item-list';
import { PunchItemForm } from '@/components/punch-items/punch-item-form';

export default function PunchItemsPage() {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Punch List / Defects</h2>
          <p className="text-muted-foreground">Track and manage punch items and defects</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>Add Punch Item</Button>
      </div>
      <PunchItemList />
      <PunchItemForm open={formOpen} onOpenChange={setFormOpen} />
      <div>
        <Link href="/dashboard" className="text-sm text-primary hover:underline">&larr; Back to Dashboard</Link>
      </div>
    </div>
  );
}
