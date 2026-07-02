'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { t } from '@construction/i18n';
import type { Language, InvitationResponse } from '@construction/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { acceptInvitationSchema, type AcceptInvitationFormData } from '@/lib/validations/auth';

interface AcceptInvitationFormProps {
  locale: Language;
}

export function AcceptInvitationForm({ locale }: AcceptInvitationFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invitation, setInvitation] = useState<InvitationResponse | null>(null);
  const [formData, setFormData] = useState<AcceptInvitationFormData>({
    token: token ?? '',
    firstName: '',
    lastName: '',
    password: '',
    phone: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof AcceptInvitationFormData, string>>>({});

  useEffect(() => {
    if (!token) {
      setError(t('auth.accept_invitation_error', locale));
      setIsVerifying(false);
      return;
    }

    fetch(`/api/v1/auth/invitation?token=${encodeURIComponent(token)}`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setInvitation(data.data);
        setFormData((prev: AcceptInvitationFormData) => ({ ...prev, token }));
      })
      .catch(() => {
        setError(t('auth.accept_invitation_error', locale));
      })
      .finally(() => setIsVerifying(false));
  }, [token, locale]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const result = acceptInvitationSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrs: Partial<Record<keyof AcceptInvitationFormData, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof AcceptInvitationFormData;
        if (!fieldErrs[field]) {
          fieldErrs[field] = issue.message;
        }
      }
      setFieldErrors(fieldErrs);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/auth/accept-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });

      if (!response.ok) {
        const err = await response.json();
        setError(err.error?.message ?? t('auth.accept_invitation_error', locale));
        return;
      }

      router.push('/login');
    } catch {
      setError(t('error', locale));
    } finally {
      setIsLoading(false);
    }
  }

  if (isVerifying) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('loading', locale)}</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (error && !invitation) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('auth.accept_invitation_title', locale)}</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{t('auth.accept_invitation_title', locale)}</CardTitle>
        <CardDescription>
          {invitation
            ? `${t('auth.accept_invitation_subtitle', locale)} — ${invitation.companyName}`
            : t('auth.accept_invitation_subtitle', locale)}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
              {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">{t('auth.first_name', locale)}</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                error={fieldErrors.firstName}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">{t('auth.last_name', locale)}</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                error={fieldErrors.lastName}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t('auth.password', locale)}</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={fieldErrors.password}
              autoComplete="new-password"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">{t('auth.phone', locale)}</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+212 6XX XXX XXX"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" loading={isLoading}>
            {t('auth.accept_invitation_button', locale)}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
