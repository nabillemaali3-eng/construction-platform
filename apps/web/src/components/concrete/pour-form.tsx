'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { PhotoCapture } from '@/components/media/photo-capture';
import { MediaGallery } from '@/components/media/media-gallery';
import type { ConcretePour } from '@construction/types';

interface PourFormProps {
  projectId: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: ConcretePour;
}

const GRADES = ['C20/25', 'C25/30', 'C30/37', 'C35/45', 'C40/50', 'C50/60'] as const;
const WORKABILITY = ['S1', 'S2', 'S3', 'S4'] as const;

const pourSchema = z.object({
  siteId: z.string().min(1, 'Site is required'),
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().optional(),
  volume: z.coerce.number().positive('Volume must be positive'),
  grade: z.enum(GRADES),
  slump: z.coerce.number().optional(),
  concreteTemp: z.coerce.number().optional(),
  airTemp: z.coerce.number().optional(),
  supplier: z.string().min(1, 'Supplier is required'),
  truckCount: z.coerce.number().optional(),
  pumpUsed: z.boolean(),
  location: z.string().optional(),
  workability: z.enum(WORKABILITY).optional(),
  notes: z.string().optional(),
});

type PourFormData = z.infer<typeof pourSchema>;

export function PourForm({ projectId, onSave, onCancel, editItem }: PourFormProps) {
  const [siteId, setSiteId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [volume, setVolume] = useState('');
  const [grade, setGrade] = useState<string>('C25/30');
  const [slump, setSlump] = useState('');
  const [concreteTemp, setConcreteTemp] = useState('');
  const [airTemp, setAirTemp] = useState('');
  const [supplier, setSupplier] = useState('');
  const [truckCount, setTruckCount] = useState('');
  const [pumpUsed, setPumpUsed] = useState(false);
  const [location, setLocation] = useState('');
  const [workability, setWorkability] = useState<string>('S2');
  const [notes, setNotes] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [photoRefresh, setPhotoRefresh] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setSiteId(editItem.siteId || '');
      setDate(editItem.date);
      setStartTime(editItem.startTime);
      setEndTime(editItem.endTime || '');
      setVolume(String(editItem.volume));
      setGrade(editItem.grade);
      setSlump(editItem.slump !== null && editItem.slump !== undefined ? String(editItem.slump) : '');
      setConcreteTemp(editItem.concreteTemp !== null && editItem.concreteTemp !== undefined ? String(editItem.concreteTemp) : '');
      setAirTemp(editItem.airTemp !== null && editItem.airTemp !== undefined ? String(editItem.airTemp) : '');
      setSupplier(editItem.supplier);
      setTruckCount(editItem.truckCount !== null && editItem.truckCount !== undefined ? String(editItem.truckCount) : '');
      setPumpUsed(editItem.pumpUsed);
      setLocation(editItem.location || '');
      setWorkability(editItem.workability || 'S2');
      setNotes(editItem.notes || '');
    } else {
      setSiteId('');
      setDate('');
      setStartTime('');
      setEndTime('');
      setVolume('');
      setGrade('C25/30');
      setSlump('');
      setConcreteTemp('');
      setAirTemp('');
      setSupplier('');
      setTruckCount('');
      setPumpUsed(false);
      setLocation('');
      setWorkability('S2');
      setNotes('');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: PourFormData) => {
      const url = editItem ? `/api/v1/concrete-pours/${editItem.id}` : '/api/v1/concrete-pours';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, projectId }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concrete-pours'] });
      addToast(editItem ? 'Pour updated' : 'Pour recorded', 'success');
      if (!editItem) setCreatedId('saved');
      else onSave();
    },
    onError: () => addToast('Failed to save pour', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = pourSchema.safeParse({
      siteId,
      date,
      startTime,
      endTime: endTime || undefined,
      volume: volume ? parseFloat(volume) : undefined,
      grade,
      slump: slump ? parseFloat(slump) : undefined,
      concreteTemp: concreteTemp ? parseFloat(concreteTemp) : undefined,
      airTemp: airTemp ? parseFloat(airTemp) : undefined,
      supplier,
      truckCount: truckCount ? parseInt(truckCount) : undefined,
      pumpUsed,
      location: location || undefined,
      workability: workability || undefined,
      notes: notes || undefined,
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
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Concrete Pour' : 'Record Concrete Pour'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="siteId">Site *</Label>
              <SiteSelect projectId={projectId} value={siteId} onChange={setSiteId} />
              {errors.siteId && <p className="text-xs text-red-600">{errors.siteId}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Supplier *</Label>
              <Input id="supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Supplier name" required />
              {errors.supplier && <p className="text-xs text-red-600">{errors.supplier}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              {errors.date && <p className="text-xs text-red-600">{errors.date}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time *</Label>
              <Input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
              {errors.startTime && <p className="text-xs text-red-600">{errors.startTime}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="volume">Volume (m³) *</Label>
              <Input id="volume" type="number" step="0.1" min="0" value={volume} onChange={(e) => setVolume(e.target.value)} required />
              {errors.volume && <p className="text-xs text-red-600">{errors.volume}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <select id="grade" value={grade} onChange={(e) => setGrade(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
                {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="workability">Workability</Label>
              <select id="workability" value={workability} onChange={(e) => setWorkability(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
                {WORKABILITY.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="slump">Slump (mm)</Label>
              <Input id="slump" type="number" step="5" min="0" value={slump} onChange={(e) => setSlump(e.target.value)} placeholder="e.g. 100" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="concreteTemp">Concrete Temp (°C)</Label>
              <Input id="concreteTemp" type="number" step="0.1" value={concreteTemp} onChange={(e) => setConcreteTemp(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="airTemp">Air Temp (°C)</Label>
              <Input id="airTemp" type="number" step="0.1" value={airTemp} onChange={(e) => setAirTemp(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="truckCount">Truck Count</Label>
              <Input id="truckCount" type="number" min="0" value={truckCount} onChange={(e) => setTruckCount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Foundation slab A" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input id="pumpUsed" type="checkbox" checked={pumpUsed} onChange={(e) => setPumpUsed(e.target.checked)}
              className="h-4 w-4 rounded border-input" />
            <Label htmlFor="pumpUsed">Pump Used</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional notes" />
          </div>

          {(editItem || createdId) && (
            <>
              <Separator className="my-4" />
              <div className="space-y-3">
                <Label>Photos</Label>
                <PhotoCapture
                  concretePourId={editItem?.id ?? ''}
                  onPhotoCaptured={() => setPhotoRefresh((n) => n + 1)}
                />
                <MediaGallery concretePourId={editItem?.id ?? ''} refreshKey={photoRefresh} />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : editItem ? 'Update' : 'Record Pour'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SiteSelect({ projectId, value, onChange }: { projectId: string; value: string; onChange: (v: string) => void }) {
  const { data: sites = [] } = useQuery({
    queryKey: ['sites', projectId],
    queryFn: async () => {
      const res = await fetch(`/api/v1/sites?projectId=${projectId}`);
      if (!res.ok) throw new Error();
      return res.json();
    },
  });

  return (
    <select id="siteId" value={value} onChange={(e) => onChange(e.target.value)} required
      className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
      <option value="">Select a site...</option>
      {sites.map((s: { id: string; name: string }) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  );
}
