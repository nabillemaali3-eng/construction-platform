'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/toast';
import type { CompanyDetail } from '@construction/types';

const plans = ['free', 'starter', 'professional', 'enterprise'] as const;
const statuses = ['active', 'trialing', 'past_due', 'canceled'] as const;

export default function AdminCompanyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToast } = useToast();
  const [company, setCompany] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editPlan, setEditPlan] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editActive, setEditActive] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/admin/companies/${params.id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) {
          setCompany(res.data);
          setEditPlan(res.data.subscriptionPlan);
          setEditStatus(res.data.subscriptionStatus);
          setEditActive(res.data.isActive);
        }
      })
      .catch(() => addToast('Failed to load company', 'error'))
      .finally(() => setLoading(false));
  }, [params.id, addToast]);

  async function saveChanges() {
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/companies/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionPlan: editPlan, subscriptionStatus: editStatus, isActive: editActive }),
      });
      const json = await res.json();
      if (res.ok) {
        setCompany((prev) => prev ? { ...prev, ...json.data } : prev);
        addToast('Company updated', 'success');
      } else addToast(json.error?.message ?? 'Update failed', 'error');
    } catch { addToast('Network error', 'error'); }
    setSaving(false);
  }

  if (loading) return <p className="text-muted-foreground">Loading company...</p>;
  if (!company) return <p className="text-muted-foreground">Company not found.</p>;

  return (
    <div>
      <Button variant="ghost" onClick={() => router.push('/dashboard/admin/companies')} className="mb-4">&larr; Back to Companies</Button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{company.name}</h1>
          <p className="text-sm text-muted-foreground">{company.slug}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={saveChanges} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Subscription</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Plan</label>
              <select value={editPlan} onChange={(e) => setEditPlan(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1">
                {plans.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Status</label>
              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1">
                {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={editActive} onChange={(e) => setEditActive(e.target.checked)}
                className="rounded border-gray-300" />
              <label htmlFor="isActive" className="text-sm">Active</label>
            </div>
            {company.trialEndsAt && <p className="text-xs text-muted-foreground">Trial ends: {new Date(company.trialEndsAt).toLocaleDateString()}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Stats</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Users</span><span className="font-medium">{company._count.users}</span></div>
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Projects</span><span className="font-medium">{company._count.projects}</span></div>
            <div className="flex justify-between"><span className="text-sm text-muted-foreground">Tasks</span><span className="font-medium">{company._count.tasks}</span></div>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6" />

      <Card>
        <CardHeader><CardTitle>Users ({company.users.length})</CardTitle></CardHeader>
        <CardContent>
          {company.users.length === 0 ? (
            <p className="text-sm text-muted-foreground">No users.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="p-2 font-medium">Name</th>
                  <th className="p-2 font-medium">Email</th>
                  <th className="p-2 font-medium">Role</th>
                  <th className="p-2 font-medium">Active</th>
                  <th className="p-2 font-medium">Last Login</th>
                </tr>
              </thead>
              <tbody>
                {company.users.map((u) => (
                  <tr key={u.id} className="border-b">
                    <td className="p-2">{u.firstName} {u.lastName}</td>
                    <td className="p-2 text-muted-foreground">{u.email}</td>
                    <td className="p-2">{u.role?.name ?? '-'}</td>
                    <td className="p-2">{u.isActive ? <span className="text-green-600">Yes</span> : <span className="text-red-600">No</span>}</td>
                    <td className="p-2 text-xs text-muted-foreground">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : 'Never'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
