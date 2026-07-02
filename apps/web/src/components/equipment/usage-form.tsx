'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface UsageFormProps {
  equipmentId: string;
  onSave: () => void;
  onCancel: () => void;
}

const usageSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  hours: z.coerce.number().min(0, 'Hours must be 0 or more'),
  fuelUsed: z.coerce.number().min(0).optional(),
  meterReading: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});

type UsageFormData = z.infer<typeof usageSchema>;

export function UsageForm({ equipmentId, onSave, onCancel }: UsageFormProps) {
  const [date, setDate] = useState('');
  const [hours, setHours] = useState('');
  const [fuelUsed, setFuelUsed] = useState('');
  const [meterReading, setMeterReading] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const mutation = useMutation({
    mutationFn: async (data: UsageFormData) => {
      const res = await fetch(`/api/v1/equipment/${equipmentId}/usage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          fuelUsed: data.fuelUsed || undefined,
          meterReading: data.meterReading || undefined,
          notes: data.notes || undefined,
        }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-usage', equipmentId] });
      addToast('Usage logged', 'success');
      onSave();
    },
    onError: () => addToast('Failed to log usage', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = usageSchema.safeParse({ date, hours: hours || undefined, fuelUsed: fuelUsed || undefined, meterReading: meterReading || undefined, notes });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    mutation.mutate(result.data);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Log Usage</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            {errors.date && <p className="text-xs text-red-600">{errors.date}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="hours">Hours *</Label>
            <Input id="hours" type="number" min="0" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="e.g. 8" required />
            {errors.hours && <p className="text-xs text-red-600">{errors.hours}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuelUsed">Fuel Used</Label>
              <Input id="fuelUsed" type="number" min="0" step="0.1" value={fuelUsed} onChange={(e) => setFuelUsed(e.target.value)} placeholder="e.g. 50" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="meterReading">Meter Reading</Label>
              <Input id="meterReading" type="number" min="0" step="0.1" value={meterReading} onChange={(e) => setMeterReading(e.target.value)} placeholder="e.g. 12345" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional notes" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Log Usage'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
