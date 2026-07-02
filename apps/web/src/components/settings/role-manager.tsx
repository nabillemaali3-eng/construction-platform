'use client';

import { useEffect, useState, useCallback } from 'react';
import { t } from '@construction/i18n';
import { cn } from '@construction/ui';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import { PERMISSIONS, PERMISSION_GROUPS } from '@/lib/permissions';

interface RoleWithPermissions {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  priorityLevel: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
  permissions: { permission: string }[];
  _count?: { users: number };
}

type DialogMode = 'create' | 'edit' | null;

const CATEGORY_LABELS: Record<string, string> = {
  general: 'roles.category_general',
  users: 'roles.category_users',
  roles: 'roles.category_roles',
  projects: 'roles.category_projects',
  tasks: 'roles.category_tasks',
  reports: 'roles.category_reports',
  settings: 'roles.category_settings',
};

export function RoleManager() {
  const { addToast } = useToast();
  const [roles, setRoles] = useState<RoleWithPermissions[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [editingRole, setEditingRole] = useState<RoleWithPermissions | null>(null);
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPermissions, setFormPermissions] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/roles');
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      setRoles(data);
      setError(null);
    } catch {
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  function openCreate() {
    setDialogMode('create');
    setEditingRole(null);
    setFormName('');
    setFormSlug('');
    setFormDescription('');
    setFormPermissions(new Set());
  }

  function openEdit(role: RoleWithPermissions) {
    setDialogMode('edit');
    setEditingRole(role);
    setFormName(role.name);
    setFormSlug(role.slug);
    setFormDescription(role.description ?? '');
    setFormPermissions(new Set(role.permissions.map((p) => p.permission)));
  }

  function closeDialog() {
    setDialogMode(null);
    setEditingRole(null);
  }

  function togglePermission(permission: string) {
    setFormPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(permission)) {
        next.delete(permission);
      } else {
        next.add(permission);
      }
      return next;
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (dialogMode === 'create') {
        const res = await fetch('/api/v1/roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formName, slug: formSlug, description: formDescription }),
        });

        if (!res.ok) {
          const err = await res.json();
          addToast(err.error?.message ?? t('error'), 'error');
          return;
        }

        const { data: newRole } = await res.json();

        await fetch(`/api/v1/roles/${newRole.id}/permissions`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ permissions: Array.from(formPermissions) }),
        });

        addToast(t('roles.create_success'), 'success');
      } else if (dialogMode === 'edit' && editingRole) {
        const res = await fetch(`/api/v1/roles/${editingRole.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: formName, description: formDescription }),
        });

        if (!res.ok) {
          const err = await res.json();
          addToast(err.error?.message ?? t('error'), 'error');
          return;
        }

        await fetch(`/api/v1/roles/${editingRole.id}/permissions`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ permissions: Array.from(formPermissions) }),
        });

        addToast(t('roles.edit_success'), 'success');
      }

      closeDialog();
      fetchRoles();
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(roleId: string) {
    try {
      const res = await fetch(`/api/v1/roles/${roleId}`, { method: 'DELETE' });

      if (!res.ok) {
        const err = await res.json();
        addToast(err.error?.message ?? t('error'), 'error');
        return;
      }

      addToast(t('roles.delete_success'), 'success');
      setDeleteConfirm(null);
      fetchRoles();
    } catch {
      addToast(t('error'), 'error');
    }
  }

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <p className="text-center text-muted-foreground">{t('loading')}</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" className="mt-4" onClick={fetchRoles}>
              {t('retry')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t('roles.title')}</CardTitle>
              <CardDescription>{t('roles.description')}</CardDescription>
            </div>
            <Button onClick={openCreate}>{t('roles.create')}</Button>
          </div>
        </CardHeader>
        <CardContent>
          {roles.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">{t('no_results')}</p>
              <Button variant="outline" className="mt-4" onClick={openCreate}>
                {t('roles.create')}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{role.name}</span>
                      {role.isSystem && (
                        <span className="rounded bg-primary/10 px-2 py-0.5 text-xs text-primary">
                          System
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {role.description ?? role.slug}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {role.permissions.length} {t('roles.permissions')}
                      {role._count && ` · ${role._count.users} users`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(role)}
                    >
                      {t('edit')}
                    </Button>
                    {!role.isSystem && (
                      <>
                        {deleteConfirm === role.id ? (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDelete(role.id)}
                            >
                              {t('confirm')}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteConfirm(null)}
                            >
                              {t('cancel')}
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirm(role.id)}
                          >
                            {t('delete')}
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {(dialogMode === 'create' || dialogMode === 'edit') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={closeDialog}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-background p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">
              {dialogMode === 'create' ? t('roles.create') : t('roles.edit')}
            </h2>
            <Separator className="my-4" />

            <form onSubmit={handleSave} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="role-name">{t('roles.name')}</Label>
                  <Input
                    id="role-name"
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      if (dialogMode === 'create') {
                        setFormSlug(generateSlug(e.target.value));
                      }
                    }}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role-slug">{t('roles.slug')}</Label>
                  <Input
                    id="role-slug"
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    disabled={dialogMode === 'edit'}
                    className={dialogMode === 'edit' ? 'bg-muted' : ''}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role-description">{t('roles.description')}</Label>
                  <Input
                    id="role-description"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                  />
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="mb-3 text-sm font-medium">{t('roles.permissions')}</h3>
                <div className="space-y-4">
                  {Object.entries(PERMISSION_GROUPS).map(([category, perms]) => (
                    <div key={category}>
                      <h4 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                        {t(CATEGORY_LABELS[category] ?? category)}
                      </h4>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {perms.map((permission) => (
                          <label
                            key={permission}
                            className={cn(
                              'flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors',
                              formPermissions.has(permission)
                                ? 'border-primary bg-primary/5'
                                : 'hover:bg-accent',
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={formPermissions.has(permission)}
                              onChange={() => togglePermission(permission)}
                              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                            <span>{permission}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={closeDialog}>
                  {t('cancel')}
                </Button>
                <Button type="submit" loading={isSaving}>
                  {t('save')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
