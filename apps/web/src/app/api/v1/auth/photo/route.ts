import { NextResponse } from 'next/server';
import { createServerAuthClient } from '@construction/auth/server';
import { createAdminClient } from '@construction/auth/admin';
import { prisma } from '@construction/database';

export async function POST(request: Request) {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('photo') as File | null;
    if (!file) {
      return NextResponse.json({ error: { code: 'NO_FILE', message: 'No photo file provided' } }, { status: 400 });
    }

    const fileExt = file.name.split('.').pop() ?? 'jpg';
    const fileName = `user-${authUser.id}/photo.${fileExt}`;

    const supabaseAdmin = createAdminClient();
    const { error: uploadError } = await supabaseAdmin.storage
      .from('avatars')
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      return NextResponse.json({ error: { code: 'UPLOAD_FAILED', message: uploadError.message } }, { status: 500 });
    }

    const { data: urlData } = supabaseAdmin.storage.from('avatars').getPublicUrl(fileName);

    await prisma.user.update({
      where: { id: authUser.id },
      data: { photoUrl: urlData.publicUrl },
    });

    return NextResponse.json({ data: { photoUrl: urlData.publicUrl } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to upload photo';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const supabase = await createServerAuthClient();
    const { data: { user: authUser }, error } = await supabase.auth.getUser();
    if (error || !authUser) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: authUser.id },
      data: { photoUrl: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove photo';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
