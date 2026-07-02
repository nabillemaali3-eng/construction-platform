'use client';

import { useEffect, useState } from 'react';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, getInitials } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';

interface EmployeeRole {
  id: string;
  companyId: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  priorityLevel: number;
  createdAt: string;
  updatedAt: string;
}

interface Employee {
  id: string;
  companyId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  jobTitle: string | null;
  photoUrl: string | null;
  roleId: string | null;
  preferredLanguage: string;
  isActive: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  role: EmployeeRole | null;
}

export function EmployeeList() {
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState('');
  const [roles, setRoles] = useState<EmployeeRole[]>([]);
  const [editForm, setEditForm] = useState({
    jobTitle: '',
    phone: '',
    preferredLanguage: 'en',
    roleId: '',
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/v1/employees').then((r) => r.json()),
      fetch('/api/v1/roles').then((r) => r.json()),
    ])
      .then(([empRes, roleRes]) => {
        setEmployees(empRes.data ?? []);
        setRoles(roleRes.data ?? []);
      })
      .catch(() => addToast(t('error'), 'error'))
      .finally(() => setIsLoading(false));
  }, [addToast]);

  const filteredEmployees = employees.filter((emp) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      emp.firstName.toLowerCase().includes(q) ||
      emp.lastName.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      (emp.jobTitle ?? '').toLowerCase().includes(q)
    );
  });

  function openEdit(emp: Employee) {
    setEditingEmployee(emp);
    setEditForm({
      jobTitle: emp.jobTitle ?? '',
      phone: emp.phone ?? '',
      preferredLanguage: emp.preferredLanguage,
      roleId: emp.roleId ?? '',
    });
  }

  async function handleEditSave() {
    if (!editingEmployee) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/v1/employees/${editingEmployee.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error?.message ?? t('error'), 'error');
        return;
      }
      const { data } = await res.json();
      setEmployees((prev) => prev.map((e) => (e.id === data.id ? data : e)));
      addToast(t('employees.update_success'), 'success');
      setEditingEmployee(null);
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivate(id: string) {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/v1/employees/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        addToast(t('error'), 'error');
        return;
      }
      setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, isActive: false } : e)));
      addToast(t('employees.deactivate_success'), 'success');
      setDeactivatingId(null);
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleInvite() {
    if (!inviteEmail) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/v1/auth/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, roleId: inviteRoleId || undefined }),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error?.message ?? t('auth.invite_error'), 'error');
        return;
      }
      addToast(t('auth.invite_success'), 'success');
      setShowInviteDialog(false);
      setInviteEmail('');
      setInviteRoleId('');
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t('employees.title')}</CardTitle>
              <CardDescription>{t('employees.description')}</CardDescription>
            </div>
            <Button onClick={() => setShowInviteDialog(true)}>
              {t('employees.invite')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Input
              placeholder={t('search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {filteredEmployees.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">{t('no_results')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-3 font-medium">{t('employees.name')}</th>
                    <th className="pb-3 font-medium">{t('employees.email')}</th>
                    <th className="pb-3 font-medium">{t('employees.role')}</th>
                    <th className="pb-3 font-medium">{t('employees.job_title')}</th>
                    <th className="pb-3 font-medium">{t('employees.status')}</th>
                    <th className="pb-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="border-b last:border-0">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            size="sm"
                            src={emp.photoUrl}
                            fallback={getInitials(`${emp.firstName} ${emp.lastName}`)}
                          />
                          <span className="font-medium">{emp.firstName} {emp.lastName}</span>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{emp.email}</td>
                      <td className="py-3">{emp.role?.name ?? '-'}</td>
                      <td className="py-3 text-muted-foreground">{emp.jobTitle ?? '-'}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            emp.isActive
                              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
                              : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
                          }`}
                        >
                          {emp.isActive ? t('employees.active') : t('employees.inactive')}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(emp)}>
                            {t('edit')}
                          </Button>
                          {emp.isActive && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => setDeactivatingId(emp.id)}
                            >
                              {t('employees.deactivate')}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {editingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>{t('employees.edit')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-job-title">{t('employees.job_title')}</Label>
                <Input
                  id="edit-job-title"
                  value={editForm.jobTitle}
                  onChange={(e) => setEditForm({ ...editForm, jobTitle: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">{t('employees.phone')}</Label>
                <Input
                  id="edit-phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">{t('employees.role')}</Label>
                <select
                  id="edit-role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={editForm.roleId}
                  onChange={(e) => setEditForm({ ...editForm, roleId: e.target.value })}
                >
                  <option value="">No role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>{role.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-language">{t('employees.language')}</Label>
                <select
                  id="edit-language"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={editForm.preferredLanguage}
                  onChange={(e) => setEditForm({ ...editForm, preferredLanguage: e.target.value })}
                >
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="ar">العربية</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditingEmployee(null)}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleEditSave} loading={isSaving}>
                  {t('save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {deactivatingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>{t('employees.deactivate')}</CardTitle>
              <CardDescription>{t('employees.deactivate_confirm')}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeactivatingId(null)}>
                {t('cancel')}
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleDeactivate(deactivatingId)}
                loading={isSaving}
              >
                {t('employees.deactivate')}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {showInviteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>{t('employees.invite')}</CardTitle>
              <CardDescription>{t('employees.invite_description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invite-email">{t('auth.email')}</Label>
                <Input
                  id="invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="john@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-role">{t('employees.role')}</Label>
                <select
                  id="invite-role"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={inviteRoleId}
                  onChange={(e) => setInviteRoleId(e.target.value)}
                >
                  <option value="">No role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>{role.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleInvite} loading={isSaving}>
                  {t('auth.invite_button')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
