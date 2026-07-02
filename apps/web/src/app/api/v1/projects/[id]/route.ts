import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { getProject, updateProject, deleteProject, getCurrentCompanyId } from '@/lib/project-service';
import { requirePermission } from '@/lib/permissions';
import { prisma } from '@construction/database';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const companyId = await getCurrentCompanyId();
    const project = await prisma.project.findFirst({
      where: { id, companyId, deletedAt: null },
      include: {
        projectManager: {
          select: { id: true, firstName: true, lastName: true, photoUrl: true, email: true },
        },
        _count: { select: { members: true, tasks: true, sites: true } },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: project });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch project';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    await requirePermission(authUser.id, 'projects.edit');

    const companyId = await getCurrentCompanyId();
    const existing = await prisma.project.findFirst({
      where: { id, companyId, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 },
      );
    }

    const body = await request.json();
    const project = await updateProject(id, {
      name: body.name,
      description: body.description,
      location: body.location,
      clientName: body.clientName,
      status: body.status,
      priority: body.priority,
      startDate: body.startDate,
      endDate: body.endDate,
      budget: body.budget !== undefined ? Number(body.budget) : undefined,
      currency: body.currency,
      projectManagerId: body.projectManagerId,
    });

    return NextResponse.json({ data: project });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update project';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    await requirePermission(authUser.id, 'projects.delete');

    const companyId = await getCurrentCompanyId();
    const existing = await prisma.project.findFirst({
      where: { id, companyId, deletedAt: null },
    });

    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Project not found' } },
        { status: 404 },
      );
    }

    await deleteProject(id);

    return NextResponse.json({ data: null });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete project';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
