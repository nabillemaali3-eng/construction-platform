'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { PhotoCapture } from '@/components/media/photo-capture';
import { MediaGallery } from '@/components/media/media-gallery';
import type { PunchItem, PunchItemSeverity } from '@construction/types';

interface PunchItemFormProps {
  projectId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: PunchItem;
}

const punchSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  severity: z.enum(['critical', 'major', 'minor']),
  location: z.string().optional(),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
  notes: z.string().optional(),
});

type PunchFormData = z.infer<typeof punchSchema>;

export function PunchItemForm({ projectId, open, onOpenChange, editItem }: PunchItemFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<PunchItemSeverity>('major');
  const [location, setLocation] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [notes, setNotes] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [photoRefresh, setPhotoRefresh] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (open) {
      if (editItem) {
        setTitle(editItem.title);
        setDescription(editItem.description || '');
        setSeverity(editItem.severity);
        setLocation(editItem.location || '');
        setDueDate(editItem.dueDate || '');
        setAssignedTo(editItem.assignedTo || '');
        setNotes(editItem.notes || '');
      } else {
        setTitle('');
        setDescription('');
        setSeverity('major');
        setLocation('');
        setDueDate('');
        setAssignedTo('');
        setNotes('');
      }
      setCreatedId(null);
      setErrors({});
    }
  }, [open, editItem]);

  const mutation = useMutation({
    mutationFn: async (data: PunchFormData) => {
      const url = editItem ? `/api/v1/punch-items/${editItem.id}` : '/api/v1/punch-items';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          projectId: projectId || undefined,
          dueDate: data.dueDate || undefined,
          assignedTo: data.assignedTo || undefined,
          description: data.description || undefined,
          location: data.location || undefined,
          notes: data.notes || undefined,
        }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['punch-items'] });
      addToast(editItem ? 'Punch item updated' : 'Punch item created', 'success');
      if (!editItem) setCreatedId(variables.title);
      else onOpenChange(false);
    },
    onError: () => addToast('Failed to save punch item', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = punchSchema.safeParse({ title, description, severity, location, dueDate, assignedTo, notes });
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

  const itemId = editItem?.id ?? createdId;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => onOpenChange(false)}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Punch Item' : 'Add Punch Item'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Crack in foundation wall" required />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional description" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="severity">Severity</Label>
            <select id="severity" value={severity} onChange={(e) => setSeverity(e.target.value as PunchItemSeverity)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Floor 2, Room 204" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="assignedTo">Assigned To</Label>
            <Input id="assignedTo" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="User ID or name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional notes" />
          </div>
          {!editItem && !createdId ? null : (
            <>
              <Separator className="my-4" />
              <div className="space-y-3">
                <Label>Photos</Label>
                <PhotoCapture
                  punchItemId={itemId ?? ''}
                  onPhotoCaptured={() => setPhotoRefresh((n) => n + 1)}
                />
                <MediaGallery punchItemId={itemId ?? ''} refreshKey={photoRefresh} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : editItem ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
