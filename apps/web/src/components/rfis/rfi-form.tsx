'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { Rfi } from '@construction/types';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
}

interface RfiFormProps {
  projectId?: string;
  onSave: () => void;
  onCancel: () => void;
  editItem?: Rfi;
}

export function RfiForm({ projectId, onSave, onCancel, editItem }: RfiFormProps) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (editItem) {
      setSubject(editItem.subject);
      setDescription(editItem.description || '');
      setAssignedTo(editItem.assignedTo || '');
    } else {
      setSubject('');
      setDescription('');
      setAssignedTo('');
    }
  }, [editItem]);

  useEffect(() => {
    fetch('/api/v1/employees')
      .then((r) => r.ok && r.json())
      .then(setEmployees)
      .catch(() => {});
  }, []);

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {
        subject: subject.trim(),
        description: description.trim() || undefined,
        assignedTo: assignedTo || undefined,
        ...(projectId ? { projectId } : {}),
      };
      if (editItem) {
        payload.status = 'draft';
      }
      const url = editItem ? `/api/v1/rfis/${editItem.id}` : '/api/v1/rfis';
      const method = editItem ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
    },
    onSuccess: () => {
      addToast(editItem ? 'RFI updated' : 'RFI created', 'success');
      queryClient.invalidateQueries({ queryKey: ['rfis'] });
      onSave();
    },
    onError: () => {
      addToast('Failed to save RFI', 'error');
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) return;
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="subject">Subject *</Label>
        <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Structural beam specification" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Detailed description of the RFI..." />
      </div>
      {employees.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="assignedTo">Assign to</Label>
          <select id="assignedTo" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
            <option value="">Select an employee (optional)</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
            ))}
          </select>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={mutation.isPending || !subject.trim()}>
          {mutation.isPending ? 'Saving...' : editItem ? 'Update RFI' : 'Create RFI'}
        </Button>
      </div>
    </form>
  );
}
