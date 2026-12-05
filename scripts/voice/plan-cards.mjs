// Builds the narration script for card clips: what the TV reads for each card, with the star's name replaced by "our star".
// node plan.mjs <repo> <budgetChars> -> writes lines.json (chosen ids per lang) + prints coverage
import { writeFileSync } from 'node:fs';
const repo = process.argv[2], budget = +process.argv[3];
const { CARDS } = await import('file:///' + repo + '/server/cards.mjs');
const { create, join, act } = await import('file:///' + repo + '/server/game.mjs');
const SKIP = ['fast', 'buyer', 'impostor', 'rather', 'final']; // fixed UI lines or nothing read out
const star = { tr: [["{name}'ın", 'yıldızımızın'], ['{name}', 'yıldızımız']], en: [["{name}'s", "our star's"], ['{name}', 'our star']] };
export const narr = (c, lang) => {
  let t = c.text[lang]; if (Array.isArray(t)) t = t[0];
  for (const [a, b] of star[lang]) t = t.replaceAll(a, b);
  t = t.replace(/^(yıldızımız|our star)/, m => m[0].toUpperCase() + m.slice(1));
  return t.replace(/\s*\(\d+\s*[-–]\s*\d+\)\s*$/, '').trim(); // "(1-10)" is on screen, not read out
};
// how often each kind comes up: plans of many simulated normal games
const freq = {};
for (let g = 0; g < 300; g++) {
  const r = create('AB23C', { length: 'normal' });
  const ps = [0, 1, 2, 3].map(i => join(r, { name: 'P' + i, avatar: i, image: 'm_' + crypto.randomUUID() }));
  act(r, r.host, { op: crypto.randomUUID(), turn: r.turn, type: 'start' });
  for (const s of r.plan) if (s.k) freq[s.k] = (freq[s.k] || 0) + 1;
}
const cards = CARDS.filter(c => !SKIP.includes(c.kind) && typeof c.text.tr !== 'undefined');
const byKind = {}; for (const c of cards) (byKind[c.kind] ||= []).push(c);
const TAG = ' [long pause] '.length;
const cost = c => narr(c, 'tr').length + narr(c, 'en').length + 2 * TAG;
// greedy: value of one card = its kind's share of narration / cards of that kind, per character
const ranked = cards.map(c => ({ c, v: (freq[c.kind] || 0) / byKind[c.kind].length / cost(c) })).sort((a, b) => b.v - a.v);
let used = 0; const pick = [];
for (const { c } of ranked) { if (used + cost(c) > budget) continue; used += cost(c); pick.push(c); }
const total = Object.entries(freq).filter(([k]) => byKind[k]).reduce((a, [, n]) => a + n, 0);
const covered = pick.reduce((a, c) => a + freq[c.kind] / byKind[c.kind].length, 0);
console.log({ freq, picked: pick.length, chars: used, coverage: (100 * covered / total).toFixed(1) + '% of card narration', allChars: cards.reduce((a, c) => a + cost(c), 0) });
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify({ tr: Object.fromEntries(pick.map(c => [c.id, narr(c, 'tr')])), en: Object.fromEntries(pick.map(c => [c.id, narr(c, 'en')])) }, null, 1));
writeFileSync(new URL('./all.json', import.meta.url), JSON.stringify({ tr: Object.fromEntries(cards.map(c => [c.id, narr(c, 'tr')])), en: Object.fromEntries(cards.map(c => [c.id, narr(c, 'en')])) }, null, 1));
