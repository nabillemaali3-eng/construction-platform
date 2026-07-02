'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PlatformStats } from '@construction/types';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    fetch('/api/v1/admin/stats')
      .then((r) => r.json())
      .then((res) => setStats(res.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Overview</h1>
      {stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Companies" value={stats.totalCompanies} />
          <StatCard title="Active Companies" value={stats.totalActiveCompanies} />
          <StatCard title="Trialing" value={stats.totalTrialingCompanies} />
          <StatCard title="Total Users" value={stats.totalUsers} />
          <StatCard title="Total Projects" value={stats.totalProjects} />
          <StatCard title="Total Tasks" value={stats.totalTasks} />
          <StatCard title="Punch Items" value={stats.totalPunchItems} />
          <StatCard title="RFIs" value={stats.totalRfis} />
          <StatCard title="Attachments" value={stats.totalAttachments} />
          <StatCard title="Storage Used" value={formatBytes(stats.storageUsedBytes)} />
          <PlanCard title="Free" count={stats.plansBreakdown.free} />
          <PlanCard title="Starter" count={stats.plansBreakdown.starter} />
          <PlanCard title="Professional" count={stats.plansBreakdown.professional} />
          <PlanCard title="Enterprise" count={stats.plansBreakdown.enterprise} />
        </div>
      ) : (
        <p className="text-muted-foreground">Loading stats...</p>
      )}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number | string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

function PlanCard({ title, count }: { title: string; count: number }) {
  const colors: Record<string, string> = {
    Free: 'text-gray-500', Starter: 'text-blue-500', Professional: 'text-purple-500', Enterprise: 'text-amber-500',
  };
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className={`text-sm font-medium ${colors[title] ?? ''}`}>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{count}</p>
      </CardContent>
    </Card>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i] ?? 'B'}`;
}
