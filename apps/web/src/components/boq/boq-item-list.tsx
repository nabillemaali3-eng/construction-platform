'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { BoqVariationForm } from './boq-variation-form';
import type { BoqItem, BoqSection, BoqVariation } from '@construction/types';

interface BoqItemListProps {
  projectId: string;
}

interface ItemWithSection extends BoqItem {
  section: BoqSection;
  variations: BoqVariation[];
}

export function BoqItemList({ projectId }: BoqItemListProps) {
  const [variationItemId, setVariationItemId] = useState<string | null>(null);
  const [viewVariations, setViewVariations] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery<ItemWithSection[]>({
    queryKey: ['boq-items', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/boq/items?projectId=${projectId}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      return json.data;
    },
  });

  const grouped: Record<string, ItemWithSection[]> = {};
  for (const item of items) {
    const key = item.section?.name || 'Uncategorized';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(item);
  }

  const projectGrandTotal = items.reduce((sum, i) => sum + i.total, 0);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading BOQ items...</p>;
  }

  if (items.length === 0) {
    return <p className="text-muted-foreground">No BOQ items found for this project.</p>;
  }

  return (
    <div className="space-y-8">
      {Object.entries(grouped).map(([sectionName, sectionItems]) => {
        const sectionTotal = sectionItems.reduce((sum, i) => sum + i.total, 0);
        return (
          <div key={sectionName}>
            <h3 className="text-lg font-semibold mb-2">{sectionName}</h3>
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-3 py-2 text-left font-medium">Code</th>
                    <th className="px-3 py-2 text-left font-medium">Description</th>
                    <th className="px-3 py-2 text-left font-medium">Unit</th>
                    <th className="px-3 py-2 text-right font-medium">Qty</th>
                    <th className="px-3 py-2 text-right font-medium">Rate</th>
                    <th className="px-3 py-2 text-right font-medium">Total</th>
                    <th className="px-3 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionItems.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{item.code}</td>
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2">{item.unit}</td>
                      <td className="px-3 py-2 text-right">{item.quantity}</td>
                      <td className="px-3 py-2 text-right">{item.unitRate.toFixed(3)}</td>
                      <td className="px-3 py-2 text-right font-medium">{item.total.toFixed(3)}</td>
                      <td className="px-3 py-2 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setViewVariations(viewVariations === item.id ? null : item.id)}>
                            {viewVariations === item.id ? 'Hide' : 'Variations'}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setVariationItemId(item.id)}>
                            + Variation
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t bg-muted/30 font-medium">
                    <td colSpan={5} className="px-3 py-2 text-right">Section Total</td>
                    <td className="px-3 py-2 text-right">{sectionTotal.toFixed(3)}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            {viewVariations && <VariationsPanel boqItemId={viewVariations} />}
          </div>
        );
      })}

      <div className="rounded-md border bg-primary/5 px-4 py-3">
        <div className="flex justify-between text-lg font-semibold">
          <span>Project Grand Total</span>
          <span>{projectGrandTotal.toFixed(3)}</span>
        </div>
      </div>

      {variationItemId && (
        <BoqVariationForm
          boqItemId={variationItemId}
          onSave={() => setVariationItemId(null)}
          onCancel={() => setVariationItemId(null)}
        />
      )}
    </div>
  );
}

function VariationsPanel({ boqItemId }: { boqItemId: string }) {
  const { data: variations = [], isLoading } = useQuery<BoqVariation[]>({
    queryKey: ['boq-variations', boqItemId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/boq/items/${boqItemId}/variations`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      return json.data;
    },
  });

  if (isLoading) return <p className="text-xs text-muted-foreground pl-3">Loading variations...</p>;
  if (variations.length === 0) return <p className="text-xs text-muted-foreground pl-3">No variations.</p>;

  return (
    <div className="ml-4 mt-2 space-y-1">
      {variations.map((v) => (
        <div key={v.id} className="rounded border bg-muted/20 px-3 py-1.5 text-xs">
          <p className="font-medium">Variation #{v.variationNumber}: {v.description}</p>
          <p className="text-muted-foreground">
            &Delta;Qty: {v.deltaQuantity >= 0 ? '+' : ''}{v.deltaQuantity} | &Delta;Rate: {v.deltaUnitRate >= 0 ? '+' : ''}{v.deltaUnitRate}
            {v.reason && <span> &mdash; {v.reason}</span>}
            <span className={`ml-2 inline-flex items-center rounded-full px-1.5 py-0.5 font-medium ${v.status === 'approved' ? 'bg-green-100 text-green-700' : v.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{v.status}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
