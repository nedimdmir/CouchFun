import {readFile,writeFile,mkdir,readdir,copyFile} from 'node:fs/promises';
import path from 'node:path';
const root=new URL('../',import.meta.url);process.chdir(root.pathname.startsWith('/')&&process.platform==='win32'?decodeURIComponent(root.pathname.slice(1)):decodeURIComponent(root.pathname));
const assets={};const types={html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav'};
async function collect(dir){for(const d of await readdir(dir,{withFileTypes:true})){const f=path.join(dir,d.name);if(d.isDirectory()){await collect(f);continue;}const t=types[d.name.split('.').at(-1)];if(t)assets['/'+path.relative('public',f).split(path.sep).join('/')]=[t,(await readFile(f)).toString('base64')];}}
await collect('public');await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
const src=await Promise.all(['server/cards.mjs','server/content.tr.mjs','server/content.en.mjs','server/content.mjs','server/media.mjs','server/game.mjs','server/api.mjs','server/worker.mjs'].map(f=>readFile(f,'utf8')));
const body=src.map(s=>s.replace(/^import .*?;\s*$/gm,'').replace(/export (const|function|class|async function)/g,'$1')).join('\n');
const staticCode='const ASSET='+JSON.stringify(assets)+';function serveAsset(p,m){const a=ASSET[p==="/"?"/index.html":p];if(!a||!["GET","HEAD"].includes(m))return new Response("Not found",{status:404});return new Response(m==="HEAD"?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)),{headers:{"Content-Type":a[0],"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}});}';
await writeFile('dist/server/index.js',body+'\n'+staticCode);await copyFile('.openai/hosting.json','dist/.openai/hosting.json');console.log('Worker built with',Object.keys(assets).length,'assets');

