'use client';

import { useEffect, useState, useRef } from 'react';
import { t } from '@construction/i18n';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/toast';
import type { CompanyProfile } from '@construction/types';

export function CompanySettingsForm() {
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    website: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    fetch('/api/v1/company')
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(({ data }) => {
        setCompany(data);
        setFormData({
          name: data.name ?? '',
          website: data.website ?? '',
          phone: data.phone ?? '',
          address: data.address ?? '',
        });
      })
      .catch(() => {
        addToast(t('error'), 'error');
      })
      .finally(() => setIsLoading(false));
  }, [addToast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch('/api/v1/company', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const err = await response.json();
        addToast(err.error?.message ?? t('settings.save_error'), 'error');
        return;
      }

      const { data } = await response.json();
      setCompany(data);
      addToast(t('settings.save_success'), 'success');
    } catch {
      addToast(t('error'), 'error');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('logo', file);

    try {
      const response = await fetch('/api/v1/company/logo', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        addToast('Failed to upload logo', 'error');
        return;
      }

      const { data } = await response.json();
      setCompany((prev) => prev ? { ...prev, logoUrl: data.logoUrl } : null);
      addToast('Logo uploaded successfully', 'success');
    } catch {
      addToast(t('error'), 'error');
    }
  }

  async function handleRemoveLogo() {
    try {
      const response = await fetch('/api/v1/company/logo', { method: 'DELETE' });

      if (!response.ok) {
        addToast('Failed to remove logo', 'error');
        return;
      }

      setCompany((prev) => prev ? { ...prev, logoUrl: null } : null);
      addToast('Logo removed', 'info');
    } catch {
      addToast(t('error'), 'error');
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <p className="text-center text-muted-foreground">{t('loading')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.company_title')}</CardTitle>
          <CardDescription>{t('settings.company_description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar
              size="xl"
              src={company?.logoUrl}
              fallback={company?.name ? company.name.charAt(0).toUpperCase() : '?'}
            />
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">{t('settings.logo')}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t('settings.upload_logo')}
                </Button>
                {company?.logoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveLogo}
                  >
                    {t('settings.remove_logo')}
                  </Button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
          </div>

          <Separator />

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">{t('settings.company_name')}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">{t('settings.company_slug')}</Label>
                <Input
                  id="slug"
                  value={company?.slug ?? ''}
                  disabled
                  className="bg-muted"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">{t('settings.website')}</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{t('auth.phone')}</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+212 6XX XXX XXX"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">{t('settings.address')}</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Construction Ave, Casablanca"
              />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={isSaving}>
                {t('save')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {company && (
        <Card>
          <CardHeader>
            <CardTitle>{t('settings.plan')}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">{t('settings.plan')}</dt>
                <dd className="mt-1 text-sm font-medium capitalize">{company.subscriptionPlan}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{t('settings.status')}</dt>
                <dd className="mt-1 text-sm font-medium capitalize">{company.subscriptionStatus}</dd>
              </div>
              {company.trialEndsAt && (
                <div>
                  <dt className="text-sm text-muted-foreground">{t('settings.trial_ends')}</dt>
                  <dd className="mt-1 text-sm font-medium">
                    {new Date(company.trialEndsAt).toLocaleDateString()}
                  </dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
