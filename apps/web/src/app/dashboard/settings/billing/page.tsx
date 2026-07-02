'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface BillingStatus {
  subscriptionPlan: string;
  subscriptionStatus: string;
  trialEndsAt: string | null;
  planName: string;
  onTrial: boolean;
  isActive: boolean;
}

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '€29',
    description: 'For small teams getting started',
    features: ['5 projects', '10 team members', '1 GB storage', 'Basic support'],
  },
  {
    id: 'professional',
    name: 'Professional',
    price: '€99',
    description: 'For growing construction companies',
    features: ['50 projects', '50 team members', '10 GB storage', 'Priority support', 'API access'],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '€299',
    description: 'For large organizations',
    features: ['Unlimited projects', 'Unlimited team members', '100 GB storage', 'Dedicated support', 'API access', 'Custom integrations'],
  },
];

export default function BillingPage() {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/v1/billing/status')
      .then((r) => r.json())
      .then((d) => setStatus(d.data))
      .catch(() => addToast('Failed to load billing info', 'error'))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpgrade(planId: string) {
    setCheckoutLoading(planId);
    try {
      const res = await fetch('/api/v1/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (data.data?.url) {
        window.location.href = data.data.url;
      } else {
        addToast('Failed to create checkout session', 'error');
      }
    } catch {
      addToast('Network error', 'error');
    } finally {
      setCheckoutLoading(null);
    }
  }

  async function handleManageSubscription() {
    try {
      const res = await fetch('/api/v1/billing/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.data?.url) {
        window.location.href = data.data.url;
      } else {
        addToast('Failed to open billing portal', 'error');
      }
    } catch {
      addToast('Network error', 'error');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-muted-foreground">Loading...</p></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Billing</h2>
        <p className="text-muted-foreground">Manage your subscription and billing details.</p>
      </div>

      {status && (
        <div className="rounded-lg border p-4 bg-muted/50">
          <p className="text-sm text-muted-foreground">Current plan: <span className="font-semibold text-foreground">{status.planName}</span></p>
          <p className="text-sm text-muted-foreground">Status: <span className="font-semibold text-foreground capitalize">{status.subscriptionStatus}</span></p>
          {status.onTrial && status.trialEndsAt && (
            <p className="text-sm text-muted-foreground">
              Trial ends: <span className="font-semibold text-foreground">{new Date(status.trialEndsAt).toLocaleDateString()}</span>
            </p>
          )}
          {status.subscriptionStatus === 'active' && (
            <Button variant="outline" size="sm" className="mt-3" onClick={handleManageSubscription}>
              Manage Subscription
            </Button>
          )}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrentPlan = status?.subscriptionPlan === plan.id;
          return (
            <div key={plan.id} className={`rounded-lg border p-6 flex flex-col ${plan.popular ? 'border-primary shadow-md' : ''}`}>
              {plan.popular && <p className="text-xs font-semibold text-primary mb-2 uppercase tracking-wider">Most Popular</p>}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="text-3xl font-bold mt-2">{plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
              <ul className="mt-4 space-y-2 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="text-sm flex items-center gap-2">
                    <span className="text-green-600">&#10003;</span> {f}
                  </li>
                ))}
              </ul>
              <Button
                className="mt-6 w-full"
                variant={isCurrentPlan ? 'outline' : 'default'}
                disabled={isCurrentPlan || checkoutLoading === plan.id}
                onClick={() => handleUpgrade(plan.id)}
              >
                {checkoutLoading === plan.id ? 'Loading...' : isCurrentPlan ? 'Current Plan' : `Upgrade to ${plan.name}`}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
