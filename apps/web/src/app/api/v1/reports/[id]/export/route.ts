import { NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { prisma } from '@construction/database';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const report = await prisma.dailyReport.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, firstName: true, lastName: true } },
        company: { select: { name: true, logoUrl: true } },
        project: { select: { name: true, location: true } },
      },
    });
    if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 });

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(20);
    doc.text(report.company?.name ?? 'ConstructPro', pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(16);
    doc.text('Daily Report', pageWidth / 2, 32, { align: 'center' });

    doc.setFontSize(10);
    const projectName = report.project?.name ?? '-';
    const projectLocation = report.project?.location ?? '';
    doc.text(`Date: ${new Date(report.date).toLocaleDateString()}`, 14, 46);
    doc.text(`Project: ${projectName}`, 14, 53);
    if (projectLocation) doc.text(`Location: ${projectLocation}`, 14, 60);

    const lineHeight = report.project?.location ? 67 : 60;
    doc.line(14, lineHeight + 3, pageWidth - 14, lineHeight + 3);

    let y = lineHeight + 12;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(report.title, 14, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    if (report.weather || report.temperature) {
      const weatherParts = [];
      if (report.weather) weatherParts.push(`Weather: ${report.weather}`);
      if (report.temperature) weatherParts.push(`Temperature: ${report.temperature}°C`);
      doc.text(weatherParts.join('  |  '), 14, y);
      y += 7;
    }

    if (report.description) {
      const split = doc.splitTextToSize(report.description, pageWidth - 28);
      doc.text(split, 14, y);
      y += split.length * 5 + 5;
    }

    y = Math.max(y + 5, 140);

    (doc as any).autoTable({
      startY: y,
      head: [['Field', 'Value']],
      body: [
        ['Report ID', report.id],
        ['Created by', `${report.creator?.firstName ?? ''} ${report.creator?.lastName ?? ''}`],
        ['Created at', new Date(report.createdAt).toLocaleString()],
        ['Updated at', new Date(report.updatedAt).toLocaleString()],
      ],
      theme: 'striped',
      headStyles: { fillColor: [99, 102, 241] },
      margin: { top: 20 },
    });

    const pdfBytes = doc.output('arraybuffer');
    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="report-${id}.pdf"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate PDF';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });
  }
}
