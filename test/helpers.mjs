import { DatabaseSync } from 'node:sqlite';
import { create, join, act, tick, view } from '../server/game.mjs';
import { sqliteStore } from '../server/store.mjs';

// A structurally valid JPEG carrying EXIF/GPS and a comment that must never reach other players.
export function jpeg(tag = 'x') {
  const bytes = [
    0xff, 0xd8,
    0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00,
    0xff, 0xe1, 0x00, 0x12, ...Buffer.from('Exif\0\0GPS-SECRET'),
    0xff, 0xfe, 0x00, 0x0c, ...Buffer.from('secret.jpg'),
    0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, ...Buffer.from(tag), 0xff, 0xd9
  ];
  return 'data:image/jpeg;base64,' + Buffer.from(bytes).toString('base64');
}

// 8-bit mono WAV, a sine at the given loudness.
export function wav(seconds, amp = 0.3, rate = 11025) {
  const n = Math.round(seconds * rate);
  const b = Buffer.alloc(44 + n);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  for (let i = 0; i < n; i++) b[44 + i] = Math.round(128 + 127 * amp * Math.sin(i / 8));
  return 'data:audio/wav;base64,' + b.toString('base64');
}

export const memoryStore = () => sqliteStore(new DatabaseSync(':memory:'));

let op = 0;
export const send = (r, token, a, now) => act(r, token, { turn: r.turn, op: 'op' + ++op, ...a }, now);

export function room(n, opts = {}) {
  const r = create('ABCDE', opts);
  const ps = [];
  for (let i = 0; i < n; i++) ps.push({ ...join(r, { name: 'P' + i, avatar: i, image: jpeg('p' + i) }) });
  return { r, ps };
}

// A valid answer for any phase, the way a well-behaved phone would send it.
export function answerFor(r, p) {
  const d = r.data, k = r.phase, v = view(r, p.token);
  const others = r.players.filter(x => x.id !== p.id && !x.left);
  const any = r.players.filter(x => !x.left);
  switch (k) {
    case 'who': case 'buy': return any[Math.floor(Math.random() * any.length)].id;
    case 'author': case 'accuse': return others[0].id;
    case 'snapvote': return v.data.uploader ? null : others[0].id;
    case 'guess': case 'label': case 'rather': case 'picture': case 'truth': return Math.floor(Math.random() * d.options.length);
    case 'scale': return 1 + Math.floor(Math.random() * 10);
    case 'word': case 'caption': case 'write': case 'alibi': return 'text from ' + p.id.slice(0, 4);
    case 'draw': case 'sketch': case 'selfie': case 'mimic': case 'final': case 'snap': return jpeg(k);
    case 'vote': return d.gallery.find(g => !v.data.mine.includes(g.key))?.key;
    case 'band': return wav(d.beats * 60 / d.bpm);
    case 'fast': return ['elma', 'Elma', 'armut', 'kiraz'][Math.floor(Math.random() * 4)];
    case 'fastcheck': return [];
    case 'closest': return String(Math.floor(Math.random() * 2000));
  }
}

// Plays a whole match: everyone who is asked answers, then the timer runs out. Returns the phases seen.
export function playMatch(r, ps, { skip = () => false, onPhase = () => {} } = {}) {
  const seen = [];
  for (let guard = 0; guard < 2000 && r.phase !== 'end'; guard++) {
    const turn = r.turn;
    seen.push(r.phase);
    onPhase(r);
    for (const p of ps) {
      if (r.turn !== turn) break;
      const v = view(r, p.token);
      if (!v.needed.includes(p.id) || v.answered.includes(p.id) || skip(r, p)) continue;
      const value = answerFor(r, p);
      if (value === undefined) continue;
      try { send(r, p.token, { type: 'answer', value }, r.phase === 'fast' ? r.data.opensAt : undefined); } catch (e) { if (!['own', 'invalid'].includes(e.message)) throw e; }
    }
    if (r.turn === turn) tick(r, r.deadline);
  }
  return seen;
}
