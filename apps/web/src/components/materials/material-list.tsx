'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { TransactionForm } from '@/components/materials/transaction-form';
import type { Material, MaterialStock, MaterialTransaction } from '@construction/types';

interface MaterialListProps {
  projectId?: string;
}

type Tab = 'materials' | 'stock' | 'transactions';

const TYPE_COLORS: Record<string, string> = {
  in: 'bg-green-100 text-green-700',
  out: 'bg-red-100 text-red-700',
  adjustment: 'bg-blue-100 text-blue-700',
  return: 'bg-purple-100 text-purple-700',
};

export function MaterialList({ projectId }: MaterialListProps) {
  const [tab, setTab] = useState<Tab>('materials');
  const [transactionStockId, setTransactionStockId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: materials = [], isLoading: materialsLoading } = useQuery<Material[]>({
    queryKey: ['materials'],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      const res = await fetch(`/api/v1/materials?${params}`);
      if (!res.ok) throw new Error('Failed to fetch materials');
      return res.json();
    },
  });

  const { data: stocks = [], isLoading: stocksLoading } = useQuery<MaterialStock[]>({
    queryKey: ['material-stocks', projectId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      const res = await fetch(`/api/v1/materials/stock?${params}`);
      if (!res.ok) throw new Error('Failed to fetch stocks');
      return res.json();
    },
    enabled: !!projectId,
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<MaterialTransaction[]>({
    queryKey: ['material-transactions', projectId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      const res = await fetch(`/api/v1/materials/transactions?${params}`);
      if (!res.ok) throw new Error('Failed to fetch transactions');
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/materials/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      addToast('Material deleted', 'success');
    },
    onError: () => addToast('Failed to delete material', 'error'),
  });

  const TABS: { label: string; value: Tab }[] = [
    { label: 'Materials', value: 'materials' },
    { label: 'Stock by Project', value: 'stock' },
    { label: 'Transactions', value: 'transactions' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button key={t.value} variant={tab === t.value ? 'default' : 'outline'} size="sm" onClick={() => setTab(t.value)}>
            {t.label}
          </Button>
        ))}
      </div>

      {tab === 'materials' && (
        materialsLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : materials.length === 0 ? (
          <p className="text-muted-foreground">No materials found.</p>
        ) : (
          <div className="space-y-3">
            {materials.map((mat) => (
              <div key={mat.id} className="rounded-lg border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium">{mat.name}</h4>
                    <div className="mt-1 flex flex-wrap gap-2 text-sm text-muted-foreground">
                      <span>{mat.category}</span>
                      <span>{mat.unit}</span>
                      {mat.unitPrice != null && <span>${mat.unitPrice.toFixed(2)}/unit</span>}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete this material?')) deleteMutation.mutate(mat.id); }}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'stock' && (
        !projectId ? (
          <p className="text-muted-foreground">Select a project to view stock.</p>
        ) : stocksLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : stocks.length === 0 ? (
          <p className="text-muted-foreground">No stock records found.</p>
        ) : (
          <div className="space-y-3">
            {stocks.map((s) => (
              <div key={s.id} className={`rounded-lg border p-4 ${s.minStockLevel != null && s.quantity < s.minStockLevel ? 'border-red-300 bg-red-50' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium">{s.materialId}</h4>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span>Qty: <strong>{s.quantity}</strong></span>
                      {s.minStockLevel != null && <span>Min: {s.minStockLevel}</span>}
                      {s.location && <span>{s.location}</span>}
                      {s.minStockLevel != null && s.quantity < s.minStockLevel && (
                        <span className="text-red-600 font-medium">Low stock!</span>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setTransactionStockId(s.id)}>
                    Add Transaction
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'transactions' && (
        transactionsLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="text-muted-foreground">No transactions found.</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((txn) => (
              <div key={txn.id} className="rounded-lg border p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[txn.type] || 'bg-gray-100 text-gray-700'}`}>
                        {txn.type}
                      </span>
                      <span className="font-medium">{txn.quantity}</span>
                      {txn.unitPrice != null && <span className="text-sm text-muted-foreground">@ ${txn.unitPrice.toFixed(2)}</span>}
                    </div>
                    {txn.reference && <p className="mt-1 text-xs text-muted-foreground">Ref: {txn.reference}</p>}
                    {txn.description && <p className="mt-1 text-sm text-muted-foreground">{txn.description}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(txn.performedAt || txn.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {transactionStockId && (
        <TransactionForm
          stockId={transactionStockId}
          onSave={() => setTransactionStockId(null)}
          onCancel={() => setTransactionStockId(null)}
        />
      )}
    </div>
  );
}
