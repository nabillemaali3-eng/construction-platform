'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface Category {
  id: string;
  name: string;
  color: string;
}

interface TaskFormProps {
  projectId: string;
  onSave: () => void;
  onCancel: () => void;
}

export function TaskForm({ projectId, onSave, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [categoryId, setCategoryId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [employees, setEmployees] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/v1/categories').then(r => r.ok && r.json()).then(setCategories).catch(() => {});
    fetch('/api/v1/employees').then(r => r.ok && r.json()).then(setEmployees).catch(() => {});
  }, []);

  function toggleAssignee(id: string) {
    setSelectedAssignees((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          categoryId: categoryId || undefined,
          dueDate: dueDate || undefined,
          requiresApproval,
          assigneeIds: selectedAssignees.length > 0 ? selectedAssignees : undefined,
        }),
      });
      if (!res.ok) throw new Error('Failed to create task');
      addToast('Task created', 'success');
      onSave();
    } catch {
      addToast('Failed to create task', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground"
          placeholder="Optional description" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Priority</Label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm">
            <option value="">None</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Due Date</Label>
        <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="approval" checked={requiresApproval} onChange={(e) => setRequiresApproval(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300" />
        <Label htmlFor="approval" className="text-sm">Requires approval</Label>
      </div>
      {employees.length > 0 && (
        <div className="space-y-2">
          <Label>Assign to</Label>
          <div className="flex flex-wrap gap-2">
            {employees.map((emp) => (
              <button key={emp.id} type="button" onClick={() => toggleAssignee(emp.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedAssignees.includes(emp.id)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}>
                {emp.firstName} {emp.lastName}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving || !title.trim()}>{saving ? 'Creating...' : 'Create Task'}</Button>
      </div>
    </form>
  );
}
