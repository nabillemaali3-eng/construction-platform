'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface BoqVariationFormProps {
  boqItemId: string;
  onSave: () => void;
  onCancel: () => void;
}

export function BoqVariationForm({ boqItemId, onSave, onCancel }: BoqVariationFormProps) {
  const [description, setDescription] = useState('');
  const [deltaQuantity, setDeltaQuantity] = useState('0');
  const [deltaUnitRate, setDeltaUnitRate] = useState('0');
  const [reason, setReason] = useState('');
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/v1/boq/items/${boqItemId}/variations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          deltaQuantity: parseFloat(deltaQuantity) || 0,
          deltaUnitRate: parseFloat(deltaUnitRate) || 0,
          reason: reason || undefined,
        }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boq-variations'] });
      queryClient.invalidateQueries({ queryKey: ['boq-items'] });
      addToast('Variation created', 'success');
      onSave();
    },
    onError: () => addToast('Failed to create variation', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description) {
      addToast('Description is required', 'error');
      return;
    }
    mutation.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Add Variation</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vardesc">Description *</Label>
            <textarea id="vardesc" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Describe the variation" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dqty">Delta Quantity (+/-)</Label>
              <input id="dqty" type="number" step="0.001" value={deltaQuantity} onChange={(e) => setDeltaQuantity(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="drate">Delta Unit Rate (+/-)</Label>
              <input id="drate" type="number" step="0.001" value={deltaUnitRate} onChange={(e) => setDeltaUnitRate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Reason for variation" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Create Variation'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
