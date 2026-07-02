import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { createPortalSession } from '@/lib/stripe-service';
import { getCurrentCompanyId } from '@/lib/project-service';
import { requirePermission } from '@/lib/permissions';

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
    const returnUrl = body.returnUrl ?? `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings/billing`;
    const session = await createPortalSession(companyId, returnUrl);

    return NextResponse.json({ data: { url: session.url } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create portal session';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
