'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { BoqItem, BoqSection } from '@construction/types';

interface BoqItemFormProps {
  projectId: string;
  sectionId?: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: BoqItem;
}

const UNITS = ['m\u00B3', 'kg', 'ton', 'unit', 'lm', 'day', 'm\u00B2'];

export function BoqItemForm({ projectId, sectionId, onSave, onCancel, editItem }: BoqItemFormProps) {
  const [formSectionId, setFormSectionId] = useState(sectionId || '');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('unit');
  const [quantity, setQuantity] = useState('0');
  const [unitRate, setUnitRate] = useState('0');
  const [taskId, setTaskId] = useState('');
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: sections = [] } = useQuery<BoqSection[]>({
    queryKey: ['boq-sections'],
    queryFn: async () => {
      const res = await fetch('/api/v1/boq/sections');
      if (!res.ok) throw new Error('Failed to fetch sections');
      const json = await res.json();
      return json.data;
    },
  });

  const { data: tasks = [] } = useQuery<any[]>({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/tasks?projectId=${projectId}`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      return res.json();
    },
    enabled: !!projectId,
  });

  useEffect(() => {
    if (editItem) {
      setFormSectionId(editItem.sectionId);
      setCode(editItem.code);
      setDescription(editItem.description);
      setUnit(editItem.unit);
      setQuantity(String(editItem.quantity));
      setUnitRate(String(editItem.unitRate));
      setTaskId(editItem.taskId || '');
    } else {
      setFormSectionId(sectionId || '');
      setCode('');
      setDescription('');
      setUnit('unit');
      setQuantity('0');
      setUnitRate('0');
      setTaskId('');
    }
  }, [editItem, sectionId]);

  const total = (parseFloat(quantity) || 0) * (parseFloat(unitRate) || 0);

  const mutation = useMutation({
    mutationFn: async () => {
      const body = {
        projectId,
        sectionId: formSectionId,
        code,
        description,
        unit,
        quantity: parseFloat(quantity) || 0,
        unitRate: parseFloat(unitRate) || 0,
        ...(taskId ? { taskId } : {}),
      };
      if (editItem) {
        const res = await fetch(`/api/v1/boq/items/${editItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
      } else {
        const res = await fetch('/api/v1/boq/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boq-items'] });
      addToast(editItem ? 'BOQ item updated' : 'BOQ item created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save BOQ item', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formSectionId || !code || !description) {
      addToast('Section, code, and description are required', 'error');
      return;
    }
    mutation.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit BOQ Item' : 'Add BOQ Item'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sectionId">Section *</Label>
            <select id="sectionId" value={formSectionId} onChange={(e) => setFormSectionId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" required>
              <option value="">Select a section</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Code *</Label>
            <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. 01.01.001" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Description *</Label>
            <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Item description" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <select id="unit" value={unit} onChange={(e) => setUnit(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {UNITS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="qty">Quantity</Label>
              <Input id="qty" type="number" step="0.001" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rate">Unit Rate</Label>
              <Input id="rate" type="number" step="0.001" value={unitRate} onChange={(e) => setUnitRate(e.target.value)} />
            </div>
          </div>
          <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
            Total: <span className="font-semibold">{total.toFixed(3)}</span>
          </div>
          <div className="space-y-2">
            <Label htmlFor="taskId">Task (optional)</Label>
            <select id="taskId" value={taskId} onChange={(e) => setTaskId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="">No task</option>
              {tasks.map((t: any) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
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
