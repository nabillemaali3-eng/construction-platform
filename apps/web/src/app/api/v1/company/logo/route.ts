import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { createAdminClient } from '@construction/auth/admin';
import { prisma } from '@construction/database';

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

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    const formData = await request.formData();
    const file = formData.get('logo') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: { code: 'NO_FILE', message: 'No logo file provided' } },
        { status: 400 },
      );
    }

    const fileExt = file.name.split('.').pop() ?? 'png';
    const fileName = `company-${dbUser.companyId}/logo.${fileExt}`;

    const supabaseAdmin = createAdminClient();
    const { error: uploadError } = await supabaseAdmin.storage
      .from('company-logos')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      return NextResponse.json(
        { error: { code: 'UPLOAD_FAILED', message: uploadError.message } },
        { status: 500 },
      );
    }

    const { data: urlData } = supabaseAdmin.storage
      .from('company-logos')
      .getPublicUrl(fileName);

    const company = await prisma.company.update({
      where: { id: dbUser.companyId },
      data: { logoUrl: urlData.publicUrl },
    });

    return NextResponse.json({ data: { logoUrl: company.logoUrl } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to upload logo';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();

    if (error || !authUser) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
        { status: 401 },
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { companyId: true },
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'User not found' } },
        { status: 404 },
      );
    }

    await prisma.company.update({
      where: { id: dbUser.companyId },
      data: { logoUrl: null },
    });

    return NextResponse.json({ data: { logoUrl: null } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove logo';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message } },
      { status: 500 },
    );
  }
}
