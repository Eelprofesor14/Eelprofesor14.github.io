/**
 * Pure client-side zero-dependency PDF 1.4 Photo Report Generator.
 * Supports 2 photos/page (large technical view) and 4 photos/page (compact grid).
 * Embeds raw JPEG bytes via /DCTDecode with zero external CDN libraries.
 */

const PAGE_W = 595.28; // A4 width in pt
const PAGE_H = 841.89; // A4 height in pt
const MARGIN = 34;

function pdfAscii(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + (cur ? ' ' : '') + w).length <= maxChars) {
      cur += (cur ? ' ' : '') + w;
    } else {
      if (cur) lines.push(cur);
      cur = w.slice(0, maxChars);
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function concatBytes(parts) {
  const total = parts.reduce((s, p) => s + p.byteLength, 0);
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.byteLength;
  }
  return out;
}

const enc = new TextEncoder();
const b = (s) => enc.encode(s);

/**
 * options: {
 *   projectName, client, technician, notes, dateStr, perPage (2 or 4),
 *   photos: Array<{ filename, tag, note, width, height, jpegBytes: Uint8Array, timestampStr }>
 * }
 */
export function buildPdfReport(options) {
  const perPage = options.perPage === 4 ? 4 : 2;
  const photos = options.photos || [];
  const objects = []; // 1-indexed via objects[id - 1]
  const addObj = (bytes) => {
    objects.push(bytes);
    return objects.length;
  };

  // Reserve Catalog (1), Pages (2), Fonts (3 Helvetica, 4 Helvetica-Bold)
  addObj(b('')); // 1 placeholder
  addObj(b('')); // 2 placeholder
  const fontRegId = addObj(b('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'));
  const fontBoldId = addObj(b('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'));

  const pageIds = [];
  const chunks = [];
  for (let i = 0; i < photos.length; i += perPage) {
    chunks.push(photos.slice(i, i + perPage));
  }
  if (chunks.length === 0) chunks.push([]);

  chunks.forEach((group, pageIdx) => {
    const imgRefs = [];
    const xObjDictEntries = [];

    group.forEach((p, idx) => {
      const jpg = p.jpegBytes instanceof Uint8Array ? p.jpegBytes : new Uint8Array(p.jpegBytes);
      const pw = Math.max(1, Math.round(p.width || 1200));
      const ph = Math.max(1, Math.round(p.height || 900));
      const header = b(
        `<< /Type /XObject /Subtype /Image /Width ${pw} /Height ${ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.byteLength} >>\nstream\n`
      );
      const footer = b('\nendstream');
      const imgId = addObj(concatBytes([header, jpg, footer]));
      const refName = `Im${idx}`;
      imgRefs.push({ refName, photo: p, pw, ph });
      xObjDictEntries.push(`/${refName} ${imgId} 0 R`);
    });

    const cmds = [];
    // Top Header Band
    const headerH = pageIdx === 0 ? 78 : 42;
    cmds.push(`0.06 0.09 0.16 rg ${MARGIN} ${PAGE_H - MARGIN - headerH} ${PAGE_W - MARGIN * 2} ${headerH} re f`);
    cmds.push(`0.96 0.62 0.04 rg ${MARGIN} ${PAGE_H - MARGIN - headerH} 5 ${headerH} re f`);

    cmds.push('1 1 1 rg');
    cmds.push(`BT /F2 15 Tf ${MARGIN + 14} ${PAGE_H - MARGIN - 22} Td (${pdfAscii(options.projectName || 'WorkSnap Report')}) Tj ET`);

    if (pageIdx === 0) {
      const metaLine = [
        options.client ? `Client: ${options.client}` : '',
        options.technician ? `By: ${options.technician}` : '',
        options.dateStr || '',
      ].filter(Boolean).join('  |  ');
      cmds.push('0.79 0.84 0.90 rg');
      cmds.push(`BT /F1 9 Tf ${MARGIN + 14} ${PAGE_H - MARGIN - 39} Td (${pdfAscii(metaLine)}) Tj ET`);
      if (options.notes) {
        const noteLines = wrapText(options.notes, 90).slice(0, 2);
        noteLines.forEach((ln, li) => {
          cmds.push(`BT /F1 8.5 Tf ${MARGIN + 14} ${PAGE_H - MARGIN - 54 - li * 11} Td (${pdfAscii(ln)}) Tj ET`);
        });
      }
    } else {
      cmds.push('0.79 0.84 0.90 rg');
      cmds.push(`BT /F1 9 Tf ${PAGE_W - MARGIN - 90} ${PAGE_H - MARGIN - 24} Td (Page ${pageIdx + 1} / ${chunks.length}) Tj ET`);
    }

    // Content area below header
    const topY = PAGE_H - MARGIN - headerH - 14;
    const footerY = MARGIN + 16;
    const usableH = topY - footerY;
    const usableW = PAGE_W - MARGIN * 2;

    if (perPage === 2) {
      const gap = 14;
      const cellH = (usableH - gap) / 2;
      imgRefs.forEach((item, idx) => {
        const cellTop = topY - idx * (cellH + gap);
        const cellBottom = cellTop - cellH;
        drawPhotoCard(cmds, item, MARGIN, cellBottom, usableW, cellH, 92);
      });
    } else {
      const colGap = 12;
      const rowGap = 12;
      const cellW = (usableW - colGap) / 2;
      const cellH = (usableH - rowGap) / 2;
      imgRefs.forEach((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = MARGIN + col * (cellW + colGap);
        const cellBottom = topY - (row + 1) * cellH - row * rowGap;
        drawPhotoCard(cmds, item, x, cellBottom, cellW, cellH, 42);
      });
    }

    // Footer
    cmds.push('0.45 0.51 0.59 rg');
    cmds.push(`BT /F1 7.5 Tf ${MARGIN} ${MARGIN - 2} Td (Generated offline by WorkSnap  |  Page ${pageIdx + 1} of ${chunks.length}) Tj ET`);

    const streamBytes = b(cmds.join('\n'));
    const contentId = addObj(concatBytes([
      b(`<< /Length ${streamBytes.byteLength} >>\nstream\n`),
      streamBytes,
      b('\nendstream'),
    ]));

    const resDict = `/Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R >> /XObject << ${xObjDictEntries.join(' ')} >>`;
    const pageId = addObj(b(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << ${resDict} >> /Contents ${contentId} 0 R >>`
    ));
    pageIds.push(pageId);
  });

  // Fill Catalog & Pages
  objects[0] = b('<< /Type /Catalog /Pages 2 0 R >>');
  objects[1] = b(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`);

  // Assemble PDF binary with exact byte-offset xref table
  const parts = [b('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')];
  const offsets = [0];
  let cursor = parts[0].byteLength;

  objects.forEach((objBytes, idx) => {
    offsets.push(cursor);
    const head = b(`${idx + 1} 0 obj\n`);
    const tail = b('\nendobj\n');
    parts.push(head, objBytes, tail);
    cursor += head.byteLength + objBytes.byteLength + tail.byteLength;
  });

  const xrefPos = cursor;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  parts.push(b(xref));

  return concatBytes(parts);
}

function drawPhotoCard(cmds, item, x, y, w, h, maxChars) {
  const captionH = 44;
  const pad = 6;
  // Card border & background
  cmds.push(`0.97 0.98 0.99 rg 0.80 0.84 0.89 RG 0.7 w ${x} ${y} ${w} ${h} re B`);

  // Fit image inside available area preserving aspect ratio
  const boxX = x + pad;
  const boxY = y + captionH + pad;
  const boxW = w - pad * 2;
  const boxH = h - captionH - pad * 2;

  const imgRatio = item.pw / item.ph;
  const boxRatio = boxW / boxH;
  let drawW = boxW;
  let drawH = boxH;
  if (imgRatio > boxRatio) {
    drawH = boxW / imgRatio;
  } else {
    drawW = boxH * imgRatio;
  }
  const drawX = boxX + (boxW - drawW) / 2;
  const drawY = boxY + (boxH - drawH) / 2;

  cmds.push(`q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm /${item.refName} Do Q`);

  // Caption divider
  cmds.push(`0.84 0.87 0.91 RG 0.5 w ${x} ${y + captionH} m ${x + w} ${y + captionH} l S`);

  const title = `${item.photo.filename || 'photo.jpg'}  [${item.photo.tag || 'Before'}]`;
  cmds.push('0.06 0.09 0.16 rg');
  cmds.push(`BT /F2 8.5 Tf ${x + 8} ${y + captionH - 13} Td (${pdfAscii(title.slice(0, maxChars))}) Tj ET`);

  const noteLines = wrapText(item.photo.note || item.photo.timestampStr || '', maxChars).slice(0, 2);
  cmds.push('0.30 0.35 0.42 rg');
  noteLines.forEach((ln, li) => {
    cmds.push(`BT /F1 7.5 Tf ${x + 8} ${y + captionH - 25 - li * 10} Td (${pdfAscii(ln)}) Tj ET`);
  });
}
