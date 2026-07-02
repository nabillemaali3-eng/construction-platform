import { NextResponse } from 'next/server';
import { generateProgressReport } from '@/lib/ai-report-generator';
import { getCurrentCompanyId, getCurrentUserId } from '@/lib/task-service';

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const companyId = await getCurrentCompanyId();
    const body = await request.json();
    const { projectId, startDate, endDate, prompt } = body;

    if (!projectId || !startDate || !endDate) {
      return NextResponse.json({ error: 'projectId, startDate, and endDate are required' }, { status: 400 });
    }

    const report = await generateProgressReport(companyId, projectId, startDate, endDate, prompt);
    return NextResponse.json({ data: { report } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate AI report';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
