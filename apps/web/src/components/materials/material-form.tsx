'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { Material } from '@construction/types';

interface MaterialFormProps {
  onSave: () => void;
  onCancel: () => void;
  editItem?: Material;
}

const materialSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  category: z.enum(['aggregates', 'steel', 'cement', 'finishing', 'timber', 'plumbing', 'electrical', 'other']),
  unit: z.enum(['m³', 'kg', 'ton', 'unit', 'lm', 'm²', 'day']),
  unitPrice: z.number().nonnegative().optional(),
});

type MaterialFormData = z.infer<typeof materialSchema>;

const CATEGORIES = ['aggregates', 'steel', 'cement', 'finishing', 'timber', 'plumbing', 'electrical', 'other'] as const;
const UNITS = ['m³', 'kg', 'ton', 'unit', 'lm', 'm²', 'day'] as const;

export function MaterialForm({ onSave, onCancel, editItem }: MaterialFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('aggregates');
  const [unit, setUnit] = useState<string>('unit');
  const [unitPrice, setUnitPrice] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setName(editItem.name);
      setCategory(editItem.category || 'aggregates');
      setUnit(editItem.unit);
      setUnitPrice(editItem.unitPrice != null ? String(editItem.unitPrice) : '');
    } else {
      setName('');
      setCategory('aggregates');
      setUnit('unit');
      setUnitPrice('');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: MaterialFormData) => {
      const url = editItem ? `/api/v1/materials/${editItem.id}` : '/api/v1/materials';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      addToast(editItem ? 'Material updated' : 'Material created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save material', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = materialSchema.safeParse({
      name,
      category,
      unit,
      unitPrice: unitPrice ? Number(unitPrice) : undefined,
    });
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
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Material' : 'Add Material'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Portland Cement" required />
            {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            {errors.category && <p className="text-xs text-red-600">{errors.category}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit *</Label>
            <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            {errors.unit && <p className="text-xs text-red-600">{errors.unit}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="unitPrice">Unit Price</Label>
            <Input id="unitPrice" type="number" step="0.01" min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="0.00" />
            {errors.unitPrice && <p className="text-xs text-red-600">{errors.unitPrice}</p>}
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
