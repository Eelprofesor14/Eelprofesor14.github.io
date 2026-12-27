/**
 * SplitFair — High-DPI Tactile Settlement Receipt PNG Generator
 * Renders a crisp 2x retina paper-ledger receipt directly on Canvas 2D
 * 100% offline, ready to save or share on WhatsApp.
 */

import { formatMoney } from './ledger.js';

export function renderReceiptToDataUrl(trip, ledger, t, locale = 'en-US') {
  const cur = trip.currency || 'USD';
  const members = Object.values(ledger.perMember);
  const transfers = ledger.transfers;

  const width = 900;
  const headerH = 210;
  const transfersH = transfers.length === 0 ? 110 : 72 + transfers.length * 64;
  const membersH = 72 + members.length * 48;
  const footerH = 120;
  const height = headerH + transfersH + membersH + footerH + 60;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Warm paper background
  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect(0, 0, width, height);

  // Outer card with subtle border
  const pad = 36;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(pad, pad, cardW, cardH);
  ctx.strokeStyle = '#E2DDD2';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, cardW, cardH);

  // Top emerald accent bar
  ctx.fillStyle = '#157347';
  ctx.fillRect(pad, pad, cardW, 10);

  let y = pad + 62;
  const left = pad + 44;
  const right = width - pad - 44;

  // Brand & Receipt label
  ctx.fillStyle = '#157347';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`SPLITFAIR · ${t('receipt_title')}`, left, y);

  ctx.fillStyle = '#6B6961';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  const dateStr = new Date().toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
  ctx.textAlign = 'right';
  ctx.fillText(dateStr, right, y);
  ctx.textAlign = 'left';

  // Trip name
  y += 48;
  ctx.fillStyle = '#18181B';
  ctx.font = '800 38px system-ui, -apple-system, sans-serif';
  ctx.fillText(trip.name.slice(0, 34), left, y);

  // Total spent pill line
  y += 42;
  ctx.fillStyle = '#52525B';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    `${t('total_spent')}: ${formatMoney(ledger.totalSpentCents, cur, locale)}  ·  ${(trip.expenses || []).length} ${t('expenses_count_label')}  ·  ${members.length} ${t('members_count')}`,
    left,
    y
  );

  // Perforated dashed divider
  y += 30;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#D6D1C4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();
  ctx.restore();

  // Section 1: Minimum Transfers
  y += 44;
  ctx.fillStyle = '#18181B';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(t('settle_title').toUpperCase(), left, y);

  if (transfers.length === 0) {
    y += 46;
    ctx.fillStyle = '#157347';
    ctx.font = '700 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`✓  ${t('all_settled_title')}`, left, y);
    y += 28;
  } else {
    y += 22;
    for (const tr of transfers) {
      y += 58;
      ctx.fillStyle = '#F7F5F0';
      ctx.fillRect(left, y - 40, right - left, 50);

      ctx.fillStyle = '#18181B';
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${tr.fromName}  →  ${tr.toName}`, left + 18, y - 8);

      ctx.fillStyle = '#157347';
      ctx.font = '800 24px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(formatMoney(tr.amountCents, cur, locale), right - 18, y - 8);
      ctx.textAlign = 'left';
    }
  }

  // Divider
  y += 34;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#D6D1C4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();
  ctx.restore();

  // Section 2: Member Breakdown
  y += 44;
  ctx.fillStyle = '#18181B';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(t('summary_by_person').toUpperCase(), left, y);

  y += 18;
  for (const m of members) {
    y += 46;
    ctx.fillStyle = '#18181B';
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(m.name, left, y);

    ctx.fillStyle = '#6B6961';
    ctx.font = '500 18px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(
      `${t('paid_short')} ${formatMoney(m.paidCents, cur, locale)}  |  ${t('share_short')} ${formatMoney(m.owedCents, cur, locale)}`,
      right,
      y
    );
    ctx.textAlign = 'left';
  }

  // Footer
  const footerY = height - pad - 34;
  ctx.fillStyle = '#8A877D';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(`SplitFair · ${t('receipt_generated')} · 100% Offline`, left, footerY);

  return canvas.toDataURL('image/png');
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function downloadTextFile(content, filename, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
