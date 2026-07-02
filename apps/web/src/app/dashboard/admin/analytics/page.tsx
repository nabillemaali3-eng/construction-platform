'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PlatformStats } from '@construction/types';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    fetch('/api/v1/admin/stats')
      .then((r) => r.json())
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  if (!stats) return <p className="text-muted-foreground">Loading analytics...</p>;

  const planTotal = stats.plansBreakdown.free + stats.plansBreakdown.starter + stats.plansBreakdown.professional + stats.plansBreakdown.enterprise;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Platform Analytics</h1>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Adoption Rate</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalCompanies > 0 ? Math.round((stats.totalActiveCompanies / stats.totalCompanies) * 100) : 0}%</p>
            <p className="text-xs text-muted-foreground">{stats.totalActiveCompanies} of {stats.totalCompanies} companies active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Avg Users / Company</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalCompanies > 0 ? (stats.totalUsers / stats.totalCompanies).toFixed(1) : 0}</p>
            <p className="text-xs text-muted-foreground">{stats.totalUsers} total users</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Avg Tasks / Project</CardTitle></CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats.totalProjects > 0 ? (stats.totalTasks / stats.totalProjects).toFixed(1) : 0}</p>
            <p className="text-xs text-muted-foreground">{stats.totalTasks} tasks, {stats.totalProjects} projects</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Plan Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(['free', 'starter', 'professional', 'enterprise'] as const).map((plan) => {
                const count = stats.plansBreakdown[plan];
                const pct = planTotal > 0 ? (count / planTotal) * 100 : 0;
                const colors: Record<string, string> = {
                  free: 'bg-gray-200', starter: 'bg-blue-500', professional: 'bg-purple-500', enterprise: 'bg-amber-500',
                };
                return (
                  <div key={plan}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize">{plan}</span>
                      <span className="text-muted-foreground">{count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full ${colors[plan]}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Usage Metrics</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <MetricRow label="Punch Items" value={stats.totalPunchItems} />
            <MetricRow label="RFIs" value={stats.totalRfis} />
            <MetricRow label="Attachments" value={stats.totalAttachments} />
            <MetricRow label="Storage Used" value={formatBytes(stats.storageUsedBytes)} />
            <MetricRow label="Trialing Companies" value={stats.totalTrialingCompanies} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i] ?? 'B'}`;
}
