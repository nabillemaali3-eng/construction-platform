import Stripe from 'stripe';

function createStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    // Return a dummy for environments where Stripe is not configured
    return {} as Stripe;
  }
  return new Stripe(key, {
    apiVersion: '2026-06-24.dahlia' as const,
    typescript: true,
  });
}

export const stripe = createStripe();

export const STRIPE_PLANS = {
  starter: {
    priceId: process.env.STRIPE_STARTER_PRICE_ID ?? '',
    name: 'Starter',
    description: 'For small teams getting started',
    maxProjects: 5,
    maxUsers: 10,
    maxStorage: 1, // GB
  },
  professional: {
    priceId: process.env.STRIPE_PROFESSIONAL_PRICE_ID ?? '',
    name: 'Professional',
    description: 'For growing construction companies',
    maxProjects: 50,
    maxUsers: 50,
    maxStorage: 10,
  },
  enterprise: {
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID ?? '',
    name: 'Enterprise',
    description: 'For large organizations',
    maxProjects: -1, // unlimited
    maxUsers: -1,
    maxStorage: 100,
  },
} as const;

export type PlanId = keyof typeof STRIPE_PLANS;

export function getPlanLimits(plan: string) {
  const key = plan as PlanId;
  return STRIPE_PLANS[key] ?? STRIPE_PLANS.starter;
}
