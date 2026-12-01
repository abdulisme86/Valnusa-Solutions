import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// White Clean International Engineering Standard Palette (VALNUSA Identity)
const NAVY = '#101E3A';
const BLUE = '#1686C8';
const CYAN = '#38BDF8';
const INK = '#0F172A';
const SLATE_TEXT = '#334155';
const SLATE_MUTED = '#64748B';
const BORDER_LIGHT = '#CBD5E1';
const BORDER_SUBTLE = '#E2E8F0';
const SURFACE_SUBTLE = '#F8FAFC';

function resolveHeaderLogoPath(): string | null {
  const candidates = [
    path.resolve(__dirname, '..', 'public', 'assets', 'valnusa-logo-header.png'),
    path.resolve(process.cwd(), 'public', 'assets', 'valnusa-logo-header.png'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function cleanInlineMarkdown(text: string): string {
  return (text || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)');
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!isTableRow(trimmed)) return false;
  const cells = trimmed
    .slice(1, -1)
    .split('|')
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .slice(1, -1)
    .split('|')
    .map((c) => cleanInlineMarkdown(c.trim()));
}

export async function renderValnusaPdfBuffer(
  payload: PdfRenderRequest
): Promise<{ pdfBuffer: Buffer; pageCount: number }> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 68, bottom: 60, left: 54, right: 54 },
      bufferPages: true,
      info: {
        Title: `${payload.reportNumber} - ${payload.title}`,
        Author: 'VALNUSA — Industrial Maintenance & Reliability Solutions',
        Subject: payload.reportType,
        Creator: 'VALNUSA Engineering & Business Report Studio',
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

    const pageWidth = doc.page.width; // 595.28pt
    const pageHeight = doc.page.height; // 841.89pt
    const marginX = 54;
    const contentWidth = pageWidth - marginX * 2; // 487.28pt
    const bodyBottomLimit = pageHeight - 66;
    const logoPath = resolveHeaderLogoPath();

    const ensureSpace = (minHeight: number) => {
      if (doc.y + minHeight > bodyBottomLimit) {
        doc.addPage();
      }
    };

    // =========================================================================
    // COVER PAGE — WHITE CLEAN INTERNATIONAL ENGINEERING DOCUMENT STANDARD
    // =========================================================================
    // Crisp thin top accent rule (no heavy dark block)
    doc.rect(0, 0, pageWidth * 0.72, 3).fill(NAVY);
    doc.rect(pageWidth * 0.72, 0, pageWidth * 0.28, 3).fill(CYAN);

    // Top-left official VALNUSA header logo on clean white canvas
    if (logoPath) {
      try {
        doc.image(logoPath, marginX, 34, { height: 32 });
      } catch {
        doc
          .fillColor(NAVY)
          .font('Helvetica-Bold')
          .fontSize(18)
          .text('VALNUSA', marginX, 36, { characterSpacing: 1.2 });
        doc
          .fillColor(SLATE_MUTED)
          .font('Helvetica')
          .fontSize(8)
          .text('POWERED BY EXCELLENCE', marginX, 56, { characterSpacing: 0.8 });
      }
    } else {
      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(18)
        .text('VALNUSA', marginX, 36, { characterSpacing: 1.2 });
      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text('POWERED BY EXCELLENCE', marginX, 56, { characterSpacing: 0.8 });
    }

    // Top-right ISO-style Document Control Box on white paper
    const idBoxW = 190;
    const idBoxX = pageWidth - marginX - idBoxW;
    doc.rect(idBoxX, 32, idBoxW, 44).fillAndStroke('#FFFFFF', BORDER_LIGHT);
    doc
      .fillColor(SLATE_MUTED)
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .text('DOCUMENT NO.', idBoxX + 10, 39, { width: 80 });
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text(payload.reportNumber, idBoxX + 76, 38, { width: idBoxW - 86, align: 'right' });

    doc
      .fillColor(SLATE_MUTED)
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .text('REV / DATE', idBoxX + 10, 56, { width: 80 });
    doc
      .fillColor(INK)
      .font('Helvetica')
      .fontSize(8.5)
      .text(`v${payload.version} · ${payload.issueDate}`, idBoxX + 76, 55, {
        width: idBoxW - 86,
        align: 'right',
      });

    // Hairline Letterhead Divider
    doc
      .moveTo(marginX, 94)
      .lineTo(pageWidth - marginX, 94)
      .strokeColor(BORDER_LIGHT)
      .lineWidth(0.75)
      .stroke();

    // Report Classification & Title Block on pure white canvas
    doc
      .fillColor(BLUE)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(payload.reportType.toUpperCase(), marginX, 122, {
        characterSpacing: 0.9,
        width: contentWidth,
      });

    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(payload.title, marginX, 142, {
        width: contentWidth,
        lineGap: 4,
      });

    const afterTitleY = doc.y + 10;
    doc
      .fillColor(SLATE_MUTED)
      .font('Helvetica')
      .fontSize(10.5)
      .text(`${payload.clientName}  ·  ${payload.industry}`, marginX, afterTitleY, {
        width: contentWidth,
      });

    const titleRuleY = doc.y + 16;
    doc
      .moveTo(marginX, titleRuleY)
      .lineTo(marginX + 64, titleRuleY)
      .strokeColor(BLUE)
      .lineWidth(2)
      .stroke();
    doc
      .moveTo(marginX + 64, titleRuleY)
      .lineTo(pageWidth - marginX, titleRuleY)
      .strokeColor(BORDER_SUBTLE)
      .lineWidth(0.75)
      .stroke();

    // Table 1: ISO-Style Document Control & Identification Table
    let cursorY = titleRuleY + 26;
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text('DOCUMENT CONTROL & IDENTIFICATION', marginX, cursorY, {
        characterSpacing: 0.5,
      });

    cursorY += 16;

    const metaRows: [string, string][] = [
      ['Report Number', payload.reportNumber],
      ['Document Type', payload.reportType],
      ['Client / Facility', payload.clientName],
      ['Industry Sector', payload.industry],
      ['Issue Date', payload.issueDate],
      ['Revision / Version', `v${payload.version}`],
      ['Document Status', payload.documentStatus],
      ['Prepared By', 'VALNUSA — Industrial Maintenance & Reliability Solutions'],
    ];

    const labelColW = 152;
    const valueColW = contentWidth - labelColW;

    for (let idx = 0; idx < metaRows.length; idx++) {
      const [label, value] = metaRows[idx];
      const valHeight = doc.heightOfString(value, { width: valueColW - 20 });
      const rowH = Math.max(23, valHeight + 11);

      doc
        .rect(marginX, cursorY, contentWidth, rowH)
        .fillAndStroke(idx % 2 === 0 ? '#FFFFFF' : SURFACE_SUBTLE, BORDER_SUBTLE);
      doc
        .moveTo(marginX + labelColW, cursorY)
        .lineTo(marginX + labelColW, cursorY + rowH)
        .strokeColor(BORDER_SUBTLE)
        .lineWidth(0.75)
        .stroke();

      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica-Bold')
        .fontSize(8.5)
        .text(label, marginX + 10, cursorY + 7, { width: labelColW - 18 });

      doc
        .fillColor(INK)
        .font('Helvetica')
        .fontSize(9)
        .text(value, marginX + labelColW + 10, cursorY + 7, { width: valueColW - 20 });

      cursorY += rowH;
    }

    // Table 2: Report Contents Index (when space allows on cover page)
    const tocItems: string[] = [
      'Executive Summary',
      ...(payload.missingInformation.length > 0
        ? ['Information Gaps & Field Verification Requirements']
        : []),
      ...payload.sections.filter((s) => s && s.heading).map((s) => s.heading),
      'References, Governance & Technical Disclaimer',
    ];

    const noticeHeight = 82;
    const noticeY = pageHeight - 54 - noticeHeight;

    if (cursorY + 28 + Math.min(tocItems.length, 10) * 14 < noticeY - 16) {
      cursorY += 22;
      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text('REPORT CONTENTS', marginX, cursorY, { characterSpacing: 0.5 });
      cursorY += 14;

      doc
        .moveTo(marginX, cursorY)
        .lineTo(pageWidth - marginX, cursorY)
        .strokeColor(BORDER_SUBTLE)
        .lineWidth(0.75)
        .stroke();
      cursorY += 8;

      for (let tIdx = 0; tIdx < tocItems.length && cursorY + 16 < noticeY - 10; tIdx++) {
        doc
          .fillColor(SLATE_TEXT)
          .font('Helvetica')
          .fontSize(8.5)
          .text(cleanInlineMarkdown(tocItems[tIdx]), marginX + 4, cursorY, {
            width: contentWidth - 8,
          });
        cursorY = Math.max(cursorY + 13, doc.y + 2);
      }
    }

    // Cover Page Technical Notice (Clean bordered white box, no thick side bar)
    doc.rect(marginX, noticeY, contentWidth, noticeHeight).fillAndStroke(SURFACE_SUBTLE, BORDER_LIGHT);
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('PRELIMINARY ENGINEERING & ADVISORY NOTICE', marginX + 14, noticeY + 11, {
        characterSpacing: 0.4,
      });
    doc
      .fillColor(SLATE_TEXT)
      .font('Helvetica')
      .fontSize(8.2)
      .text(
        'This document is an AI-assisted preliminary technical and business advisory report prepared strictly from session records, attached specifications, and explicitly stated assumptions. It does NOT constitute a certified engineering report, statutory inspection certificate, or issued-for-construction (IFC) design. All field measurements, safety interlocks, and capital commitments must be verified by qualified engineers prior to execution.',
        marginX + 14,
        noticeY + 26,
        { width: contentWidth - 28, lineGap: 2.3 }
      );

    // =========================================================================
    // REPORT BODY PAGES — WHITE CLEAN INTERNATIONAL TYPOGRAPHY
    // =========================================================================
    doc.addPage();

    const drawSectionHeading = (heading: string) => {
      ensureSpace(46);
      doc.moveDown(0.55);
      const cleanHeading = cleanInlineMarkdown(heading);
      const y = doc.y;
      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(cleanHeading, marginX, y, {
          width: contentWidth,
        });
      const ruleY = doc.y + 4;
      doc
        .moveTo(marginX, ruleY)
        .lineTo(marginX + 38, ruleY)
        .strokeColor(BLUE)
        .lineWidth(1.5)
        .stroke();
      doc
        .moveTo(marginX + 38, ruleY)
        .lineTo(pageWidth - marginX, ruleY)
        .strokeColor(BORDER_SUBTLE)
        .lineWidth(0.75)
        .stroke();
      doc.y = ruleY + 9;
    };

    const drawSubheading = (heading: string) => {
      ensureSpace(26);
      doc.moveDown(0.3);
      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(10)
        .text(cleanInlineMarkdown(heading), marginX, doc.y, {
          width: contentWidth,
        });
      doc.moveDown(0.2);
    };

    const drawPdfTable = (rows: string[][]) => {
      if (rows.length === 0) return;
      const colCount = Math.max(...rows.map((r) => r.length));
      if (colCount <= 0) return;

      const colWidth = contentWidth / colCount;
      const cellPadX = 6;
      const cellPadY = 5;

      const renderRow = (cells: string[], isHeader: boolean) => {
        doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.2);
        let maxCellH = 18;
        for (let c = 0; c < colCount; c++) {
          const text = cells[c] || '';
          const h = doc.heightOfString(text, { width: Math.max(20, colWidth - cellPadX * 2) });
          maxCellH = Math.max(maxCellH, h + cellPadY * 2);
        }

        if (doc.y + maxCellH > bodyBottomLimit) {
          doc.addPage();
        }

        const startY = doc.y;
        for (let c = 0; c < colCount; c++) {
          const cellX = marginX + c * colWidth;
          const cellText = cells[c] || '';
          doc
            .rect(cellX, startY, colWidth, maxCellH)
            .fillAndStroke(isHeader ? SURFACE_SUBTLE : '#FFFFFF', BORDER_LIGHT);
          doc
            .fillColor(isHeader ? NAVY : SLATE_TEXT)
            .font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
            .fontSize(8.2)
            .text(cellText, cellX + cellPadX, startY + cellPadY, {
              width: Math.max(20, colWidth - cellPadX * 2),
              lineGap: 1.8,
            });
        }
        doc.y = startY + maxCellH;
      };

      doc.moveDown(0.2);
      renderRow(rows[0], true);
      for (let r = 1; r < rows.length; r++) {
        renderRow(rows[r], false);
      }
      doc.moveDown(0.45);
    };

    const drawBodyText = (text: string) => {
      const lines = (text || '').split('\n');
      let i = 0;

      while (i < lines.length) {
        const rawLine = lines[i];
        const trimmed = rawLine.trim();

        if (!trimmed) {
          doc.moveDown(0.32);
          i++;
          continue;
        }

        // Detect Markdown table blocks
        if (isTableRow(trimmed)) {
          const tableRows: string[][] = [];
          while (i < lines.length && isTableRow(lines[i].trim())) {
            const candidate = lines[i].trim();
            if (!isTableSeparator(candidate)) {
              tableRows.push(parseTableCells(candidate));
            }
            i++;
          }
          drawPdfTable(tableRows);
          continue;
        }

        // Subheadings (### or ##)
        const headingMatch = trimmed.match(/^#{2,4}\s+(.+)$/);
        if (headingMatch) {
          drawSubheading(headingMatch[1]);
          i++;
          continue;
        }

        // Bullets (- or *)
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const itemText = cleanInlineMarkdown(trimmed.slice(2).trim());
          ensureSpace(20);
          const itemY = doc.y;
          doc
            .fillColor(BLUE)
            .font('Helvetica-Bold')
            .fontSize(9.5)
            .text('•', marginX + 6, itemY, { width: 10 });
          doc
            .fillColor(SLATE_TEXT)
            .font('Helvetica')
            .fontSize(9.3)
            .text(itemText, marginX + 18, itemY, {
              width: contentWidth - 18,
              lineGap: 2.8,
            });
          doc.moveDown(0.22);
          i++;
          continue;
        }

        // Numbered list items (1. , 2. )
        const numMatch = trimmed.match(/^(\d+[.)])\s+(.+)$/);
        if (numMatch) {
          const marker = numMatch[1];
          const itemText = cleanInlineMarkdown(numMatch[2].trim());
          ensureSpace(20);
          const itemY = doc.y;
          doc
            .fillColor(NAVY)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(marker, marginX + 4, itemY, { width: 20 });
          doc
            .fillColor(SLATE_TEXT)
            .font('Helvetica')
            .fontSize(9.3)
            .text(itemText, marginX + 24, itemY, {
              width: contentWidth - 24,
              lineGap: 2.8,
            });
          doc.moveDown(0.24);
          i++;
          continue;
        }

        // Standard paragraph
        const cleanLine = cleanInlineMarkdown(trimmed);
        ensureSpace(20);
        doc
          .fillColor(SLATE_TEXT)
          .font('Helvetica')
          .fontSize(9.5)
          .text(cleanLine, marginX, doc.y, {
            width: contentWidth,
            lineGap: 3,
            align: 'left',
          });
        doc.moveDown(0.28);
        i++;
      }
    };

    // 1. Executive Summary (Clean White Framed Callout)
    drawSectionHeading('Executive Summary');
    drawBodyText(payload.executiveSummary);

    // 2. Verification & Missing Information (Clean Neutral Checklist)
    if (payload.missingInformation && payload.missingInformation.length > 0) {
      drawSectionHeading('Information Gaps & Field Verification Requirements');
      for (const item of payload.missingInformation) {
        drawBodyText(`- ${item}`);
      }
    }

    // 3. Structured Engineering / Business Report Sections
    for (const sec of payload.sections) {
      if (!sec || !sec.heading || !sec.body) continue;
      drawSectionHeading(sec.heading);
      drawBodyText(sec.body);
    }

    // 4. References, Governance & Technical Disclaimer
    drawSectionHeading('References, Governance & Technical Disclaimer');
    drawBodyText(
      payload.disclaimer ||
        'This AI-assisted preliminary assessment is intended solely for engineering advisory, diagnostic scoping, and business evaluation support. It does not constitute a certified engineering report, statutory inspection certificate, or issued-for-construction engineering design. Qualified engineers must validate field operating parameters, safety relief/interlock settings, and financial assumptions prior to capital or operational execution.'
    );

    // 5. International Standard Document Sign-Off Block
    ensureSpace(88);
    doc.moveDown(0.7);
    const signTop = doc.y;
    doc
      .fillColor(NAVY)
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('DOCUMENT REVIEW & VERIFICATION RECORD', marginX, signTop, {
        characterSpacing: 0.4,
      });

    const tableY = signTop + 14;
    const signColW = contentWidth / 3;
    const signHeaders = ['Prepared By (Advisory)', 'Site Engineering Review', 'Client Acceptance'];
    const signBodies = [
      `VALNUSA · PALAPA (Mr. Palapa)\nDate: ${payload.issueDate}`,
      'Name: ____________________\nDate: ____________________',
      'Name: ____________________\nDate: ____________________',
    ];

    for (let c = 0; c < 3; c++) {
      const cx = marginX + c * signColW;
      doc.rect(cx, tableY, signColW, 20).fillAndStroke(SURFACE_SUBTLE, BORDER_LIGHT);
      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(signHeaders[c], cx + 8, tableY + 6, { width: signColW - 16 });

      doc.rect(cx, tableY + 20, signColW, 38).fillAndStroke('#FFFFFF', BORDER_LIGHT);
      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica')
        .fontSize(8)
        .text(signBodies[c], cx + 8, tableY + 28, { width: signColW - 16, lineGap: 4 });
    }

    // =========================================================================
    // WHITE CLEAN RUNNING HEADERS & FOOTERS ON ALL PAGES
    // =========================================================================
    const range = doc.bufferedPageRange();
    finalPageCount = range.count;
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      // Temporarily clear bottom margin so writing footer never triggers extra blank page
      const savedBottomMargin = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      if (i > 0) {
        // Subtle white clean running header with thin bottom rule
        doc
          .fillColor(NAVY)
          .font('Helvetica-Bold')
          .fontSize(8)
          .text('VALNUSA', marginX, 24, { continued: true, lineBreak: false })
          .fillColor(SLATE_MUTED)
          .font('Helvetica')
          .text('  |  Industrial Maintenance & Reliability Solutions', { lineBreak: false });

        doc
          .fillColor(SLATE_MUTED)
          .font('Helvetica')
          .fontSize(8)
          .text(`${payload.reportNumber}  ·  v${payload.version}`, marginX, 24, {
            width: contentWidth,
            align: 'right',
            lineBreak: false,
          });

        doc
          .moveTo(marginX, 42)
          .lineTo(pageWidth - marginX, 42)
          .strokeColor(BORDER_LIGHT)
          .lineWidth(0.6)
          .stroke();
      }

      // Clean white running footer on every page
      doc
        .moveTo(marginX, pageHeight - 42)
        .lineTo(pageWidth - marginX, pageHeight - 42)
        .strokeColor(BORDER_LIGHT)
        .lineWidth(0.6)
        .stroke();

      doc
        .fillColor(SLATE_MUTED)
        .font('Helvetica')
        .fontSize(7.8)
        .text(
          `${payload.clientName}  ·  ${payload.documentStatus}`,
          marginX,
          pageHeight - 32,
          { width: contentWidth - 80, lineBreak: false }
        );

      doc
        .fillColor(NAVY)
        .font('Helvetica-Bold')
        .fontSize(7.8)
        .text(`Page ${i + 1} of ${range.count}`, marginX, pageHeight - 32, {
          width: contentWidth,
          align: 'right',
          lineBreak: false,
        });

      doc.page.margins.bottom = savedBottomMargin;
    }

    doc.end();
  });
}
