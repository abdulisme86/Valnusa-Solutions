import PDFDocument from 'pdfkit';

export interface ReportSectionInput {
  heading: string;
  body: string;
}

export interface PdfRenderRequest {
  reportNumber: string;
  title: string;
  reportType: string;
  industry: string;
  clientName: string;
  issueDate: string;
  version: string;
  documentStatus: string;
  executiveSummary: string;
  missingInformation: string[];
  sections: ReportSectionInput[];
  disclaimer: string;
}

const NAVY = '#0A2540';
const NAVY_MID = '#0F4C81';
const CYAN = '#0891B2';
const SLATE_DARK = '#1E293B';
const SLATE_MUTED = '#475569';
const SLATE_LINE = '#CBD5E1';
const BG_TINT = '#F1F5F9';

export async function renderVtbaPdfBuffer(
  payload: PdfRenderRequest
): Promise<{ pdfBuffer: Buffer; pageCount: number }> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 64, bottom: 56, left: 52, right: 52 },
      bufferPages: true,
      info: {
        Title: `${payload.reportNumber} - ${payload.title}`,
        Author: 'VALNUSA Technical Business Advisor (VTBA)',
        Subject: payload.reportType,
        Creator: 'VALNUSA Industrial Technology & Engineering Solutions',
      },
    });

    let finalPageCount = 1;
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('error', (err: Error) => reject(err));
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(chunks);
      resolve({ pdfBuffer, pageCount: finalPageCount });
    });

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const contentWidth = pageWidth - 104;

    // =========================================================================
    // COVER PAGE (VALNUSA Navy, Cyan & White Identity)
    // =========================================================================
    doc.rect(0, 0, pageWidth, 210).fill(NAVY);
    doc.rect(0, 210, pageWidth, 6).fill(CYAN);

    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(22)
      .text('VALNUSA', 52, 52, { characterSpacing: 1.5 });

    doc
      .fillColor('#BAE6FD')
      .font('Helvetica')
      .fontSize(10)
      .text('Industrial Technology & Engineering Solutions  |  Powered by Excellence', 52, 82);

    doc
      .fillColor('#38BDF8')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(payload.reportType.toUpperCase(), 52, 128, { characterSpacing: 0.8 });

    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(19)
      .text(payload.title, 52, 148, { width: contentWidth, lineGap: 3 });

    // Document Control Metadata Card
    const metaTop = 250;
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('DOCUMENT CONTROL & IDENTIFICATION', 52, metaTop);

    doc
      .moveTo(52, metaTop + 18)
      .lineTo(pageWidth - 52, metaTop + 18)
      .strokeColor(CYAN)
      .lineWidth(1.5)
      .stroke();

    const metaRows: [string, string][] = [
      ['Report Number', payload.reportNumber],
      ['Report Type', payload.reportType],
      ['Client / Facility', payload.clientName],
      ['Industry Sector', payload.industry],
      ['Issue Date', payload.issueDate],
      ['Version', payload.version],
      ['Document Status', payload.documentStatus],
      ['Prepared By', 'VALNUSA Technical Business Advisor (VTBA)'],
    ];

    let rowY = metaTop + 30;
    for (const [label, value] of metaRows) {
      doc.rect(52, rowY, contentWidth, 26).fillAndStroke(BG_TINT, '#E2E8F0');
      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica-Bold')
        .fontSize(9)
        .text(label, 64, rowY + 8, { width: 145 });
      doc
        .fillColor(SLATE_DARK)
        .font('Helvetica')
        .fontSize(9.5)
        .text(value, 215, rowY + 8, { width: contentWidth - 175 });
      rowY += 26;
    }

    // Cover Page Technical Notice
    const noticeY = pageHeight - 155;
    doc.rect(52, noticeY, contentWidth, 88).fillAndStroke('#F8FAFC', SLATE_LINE);
    doc.rect(52, noticeY, 4, 88).fill(CYAN);
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('PRELIMINARY ADVISORY NOTICE', 68, noticeY + 12);
    doc
      .fillColor(SLATE_MUTED)
      .font('Helvetica')
      .fontSize(8.5)
      .text(
        'This document is an AI-assisted preliminary technical and business advisory report prepared from session inputs, attached materials, and stated assumptions. It is NOT a certified engineering report, inspection certificate, or approved engineering design. All field diagnostics, safety-critical actions, and capital decisions must be verified by qualified engineering personnel.',
        68,
        noticeY + 28,
        { width: contentWidth - 28, lineGap: 2.5 }
      );

    // =========================================================================
    // REPORT BODY PAGES
    // =========================================================================
    doc.addPage();

    const ensureSpace = (minHeight: number) => {
      if (doc.y + minHeight > pageHeight - 72) {
        doc.addPage();
      }
    };

    const drawSectionHeading = (heading: string) => {
      ensureSpace(44);
      doc.moveDown(0.5);
      const y = doc.y;
      doc.fillColor(NAVY_MID).font('Helvetica-Bold').fontSize(12.5).text(heading, 52, y, {
        width: contentWidth,
      });
      const afterY = doc.y + 3;
      doc
        .moveTo(52, afterY)
        .lineTo(pageWidth - 52, afterY)
        .strokeColor(CYAN)
        .lineWidth(1)
        .stroke();
      doc.y = afterY + 8;
    };

    const drawBodyText = (text: string) => {
      const paragraphs = (text || '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .split('\n');

      for (const rawLine of paragraphs) {
        const line = rawLine.trim();
        if (!line) {
          doc.moveDown(0.35);
          continue;
        }
        ensureSpace(22);
        const isBullet = line.startsWith('- ') || line.startsWith('* ');
        const cleanLine = isBullet ? `•  ${line.slice(2)}` : line;
        doc
          .fillColor(SLATE_DARK)
          .font('Helvetica')
          .fontSize(9.5)
          .text(cleanLine, isBullet ? 64 : 52, doc.y, {
            width: isBullet ? contentWidth - 12 : contentWidth,
            lineGap: 2.8,
            align: 'left',
          });
        doc.moveDown(0.25);
      }
    };

    // Executive Summary
    drawSectionHeading('Executive Summary');
    drawBodyText(payload.executiveSummary);

    // Missing Information & Verification Needs (if any)
    if (payload.missingInformation && payload.missingInformation.length > 0) {
      drawSectionHeading('Missing Information & Verification Requirements');
      for (const item of payload.missingInformation) {
        drawBodyText(`- ${item}`);
      }
    }

    // Dynamic Structured Report Sections
    for (const sec of payload.sections) {
      if (!sec || !sec.heading || !sec.body) continue;
      drawSectionHeading(sec.heading);
      drawBodyText(sec.body);
    }

    // Disclaimer Section
    drawSectionHeading('References and Technical Disclaimer');
    drawBodyText(
      payload.disclaimer ||
        'This AI-generated preliminary assessment is intended solely for advisory and planning support. It does not constitute a certified engineering report, statutory inspection certificate, or approved engineering design. Qualified site engineers must verify physical conditions, safety interlocks, and financial assumptions prior to implementation.'
    );

    // Stamp running headers and footers across all body pages (pages index 1..N-1)
    const range = doc.bufferedPageRange();
    finalPageCount = range.count;
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      if (i > 0) {
        doc.rect(0, 0, pageWidth, 40).fill(NAVY);
        doc.rect(0, 40, pageWidth, 2).fill(CYAN);
        doc
          .fillColor('#FFFFFF')
          .font('Helvetica-Bold')
          .fontSize(8.5)
          .text('VALNUSA  |  TECHNICAL BUSINESS ADVISOR', 52, 15);
        doc
          .fillColor('#BAE6FD')
          .font('Helvetica')
          .fontSize(8.5)
          .text(payload.reportNumber, 52, 15, { width: contentWidth, align: 'right' });
      }

      // Footer on every page
      doc
        .moveTo(52, pageHeight - 40)
        .lineTo(pageWidth - 52, pageHeight - 40)
        .strokeColor(SLATE_LINE)
        .lineWidth(0.75)
        .stroke();
      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text('VALNUSA — Industrial Technology & Engineering Solutions · Powered by Excellence', 52, pageHeight - 30, {
          width: contentWidth - 70,
        });
      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text(`Page ${i + 1} of ${range.count}`, 52, pageHeight - 30, {
          width: contentWidth,
          align: 'right',
        });
    }

    doc.end();
  });
}
