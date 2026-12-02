// Media checks shared by the Node server and the Worker: decode, validate and strip metadata.
// Photos keep only the pixel data (EXIF, GPS, comments and file names never reach other players).

export class MediaError extends Error {}
const bad = () => { throw new MediaError('invalidMedia'); };

export const MEDIA_LIMIT = { image: 90000, audio: 95000 }; // characters of the data URL

function decode(b64) {
  let bin;
  try { bin = atob(b64); } catch { bad(); }
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encode(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// JPEG: keep SOI, quantisation/huffman/frame/scan segments and the image data; drop APP1..APP15 (EXIF, XMP, ICC) and comments.
function cleanJpeg(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) bad();
  const parts = [b.subarray(0, 2)];
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) bad();
    const marker = b[i + 1];
    if (marker === 0xd9) { parts.push(b.subarray(i, i + 2)); i += 2; break; }
    if (marker >= 0xd0 && marker <= 0xd7) { parts.push(b.subarray(i, i + 2)); i += 2; continue; }
    if (i + 4 > b.length) bad();
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) bad();
    const seg = b.subarray(i, i + 2 + len);
    if (marker === 0xda) { parts.push(b.subarray(i)); i = b.length; break; } // start of scan: the rest is image data
    const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!drop) parts.push(seg);
    i += 2 + len;
  }
  return concat(parts);
}

// PNG: keep only chunks needed to draw the picture.
function cleanPng(b) {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (sig.some((v, i) => b[i] !== v)) bad();
  const keep = new Set(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND']);
  const parts = [b.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= b.length) {
    const len = ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
    const type = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
    const end = i + 12 + len;
    if (end > b.length) bad();
    if (keep.has(type)) parts.push(b.subarray(i, end));
    i = end;
    if (type === 'IEND') break;
  }
  return concat(parts);
}

function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

const u32 = (b, i) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] * 16777216);
const u16 = (b, i) => b[i] | (b[i + 1] << 8);
const tag = (b, i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);

// WAV: mono PCM 8/16-bit, 8–22.05 kHz. Returns duration and loudness so the mix can balance levels.
export function inspectWav(b) {
  if (tag(b, 0) !== 'RIFF' || tag(b, 8) !== 'WAVE') bad();
  let i = 12, fmt = null, data = null;
  while (i + 8 <= b.length) {
    const id = tag(b, i), len = u32(b, i + 4);
    if (id === 'fmt ') fmt = { format: u16(b, i + 8), channels: u16(b, i + 10), rate: u32(b, i + 12), bits: u16(b, i + 22) };
    if (id === 'data') { data = b.subarray(i + 8, Math.min(b.length, i + 8 + len)); break; }
    i += 8 + len + (len & 1);
  }
  if (!fmt || !data || fmt.format !== 1 || fmt.channels !== 1 || fmt.rate < 8000 || fmt.rate > 22050 || ![8, 16].includes(fmt.bits)) bad();
  const n = fmt.bits === 8 ? data.length : data.length >> 1;
  let sum = 0;
  for (let k = 0; k < n; k++) {
    const v = fmt.bits === 8 ? (data[k] - 128) / 128 : (((data[2 * k] | (data[2 * k + 1] << 8)) << 16) >> 16) / 32768;
    sum += v * v;
  }
  return { seconds: n / fmt.rate, rms: n ? Math.sqrt(sum / n) : 0 };
}

// Validates a data URL and returns { mime, data (base64, cleaned), info }.
export function prepareMedia(v, kind = 'image') {
  if (typeof v !== 'string' || v.length > MEDIA_LIMIT[kind]) bad();
  const m = v.match(kind === 'audio'
    ? /^data:(audio\/wav);base64,([A-Za-z0-9+/]+=*)$/
    : /^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/]+=*)$/);
  if (!m) bad();
  const bytes = decode(m[2]);
  if (kind === 'audio') return { mime: m[1], data: m[2], info: inspectWav(bytes) };
  const clean = m[1] === 'image/png' ? cleanPng(bytes) : cleanJpeg(bytes);
  return { mime: m[1], data: encode(clean), info: {} };
}
