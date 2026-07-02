import { prisma } from '@construction/database';
import { stripe, STRIPE_PLANS, type PlanId } from './stripe';
import type Stripe from 'stripe';

export async function getOrCreateStripeCustomer(companyId: string): Promise<string> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { id: true, name: true, stripeCustomerId: true },
  });
  if (!company) throw new Error('Company not found');

  if (company.stripeCustomerId) return company.stripeCustomerId;

  const customer = await stripe.customers.create({
    name: company.name,
    metadata: { companyId },
  });

  await prisma.company.update({
    where: { id: companyId },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export async function createCheckoutSession(
  companyId: string,
  planId: PlanId,
  returnUrl: string,
) {
  const customerId = await getOrCreateStripeCustomer(companyId);
  const plan = STRIPE_PLANS[planId];

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: plan.priceId, quantity: 1 }],
    success_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${returnUrl}?canceled=true`,
    metadata: { companyId, planId },
    allow_promotion_codes: true,
  });

  return session;
}

export async function createPortalSession(companyId: string, returnUrl: string) {
  const customerId = await getOrCreateStripeCustomer(companyId);

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}

export async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const customer = await stripe.customers.retrieve(customerId);
  if (customer.deleted || !('metadata' in customer)) return;

  const companyId = customer.metadata.companyId;
  if (!companyId) return;

  const planMap: Record<string, string> = {};
  for (const [planId, config] of Object.entries(STRIPE_PLANS)) {
    planMap[config.priceId] = planId;
  }

  const priceId = subscription.items.data[0]?.price.id;
  const planId = priceId ? (planMap[priceId] ?? 'free') : 'free';

  const statusMap: Record<string, string> = {
    active: 'active',
    trialing: 'trialing',
    past_due: 'past_due',
    canceled: 'canceled',
    unpaid: 'past_due',
    incomplete: 'trialing',
    incomplete_expired: 'canceled',
  };

  await prisma.company.update({
    where: { id: companyId },
    data: {
      subscriptionPlan: planId,
      subscriptionStatus: statusMap[subscription.status] ?? 'active',
      trialEndsAt: subscription.trial_end ? new Date(subscription.trial_end * 1000) : undefined,
      stripeSubscriptionId: subscription.id,
    },
  });
}

export async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  const customer = await stripe.customers.retrieve(customerId);
  if (customer.deleted || !('metadata' in customer)) return;
  if (!customer.metadata.companyId) return;

  await prisma.company.update({
    where: { id: customer.metadata.companyId },
    data: {
      subscriptionPlan: 'free',
      subscriptionStatus: 'canceled',
      stripeSubscriptionId: null,
    },
  });
}
