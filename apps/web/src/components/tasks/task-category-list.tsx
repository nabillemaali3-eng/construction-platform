'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface Category {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  sortOrder: number;
}

interface TaskCategoryListProps {
  refreshKey?: number;
}

export function TaskCategoryList({ refreshKey }: TaskCategoryListProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/categories');
      if (res.ok) setCategories(await res.json());
    } catch {
      addToast('Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCategories(); }, [refreshKey]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this category?')) return;
    try {
      const res = await fetch(`/api/v1/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Category deleted', 'success');
      loadCategories();
    } catch {
      addToast('Failed to delete category', 'error');
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading...</p>;
  if (categories.length === 0) return <p className="text-muted-foreground">No categories yet.</p>;

  return (
    <div className="space-y-2">
      {categories.map((cat) => (
        <div key={cat.id} className="flex items-center justify-between rounded-lg border p-3">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full" style={{ backgroundColor: cat.color }} />
            <span className="font-medium">{cat.name}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)}>Delete</Button>
        </div>
      ))}
    </div>
  );
}
