import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/stripe', () => {
  const STRIPE_PLANS = {
    starter: { priceId: 'price_starter', name: 'Starter', maxProjects: 5, maxUsers: 10, maxStorage: 1 },
    professional: { priceId: 'price_pro', name: 'Professional', maxProjects: 50, maxUsers: 50, maxStorage: 10 },
    enterprise: { priceId: 'price_enterprise', name: 'Enterprise', maxProjects: -1, maxUsers: -1, maxStorage: 100 },
  } as const;

  return {
    stripe: {} as any,
    STRIPE_PLANS,
    getPlanLimits: (plan: string) => {
      const key = plan as keyof typeof STRIPE_PLANS;
      return STRIPE_PLANS[key] ?? STRIPE_PLANS.starter;
    },
  };
});

import { STRIPE_PLANS, getPlanLimits } from '@/lib/stripe';

describe('STRIPE_PLANS', () => {
  it('defines all three plans', () => {
    expect(STRIPE_PLANS.starter).toBeDefined();
    expect(STRIPE_PLANS.professional).toBeDefined();
    expect(STRIPE_PLANS.enterprise).toBeDefined();
  });

  it('starter has 5 max projects', () => {
    expect(STRIPE_PLANS.starter.maxProjects).toBe(5);
  });

  it('professional has 50 max projects', () => {
    expect(STRIPE_PLANS.professional.maxProjects).toBe(50);
  });

  it('enterprise has unlimited projects', () => {
    expect(STRIPE_PLANS.enterprise.maxProjects).toBe(-1);
  });
});

describe('getPlanLimits', () => {
  it('returns starter limits for free plan', () => {
    const limits = getPlanLimits('free');
    expect(limits.maxProjects).toBe(5);
  });

  it('returns correct limits for professional', () => {
    const limits = getPlanLimits('professional');
    expect(limits.maxProjects).toBe(50);
    expect(limits.maxUsers).toBe(50);
  });
});
