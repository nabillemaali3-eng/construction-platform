'use client';

import { useState } from 'react';
import Link from 'next/link';
import { t } from '@construction/i18n';
import type { Language } from '@construction/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/lib/validations/auth';

interface ForgotPasswordFormProps {
  locale: Language;
}

export function ForgotPasswordForm({ locale }: ForgotPasswordFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldError(undefined);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const err = await response.json();
        setError(err.error?.message ?? t('auth.forgot_password_error', locale));
        return;
      }

      setSuccess(true);
    } catch {
      setError(t('error', locale));
    } finally {
      setIsLoading(false);
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('auth.forgot_password_title', locale)}</CardTitle>
          <CardDescription>{t('auth.forgot_password_success', locale)}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/login" className="w-full">
            <Button variant="outline" className="w-full">
              {t('auth.back_to_login', locale)}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{t('auth.forgot_password_title', locale)}</CardTitle>
        <CardDescription>{t('auth.forgot_password_subtitle', locale)}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">{t('auth.email', locale)}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldError}
              placeholder="name@company.com"
              autoComplete="email"
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" loading={isLoading}>
            {t('auth.forgot_password_button', locale)}
          </Button>
          <Link href="/login" className="text-center text-sm text-primary underline-offset-4 hover:underline">
            {t('auth.back_to_login', locale)}
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
