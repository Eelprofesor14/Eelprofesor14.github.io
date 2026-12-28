/**
 * WorkSnap — Canvas 2D Smart Compression & Optional Timestamp Stamp
 * Max width 1600px, JPEG quality 0.82.
 */
export async function processImageFile(file, options = {}) {
  const maxWidth = options.maxWidth || 1600;
  const quality = options.quality || 0.82;
  const img = await loadImageFromFile(file);

  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);

  if (options.applyStamp) {
    const bandH = Math.max(44, Math.round(h * 0.075));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(0, h - bandH, w, bandH);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, h - bandH, Math.max(5, Math.round(w * 0.008)), bandH);

    const fontPx = Math.max(14, Math.round(bandH * 0.34));
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fontPx}px sans-serif`;
    const leftPad = Math.max(14, Math.round(w * 0.02));
    ctx.fillText(String(options.stampTitle || '').slice(0, 64), leftPad, h - bandH * 0.52);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = `${Math.max(12, Math.round(fontPx * 0.78))}px sans-serif`;
    const sub = [options.stampProject, options.stampDate].filter(Boolean).join('  •  ');
    ctx.fillText(sub.slice(0, 88), leftPad, h - bandH * 0.16);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const dataUrl = await blobToDataUrl(blob);
  return { width: w, height: h, bytes, dataUrl, size: bytes.byteLength };
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
