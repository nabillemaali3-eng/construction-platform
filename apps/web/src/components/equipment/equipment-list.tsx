'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { EquipmentForm } from './equipment-form';
import { MaintenanceForm } from './maintenance-form';
import { UsageForm } from './usage-form';
import type { Equipment, EquipmentMaintenance, EquipmentUsageLog, EquipmentAssignment } from '@construction/types';

interface EquipmentListProps {
  projectId?: string;
}

const TYPE_FILTERS = ['', 'excavator', 'crane', 'mixer', 'dump_truck', 'generator', 'pump', 'roller', 'other'] as const;
const STATUS_FILTERS = ['', 'available', 'on_site', 'maintenance', 'retired'] as const;

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  on_site: 'bg-blue-100 text-blue-700',
  maintenance: 'bg-orange-100 text-orange-700',
  retired: 'bg-gray-100 text-gray-700',
};

type ExpandedId = string | null;

export function EquipmentList({ projectId }: EquipmentListProps) {
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedId, setExpandedId] = useState<ExpandedId>(null);
  const [editItem, setEditItem] = useState<Equipment | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [maintenanceEquipmentId, setMaintenanceEquipmentId] = useState<string | null>(null);
  const [maintenanceEditItem, setMaintenanceEditItem] = useState<EquipmentMaintenance | undefined>();
  const [usageEquipmentId, setUsageEquipmentId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: items = [], isLoading } = useQuery<Equipment[]>({
    queryKey: ['equipment', projectId, typeFilter, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (projectId) params.set('projectId', projectId);
      if (typeFilter) params.set('type', typeFilter);
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/v1/equipment?${params}`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/v1/equipment/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      addToast('Equipment deleted', 'success');
    },
    onError: () => addToast('Failed to delete equipment', 'error'),
  });

  function handleEdit(item: Equipment) {
    setEditItem(item);
    setFormOpen(true);
  }

  function handleAddMaintenance(equipmentId: string) {
    setMaintenanceEditItem(undefined);
    setMaintenanceEquipmentId(equipmentId);
  }

  function handleEditMaintenance(equipmentId: string, record: EquipmentMaintenance) {
    setMaintenanceEditItem(record);
    setMaintenanceEquipmentId(equipmentId);
  }

  function handleLogUsage(equipmentId: string) {
    setUsageEquipmentId(equipmentId);
  }

  function handleExpand(id: string) {
    setExpandedId(expandedId === id ? null : id);
  }

  function ExpandedDetails({ equipmentId }: { equipmentId: string }) {
    const { data: assignments = [] } = useQuery<EquipmentAssignment[]>({
      queryKey: ['equipment-assignments', equipmentId],
      queryFn: async () => {
        const res = await fetch(`/api/v1/equipment/${equipmentId}/assignments`);
        if (!res.ok) throw new Error();
        return res.json();
      },
    });

    const { data: maintenance = [] } = useQuery<EquipmentMaintenance[]>({
      queryKey: ['equipment-maintenance', equipmentId],
      queryFn: async () => {
        const res = await fetch(`/api/v1/equipment/${equipmentId}/maintenance`);
        if (!res.ok) throw new Error();
        return res.json();
      },
    });

    const { data: usage = [] } = useQuery<EquipmentUsageLog[]>({
      queryKey: ['equipment-usage', equipmentId],
      queryFn: async () => {
        const res = await fetch(`/api/v1/equipment/${equipmentId}/usage`);
        if (!res.ok) throw new Error();
        return res.json();
      },
    });

    const maintDeleteMutation = useMutation({
      mutationFn: async (id: string) => {
        const res = await fetch(`/api/v1/equipment/${equipmentId}/maintenance/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['equipment-maintenance', equipmentId] });
        addToast('Maintenance record deleted', 'success');
      },
      onError: () => addToast('Failed to delete maintenance record', 'error'),
    });

    const usageDeleteMutation = useMutation({
      mutationFn: async (id: string) => {
        const res = await fetch(`/api/v1/equipment/${equipmentId}/usage/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['equipment-usage', equipmentId] });
        addToast('Usage record deleted', 'success');
      },
      onError: () => addToast('Failed to delete usage record', 'error'),
    });

    const upcomingMaint = maintenance.filter((m) => m.status !== 'completed').slice(0, 5);
    const recentUsage = usage.slice(0, 5);

    return (
      <div className="mt-4 space-y-4 border-t pt-4">
        <div>
          <h5 className="text-sm font-medium mb-2">Assignments</h5>
          {assignments.length === 0 ? (
            <p className="text-xs text-muted-foreground">No assignments</p>
          ) : (
            <div className="space-y-1">
              {assignments.map((a) => (
                <div key={a.id} className="text-xs text-muted-foreground">
                  Project {a.projectId} &middot; {new Date(a.startDate).toLocaleDateString()}
                  {a.endDate && ` - ${new Date(a.endDate).toLocaleDateString()}`}
                  {a.operatorId && ` &middot; Operator: ${a.operatorId}`}
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <h5 className="text-sm font-medium">Upcoming Maintenance</h5>
            <Button variant="outline" size="sm" onClick={() => handleAddMaintenance(equipmentId)}>Add</Button>
          </div>
          {upcomingMaint.length === 0 ? (
            <p className="text-xs text-muted-foreground">No upcoming maintenance</p>
          ) : (
            <div className="space-y-1">
              {upcomingMaint.map((m) => (
                <div key={m.id} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {m.type} - {new Date(m.scheduledDate).toLocaleDateString()}
                  </span>
                  <div className="flex gap-1">
                    <button className="text-primary hover:underline" onClick={() => handleEditMaintenance(equipmentId, m)}>Edit</button>
                    <button className="text-red-600 hover:underline" onClick={() => { if (confirm('Delete this maintenance record?')) maintDeleteMutation.mutate(m.id); }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <h5 className="text-sm font-medium">Recent Usage</h5>
            <Button variant="outline" size="sm" onClick={() => handleLogUsage(equipmentId)}>Log Usage</Button>
          </div>
          {recentUsage.length === 0 ? (
            <p className="text-xs text-muted-foreground">No usage logged</p>
          ) : (
            <div className="space-y-1">
              {recentUsage.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {new Date(u.date).toLocaleDateString()} - {u.hours}h{u.fuelUsed ? ` / ${u.fuelUsed}L` : ''}
                  </span>
                  <button className="text-red-600 hover:underline" onClick={() => { if (confirm('Delete this usage record?')) usageDeleteMutation.mutate(u.id); }}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">All Types</option>
          {TYPE_FILTERS.filter(Boolean).map((t) => (
            <option key={t} value={t}>{t.replace('_', ' ')}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">All Statuses</option>
          {STATUS_FILTERS.filter(Boolean).map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : items.length === 0 ? (
        <p className="text-muted-foreground">No equipment found.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-4 cursor-pointer" onClick={() => handleExpand(item.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium truncate">{item.name}</h4>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[item.status] || 'bg-gray-100 text-gray-700'}`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{item.type.replace('_', ' ')}</span>
                    {item.model && <span>Model: {item.model}</span>}
                    {item.serialNo && <span>S/N: {item.serialNo}</span>}
                    {item.plateNo && <span>Plate: {item.plateNo}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleAddMaintenance(item.id)}>Maint</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleLogUsage(item.id)}>Usage</Button>
                  <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete this equipment?')) deleteMutation.mutate(item.id); }}>
                    Delete
                  </Button>
                </div>
              </div>
              {expandedId === item.id && <ExpandedDetails equipmentId={item.id} />}
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <EquipmentForm
          onSave={() => { setFormOpen(false); setEditItem(undefined); }}
          onCancel={() => { setFormOpen(false); setEditItem(undefined); }}
          editItem={editItem}
        />
      )}
      {maintenanceEquipmentId && (
        <MaintenanceForm
          equipmentId={maintenanceEquipmentId}
          onSave={() => { setMaintenanceEquipmentId(null); setMaintenanceEditItem(undefined); }}
          onCancel={() => { setMaintenanceEquipmentId(null); setMaintenanceEditItem(undefined); }}
          editItem={maintenanceEditItem}
        />
      )}
      {usageEquipmentId && (
        <UsageForm
          equipmentId={usageEquipmentId}
          onSave={() => setUsageEquipmentId(null)}
          onCancel={() => setUsageEquipmentId(null)}
        />
      )}
    </div>
  );
}
