import { NextResponse } from 'next/server';
import { updateTestSample, deleteTestSample } from '@/lib/concrete-service';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const sample = await updateTestSample(id, body);
    return NextResponse.json(sample);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update test sample' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await deleteTestSample(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete test sample' }, { status: 500 });
  }
}
