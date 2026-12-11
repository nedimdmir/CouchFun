import {readFile,writeFile,mkdir,readdir,cp,rm} from 'node:fs/promises';
import path from 'node:path';
const root=new URL('../',import.meta.url);process.chdir(root.pathname.startsWith('/')&&process.platform==='win32'?decodeURIComponent(root.pathname.slice(1)):decodeURIComponent(root.pathname));
const assets={};const types={html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json',woff2:'font/woff2',txt:'text/plain;charset=utf-8',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav'};
// Big media (scene art, voice clips) is served by Workers static assets from dist/public, not inlined: the script must stay under 3 MB.
const EXTERNAL=['scenes','voice'];
async function collect(dir){for(const d of await readdir(dir,{withFileTypes:true})){const f=path.join(dir,d.name);if(d.isDirectory()){if(dir==='public'&&EXTERNAL.includes(d.name))continue;await collect(f);continue;}const t=types[d.name.split('.').at(-1)];if(t)assets['/'+path.relative('public',f).split(path.sep).join('/')]=[t,(await readFile(f)).toString('base64')];}}
await collect('public');await mkdir('dist/server',{recursive:true});
await rm('dist/public',{recursive:true,force:true});for(const d of EXTERNAL)await cp('public/'+d,'dist/public/'+d,{recursive:true});
const src=await Promise.all(['server/content.tr.mjs','server/content.en.mjs','server/content.de.mjs','server/content.es.mjs','server/content.fr.mjs','server/content.ar.mjs','server/content.mjs','server/cards.de.mjs','server/cards.es.mjs','server/cards.fr.mjs','server/cards.ar.mjs','server/cards.mjs','server/game.mjs','server/storm.mjs','server/okey.mjs','server/api.mjs','server/worker.mjs'].map(f=>readFile(f,'utf8')));
const strip=s=>s.replace(/^import .*?;\s*$/gm,'').replace(/export (const|function|class|async function)/g,'$1');
// shared outer scope holds party; storm and okey run in isolated IIFEs so api.mjs reaches party.*, storm.*, okey.*
const ROOM=['create','join','act','tick','view','actor'];
const body=src.map((s,i)=>{
  if(i===src.length-4)return `const storm=(()=>{${strip(s)}\nreturn {${ROOM}};})();`;
  if(i===src.length-3)return `const okey=(()=>{${strip(s)}\nreturn {${ROOM}};})();`;
  return strip(s)+(i===src.length-5?`\nconst party={${ROOM}};`:'');
}).join('\n');
const staticCode='const ASSET='+JSON.stringify(assets)+';function serveAsset(p,m){const a=ASSET[p==="/"?"/index.html":p];if(!a||!["GET","HEAD"].includes(m))return new Response("Not found",{status:404});return new Response(m==="HEAD"?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)),{headers:{"Content-Type":a[0],"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}});}';
await writeFile('dist/server/index.js',body+'\n'+staticCode);console.log('Worker built with',Object.keys(assets).length,'assets');

