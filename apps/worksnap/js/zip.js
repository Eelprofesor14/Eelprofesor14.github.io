/**
 * Pure client-side zero-dependency ZIP writer (STORE method + CRC-32).
 * Ideal for JPEG photos (already compressed) and 100% offline compliant.
 */
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function writeU16(view, offset, val) { view.setUint16(offset, val & 0xFFFF, true); }
function writeU32(view, offset, val) { view.setUint32(offset, val >>> 0, true); }

function encodeUtf8(str) {
  return new TextEncoder().encode(str);
}

/**
 * entries: Array<{ name: string, data: Uint8Array }>
 * Returns Uint8Array of valid .zip file.
 */
export function buildZip(entries) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;
  const usedNames = new Set();

  for (const entry of entries) {
    let safeName = String(entry.name || 'file.jpg').replace(/[\\\/:*?"<>|]/g, '_');
    if (usedNames.has(safeName)) {
      const dot = safeName.lastIndexOf('.');
      const stem = dot >= 0 ? safeName.slice(0, dot) : safeName;
      const ext = dot >= 0 ? safeName.slice(dot) : '';
      let n = 2;
      while (usedNames.has(`${stem}_${n}${ext}`)) n++;
      safeName = `${stem}_${n}${ext}`;
    }
    usedNames.add(safeName);

    const nameBytes = encodeUtf8(safeName);
    const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
    const crc = crc32(data);
    const size = data.byteLength;

    // Local file header (30 + nameBytes.length)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    writeU32(lv, 0, 0x04034B50); // signature
    writeU16(lv, 4, 20);         // version needed
    writeU16(lv, 6, 0x0800);     // UTF-8 flag
    writeU16(lv, 8, 0);          // STORE
    writeU16(lv, 10, 0);         // mod time
    writeU16(lv, 12, 0x5621);    // mod date
    writeU32(lv, 14, crc);
    writeU32(lv, 18, size);
    writeU32(lv, 22, size);
    writeU16(lv, 26, nameBytes.length);
    writeU16(lv, 28, 0);
    lh.set(nameBytes, 30);

    localChunks.push(lh, data);

    // Central directory header (46 + nameBytes.length)
    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    writeU32(cv, 0, 0x02014B50);
    writeU16(cv, 4, 20);
    writeU16(cv, 6, 20);
    writeU16(cv, 8, 0x0800);
    writeU16(cv, 10, 0);
    writeU16(cv, 12, 0);
    writeU16(cv, 14, 0x5621);
    writeU32(cv, 16, crc);
    writeU32(cv, 20, size);
    writeU32(cv, 24, size);
    writeU16(cv, 28, nameBytes.length);
    writeU16(cv, 30, 0);
    writeU16(cv, 32, 0);
    writeU16(cv, 34, 0);
    writeU16(cv, 36, 0);
    writeU32(cv, 38, 0);
    writeU32(cv, 42, offset);
    ch.set(nameBytes, 46);
    centralChunks.push(ch);

    offset += lh.byteLength + size;
  }

  const centralSize = centralChunks.reduce((s, c) => s + c.byteLength, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  writeU32(ev, 0, 0x06054B50);
  writeU16(ev, 4, 0);
  writeU16(ev, 6, 0);
  writeU16(ev, 8, entries.length);
  writeU16(ev, 10, entries.length);
  writeU32(ev, 12, centralSize);
  writeU32(ev, 16, offset);
  writeU16(ev, 20, 0);

  const total = offset + centralSize + 22;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const chunk of localChunks) { out.set(chunk, pos); pos += chunk.byteLength; }
  for (const chunk of centralChunks) { out.set(chunk, pos); pos += chunk.byteLength; }
  out.set(eocd, pos);
  return out;
}
