// Lightweight checks with no dependencies: every script parses, and every language has the same UI strings.
import { readdir, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const problems = [];

for (const dir of ['public', 'server', 'scripts', 'test']) {
  for (const f of await readdir(path.join(root, dir))) {
    if (!/\.(m?js)$/.test(f)) continue;
    try { execFileSync(process.execPath, ['--check', path.join(root, dir, f)], { stdio: 'pipe' }); } catch (e) { problems.push(`${dir}/${f}: ${e.stderr}`); }
  }
}

const sandbox = {};
vm.runInNewContext(await readFile(path.join(root, 'public/i18n.js'), 'utf8'), sandbox);
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k]);
const langs = Object.entries(sandbox.globalThis?.MasaText || sandbox.MasaText);
const [base, ...rest] = langs.map(([l, t]) => [l, new Set(keys(t))]);
for (const [l, set] of rest) {
  for (const k of base[1]) if (!set.has(k)) problems.push(`i18n: "${k}" missing in ${l}`);
  for (const k of set) if (!base[1].has(k)) problems.push(`i18n: "${k}" missing in ${base[0]}`);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('lint ok');
