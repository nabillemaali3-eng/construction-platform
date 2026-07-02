'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface SiteFormProps {
  projectId: string;
  onSave: () => void;
  onCancel: () => void;
}

export function SiteForm({ projectId, onSave, onCancel }: SiteFormProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/v1/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, name: name.trim(), code: code.trim() || undefined, description: description.trim() || undefined, address: address.trim() || undefined }),
      });
      if (!res.ok) throw new Error();
      addToast('Site created', 'success');
      onSave();
    } catch {
      addToast('Failed to create site', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Site Name *</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Main Building" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="code">Site Code</Label>
        <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. SITE-001" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm" placeholder="Optional description" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="addr">Address</Label>
        <Input id="addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Site address" />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving || !name.trim()}>{saving ? 'Creating...' : 'Create Site'}</Button>
      </div>
    </form>
  );
}
