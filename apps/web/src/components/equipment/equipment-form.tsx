'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { Equipment } from '@construction/types';

interface EquipmentFormProps {
  onSave: () => void;
  onCancel: () => void;
  editItem?: Equipment;
}

const EQUIPMENT_TYPES = ['excavator', 'crane', 'mixer', 'dump_truck', 'generator', 'pump', 'roller', 'other'] as const;
const FUEL_TYPES = ['diesel', 'petrol', 'electric', 'hybrid'] as const;

const equipmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(EQUIPMENT_TYPES),
  model: z.string().optional(),
  serialNo: z.string().optional(),
  plateNo: z.string().optional(),
  year: z.coerce.number().int().min(1900).max(2100).optional(),
  fuelType: z.enum(FUEL_TYPES).optional(),
  capacity: z.string().optional(),
  notes: z.string().optional(),
});

type EquipmentFormData = z.infer<typeof equipmentSchema>;

export function EquipmentForm({ onSave, onCancel, editItem }: EquipmentFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<string>('excavator');
  const [model, setModel] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [plateNo, setPlateNo] = useState('');
  const [year, setYear] = useState('');
  const [fuelType, setFuelType] = useState<string>('diesel');
  const [capacity, setCapacity] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setName(editItem.name);
      setType(editItem.type);
      setModel(editItem.model || '');
      setSerialNo(editItem.serialNo || '');
      setPlateNo(editItem.plateNo || '');
      setYear(editItem.year ? String(editItem.year) : '');
      setFuelType(editItem.fuelType || 'diesel');
      setCapacity(editItem.capacity || '');
      setNotes(editItem.notes || '');
    } else {
      setName('');
      setType('excavator');
      setModel('');
      setSerialNo('');
      setPlateNo('');
      setYear('');
      setFuelType('diesel');
      setCapacity('');
      setNotes('');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: EquipmentFormData) => {
      const url = editItem ? `/api/v1/equipment/${editItem.id}` : '/api/v1/equipment';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, year: data.year || undefined }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      addToast(editItem ? 'Equipment updated' : 'Equipment created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save equipment', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = equipmentSchema.safeParse({ name, type, model, serialNo, plateNo, year: year || undefined, fuelType, capacity, notes });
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
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Equipment' : 'Add Equipment'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. CAT Excavator 320" required />
            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select id="type" value={type} onChange={(e) => setType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {EQUIPMENT_TYPES.map((t) => (
                <option key={t} value={t}>{t.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input id="model" value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. 320D" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="serialNo">Serial No.</Label>
              <Input id="serialNo" value={serialNo} onChange={(e) => setSerialNo(e.target.value)} placeholder="e.g. CAT-12345" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="plateNo">Plate No.</Label>
              <Input id="plateNo" value={plateNo} onChange={(e) => setPlateNo(e.target.value)} placeholder="e.g. ABC-1234" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input id="year" type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="e.g. 2023" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuelType">Fuel Type</Label>
              <select id="fuelType" value={fuelType} onChange={(e) => setFuelType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input id="capacity" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="e.g. 20 tons" />
            </div>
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
