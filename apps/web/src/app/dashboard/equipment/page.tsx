'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EquipmentList } from '@/components/equipment/equipment-list';
import { EquipmentForm } from '@/components/equipment/equipment-form';

export default function EquipmentPage() {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div className="space-y-6 p-6 lg:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Equipment & Machinery</h2>
          <p className="text-muted-foreground">Manage equipment, maintenance, and usage logs</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>Add Equipment</Button>
      </div>
      <EquipmentList />
      {formOpen && (
        <EquipmentForm
          onSave={() => setFormOpen(false)}
          onCancel={() => setFormOpen(false)}
        />
      )}
      <div>
        <Link href="/dashboard" className="text-sm text-primary hover:underline">&larr; Back to Dashboard</Link>
      </div>
    </div>
  );
}
