// Ters Yüz on the TV: a real 3D card table (three.js) under the HTML seats and signs.
// storm.js keeps the rules and the HTML; this module only draws the felt, the deck, the pile and the flying cards.
// Textures: Poly Haven (CC0), see docs/ASSETS.md.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const CARD_W = 0.62, CARD_H = 0.92, CARD_T = 0.012;
const DECK = new THREE.Vector3(-1.05, 0, 0.05), PILE = new THREE.Vector3(0.55, 0, 0.02);
const FELT = { a: 0x9e1a30, b: 0x4c1a9a }, GLOW = { a: 0xffb04a, b: 0xc25cff };

let renderer, scene, camera, timer, canvas, felt, rimLight, deckGroup, pileGroup, table, section = null;
const tweens = [], texCache = new Map();
let shake = 0, flipT = -1, look = null, shownTop = '', side = 'a';

function supported() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

function init() {
  canvas = document.createElement('canvas');
  canvas.className = 't3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, globalThis.MasaStage?.lowPower ? 1 : 1.25));
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the card colours true
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);

  const tl = new THREE.TextureLoader();
  const tex = (f, srgb, rep) => { const t = tl.load('./assets/3d/' + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  table = new THREE.Group();
  // the felt: a wide oval with a suede weave, tinted by the side that is up
  felt = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 96),
    new THREE.MeshStandardMaterial({ color: FELT.a, normalMap: tex('scuba_suede_nor_gl', false, 5), roughnessMap: tex('scuba_suede_rough', false, 5), roughness: 1 }));
  felt.scale.set(3.4, 1, 2.05);
  felt.position.y = -0.04;
  felt.receiveShadow = true;
  // a walnut rail all round
  const rail = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 20, 120),
    new THREE.MeshStandardMaterial({ color: 0x8a5a3a, map: tex('black_walnut_veneer_01_diff', true, 6), normalMap: tex('black_walnut_veneer_01_nor_gl', false, 6), roughnessMap: tex('black_walnut_veneer_01_rough', false, 6), roughness: 0.55 }));
  rail.rotation.x = Math.PI / 2;
  rail.scale.set(3.45, 2.1, 1.4);
  rail.position.y = 0.01;
  rail.castShadow = true;
  table.add(felt, rail);
  scene.add(table);

  // light: a warm key from above casting soft card shadows, a coloured rim that follows the side
  const key = new THREE.DirectionalLight(0xfff1dd, 2.1);
  key.position.set(1.5, 6, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -3, near: 1, far: 14 });
  key.shadow.bias = -0.0004;
  scene.add(key, new THREE.HemisphereLight(0xffe8d0, 0x1a0820, 0.6));
  rimLight = new THREE.PointLight(GLOW.a, 6, 5, 1.8);
  rimLight.position.set(PILE.x, 1.2, PILE.z);
  scene.add(rimLight);

  deckGroup = new THREE.Group(); deckGroup.position.copy(DECK); deckGroup.rotation.y = 0.14;
  pileGroup = new THREE.Group(); pileGroup.position.copy(PILE);
  scene.add(deckGroup, pileGroup);
  buildArena();

  timer = new THREE.Timer();
  timer.connect(document);
  addEventListener('resize', fit);
}

// ---------- card faces, painted once per kind into a canvas ----------
function rounded(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function faceTexture(spec) {
  const id = JSON.stringify(spec);
  if (texCache.has(id)) return texCache.get(id);
  const W = 256, H = 380, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#fff8ec'; rounded(g, 0, 0, W, H, 30); g.fill();
  const inset = 12;
  if (spec.back) {
    g.fillStyle = '#241a48'; rounded(g, inset, inset, W - inset * 2, H - inset * 2, 22); g.fill();
    g.save(); g.clip();
    g.strokeStyle = '#2d2158'; g.lineWidth = 10;
    for (let k = -H; k < W + H; k += 22) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + H, H); g.stroke(); }
    g.restore();
    const cols = ['#ff5d73', '#ffc23d', '#2ed3a5', '#8b6cff'];
    cols.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, 58, i * Math.PI / 2, (i + 1) * Math.PI / 2); g.fill(); });
    g.lineWidth = 8; g.strokeStyle = '#fff8ec'; g.beginPath(); g.arc(W / 2, H / 2, 58, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.font = '900 52px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('TY', W / 2, H / 2 + 4);
  } else {
    if (spec.wild) {
      const cols = spec.dark ? ['#e0399b', '#12b5b0', '#ff7a1a', '#8a4dff'] : ['#ff5d73', '#ffc23d', '#2ed3a5', '#3d8bff'];
      g.save(); rounded(g, inset, inset, W - inset * 2, H - inset * 2, 22); g.clip();
      cols.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, H, -Math.PI / 4 + i * Math.PI / 2, -Math.PI / 4 + (i + 1) * Math.PI / 2); g.fill(); });
      g.restore();
    } else {
      const grd = g.createRadialGradient(W * .3, H * .2, 10, W / 2, H / 2, H * .7);
      grd.addColorStop(0, spec.dark ? shade(spec.color, -.15) : shade(spec.color, .12));
      grd.addColorStop(1, spec.dark ? shade(spec.color, -.6) : spec.color);
      g.fillStyle = grd; rounded(g, inset, inset, W - inset * 2, H - inset * 2, 22); g.fill();
    }
    // the tilted diamond in the middle, with the symbol
    g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.PI / 4 + 0.25);
    g.fillStyle = spec.dark ? '#120b24' : '#fff8ec'; rounded(g, -70, -70, 140, 140, 26); g.fill();
    g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const big = spec.sym.length > 2 ? 64 : spec.sym.length > 1 ? 82 : 104;
    g.font = `900 ${big}px "Baloo 2", sans-serif`;
    g.fillStyle = spec.wild ? (spec.dark ? '#fff8ec' : '#1b1433') : spec.dark ? shade(spec.color, .35) : spec.color;
    g.fillText(spec.sym, W / 2, H / 2 + 6);
    g.font = '900 40px "Baloo 2", sans-serif'; g.fillStyle = '#fff';
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4;
    g.fillText(spec.sym, 44, 50);
    g.save(); g.translate(W - 44, H - 50); g.rotate(Math.PI); g.fillText(spec.sym, 0, 0); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(id, t);
  return t;
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.7 });
const cardGeo = new THREE.BoxGeometry(CARD_W, CARD_T, CARD_H);
function cardMesh(face, backSpec = { back: true }) {
  const mat = s => new THREE.MeshStandardMaterial({ map: faceTexture(s), roughness: 0.42, metalness: 0 });
  // box faces: +x, -x, +y (up: the face), -y (down: the back), +z, -z
  const m = new THREE.Mesh(cardGeo, [edgeMat, edgeMat, mat(face || backSpec), mat(backSpec), edgeMat, edgeMat]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ---------- layout: the canvas sits exactly under the HTML table ----------
// the table changes size without a redraw when the player opens or hides their hand: refit, then put the 3D pieces back on their HTML slots
let relayout = null;
const watch = new ResizeObserver(() => { if (section) { fit(); relayout?.(); } });
function watchSection(again) { watch.disconnect(); relayout = again; watch.observe(section); }

function fit() {
  if (!section) return;
  const b = section.getBoundingClientRect();
  Object.assign(canvas.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
  renderer.setSize(b.width, b.height, false);
  camera.aspect = b.width / b.height;
  // keep the whole oval in view on 4:3 up to 21:9
  camera.fov = THREE.MathUtils.clamp(48 - camera.aspect * 7, 26, 40);
  camera.position.set(0, 6.4, 5.2);
  camera.lookAt(0, -0.35, 0.15);
  camera.updateProjectionMatrix();
  baseCam.copy(camera); // the resting view: HTML seats are matched against it, not the moving camera
  baseCam.updateMatrixWorld();
}

// where a screen point (an HTML seat) lies on the felt
const baseCam = new THREE.PerspectiveCamera();
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function onTable(el, lift = 0.25) {
  const c = canvas.getBoundingClientRect(), b = el.getBoundingClientRect();
  const ndc = new THREE.Vector2(((b.left + b.width / 2 - c.left) / c.width) * 2 - 1, -((b.top + b.height / 2 - c.top) / c.height) * 2 + 1);
  ray.setFromCamera(ndc, baseCam);
  const p = new THREE.Vector3();
  if (!ray.ray.intersectPlane(plane, p)) p.set(0, 0, 2);
  p.y = lift;
  return p;
}

// ---------- tweens ----------
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function tween(o) { o.t = -(o.delay || 0); tweens.push(o); }
function step(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const o = tweens[i];
    o.t += dt;
    if (o.t < 0) continue;
    const k = Math.min(1, o.t / o.dur), e = ease(k);
    if (o.started === undefined) { o.started = true; o.onStart?.(); }
    o.m.position.lerpVectors(o.from, o.to, e);
    o.m.position.y += Math.sin(Math.PI * e) * (o.arc || 0);
    o.m.rotation.set(o.r0.x + (o.r1.x - o.r0.x) * e, o.r0.y + (o.r1.y - o.r0.y) * e, o.r0.z + (o.r1.z - o.r0.z) * e);
    if (o.s0 != null) o.m.scale.setScalar(o.s0 + (o.s1 - o.s0) * e);
    if (k >= 1) { tweens.splice(i, 1); o.onDone?.(); }
  }
}

function loop() {
  timer.update();
  const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1), t = timer.getElapsed();
  step(dt);
  // a slow breathing camera, plus trauma-style shake on big hits
  shake = Math.max(0, shake - dt * 1.6);
  const s = shake * shake;
  // a close-up on the pile for big moments: in fast, hold, out slowly
  if (focusT >= 0) { focusT += dt; if (focusT > 1.5) focusT = -1; }
  const fk = focusT < 0 ? 0 : focusT < .35 ? ease(focusT / .35) : focusT < .9 ? 1 : 1 - ease((focusT - .9) / .6);
  camera.position.set(Math.sin(t * .23) * .18 + (Math.random() - .5) * s * .35, 6.4, 5.2 + Math.cos(t * .19) * .1 + (Math.random() - .5) * s * .2);
  camera.position.lerp(focusPos, fk * .55);
  look0.set(0, -0.35, 0.15).lerp(PILE, fk * .8);
  camera.lookAt(look0);
  if (arena?.visible) { arrows.rotation.y += dt * .35 * arrowDir; arena.rotation.z = table.rotation.z; }
  if (flipT >= 0) {
    flipT += dt;
    const k = Math.min(1, flipT / 1.1);
    table.rotation.z = Math.sin(k * Math.PI) * 0.12;
    pileGroup.rotation.x = Math.PI * 2 * ease(k);
    if (k >= 1) { flipT = -1; table.rotation.z = 0; pileGroup.rotation.x = 0; }
  }
  rimLight.intensity = 5 + Math.sin(t * 2.2) * 1.5;
  renderer.render(scene, camera);
}

// ---------- what storm.js calls ----------
function syncDeck(left) {
  const want = Math.max(1, Math.min(14, Math.ceil(left / 6)));
  while (deckGroup.children.length > want) deckGroup.remove(deckGroup.children.at(-1));
  while (deckGroup.children.length < want) {
    const m = cardMesh(null, deckBackSpec());
    const i = deckGroup.children.length;
    m.rotation.x = Math.PI; // face down
    m.position.set((i % 3 - 1) * 0.004, i * CARD_T * 1.6, (i % 2) * 0.004);
    deckGroup.add(m);
  }
}
let deckBack = null;
const deckBackSpec = () => deckBack || { back: true };
function setTop(R) {
  const key = JSON.stringify([R.top, R.under, side]);
  if (key === shownTop) return;
  shownTop = key;
  pileGroup.clear();
  [...(R.under || []), R.top].filter(Boolean).forEach((f, i, all) => {
    const m = cardMesh(look(f), deckBackSpec());
    const tilt = ((f.v.charCodeAt(0) * 7 + (f.c ?? 3) * 13 + i * 29) % 50 - 25) * Math.PI / 180;
    m.position.set((i - all.length + 1) * 0.05, i * CARD_T * 1.2, 0);
    m.rotation.y = tilt * .6;
    pileGroup.add(m);
  });
}

function show(el, R, lookFn, holdTop = false, fans = []) {
  if (!supported()) return false;
  if (!renderer) init();
  setMode('storm');
  look = lookFn;
  section = el;
  section.classList.add('t3d');
  canvas.hidden = false;
  if (R.side !== side) {
    if (side && R.side) flipT = 0;
    side = R.side || 'a';
  }
  felt.material.color.set(FELT[side]);
  rimLight.color.set(GLOW[side]);
  paintArena(side);
  arrowDir = R.dir < 0 ? 1 : -1;
  deckBack = R.deckBack ? look(R.deckBack) : null;
  fit();
  syncDeck(R.deckLeft || 0);
  syncFans(fans);
  watchSection(() => syncFans(fans));
  if (!tweens.length && !holdTop) setTop(R); // a card about to fly in lands on the pile by itself
  renderer.setAnimationLoop(loop);
  return true;
}

function hide() {
  section = null;
  watch.disconnect();
  if (!renderer) return;
  renderer.setAnimationLoop(null);
  canvas.hidden = true;
  tweens.length = 0;
}

// a card played from a seat onto the pile; drawn cards from the deck to a seat, one by one
function fx(R, { from, to, n = 0, heavy = false, onLand }) {
  if (!renderer || !section) return;
  if (heavy) { shake = Math.min(1, shake + .8); focusT = 0; }
  if (from && R.top) {
    const m = cardMesh(look(R.top), deckBackSpec());
    scene.add(m);
    const end = PILE.clone().add(new THREE.Vector3(0, (pileGroup.children.length + 1) * CARD_T * 1.2, 0));
    tween({ m, from: onTable(from, 0.6), to: end, arc: 1.4, dur: .75, r0: new THREE.Euler(Math.PI, 2.4, 0.5), r1: new THREE.Euler(0, (Math.random() - .5) * .5, 0), s0: .75, s1: 1,
      onDone: () => { scene.remove(m); shownTop = ''; setTop(R); shake = Math.min(1, shake + .25); } });
  } else setTop(R);
  if (!to || !n) return;
  const target = onTable(to, 0.4), start = from ? .65 : .12;
  for (let i = 0; i < n; i++) {
    const m = cardMesh(null, deckBackSpec());
    m.visible = false;
    scene.add(m);
    tween({ m, delay: start + i * .3, from: DECK.clone().add(new THREE.Vector3(0, .3, 0)), to: target, arc: 1.1, dur: .7,
      r0: new THREE.Euler(Math.PI, .14, 0), r1: new THREE.Euler(Math.PI, Math.PI * 2 + .3, 0.2), s0: 1, s1: .45,
      onStart: () => { m.visible = true; }, onDone: () => { scene.remove(m); onLand?.(i); } });
  }
}

// ---------- Okey & 101: ivory tiles on green baize ----------
const TILE_W = 0.3, TILE_H = 0.42, TILE_T = 0.085;
const TILE_INK = ['#d92d20', '#d97706', '#1570ef', '#181a28', '#7c3aed'];
const tileGeo = new THREE.BoxGeometry(TILE_W, TILE_T, TILE_H);
const ivory = new THREE.MeshStandardMaterial({ color: 0xf3ead2, roughness: 0.35 });
let okeyGroup = null, mode = '', okeyKey = '';
// an invisible floor that only shows the tiles' shadows on the HTML board below
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.ShadowMaterial({ opacity: .35 }));
catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; catcher.visible = false;
function tileTexture(t, wild) {
  const id = 'tile' + JSON.stringify([t, wild]);
  if (texCache.has(id)) return texCache.get(id);
  const W = 160, H = 224, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#fffaf0'); grd.addColorStop(1, '#ece0c2');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  if (wild) { g.strokeStyle = '#fbbf24'; g.lineWidth = 10; g.strokeRect(6, 6, W - 12, H - 12); }
  if (t) {
    const ink = TILE_INK[t.c] || TILE_INK[3];
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${t.fake ? 70 : 96}px "Baloo 2", sans-serif`;
    g.fillText(t.fake ? '★' : t.n, W / 2, H * .42);
    g.globalAlpha = wild ? 1 : .5; g.fillStyle = wild ? '#fbbf24' : ink;
    g.beginPath(); g.arc(W / 2, H * .8, 13, 0, Math.PI * 2); g.fill();
  } else {
    g.strokeStyle = 'rgba(138,106,56,.35)'; g.lineWidth = 4; g.strokeRect(26, 30, W - 52, H - 60);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  texCache.set(id, tex);
  return tex;
}
function tileMesh(t, okey) {
  const wild = !!(t && okey && !t.fake && t.c === okey.c && t.n === okey.n);
  const face = new THREE.MeshStandardMaterial({ map: tileTexture(t && t.fake && okey ? { ...okey, fake: true } : t, wild), roughness: 0.3 });
  const m = new THREE.Mesh(tileGeo, [ivory, ivory, face, ivory, ivory, ivory]);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function setMode(next) {
  if (mode === next) return;
  mode = next;
  table.visible = false; // the felt table is gone: Ters Yüz has its arena, Okey its HTML room
  catcher.visible = next === 'okey';
  arena.visible = next === 'storm';
  deckGroup.visible = pileGroup.visible = next === 'storm';
  if (okeyGroup) okeyGroup.visible = next === 'okey';
  okeyKey = ''; shownTop = '';
}
// rebuild the deck, the indicator and every player's discard where their HTML slots are; skip = a slot whose new tile is still flying
function syncOkey(R, skip = -1) {
  relayout = () => syncOkey(R, skip);
  const key = JSON.stringify([R.deckLeft, R.indicator, R.players.map(p => p.topDiscard?.id), skip, section.clientWidth, section.clientHeight]);
  if (key === okeyKey) return;
  okeyKey = key;
  okeyGroup.clear();
  const deckEl = section.querySelector('.ok-deck'), indEl = section.querySelector('.ok-ind');
  if (deckEl) {
    const at = onTable(deckEl, 0), h = Math.max(1, Math.min(4, Math.ceil(R.deckLeft / 15)));
    for (let i = 0; i < h; i++) {
      const m = tileMesh(null);
      m.position.set(at.x + (i % 2) * .006, TILE_T / 2 + i * TILE_T, at.z);
      okeyGroup.add(m);
    }
  }
  if (indEl && R.indicator) {
    const m = tileMesh(R.indicator, null);
    m.position.copy(onTable(indEl, TILE_T / 2)); m.rotation.y = -.18;
    okeyGroup.add(m);
  }
  section.querySelectorAll('.ok-discard').forEach((el, i) => {
    const t = R.players[i]?.topDiscard;
    if (!t || i === skip) return;
    const m = tileMesh(t, R.okey);
    m.position.copy(onTable(el, TILE_T / 2)); m.rotation.y = ((t.n * 13 + i * 7) % 20 - 10) * .02;
    okeyGroup.add(m);
  });
}
function showOkey(el, R) {
  if (!supported()) return false;
  if (!renderer) init();
  if (!okeyGroup) { okeyGroup = new THREE.Group(); scene.add(okeyGroup, catcher); }
  setMode('okey');
  fanGroup.clear(); fanKey = '';
  section = el;
  section.classList.add('t3d');
  canvas.hidden = false;
  rimLight.color.set(0xffd58a);
  fit();
  const L = R.last, fresh = okeyFx.n != null && L && L.n !== okeyFx.n; // nothing flies on the first look at a table
  okeyFx.n = L?.n;
  const i = R.players.findIndex(p => p.id === L?.by), n = R.players.length;
  const seatEl = section.querySelectorAll('.ok-seat .ok-plate')[i], slots = section.querySelectorAll('.ok-discard');
  const flying = fresh && seatEl && (L.type === 'discard' || L.type === 'finish');
  const skip = flying && L.type === 'discard' ? i : -1;
  syncOkey(R, skip);
  watchSection(() => syncOkey(R, skip));
  renderer.setAnimationLoop(loop);
  if (!fresh || !seatEl) return true;
  const fly = (m, from, to, done) => { scene.add(m); tween({ m, from, to, arc: .9, dur: .65, r0: new THREE.Euler(0, 1.6, .4), r1: new THREE.Euler(0, (Math.random() - .5) * .4, 0), s0: .8, s1: 1, onDone: () => { scene.remove(m); done?.(); } }); };
  if (L.type === 'discard' && slots[i]) fly(tileMesh(L.tile, R.okey), onTable(seatEl, .5), onTable(slots[i], TILE_T / 2), () => { okeyKey = ''; syncOkey(R); shake = Math.min(1, shake + .15); });
  if (L.type === 'layoff' && L.tile) { // a tile added to a meld on the board: it flies from the player's card to that meld
    const meldEl = section.querySelectorAll('.ok-meld')[L.meld];
    if (meldEl) {
      meldEl.classList.add('incoming');
      fly(tileMesh(L.tile, R.okey), onTable(seatEl, .5), onTable(meldEl, TILE_T / 2), () => {
        meldEl.classList.replace('incoming', 'landed');
        shake = Math.min(1, shake + .12);
      });
    }
  }
  if (L.type === 'finish') { shake = 1; fly(tileMesh(L.tile, R.okey), onTable(seatEl, .5), new THREE.Vector3(0, .6, 0)); }
  if (L.type === 'draw') {
    const src = L.from === 'side' ? slots[(i - 1 + n) % n] : section.querySelector('.ok-deck');
    if (src) fly(tileMesh(null), onTable(src, .2), onTable(seatEl, .3));
  }
  return true;
}
const okeyFx = { n: null };

// ---------- Ters Yüz arena: a faceted, glowing floor in the side's colours, turning arrows, hand fans ----------
let arena = null, arrows = null, fanGroup = null, arrowDir = -1, focusT = -1, fanKey = '', paintedSide = '';
const focusPos = new THREE.Vector3(PILE.x * .6, 3.1, 2.6), look0 = new THREE.Vector3();
const ARENA = { a: [0xff8a3d, 0xd8243f, 0x3a0614], b: [0xe25cff, 0x6a1fd0, 0x14052e] }; // centre, middle, edge
function buildArena() {
  arena = new THREE.Group();
  const g = new THREE.PlaneGeometry(26, 18, 34, 24).toNonIndexed();
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = Math.sin(p.getX(i) * 12.9898 + p.getZ(i) * 78.233) * 43758.5453; p.setY(i, (k - Math.floor(k)) * .18 - .12); }
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
  const floor = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .55, metalness: .1 }));
  floor.receiveShadow = true;
  floor.name = 'floor';
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.16, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .01; ring.scale.set(1.45, 1, 1);
  arrows = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false });
  for (let k = 0; k < 2; k++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.7, .07, 8, 48, 2.1), mat);
    arc.rotation.x = Math.PI / 2; arc.rotation.z = k * Math.PI;
    const head = new THREE.Mesh(new THREE.ConeGeometry(.2, .42, 3), mat);
    const a = k * Math.PI + 2.1;
    head.position.set(Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7);
    head.rotation.set(Math.PI / 2, 0, a); // points along the arc
    arrows.add(arc, head);
  }
  arrows.scale.set(1.35, 1, .95); arrows.position.y = .03;
  fanGroup = new THREE.Group();
  arena.add(floor, ring, arrows);
  scene.add(arena, fanGroup);
}
function paintArena(sd) {
  if (sd === paintedSide) return;
  paintedSide = sd;
  const floor = arena.getObjectByName('floor'), p = floor.geometry.attributes.position, col = floor.geometry.attributes.color;
  const [c0, c1, c2] = ARENA[sd].map(h => new THREE.Color(h)), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { // one colour per facet
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const d = Math.min(1, Math.hypot(x / 9, z / 6)), k = Math.sin(i * 1.7) * .06;
    if (d < .5) c.copy(c0).lerp(c1, d * 2 + k); else c.copy(c1).lerp(c2, (d - .5) * 2 + k);
    for (let j = 0; j < 3; j++) col.setXYZ(i + j, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}
// every player's hand as a standing fan of cards: the faces they hide from themselves (two-faced deck) or plain backs
function syncFans(fans) {
  const key = JSON.stringify([fans.map(f => [f.count, f.faces]), section.clientWidth, section.clientHeight]);
  if (key === fanKey) return;
  fanKey = key;
  fanGroup.clear();
  for (const f of fans) {
    if (!f.el) continue;
    const at = onTable(f.el, 0), n = Math.min(f.count, 14), spread = Math.min(1.3, n * .12);
    const fan = new THREE.Group();
    fan.position.copy(at).lerp(PILE.clone().setX(0), .18); // the hand sits inside the ring, its name plate outside
    fan.lookAt(baseCam.position.x, 0, baseCam.position.z); // face the room
    for (let k = 0; k < n; k++) {
      const a = n > 1 ? (k / (n - 1) - .5) * spread : 0;
      const m = cardMesh(f.faces?.[f.faces.length - n + k] || null, deckBackSpec());
      m.scale.setScalar(.8);
      m.rotation.set(Math.PI / 2 - .5, 0, 0); // stood up, leaning back, face to the room
      const pivot = new THREE.Group();
      pivot.rotation.z = -a;
      pivot.position.set(0, .05 + k * .004, 0);
      m.position.set(0, .36, 0);
      pivot.add(m);
      fan.add(pivot);
    }
    fanGroup.add(fan);
  }
}

globalThis.MasaTable3D = { show, showOkey, hide, fx, get active() { return !!section; }, get busy() { return tweens.length; } };
dispatchEvent(new Event('masa-3d-ready')); // the table may already be on screen: draw it again in 3D
