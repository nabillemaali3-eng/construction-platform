import { prisma } from '@construction/database';

export async function generateProgressReport(
  companyId: string,
  projectId: string,
  startDate: string,
  endDate: string,
  prompt?: string
): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    return 'AI report generation requires an OPENAI_API_KEY environment variable.';
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const [tasks, pours, usageLogs, transactions, punchItems, rfis] = await Promise.all([
    prisma.task.findMany({
      where: {
        companyId,
        projectId,
        status: 'completed',
        updatedAt: { gte: start, lte: end },
      },
      select: { id: true, title: true, updatedAt: true },
    }),
    prisma.concretePour.findMany({
      where: {
        companyId,
        projectId,
        date: { gte: start, lte: end },
      },
      select: { id: true, date: true, volume: true, grade: true },
    }),
    prisma.equipmentUsageLog.findMany({
      where: {
        date: { gte: start, lte: end },
        equipment: { companyId },
      },
      select: { id: true, date: true, hours: true, equipment: { select: { name: true } } },
    }),
    prisma.materialTransaction.findMany({
      where: {
        performedAt: { gte: start, lte: end },
        stock: { material: { companyId } },
      },
      select: {
        id: true,
        type: true,
        quantity: true,
        performedAt: true,
        stock: { select: { material: { select: { name: true } } } },
      },
    }),
    prisma.punchItem.findMany({
      where: {
        companyId,
        projectId,
        status: 'resolved',
        resolvedAt: { gte: start, lte: end },
      },
      select: { id: true, title: true, resolvedAt: true },
    }),
    prisma.rfi.findMany({
      where: {
        companyId,
        projectId,
        status: 'answered',
        respondedAt: { gte: start, lte: end },
      },
      select: { id: true, subject: true, respondedAt: true },
    }),
  ]);

  const totalHours = usageLogs.reduce((sum, log) => sum + Number(log.hours || 0), 0);
  const totalPourVolume = pours.reduce((sum, p) => sum + Number(p.volume || 0), 0);
  const totalTransactions = transactions.length;
  const transactionsIn = transactions.filter((t) => t.type === 'in').reduce((s, t) => s + Number(t.quantity), 0);
  const transactionsOut = transactions.filter((t) => t.type === 'out').reduce((s, t) => s + Number(t.quantity), 0);

  const dataSummary = [
    `Report Period: ${startDate} to ${endDate}`,
    '',
    `=== Task Completions ===`,
    `Completed tasks: ${tasks.length}`,
    ...tasks.map((t) => `- ${t.title} (${t.updatedAt?.toISOString().split('T')[0]})`),
    '',
    `=== Concrete Pours ===`,
    `Total pours: ${pours.length}, Total volume: ${totalPourVolume.toFixed(1)} m³`,
    ...pours.map((p) => `- ${p.date.toISOString().split('T')[0]}: ${Number(p.volume)} m³, Grade ${p.grade}`),
    '',
    `=== Equipment Usage ===`,
    `Total usage hours: ${totalHours.toFixed(1)}`,
    ...usageLogs.map((l) => `- ${l.equipment.name}: ${Number(l.hours)} hrs on ${l.date.toISOString().split('T')[0]}`),
    '',
    `=== Material Transactions ===`,
    `Total transactions: ${totalTransactions}`,
    `Materials in: ${transactionsIn.toFixed(1)} units`,
    `Materials out: ${transactionsOut.toFixed(1)} units`,
    ...transactions.map((t) =>
      `- ${t.type}: ${Number(t.quantity)} of ${t.stock.material.name} (${t.performedAt.toISOString().split('T')[0]})`
    ),
    '',
    `=== Punch Items Resolved ===`,
    `Resolved: ${punchItems.length}`,
    ...punchItems.map((p) => `- ${p.title} (${p.resolvedAt?.toISOString().split('T')[0]})`),
    '',
    `=== RFIs Answered ===`,
    `Answered: ${rfis.length}`,
    ...rfis.map((r) => `- ${r.subject} (${r.respondedAt?.toISOString().split('T')[0]})`),
  ].join('\n');

  const userPrompt = prompt || 'Generate a concise AI progress report summarizing the construction project data below. Highlight key achievements, issues, and overall progress.';

  const systemMessage = `You are a construction project management assistant. Generate a clear, professional progress report based on the following project data. Use the data provided to highlight: overall progress, task completion rate, concrete work completed, equipment utilization, material movement, punch item resolution, and RFI responsiveness.`;

  const messages = [
    { role: 'system' as const, content: systemMessage },
    { role: 'user' as const, content: `${userPrompt}\n\n${dataSummary}` },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 2048,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errorBody}`);
  }

  const result = await response.json();
  return (result.choices?.[0]?.message?.content || '').trim();
}
