import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getCurrentCompanyId } from '@/lib/task-service';
import { getMaterials, createMaterial } from '@/lib/material-service';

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

    const companyId = await getCurrentCompanyId();
    const materials = await getMaterials(companyId);
    return NextResponse.json({ data: materials });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch materials';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const companyId = await getCurrentCompanyId();
    const body = await request.json();

    if (!body.name || !body.unit) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'name and unit are required' } },
        { status: 400 },
      );
    }

    const material = await createMaterial(companyId, body);
    return NextResponse.json({ data: material }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create material';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
