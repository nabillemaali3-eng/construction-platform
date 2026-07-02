'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { PourForm } from './pour-form';
import { TestSampleForm } from './test-sample-form';
import type { ConcretePour, ConcreteTestSample } from '@construction/types';

interface PourListProps {
  projectId?: string;
}

export function PourList({ projectId }: PourListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editPour, setEditPour] = useState<ConcretePour | undefined>(undefined);
  const [sampleFormPourId, setSampleFormPourId] = useState<string | null>(null);
  const [editSample, setEditSample] = useState<ConcreteTestSample | undefined>(undefined);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: pours = [], isLoading } = useQuery<ConcretePour[]>({
    queryKey: ['concrete-pours', projectId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      const res = await fetch(`/api/v1/concrete-pours?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
    enabled: !!projectId,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/concrete-pours/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concrete-pours'] });
      addToast('Pour deleted', 'success');
    },
    onError: () => addToast('Failed to delete pour', 'error'),
  });

  const deleteSampleMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/concrete-samples/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concrete-samples'] });
      addToast('Sample deleted', 'success');
    },
    onError: () => addToast('Failed to delete sample', 'error'),
  });

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;
  if (pours.length === 0) return <p className="text-muted-foreground">No concrete pours recorded yet.</p>;

  return (
    <div className="space-y-3">
      {pours.map((pour) => (
        <PourCard
          key={pour.id}
          pour={pour}
          expanded={expandedId === pour.id}
          onToggle={() => setExpandedId(expandedId === pour.id ? null : pour.id)}
          onEdit={() => { setEditPour(pour); setFormOpen(true); }}
          onDelete={() => { if (confirm('Delete this pour?')) deleteMutation.mutate(pour.id); }}
          onAddSample={() => { setSampleFormPourId(pour.id); setEditSample(undefined); }}
          onEditSample={(sample) => { setSampleFormPourId(pour.id); setEditSample(sample); }}
          onDeleteSample={(id) => { if (confirm('Delete this sample?')) deleteSampleMutation.mutate(id); }}
        />
      ))}

      {formOpen && (
        <PourForm
          projectId={projectId!}
          editItem={editPour}
          onSave={() => { setFormOpen(false); setEditPour(undefined); }}
          onCancel={() => { setFormOpen(false); setEditPour(undefined); }}
        />
      )}

      {sampleFormPourId && (
        <TestSampleForm
          pourId={sampleFormPourId}
          editItem={editSample}
          onSave={() => { setSampleFormPourId(null); setEditSample(undefined); }}
          onCancel={() => { setSampleFormPourId(null); setEditSample(undefined); }}
        />
      )}
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function PourCard({
  pour, expanded, onToggle, onEdit, onDelete, onAddSample, onEditSample, onDeleteSample,
}: {
  pour: ConcretePour;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddSample: () => void;
  onEditSample: (sample: ConcreteTestSample) => void;
  onDeleteSample: (id: string) => void;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between gap-4 cursor-pointer" onClick={onToggle}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium">{new Date(pour.date).toLocaleDateString()}</h4>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[pour.status] || 'bg-gray-100 text-gray-700'}`}>
              {pour.status.replace('_', ' ')}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>Grade: {pour.grade}</span>
            <span>Volume: {pour.volume} m³</span>
            <span>Supplier: {pour.supplier}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onEdit(); }}>Edit</Button>
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(); }}>Delete</Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t pt-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div><span className="text-muted-foreground">Start:</span> {pour.startTime}</div>
            <div><span className="text-muted-foreground">End:</span> {pour.endTime || '-'}</div>
            <div><span className="text-muted-foreground">Slump:</span> {pour.slump !== null && pour.slump !== undefined ? `${pour.slump} mm` : '-'}</div>
            <div><span className="text-muted-foreground">Concrete Temp:</span> {pour.concreteTemp !== null && pour.concreteTemp !== undefined ? `${pour.concreteTemp} °C` : '-'}</div>
            <div><span className="text-muted-foreground">Air Temp:</span> {pour.airTemp !== null && pour.airTemp !== undefined ? `${pour.airTemp} °C` : '-'}</div>
            <div><span className="text-muted-foreground">Location:</span> {pour.location || '-'}</div>
            <div><span className="text-muted-foreground">Trucks:</span> {pour.truckCount ?? '-'}</div>
            <div><span className="text-muted-foreground">Pump:</span> {pour.pumpUsed ? 'Yes' : 'No'}</div>
            {pour.workability && <div><span className="text-muted-foreground">Workability:</span> {pour.workability}</div>}
          </div>
          {pour.notes && <p className="text-sm text-muted-foreground">{pour.notes}</p>}

          <TestSamplesSection
            pourId={pour.id}
            onAddSample={onAddSample}
            onEditSample={onEditSample}
            onDeleteSample={onDeleteSample}
          />
        </div>
      )}
    </div>
  );
}

function TestSamplesSection({
  pourId, onAddSample, onEditSample, onDeleteSample,
}: {
  pourId: string;
  onAddSample: () => void;
  onEditSample: (sample: ConcreteTestSample) => void;
  onDeleteSample: (id: string) => void;
}) {
  const { data: samples = [], isLoading } = useQuery<ConcreteTestSample[]>({
    queryKey: ['concrete-samples', pourId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/concrete-samples?pourId=${pourId}`);
      if (!res.ok) throw new Error();
      return res.json();
    },
  });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h5 className="font-medium text-sm">Test Samples</h5>
        <Button variant="outline" size="sm" onClick={onAddSample}>Add Sample</Button>
      </div>
      {isLoading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : samples.length === 0 ? (
        <p className="text-xs text-muted-foreground">No samples recorded.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="pb-2 pr-3 font-medium">Sample #</th>
                <th className="pb-2 pr-3 font-medium">Age (days)</th>
                <th className="pb-2 pr-3 font-medium">Result (MPa)</th>
                <th className="pb-2 pr-3 font-medium">Status</th>
                <th className="pb-2 pr-3 font-medium">Lab</th>
                <th className="pb-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {samples.map((sample) => (
                <tr key={sample.id} className="border-b last:border-0">
                  <td className="py-2 pr-3">{sample.sampleNumber}</td>
                  <td className="py-2 pr-3">{sample.testAgeDays}</td>
                  <td className="py-2 pr-3">{sample.result !== null && sample.result !== undefined ? sample.result : '-'}</td>
                  <td className="py-2 pr-3">
                    {sample.passed === true ? (
                      <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">Passed</span>
                    ) : sample.passed === false ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Failed</span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">Pending</span>
                    )}
                  </td>
                  <td className="py-2 pr-3">{sample.laboratory || '-'}</td>
                  <td className="py-2">
                    <div className="flex gap-1">
                      <button className="text-xs text-primary hover:underline" onClick={() => onEditSample(sample)}>Edit</button>
                      <button className="text-xs text-destructive hover:underline" onClick={() => onDeleteSample(sample.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
