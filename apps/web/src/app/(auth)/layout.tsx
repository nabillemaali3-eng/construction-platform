import type { ReactNode } from 'react';
import { t } from '@construction/i18n';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/50 px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">{t('app_name')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Construction Operations Management
        </p>
      </div>
      {children}
    </div>
  );
}
