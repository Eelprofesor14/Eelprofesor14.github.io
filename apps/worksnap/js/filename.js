/**
 * Filename Sanitizer & Sequential Correlative Generator
 * Strips illegal filesystem characters: / \ : * ? " < > | and control chars.
 */
export function sanitizeSegment(input, fallback = 'Photo') {
  const cleaned = String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\/\\:*?"<>|\x00-\x1f]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._-]+|[._-]+$/g, '');
  return cleaned ? cleaned.slice(0, 60) : fallback;
}

export function buildPhotoFilename(prefix, seqNumber, ext = 'jpg') {
  const safePrefix = sanitizeSegment(prefix, 'Photo');
  const padded = String(Math.max(1, Number(seqNumber) || 1)).padStart(2, '0');
  const safeExt = String(ext || 'jpg').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'jpg';
  return `${safePrefix}_${padded}.${safeExt}`;
}

export function buildExportFilename(projectName, ext) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `${sanitizeSegment(projectName, 'WorkSnap_Project')}_${stamp}.${ext}`;
}
