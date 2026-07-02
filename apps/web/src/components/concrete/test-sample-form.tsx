'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { ConcreteTestSample } from '@construction/types';

interface TestSampleFormProps {
  pourId: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: ConcreteTestSample;
}

const CURE_METHODS = ['standard', 'accelerated'] as const;
const TEST_AGES = [7, 14, 28] as const;

const sampleSchema = z.object({
  sampleNumber: z.coerce.number().positive('Sample number is required'),
  takenAt: z.string().min(1, 'Taken at is required'),
  curedBy: z.enum(CURE_METHODS),
  testAgeDays: z.coerce.number(),
  testedAt: z.string().optional(),
  result: z.coerce.number().optional(),
  passed: z.boolean().optional(),
  laboratory: z.string().optional(),
  certificateUrl: z.string().optional(),
  notes: z.string().optional(),
});

type SampleFormData = z.infer<typeof sampleSchema>;

export function TestSampleForm({ pourId, onSave, onCancel, editItem }: TestSampleFormProps) {
  const [sampleNumber, setSampleNumber] = useState('');
  const [takenAt, setTakenAt] = useState('');
  const [curedBy, setCuredBy] = useState<string>('standard');
  const [testAgeDays, setTestAgeDays] = useState<string>('28');
  const [testedAt, setTestedAt] = useState('');
  const [result, setResult] = useState('');
  const [passed, setPassed] = useState(false);
  const [laboratory, setLaboratory] = useState('');
  const [certificateUrl, setCertificateUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  useEffect(() => {
    if (editItem) {
      setSampleNumber(String(editItem.sampleNumber));
      setTakenAt(editItem.takenAt);
      setCuredBy(editItem.curedBy || 'standard');
      setTestAgeDays(String(editItem.testAgeDays));
      setTestedAt(editItem.testedAt || '');
      setResult(editItem.result !== null && editItem.result !== undefined ? String(editItem.result) : '');
      setPassed(editItem.passed || false);
      setLaboratory(editItem.laboratory || '');
      setCertificateUrl(editItem.certificateUrl || '');
      setNotes(editItem.notes || '');
    } else {
      setSampleNumber('');
      setTakenAt('');
      setCuredBy('standard');
      setTestAgeDays('28');
      setTestedAt('');
      setResult('');
      setPassed(false);
      setLaboratory('');
      setCertificateUrl('');
      setNotes('');
    }
    setErrors({});
  }, [editItem]);

  const mutation = useMutation({
    mutationFn: async (data: SampleFormData) => {
      const url = editItem ? `/api/v1/concrete-samples/${editItem.id}` : '/api/v1/concrete-samples';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, pourId }),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['concrete-samples', pourId] });
      addToast(editItem ? 'Sample updated' : 'Sample added', 'success');
      onSave();
    },
    onError: () => addToast('Failed to save sample', 'error'),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = sampleSchema.safeParse({
      sampleNumber: sampleNumber ? parseInt(sampleNumber) : undefined,
      takenAt,
      curedBy,
      testAgeDays: testAgeDays ? parseInt(testAgeDays) : undefined,
      testedAt: testedAt || undefined,
      result: result ? parseFloat(result) : undefined,
      passed: passed,
      laboratory: laboratory || undefined,
      certificateUrl: certificateUrl || undefined,
      notes: notes || undefined,
    });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onCancel}>
      <div className="w-full max-w-lg rounded-lg border bg-background p-6 shadow-lg" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">{editItem ? 'Edit Test Sample' : 'Add Test Sample'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sampleNumber">Sample Number *</Label>
              <Input id="sampleNumber" type="number" min="1" value={sampleNumber} onChange={(e) => setSampleNumber(e.target.value)} required />
              {errors.sampleNumber && <p className="text-xs text-red-600">{errors.sampleNumber}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="takenAt">Taken At *</Label>
              <Input id="takenAt" type="datetime-local" value={takenAt} onChange={(e) => setTakenAt(e.target.value)} required />
              {errors.takenAt && <p className="text-xs text-red-600">{errors.takenAt}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="curedBy">Cured By</Label>
              <select id="curedBy" value={curedBy} onChange={(e) => setCuredBy(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
                <option value="standard">Standard</option>
                <option value="accelerated">Accelerated</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="testAgeDays">Test Age (Days)</Label>
              <select id="testAgeDays" value={testAgeDays} onChange={(e) => setTestAgeDays(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
                {TEST_AGES.map((a) => <option key={a} value={a}>{a} days</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="testedAt">Tested At</Label>
              <Input id="testedAt" type="datetime-local" value={testedAt} onChange={(e) => setTestedAt(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="result">Result (MPa)</Label>
              <Input id="result" type="number" step="0.1" min="0" value={result} onChange={(e) => setResult(e.target.value)} placeholder="e.g. 32.5" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input id="passed" type="checkbox" checked={passed} onChange={(e) => setPassed(e.target.checked)}
              className="h-4 w-4 rounded border-input" />
            <Label htmlFor="passed">Passed</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="laboratory">Laboratory</Label>
            <Input id="laboratory" value={laboratory} onChange={(e) => setLaboratory(e.target.value)} placeholder="Lab name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="certificateUrl">Certificate URL</Label>
            <Input id="certificateUrl" value={certificateUrl} onChange={(e) => setCertificateUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional notes" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : editItem ? 'Update' : 'Add Sample'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
