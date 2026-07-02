'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { t } from '@construction/i18n';
import { cn } from '@construction/ui';

const navItems = [
  { href: '/dashboard/settings/company', label: 'settings.company', icon: '🏢' },
  { href: '/dashboard/settings/team', label: 'settings.team', icon: '👥' },
  { href: '/dashboard/settings/roles', label: 'settings.roles', icon: '🔑' },
  { href: '/dashboard/settings/billing', label: 'settings.billing', icon: '💳' },
  { href: '/dashboard/settings/notifications', label: 'settings.notifications', icon: '🔔' },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-1">
      <aside className="w-64 shrink-0 border-r bg-muted/30 p-6 hidden md:block">
        <h2 className="mb-6 text-lg font-semibold">{t('settings.title')}</h2>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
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
                {t(item.label)}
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
