'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface TransactionFormProps {
  stockId: string;
  onSave: () => void;
  onCancel: () => void;
}

const transactionSchema = z.object({
  type: z.enum(['in', 'out', 'adjustment', 'return']),
  quantity: z.number(),
  unitPrice: z.number().nonnegative().optional(),
  reference: z.string().optional(),
  description: z.string().optional(),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

const TYPES = ['in', 'out', 'adjustment', 'return'] as const;

export function TransactionForm({ stockId, onSave, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<string>('in');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [reference, setReference] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const mutation = useMutation({
    mutationFn: async (data: TransactionFormData) => {
      const res = await fetch(`/api/v1/materials/stock/${stockId}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      queryClient.invalidateQueries({ queryKey: ['material-stocks'] });
      queryClient.invalidateQueries({ queryKey: ['material-transactions'] });
      addToast('Transaction recorded', 'success');
      onSave();
    },
    onError: () => addToast('Failed to record transaction', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = transactionSchema.safeParse({
      type,
      quantity: Number(quantity),
      unitPrice: unitPrice ? Number(unitPrice) : undefined,
      reference: reference || undefined,
      description: description || undefined,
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
        <h3 className="text-lg font-semibold mb-4">Add Transaction</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type *</Label>
            <select id="type" value={type} onChange={(e) => setType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
              {TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            {errors.type && <p className="text-xs text-red-600">{errors.type}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity *</Label>
            <Input id="quantity" type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="e.g. 50" required />
            {errors.quantity && <p className="text-xs text-red-600">{errors.quantity}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="unitPrice">Unit Price (optional)</Label>
            <Input id="unitPrice" type="number" step="0.01" min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} placeholder="0.00" />
            {errors.unitPrice && <p className="text-xs text-red-600">{errors.unitPrice}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reference">Reference (optional)</Label>
            <Input id="reference" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. PO-12345" />
            {errors.reference && <p className="text-xs text-red-600">{errors.reference}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional description" />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Record'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
