import { NextResponse } from 'next/server';
import { getCategories, createCategory } from '@/lib/category-service';
import { getCurrentCompanyId } from '@/lib/task-service';
import { requirePermission } from '@/lib/permissions';
import { createServerAuthClient } from '@construction/auth/server';

export async function GET() {
  try {
    const companyId = await getCurrentCompanyId();
    const categories = await getCategories(companyId);
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await requirePermission(user.id, 'categories.manage');
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const category = await createCategory(companyId, body);
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
