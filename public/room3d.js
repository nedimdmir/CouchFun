/* The main game's TV set in real 3D: the room's art layers (bg, mid, fg) stand at different depths in front of a
 * moving camera, so a camera move gives true parallax, and the players' photos stand in lit wooden frames.
 * stage.js drives it (theme, shot, mood); the HTML keeps the words and buttons. Weak TVs keep the CSS set. */
import * as THREE from 'three';

const DEPTH = { bg: 14, mid: 8, fg: 4.5 };
const IMG_ASPECT = 1920 / 1276;
const FACES = '.is-tv .tv .grid.players .pcard .face, .is-tv .focus-card .face, .is-tv .spot .face.xl, .is-tv .podium .face';
const COL = ['#ff5d8f', '#ffbe0b', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607', '#ef476f', '#2ec4b6'];

let renderer, scene, camera, canvas, timer, overlay, octx, frameScene, fcam, set = null, old = null, theme = '';
const want = new THREE.Vector3(), lookAt = new THREE.Vector3(0, 0, -DEPTH.bg);
let travel = 1, mood = 1, fgMood = 1;
const loader = new THREE.TextureLoader();

function init(host) {
  canvas = document.createElement('canvas');
  canvas.className = 'r3d-canvas';
  host.prepend(canvas);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // the frames are drawn by the same renderer but copied onto a canvas above the page, so glass panels don't hide them
  overlay = document.createElement('canvas');
  overlay.className = 'r3d-frames';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.append(overlay);
  octx = overlay.getContext('2d');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  renderer.toneMapping = THREE.NeutralToneMapping;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
  // the frames live in screen space: their own scene, with a still camera matching the room camera's lens
  frameScene = new THREE.Scene();
  fcam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
  frameScene.add(fcam);
  // lit like objects in the room: a warm key from the top left and a soft fill
  const key = new THREE.DirectionalLight(0xfff0dc, 2.4);
  key.position.set(-3, 4, 2);
  fcam.add(key, new THREE.HemisphereLight(0xfff4e6, 0x2a1a30, 1.1));
  timer = new THREE.Timer();
  timer.connect(document);
  addEventListener('resize', fit);
  fit();
  renderer.setAnimationLoop(loop);
}

// each layer is sized to cover the screen at its depth (with room for the camera to move), like CSS "cover"
function layerSize(d) {
  const h = 2 * d * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.22;
  const w = Math.max(h * IMG_ASPECT, h * camera.aspect);
  return [w, w / IMG_ASPECT, h / 1.22];
}
function fit() {
  renderer.setSize(innerWidth, innerHeight, false);
  fcam.aspect = camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  fcam.updateProjectionMatrix();
  overlay.width = canvas.width;
  overlay.height = canvas.height;
  for (const g of [set, old]) g?.children.forEach(place);
}
function place(m) {
  const [w, h, viewH] = layerSize(m.userData.d);
  m.scale.set(w, h, 1);
  // real foreground art is low on the screen: push it down so it frames the shot instead of covering it
  m.position.set(0, m.userData.layer === 'fg' ? -viewH * .22 : 0, -m.userData.d);
}

function setTheme(id, art) {
  if (id === theme) return;
  theme = id;
  if (old) scene.remove(old);
  old = set;
  set = new THREE.Group();
  for (const layer of ['bg', 'mid', 'fg']) {
    if (!art?.[layer]) continue;
    const tex = loader.load(`scenes/${id}/${layer}.webp`);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }));
    m.userData = { layer, d: DEPTH[layer] };
    m.renderOrder = -m.userData.d;
    place(m);
    set.add(m);
  }
  scene.add(set);
  travel = 0; // the camera rushes in from behind and settles
}

// x, y in % of the stage and a zoom, as stage.js writes its shots
function setShot([x, y, z]) { want.set(x * .07, -y * .05, -(z - 1) * 7); }

// ---------- framed photos ----------
const walnut = loader.load('assets/3d/black_walnut_veneer_01_diff.webp');
walnut.colorSpace = THREE.SRGBColorSpace;
const frameMat = new THREE.MeshStandardMaterial({ map: walnut, color: 0x9a6a46, roughness: .45, metalness: .05 });
const matMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: .9 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a85f, roughness: .3, metalness: .8 });
const unitBox = new THREE.BoxGeometry(1, 1, 1), unitPlane = new THREE.PlaneGeometry(1, 1);
const frames = new Map(), FRAME_D = 5;
let scanAt = 0;

function photoTexture(el) {
  if (el.tagName === 'IMG') {
    const t = new THREE.Texture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    const ready = () => { t.needsUpdate = true; };
    el.complete && el.naturalWidth ? ready() : el.addEventListener('load', ready, { once: true });
    return t;
  }
  // an emoji avatar: its colour and animal, painted once
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = el.style.background || COL[0];
  g.fillRect(0, 0, 256, 256);
  g.font = '170px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(el.textContent, 128, 142);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function frameMesh(el, i) {
  const f = new THREE.Group();
  const box = new THREE.Mesh(unitBox, frameMat); box.scale.set(1, 1, .09); box.position.z = -.045;
  const gold = new THREE.Mesh(unitPlane, goldMat); gold.scale.setScalar(.86); gold.position.z = .001;
  const mat = new THREE.Mesh(unitPlane, matMat); mat.scale.setScalar(.84); mat.position.z = .002;
  const photo = new THREE.Mesh(unitPlane, new THREE.MeshStandardMaterial({ map: photoTexture(el), roughness: .25 }));
  photo.scale.setScalar(.74); photo.position.z = .003;
  f.add(box, gold, mat, photo);
  f.userData = { born: performance.now() / 1000 + i * .08, tilt: ((i * 37) % 7 - 3) * .025, focus: !el.closest('.pcard') };
  fcam.add(f);
  return f;
}
function syncFrames(now) {
  if (now - scanAt > .25) { // the HTML changes a few times a second at most
    scanAt = now;
    const els = new Set(document.querySelectorAll(FACES));
    for (const [el, f] of frames) if (!els.has(el)) { fcam.remove(f); f.children[3].material.map?.dispose(); f.children[3].material.dispose(); frames.delete(el); }
    let i = 0;
    for (const el of els) if (!frames.has(el)) frames.set(el, frameMesh(el, i++));
  }
  // each frame sits where its HTML face is, at a fixed distance in front of the camera
  const k = 2 * FRAME_D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / innerHeight;
  for (const [el, f] of frames) {
    const b = el.getBoundingClientRect();
    const { born, tilt, focus } = f.userData;
    const a = Math.min(1, Math.max(0, now - born) / .75), e = 1 - Math.pow(1 - a, 3);
    const s = Math.max(b.width, b.height) * 1.08 * k;
    f.visible = b.width > 0 && now >= born;
    f.scale.set(s, s, s);
    f.position.set((b.left + b.width / 2 - innerWidth / 2) * k, -(b.top + b.height / 2 - innerHeight / 2) * k + (1 - e) * 3, -FRAME_D + (1 - e) * 1.5);
    // dealt in from above with a spin, then standing leaned back like a frame on its easel
    f.rotation.set(-.28 * e + (1 - e) * 1.2, (focus ? -.32 : Math.sin(now * .5 + born) * .04) * e, tilt + (1 - e) * .8);
  }
}

function loop() {
  timer.update();
  const dt = Math.min(Math.max(timer.getDelta(), 0), .1), t = timer.getElapsed();
  travel = Math.min(1, travel + dt / 2.2);
  const tk = 1 - Math.pow(1 - travel, 4);
  // a slow drift on top of the shot, so the room always breathes
  camera.position.lerp(new THREE.Vector3(want.x + Math.sin(t * .21) * .12, want.y + Math.sin(t * .17) * .06, want.z + (1 - tk) * 5), Math.min(1, dt * 1.6));
  lookAt.set(want.x * .4, want.y * .4, -DEPTH.bg);
  camera.lookAt(lookAt);
  camera.rotation.z = (1 - tk) * -.03;
  const root = document.getElementById('stage');
  const calm = root?.classList.contains('calm'), home = root?.classList.contains('home-bg');
  mood += ((calm ? .42 : home ? .62 : 1) - mood) * Math.min(1, dt * 2);
  fgMood += ((calm ? .18 : home ? .35 : 1) - fgMood) * Math.min(1, dt * 2);
  set?.children.forEach(m => {
    m.material.opacity = Math.min(1, m.material.opacity + dt * 1.6) * (m.userData.layer === 'fg' ? fgMood : 1);
    m.material.color.setScalar(mood * (1 + (1 - tk) * .6)); // a bright flash as the camera arrives
  });
  if (old && set?.children[0]?.material.opacity >= 1) { scene.remove(old); old = null; }
  syncFrames(performance.now() / 1000);
  overlay.hidden = false;
  octx.clearRect(0, 0, overlay.width, overlay.height);
  if (frames.size) { // render the frames alone, copy them up (same task, so the buffer is still there), then the room
    renderer.render(frameScene, fcam);
    octx.drawImage(canvas, 0, 0);
  }
  renderer.render(scene, camera);
}

function hide() { if (renderer) { renderer.setAnimationLoop(null); for (const f of frames.values()) fcam.remove(f); frames.clear(); overlay.hidden = true; } }

globalThis.MasaRoom3D = {
  // stage.js calls this on every theme or shot change; returns false when the CSS set has to do it
  sync(host, { id, art, shot }) {
    if (!document.createElement('canvas').getContext('webgl2')) return false;
    if (!renderer) init(host);
    else renderer.setAnimationLoop(loop);
    setTheme(id, art);
    setShot(shot);
    return true;
  },
  hide
};
globalThis.MasaStage?.resync?.();
