'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@construction/ui';

const adminNavItems = [
  { href: '/dashboard/admin', label: 'Overview', icon: '▦' },
  { href: '/dashboard/admin/companies', label: 'Companies', icon: '◰' },
  { href: '/dashboard/admin/analytics', label: 'Analytics', icon: '▤' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user) { router.push('/auth/login'); return; }
    fetch('/api/v1/auth/me/permissions')
      .then((r) => r.json())
      .then((res) => {
        const perms: string[] = res.data ?? [];
        if (perms.includes('admin.access')) setHasAccess(true);
        else { setHasAccess(false); router.push('/dashboard'); }
      })
      .catch(() => { setHasAccess(false); router.push('/dashboard'); });
  }, [user, isLoading, router]);

  if (isLoading || hasAccess === null) {
    return <div className="flex items-center justify-center flex-1"><p className="text-muted-foreground">Checking access...</p></div>;
  }

  return (
    <div className="flex flex-1">
      <aside className="w-64 shrink-0 border-r bg-muted/30 p-6 hidden md:block">
        <h2 className="mb-6 text-lg font-semibold">Admin Panel</h2>
        <nav className="flex flex-col gap-1">
          {adminNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard/admin' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="flex-1 p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
