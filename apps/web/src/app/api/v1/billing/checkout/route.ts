import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { createCheckoutSession } from '@/lib/stripe-service';
import { getCurrentCompanyId } from '@/lib/project-service';
import { requirePermission } from '@/lib/permissions';
import { STRIPE_PLANS, type PlanId } from '@/lib/stripe';

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(user.id, 'billing.access');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();

    const planId = body.planId as string;
    if (!planId || !(planId in STRIPE_PLANS)) {
      return NextResponse.json({ error: { code: 'INVALID_PLAN', message: 'Invalid plan ID' } }, { status: 400 });
    }

    const returnUrl = body.returnUrl ?? `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings/billing`;
    const session = await createCheckoutSession(companyId, planId as PlanId, returnUrl);

    return NextResponse.json({ data: { url: session.url } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create checkout session';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
