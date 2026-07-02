'use client';

import { useState, useEffect } from 'react';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

interface ProjectFormProps {
  project?: {
    id: string;
    name: string;
    description: string | null;
    location: string | null;
    clientName: string | null;
    status: string;
    priority: string;
    startDate: string | null;
    endDate: string | null;
    budget: number | null;
    currency: string;
    projectManagerId: string | null;
  };
  onClose: () => void;
  onSuccess: () => void;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
}

export function ProjectForm({ project, onClose, onSuccess }: ProjectFormProps) {
  const { addToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [formData, setFormData] = useState({
    name: project?.name ?? '',
    description: project?.description ?? '',
    location: project?.location ?? '',
    clientName: project?.clientName ?? '',
    status: project?.status ?? 'planning',
    priority: project?.priority ?? 'medium',
    startDate: project?.startDate ?? '',
    endDate: project?.endDate ?? '',
    budget: project?.budget?.toString() ?? '',
    currency: project?.currency ?? 'MAD',
    projectManagerId: project?.projectManagerId ?? '',
  });

  useEffect(() => {
    fetch('/api/v1/employees?isActive=true')
      .then((r) => r.json())
      .then(({ data }) => setEmployees(data ?? []))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const method = project ? 'PUT' : 'POST';
      const url = project ? `/api/v1/projects/${project.id}` : '/api/v1/projects';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          budget: formData.budget ? Number(formData.budget) : null,
          startDate: formData.startDate || null,
          endDate: formData.endDate || null,
          projectManagerId: formData.projectManagerId || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        addToast(err.error?.message ?? t('error'), 'error');
        return;
      }

      addToast(
        project ? t('projects.update_success') : t('projects.create_success'),
        'success',
      );
      onSuccess();
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>
            {project ? t('projects.edit') : t('projects.create')}
          </CardTitle>
          <CardDescription>
            {project ? t('projects.edit') : t('projects.create')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('projects.name')}</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">{t('projects.description')}</Label>
              <textarea
                id="description"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="location">{t('projects.location')}</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client">{t('projects.client')}</Label>
                <Input
                  id="client"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">{t('projects.status')}</Label>
                <select
                  id="status"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="planning">{t('projects.planning')}</option>
                  <option value="in_progress">{t('projects.in_progress')}</option>
                  <option value="on_hold">{t('projects.on_hold')}</option>
                  <option value="completed">{t('projects.completed')}</option>
                  <option value="cancelled">{t('projects.cancelled')}</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">{t('projects.priority')}</Label>
                <select
                  id="priority"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">{t('projects.low')}</option>
                  <option value="medium">{t('projects.medium')}</option>
                  <option value="high">{t('projects.high')}</option>
                  <option value="critical">{t('projects.critical')}</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">{t('projects.start_date')}</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">{t('projects.end_date')}</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="budget">{t('projects.budget')}</Label>
                <Input
                  id="budget"
                  type="number"
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">{t('projects.currency')}</Label>
                <select
                  id="currency"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={formData.currency}
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                >
                  <option value="MAD">MAD</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manager">{t('projects.manager')}</Label>
              <select
                id="manager"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={formData.projectManagerId}
                onChange={(e) => setFormData({ ...formData, projectManagerId: e.target.value })}
              >
                <option value="">{t('no')}</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.firstName} {emp.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                {t('cancel')}
              </Button>
              <Button type="submit" loading={isSaving}>
                {project ? t('update') : t('create')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
