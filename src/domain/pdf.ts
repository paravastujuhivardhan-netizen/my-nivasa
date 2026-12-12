import { DocumentRecord } from './types';
import { formatShortDate } from './format';

/**
 * Normalizes strings into WinAnsi-safe ASCII for standard PDF Type1 Helvetica.
 */
function toPdfAscii(input: string): string {
  return input
    .replace(/₹/g, 'Rs. ')
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function escapePdfString(text: string): string {
  return toPdfAscii(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = toPdfAscii(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid, self-contained single-page PDF 1.4 binary for any sample document or invoice.
 */
export function buildSampleDocumentPdfBlob(doc: DocumentRecord, propertyLabel: string): Blob {
  const headerLines = [
    'MY NIVASA  |  SAMPLE PROPERTY RECORD (LUCKNOW DEMO)',
    doc.isSampleDocument ? '[SAMPLE DOCUMENT / GENERATED FOR DEMO]' : '[DEMO RECORD]',
    `Title: ${doc.title}`,
    `Property: ${propertyLabel}`,
    `Category: ${doc.type.replace(/_/g, ' ').toUpperCase()}   |   Date: ${formatShortDate(doc.date)}`,
  ];

  if (doc.vendorName) {
    headerLines.push(`Vendor: ${doc.vendorName}`);
  }
  if (doc.approvedReference) {
    headerLines.push(`Reference: ${doc.approvedReference}`);
  }
  if (doc.amountPaise !== undefined) {
    const rupees = (doc.amountPaise / 100).toLocaleString('en-IN', {
      minimumFractionDigits: doc.amountPaise % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
    headerLines.push(`Amount: Rs. ${rupees}`);
  }

  const bodyLines = [
    ...headerLines,
    '------------------------------------------------------------------------------------',
    ...doc.lines.flatMap((line) => wrapLine(line, 84)),
    '------------------------------------------------------------------------------------',
    'Issued within the My Nivasa Lucknow Demo Workspace. Fictional sample data only.',
  ].slice(0, 44);

  const commands: string[] = ['BT', '/F1 11 Tf', '50 760 Td', '15 TL'];
  bodyLines.forEach((line, index) => {
    const escaped = escapePdfString(line);
    if (index === 0) {
      commands.push(`(${escaped}) Tj`);
    } else {
      commands.push(`T* (${escaped}) Tj`);
    }
  });
  commands.push('ET');

  const streamContent = commands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    const off = offsets[i] ?? 0;
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function triggerSampleDocumentDownload(doc: DocumentRecord, propertyLabel: string): void {
  const blob = buildSampleDocumentPdfBlob(doc, propertyLabel);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = doc.fileName.endsWith('.pdf') ? doc.fileName : `${doc.fileName}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
