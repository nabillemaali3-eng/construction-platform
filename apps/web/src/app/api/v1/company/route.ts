import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompany, updateCompany } from '@/lib/company-service';

export async function GET() {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const company = await getCurrentCompany();

    if (!company) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Company not found' } },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: company });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch company';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const body = await request.json();

    if (body.name !== undefined && (typeof body.name !== 'string' || body.name.length < 2)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Company name must be at least 2 characters' } },
        { status: 400 },
      );
    }

    const company = await updateCompany(authUser.id, {
      name: body.name,
      website: body.website,
      phone: body.phone,
      address: body.address,
    });

    return NextResponse.json({ data: company });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update company';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
