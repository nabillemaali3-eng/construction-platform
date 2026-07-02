import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { listProjects, createProject, getCurrentCompanyId } from '@/lib/project-service';
import { requirePermission } from '@/lib/permissions';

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
    const projects = await listProjects(companyId);

    return NextResponse.json({ data: projects });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch projects';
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

    await requirePermission(authUser.id, 'projects.create');

    const companyId = await getCurrentCompanyId();
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.length < 2) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Project name must be at least 2 characters' } },
        { status: 400 },
      );
    }

    const project = await createProject(companyId, authUser.id, {
      name: body.name,
      description: body.description,
      location: body.location,
      clientName: body.clientName,
      status: body.status,
      priority: body.priority,
      startDate: body.startDate,
      endDate: body.endDate,
      budget: body.budget ? Number(body.budget) : undefined,
      currency: body.currency,
      projectManagerId: body.projectManagerId,
    });

    return NextResponse.json({ data: project }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create project';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
