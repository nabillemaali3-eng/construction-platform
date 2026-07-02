import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-service';
import { prisma } from '@construction/database';
import { createServerAuthClient } from '@construction/auth/server';

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    return NextResponse.json({ data: user });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch user';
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
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    const body = await request.json();
    const { firstName, lastName, phone, jobTitle, preferredLanguage } = body;

    const updated = await prisma.user.update({
      where: { id: authUser.id },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(jobTitle !== undefined && { jobTitle }),
        ...(preferredLanguage !== undefined && { preferredLanguage }),
      },
    });

    return NextResponse.json({
      data: {
        id: updated.id,
        companyId: updated.companyId,
        email: updated.email,
        firstName: updated.firstName,
        lastName: updated.lastName,
        phone: updated.phone,
        jobTitle: updated.jobTitle,
        photoUrl: updated.photoUrl,
        preferredLanguage: updated.preferredLanguage,
        isActive: updated.isActive,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update profile';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
