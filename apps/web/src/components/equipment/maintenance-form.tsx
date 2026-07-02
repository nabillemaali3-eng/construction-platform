'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { EquipmentMaintenance } from '@construction/types';

interface MaintenanceFormProps {
  equipmentId: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: EquipmentMaintenance;
}

const MAINTENANCE_TYPES = ['routine', 'repair', 'inspection', 'insurance'] as const;

const maintenanceSchema = z.object({
  type: z.enum(MAINTENANCE_TYPES),
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  description: z.string().min(1, 'Description is required'),
  cost: z.coerce.number().min(0).optional(),
  performedBy: z.string().optional(),
  nextDueDate: z.string().optional(),
  notes: z.string().optional(),
});

type MaintenanceFormData = z.infer<typeof maintenanceSchema>;

export function MaintenanceForm({ equipmentId, onSave, onCancel, editItem }: MaintenanceFormProps) {
  const [type, setType] = useState<string>('routine');
  const [scheduledDate, setScheduledDate] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [performedBy, setPerformedBy] = useState('');
  const [nextDueDate, setNextDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setType(editItem.type);
      setScheduledDate(editItem.scheduledDate);
      setDescription(editItem.description);
      setCost(editItem.cost ? String(editItem.cost) : '');
      setPerformedBy(editItem.performedBy || '');
      setNextDueDate(editItem.nextDueDate || '');
      setNotes(editItem.notes || '');
    } else {
      setType('routine');
      setScheduledDate('');
      setDescription('');
      setCost('');
      setPerformedBy('');
      setNextDueDate('');
      setNotes('');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: MaintenanceFormData) => {
      const url = editItem ? `/api/v1/equipment/${equipmentId}/maintenance/${editItem.id}` : `/api/v1/equipment/${equipmentId}/maintenance`;
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          cost: data.cost || undefined,
          nextDueDate: data.nextDueDate || undefined,
          performedBy: data.performedBy || undefined,
          notes: data.notes || undefined,
        }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-maintenance', equipmentId] });
      addToast(editItem ? 'Maintenance updated' : 'Maintenance created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save maintenance record', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = maintenanceSchema.safeParse({ type, scheduledDate, description, cost: cost || undefined, performedBy, nextDueDate: nextDueDate || undefined, notes });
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
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Maintenance' : 'Add Maintenance'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select id="type" value={type} onChange={(e) => setType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {MAINTENANCE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduledDate">Scheduled Date *</Label>
            <Input id="scheduledDate" type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required />
            {errors.scheduledDate && <p className="text-xs text-red-600">{errors.scheduledDate}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Description of maintenance" required />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Cost</Label>
              <Input id="cost" type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="performedBy">Performed By</Label>
              <Input id="performedBy" value={performedBy} onChange={(e) => setPerformedBy(e.target.value)} placeholder="Technician name" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="nextDueDate">Next Due Date</Label>
            <Input id="nextDueDate" type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional notes" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : editItem ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
