function escapePdfText(str = '') {
  return String(str)
    .replace(/[^\x20-\x7E]/g, 'INR ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates and triggers download of a formatted Trip Summary PDF.
 */
export function downloadTripSummaryPdf({
  groupName,
  totalSpent,
  settlementStatusText,
  contributions = [],
  categories = [],
  balances = [],
}) {
  const lines = [
    'EQUIBALANCE - TRIP SUMMARY REPORT',
    'Good Trips. Better Balance.',
    '------------------------------------------------------------',
    `Trip / Group: ${groupName}`,
    `Total Expenditure: INR ${Number(totalSpent || 0).toFixed(2)}`,
    `Settlement Status: ${settlementStatusText}`,
    '',
    'INDIVIDUAL CONTRIBUTIONS & SHARES:',
    ...contributions.map(
      (c) =>
        `  - ${c.name}: Paid INR ${Number(c.paid || 0).toFixed(2)} | Share INR ${Number(
          c.share || 0
        ).toFixed(2)}`
    ),
    '',
    'CATEGORY BREAKDOWN:',
    ...categories.map(
      (cat) =>
        `  - ${cat.category}: INR ${Number(cat.amount || 0).toFixed(2)} (${cat.percent}%)`
    ),
    '',
    'FINAL NET BALANCES:',
    ...balances.map((b) => {
      const val = Number(b.net || 0);
      const status =
        val > 0
          ? `Gets back INR ${val.toFixed(2)}`
          : val < 0
          ? `Owes INR ${Math.abs(val).toFixed(2)}`
          : 'Settled (INR 0.00)';
      return `  - ${b.name}: ${status}`;
    }),
  ];

  const textOps = [
    'BT',
    '/F1 11 Tf',
    '50 750 Td',
    '15 TL',
    ...lines.map((line, idx) =>
      idx === 0
        ? `(${escapePdfText(line)}) Tj`
        : `T* (${escapePdfText(line)}) Tj`
    ),
    'ET',
  ].join('\n');

  const streamBytes = textOps.length;
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${streamBytes} >>\nstream\n${textOps}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += `${obj}\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = (groupName || 'trip-summary')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `${safeSlug}-summary.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
