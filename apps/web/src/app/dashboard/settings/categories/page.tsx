'use client';

import { useState } from 'react';
import { TaskCategoryForm } from '@/components/tasks/task-category-form';
import { TaskCategoryList } from '@/components/tasks/task-category-list';
import { Button } from '@/components/ui/button';

export default function CategoriesPage() {
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Task Categories</h2>
          <p className="text-muted-foreground">Manage task categories for your projects</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Category'}
        </Button>
      </div>
      {showForm && (
        <div className="rounded-lg border p-4">
          <TaskCategoryForm
            onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}
      <TaskCategoryList refreshKey={refreshKey} />
    </div>
  );
}
