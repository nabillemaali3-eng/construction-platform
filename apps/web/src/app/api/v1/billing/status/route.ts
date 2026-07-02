import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { prisma } from '@construction/database';
import { STRIPE_PLANS } from '@/lib/stripe';
import { requirePermission } from '@/lib/permissions';

export async function GET() {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await requirePermission(user.id, 'billing.access');

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { companyId: true },
    });
    if (!dbUser) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'User not found' } }, { status: 404 });
    }

    const company = await prisma.company.findUnique({
      where: { id: dbUser.companyId },
      select: {
        id: true,
        subscriptionPlan: true,
        subscriptionStatus: true,
        trialEndsAt: true,
      },
    });

    if (!company) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Company not found' } }, { status: 404 });
    }

    const plan = STRIPE_PLANS[company.subscriptionPlan as keyof typeof STRIPE_PLANS];

    const onTrial = company.subscriptionStatus === 'trialing' && company.trialEndsAt
      ? new Date(company.trialEndsAt) > new Date()
      : false;

    return NextResponse.json({
      data: {
        ...company,
        trialEndsAt: company.trialEndsAt?.toISOString() ?? null,
        planName: plan?.name ?? 'Free',
        onTrial,
        isActive: company.subscriptionStatus === 'active' || company.subscriptionStatus === 'trialing',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch billing status';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
