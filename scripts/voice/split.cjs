// node split.cjs <raw.mp3> <lines.json> <lang> <outdir>: cut one long take into one mp3 per narrator line at its pauses
const { spawnSync } = require('child_process'); const fs = require('fs');
const [raw, linesFile, lang, out, wordsFile] = process.argv.slice(2);
const ids = Object.keys(JSON.parse(fs.readFileSync(linesFile, 'utf8'))[lang]);
const log = spawnSync('ffmpeg', ['-hide_banner', '-i', raw, '-af', 'silencedetect=noise=-40dB:d=0.5', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const dur = (([, h, m, s]) => +h * 3600 + +m * 60 + +s)(log.match(/Duration: (\d+):(\d+):([\d.]+)/));
const gaps = [...log.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map(m => ({ end: +m[1], len: +m[2] })).filter(g => g.end < dur - 0.05);
// the pauses between lines are the longest ones; keep exactly ids.length - 1 of them
let cuts = gaps.sort((a, b) => b.len - a.len).slice(0, ids.length - 1).sort((a, b) => a.end - b.end);
if (wordsFile) {
  const j = JSON.parse(fs.readFileSync(wordsFile, 'utf8')); const w = (j.words || j).filter(x => x.type === 'word');
  cuts = [];
  w.forEach((x, i) => { if (x.text === '[long') { const prev = w[i - 1].end, nxt = w.slice(i).find(y => !y.text.startsWith('[') && !y.text.endsWith(']')).start; const mid = (prev + nxt) / 2; cuts.push({ end: Math.min(nxt - 0.03, mid + 0.15), len: 0.3 }); } });
}
if (cuts.length !== ids.length - 1) { console.log(lang, 'found', cuts.length + 1, 'lines, expected', ids.length); process.exit(1); }
console.log(lang, 'shortest pause kept', Math.min(...cuts.map(c => c.len)).toFixed(2), 'longest dropped', (gaps.sort((a, b) => b.len - a.len)[ids.length - 1]?.len || 0).toFixed(2));
fs.mkdirSync(out, { recursive: true });
ids.forEach((id, i) => {
  const from = i ? cuts[i - 1].end - 0.12 : 0, to = i < cuts.length ? cuts[i].end - cuts[i].len + 0.15 : dur;
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', from.toFixed(3), '-to', to.toFixed(3), '-i', raw,
    '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5',
    '-ac', '1', '-ar', '24000', '-b:a', '32k', `${out}/${id}.mp3`], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
});
console.log(lang, 'wrote', ids.length);
