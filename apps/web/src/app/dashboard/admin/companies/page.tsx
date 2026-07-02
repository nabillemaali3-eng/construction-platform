'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { AdminCompany } from '@construction/types';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<AdminCompany[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { addToast } = useToast();

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (planFilter) params.set('plan', planFilter);
      const res = await fetch(`/api/v1/admin/companies?${params}`);
      const json = await res.json();
      if (res.ok) { setCompanies(json.data); setTotal(json.meta.total); }
      else addToast(json.error?.message ?? 'Failed to load', 'error');
    } catch { addToast('Network error', 'error'); }
    setLoading(false);
  }, [search, planFilter, addToast]);

  useEffect(() => { loadCompanies() }, [loadCompanies]);

  const plans = ['free', 'starter', 'professional', 'enterprise'];
  const statusColors: Record<string, string> = {
    active: 'text-green-600 bg-green-50', trialing: 'text-blue-600 bg-blue-50',
    past_due: 'text-red-600 bg-red-50', canceled: 'text-gray-600 bg-gray-50',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Companies ({total})</h1>
      </div>

      <div className="flex gap-3 mb-6">
        <Input
          placeholder="Search by name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Plans</option>
          {plans.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
        <Button variant="outline" onClick={loadCompanies}>Refresh</Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : companies.length === 0 ? (
        <p className="text-muted-foreground">No companies found.</p>
      ) : (
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3 font-medium">Company</th>
                <th className="text-left p-3 font-medium">Plan</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-center p-3 font-medium">Users</th>
                <th className="text-center p-3 font-medium">Projects</th>
                <th className="text-center p-3 font-medium">Tasks</th>
                <th className="text-left p-3 font-medium">Active</th>
                <th className="text-left p-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id} className="border-b hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/dashboard/admin/companies/${c.id}`)}>
                  <td className="p-3">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.slug}</div>
                  </td>
                  <td className="p-3 capitalize">{c.subscriptionPlan}</td>
                  <td className="p-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${statusColors[c.subscriptionStatus] ?? ''}`}>
                      {c.subscriptionStatus}
                    </span>
                  </td>
                  <td className="p-3 text-center">{c._count.users}</td>
                  <td className="p-3 text-center">{c._count.projects}</td>
                  <td className="p-3 text-center">{c._count.tasks}</td>
                  <td className="p-3">
                    <span className={c.isActive ? 'text-green-600' : 'text-red-600'}>
                      {c.isActive ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="p-3 text-muted-foreground text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
