'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { t } from '@construction/i18n';

export default function DashboardPage() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">{t('loading')}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-semibold">{t('app_name')}</h1>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-medium text-primary">Dashboard</Link>
            <Link href="/dashboard/settings/company" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              {t('settings.title')}
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {user?.firstName} {user?.lastName}
          </span>
          <Button variant="outline" size="sm" onClick={logout}>
            {t('auth.logout')}
          </Button>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="mt-2 text-muted-foreground">
            Welcome to ConstructPro. Your dashboard will be built in the next modules.
          </p>
        </div>
      </main>
    </div>
  );
}
