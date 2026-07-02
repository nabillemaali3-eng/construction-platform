'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { NotificationBell } from '@/components/notifications/notification-bell';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '▦' },
  { href: '/dashboard/projects', label: 'Projects', icon: '◰' },
  { href: '/dashboard/tasks', label: 'Tasks', icon: '☐' },
  { href: '/dashboard/meetings', label: 'Meetings', icon: '◷' },
  { href: '/dashboard/reports', label: 'Reports', icon: '▤' },
  { href: '/dashboard/approvals', label: 'Approvals', icon: '✓' },
  { href: '/dashboard/punch-items', label: 'Punch List', icon: '◈' },
  { href: '/dashboard/rfis', label: 'RFIs', icon: '?' },
  { href: '/dashboard/boq', label: 'BOQ', icon: '≡' },
  { href: '/dashboard/materials', label: 'Materials', icon: '⊞' },
  { href: '/dashboard/equipment', label: 'Equipment', icon: '⚙' },
  { href: '/dashboard/concrete', label: 'Concrete', icon: '▣' },
  { href: '/dashboard/drawings', label: 'Drawings', icon: '⊟' },
];

const settingsItems = [
  { href: '/dashboard/settings/profile', label: 'Profile' },
  { href: '/dashboard/settings/company', label: 'Company' },
  { href: '/dashboard/settings/roles', label: 'Roles & Permissions' },
  { href: '/dashboard/settings/categories', label: 'Task Categories' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [hasAdminAccess, setHasAdminAccess] = useState(false);

  useEffect(() => {
    fetch('/api/v1/auth/me/permissions')
      .then((r) => r.json())
      .then((res) => setHasAdminAccess(Array.isArray(res.data) && res.data.includes('admin.access')))
      .catch(() => {});
  }, []);

  const allNavItems = [...navItems];
  if (hasAdminAccess) {
    allNavItems.push({ href: '/dashboard/admin', label: 'Admin', icon: '⚑' });
  }

  return (
    <aside className="hidden w-64 flex-col border-r bg-card md:flex">
      <div className="flex h-14 items-center border-b px-6">
        <Link href="/dashboard" className="text-lg font-semibold">ConstructPro</Link>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {allNavItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}>
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
        <div className="pt-4">
          <p className="px-3 text-xs font-medium text-muted-foreground uppercase">Settings</p>
          {settingsItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="border-t p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{user?.firstName} {user?.lastName}</span>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <Button variant="ghost" size="sm" onClick={logout}>Logout</Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
