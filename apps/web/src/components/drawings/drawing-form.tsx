'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { Drawing } from '@construction/types';

const DISCIPLINES = [
  { value: 'architectural', label: 'Architectural' },
  { value: 'structural', label: 'Structural' },
  { value: 'civil', label: 'Civil' },
  { value: 'mechanical', label: 'Mechanical' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'other', label: 'Other' },
] as const;

const STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'issued_for_construction', label: 'Issued for Construction' },
  { value: 'revised', label: 'Revised' },
  { value: 'superseded', label: 'Superseded' },
  { value: 'approved', label: 'Approved' },
] as const;

const drawingSchema = z.object({
  discipline: z.string().min(1, 'Discipline is required'),
  number: z.string().min(1, 'Drawing number is required'),
  title: z.string().min(1, 'Title is required'),
  status: z.string().min(1, 'Status is required'),
});

type DrawingFormData = z.infer<typeof drawingSchema>;

interface DrawingFormProps {
  projectId: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: Drawing;
}

export function DrawingForm({ projectId, onSave, onCancel, editItem }: DrawingFormProps) {
  const [discipline, setDiscipline] = useState('');
  const [number, setNumber] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('draft');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setDiscipline(editItem.discipline);
      setNumber(editItem.number);
      setTitle(editItem.title);
      setStatus(editItem.status);
    } else {
      setDiscipline('');
      setNumber('');
      setTitle('');
      setStatus('draft');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: DrawingFormData) => {
      const url = editItem ? `/api/v1/drawings/${editItem.id}` : '/api/v1/drawings';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, projectId }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drawings'] });
      addToast(editItem ? 'Drawing updated' : 'Drawing created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save drawing', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = drawingSchema.safeParse({ discipline, number, title, status });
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
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Drawing' : 'Add Drawing'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="discipline">Discipline *</Label>
            <select id="discipline" value={discipline} onChange={(e) => setDiscipline(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="">Select discipline</option>
              {DISCIPLINES.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            {errors.discipline && <p className="text-xs text-red-600">{errors.discipline}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="number">Drawing Number *</Label>
            <Input id="number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. A-101" required />
            {errors.number && <p className="text-xs text-red-600">{errors.number}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Floor Plan Level 1" required />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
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
