import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SYMPOSIUM_INFO } from '../data/symposiumData';
import { OFFICIAL_EXPORT_EVENTS } from './adminJsonExports';
import { loadDexusLogoDataUrl } from './pdfExport';

export const ALL_WINNERS_PDF_FILENAME = 'dexus-all-events-winners.pdf';

function safeCellText(value) {
  if (value === null || value === undefined) return '—';
  const str = String(value).trim();
  if (!str || str.toLowerCase() === 'null' || str.toLowerCase() === 'undefined') {
    return '—';
  }
  return str;
}

/**
 * Builds a print-ready A4 portrait jsPDF document containing First Prize and Second Prize
 * winners across all seven official DEXUS events, driven by the exact winners export payload.
 */
export function createAllWinnersPdfDoc({
  winnersExportPayload,
  logoDataUrl = null,
  generatedAt = new Date(),
} = {}) {
  if (!winnersExportPayload || !Array.isArray(winnersExportPayload.events)) {
    throw new Error('Invalid winners export payload.');
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 14;
  const bottomMargin = 18;
  const usableWidth = pageWidth - marginX * 2; // 182mm

  const eventByName = new Map(
    winnersExportPayload.events.map((ev) => [String(ev.eventName || '').trim(), ev])
  );

  // Always preserve the exact 7 official events in required order
  const orderedEvents = OFFICIAL_EXPORT_EVENTS.map((official) => {
    const matched = eventByName.get(official.name);
    return {
      eventName: official.name,
      winners: Array.isArray(matched?.winners) ? matched.winners : [],
      runnersUp: Array.isArray(matched?.runnersUp) ? matched.runnersUp : [],
    };
  });

  const totalFirstPrize = orderedEvents.reduce((sum, ev) => sum + ev.winners.length, 0);
  const totalSecondPrize = orderedEvents.reduce((sum, ev) => sum + ev.runnersUp.length, 0);

  const formattedDate =
    generatedAt instanceof Date
      ? generatedAt.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : String(generatedAt);

  // Cover / Page 1 Header Banner
  let cursorY = 12;
  const headerHeight = 26;

  doc.setFillColor(11, 18, 32); // #0B1220 DEXUS deep navy
  doc.roundedRect(marginX, cursorY, usableWidth, headerHeight, 3, 3, 'F');

  // Top cyan-to-fuchsia accent bar
  doc.setFillColor(4, 210, 253); // #04D2FD
  doc.rect(marginX, cursorY, usableWidth / 2, 1.4, 'F');
  doc.setFillColor(217, 70, 239); // #D946EF
  doc.rect(marginX + usableWidth / 2, cursorY, usableWidth / 2, 1.4, 'F');

  const textStartX = logoDataUrl ? marginX + 21 : marginX + 5;
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', marginX + 4, cursorY + 5, 14, 14);
    } catch {
      // Ignore invalid logo image data
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('DEXUS – WINNERS & RUNNERS-UP', textStartX, cursorY + 9.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(154, 216, 245); // #9AD8F5
  doc.text('First Prize & Second Prize', textStartX, cursorY + 15.5);

  const eventYearMeta = [SYMPOSIUM_INFO.title, SYMPOSIUM_INFO.dateDisplay]
    .filter(Boolean)
    .join('  ·  ');
  if (eventYearMeta) {
    doc.setFontSize(8.5);
    doc.setTextColor(203, 213, 225);
    doc.text(eventYearMeta, textStartX, cursorY + 21.5);
  }

  // Right-aligned counts & timestamp inside header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(64, 240, 255); // #40F0FF
  doc.text(
    `First Prize: ${totalFirstPrize}  |  Second Prize: ${totalSecondPrize}`,
    marginX + usableWidth - 5,
    cursorY + 10.5,
    { align: 'right' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated: ${formattedDate}`, marginX + usableWidth - 5, cursorY + 16.5, {
    align: 'right',
  });

  cursorY += headerHeight + 8;

  // Render each of the 7 official events in exact order
  orderedEvents.forEach((ev, idx) => {
    const hasRecords = ev.winners.length > 0 || ev.runnersUp.length > 0;
    const minRequiredSpace = hasRecords ? 38 : 26;

    if (cursorY + minRequiredSpace > pageHeight - bottomMargin) {
      doc.addPage();
      cursorY = 16;
    }

    // Event Section Header Bar
    doc.setFillColor(241, 245, 249); // slate-100
    doc.setDrawColor(203, 213, 225); // slate-300
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX, cursorY, usableWidth, 8.5, 1.5, 1.5, 'FD');

    doc.setFillColor(4, 210, 253); // cyan accent pill
    doc.rect(marginX, cursorY, 2.2, 8.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`${idx + 1}. ${ev.eventName.toUpperCase()}`, marginX + 5.5, cursorY + 5.7);

    const summaryLabel = hasRecords
      ? `${ev.winners.length} First  ·  ${ev.runnersUp.length} Second`
      : 'No results recorded';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(summaryLabel, marginX + usableWidth - 4, cursorY + 5.7, { align: 'right' });

    cursorY += 10.5;

    if (!hasRecords) {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(marginX, cursorY, usableWidth, 10, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('No winner data available', marginX + 5, cursorY + 6.3);
      cursorY += 15;
      return;
    }

    const bodyRows = [
      ...ev.winners.map((w) => [
        'First Prize',
        safeCellText(w.teamName),
        safeCellText(w.name),
        safeCellText(w.department),
        safeCellText(w.college),
      ]),
      ...ev.runnersUp.map((r) => [
        'Second Prize',
        safeCellText(r.teamName),
        safeCellText(r.name),
        safeCellText(r.department),
        safeCellText(r.college),
      ]),
    ];

    // Fixed column widths summing strictly to usableWidth (182mm): 24 + 28 + 38 + 42 + 50 = 182
    autoTable(doc, {
      startY: cursorY,
      margin: { top: 16, right: marginX, bottom: bottomMargin, left: marginX },
      tableWidth: usableWidth,
      head: [['Position', 'Team Name', 'Student Name', 'Individual Department', 'College']],
      body: bodyRows,
      showHead: 'everyPage',
      rowPageBreak: 'avoid',
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: { top: 2.6, right: 2.5, bottom: 2.6, left: 2.5 },
        overflow: 'linebreak',
        valign: 'top',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.25,
      },
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'left',
        valign: 'middle',
        cellPadding: { top: 3, right: 2.5, bottom: 3, left: 2.5 },
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 24, fontStyle: 'bold' },
        1: { cellWidth: 28, fontStyle: 'bold' },
        2: { cellWidth: 38, fontStyle: 'bold' },
        3: { cellWidth: 42 },
        4: { cellWidth: 50 },
      },
      didParseCell: (hookData) => {
        if (hookData.section === 'body' && hookData.column.index === 0) {
          const val = String(hookData.cell.raw || '');
          if (val === 'First Prize') {
            hookData.cell.styles.fillColor = [254, 243, 199]; // warm gold tint
            hookData.cell.styles.textColor = [146, 64, 14];
          } else if (val === 'Second Prize') {
            hookData.cell.styles.fillColor = [224, 242, 254]; // cool silver-cyan tint
            hookData.cell.styles.textColor = [7, 89, 133];
          }
        }
      },
    });

    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + 7;
  });

  // Consistent footer on every page
  const totalPages = doc.getNumberOfPages();
  const brandLabel = SYMPOSIUM_INFO.title || 'DEXUS';
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    doc.setPage(pageNum);
    const footerLineY = pageHeight - 12;
    const footerTextY = pageHeight - 7;

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(marginX, footerLineY, pageWidth - marginX, footerLineY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);

    doc.text(`${brandLabel}  ·  Official Winners & Runners-up`, marginX, footerTextY, {
      align: 'left',
    });
    doc.text(`Generated: ${formattedDate}`, pageWidth / 2, footerTextY, { align: 'center' });
    doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - marginX, footerTextY, {
      align: 'right',
    });
  }

  return doc;
}

/**
 * Generates and triggers the browser download of `dexus-all-events-winners.pdf`.
 */
export async function downloadAllWinnersPdf(winnersExportPayload) {
  const logoDataUrl = await loadDexusLogoDataUrl();
  const doc = createAllWinnersPdfDoc({
    winnersExportPayload,
    logoDataUrl,
    generatedAt: new Date(),
  });
  doc.save(ALL_WINNERS_PDF_FILENAME);
  return {
    filename: ALL_WINNERS_PDF_FILENAME,
    pageCount: doc.getNumberOfPages(),
  };
}
