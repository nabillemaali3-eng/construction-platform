import { NextResponse } from 'next/server';
import { getTestSamples, createTestSample } from '@/lib/concrete-service';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const samples = await getTestSamples(id);
    return NextResponse.json(samples);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch test samples' }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const sample = await createTestSample(id, body);
    return NextResponse.json(sample, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create test sample' }, { status: 500 });
  }
}
