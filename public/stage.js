/* The TV's cinematic set: a 2.5D scene behind the game, one per theme.
 * Layers, back to front: backdrop plate, mid props, light rays, floating dust, near props (blurred like a
 * shallow depth of field), then colour grade, vignette and film grain. Each layer moves with the "camera"
 * by its own depth, which is what makes the flat pictures feel deep.
 * Artwork goes in public/scenes/<theme>/bg.webp, mid.webp, fg.webp (mid/fg with transparency) and is listed
 * in ART below; a theme without art gets a painted set from its palette, so everything works before art exists.
 * Weak devices (old TV browsers, few cores, reduced motion) get a still, lighter version. */
(() => {
  'use strict';

  // Themes that have real artwork, and which layers they have. Add a line when art lands in public/scenes/.
  const ALL = { bg: 1, mid: 1, fg: 1 };
  const ART = Object.fromEntries('lobby space party holiday camp office wedding haunted dinner school roadtrip gym concert'.split(' ').map(id => [id, ALL]));

  // Painted fallback per theme: sky top, sky bottom / table glow, light colour, accent.
  const PALETTE = {
    lobby:    ['#1b1433', '#4b2f8a', '#ffbe0b', '#ff5d8f'],
    party:    ['#170b2e', '#6a1b6e', '#ff5d8f', '#ffd166'],
    holiday:  ['#0b3a5c', '#f4a261', '#ffe8a3', '#2ec4b6'],
    camp:     ['#0b1d2e', '#5a3a1e', '#ffb347', '#3a6b4c'],
    office:   ['#101a33', '#33507a', '#cfe8ff', '#5e60ce'],
    wedding:  ['#2b1426', '#a8556b', '#ffe1c7', '#e76f51'],
    haunted:  ['#0d0a1a', '#2e1f4a', '#9cffd6', '#8338ec'],
    space:    ['#030714', '#16224d', '#a9c8ff', '#3a86ff'],
    dinner:   ['#26140a', '#8a4b1c', '#ffd28a', '#ffbe0b'],
    school:   ['#0f2a24', '#2f6b52', '#fff3c4', '#06d6a0'],
    roadtrip: ['#2a1238', '#e76f51', '#ffd29a', '#ff9f1c'],
    gym:      ['#1a0d12', '#5c1f2e', '#ffd1dc', '#ef476f'],
    concert:  ['#12061f', '#45156b', '#ff9de2', '#9b5de5']
  };

  // Where the camera sits for each kind of moment: x, y (in % of the stage), zoom.
  const SHOTS = {
    lobby: [0, 0, 1.04], intro: [0, -2, 1.16], standings: [0, 3, 1.02], reveal: [-2, 1, 1.08], end: [0, 4, 1.0],
    vote: [0, 1, 1.05], impostorvote: [0, 1, 1.05], fastready: [0, -3, 1.2], zoom: [0, 0, 1.1]
  };
  const ask = [[-3, -1, 1.1], [3, -1, 1.1], [0, -2, 1.12], [-2, 2, 1.09], [2, 2, 1.09]];

  const ua = navigator.userAgent || '';
  const lowPower = /Tizen|Web0S|SMART-TV|SmartTV|HbbTV|AFT/i.test(ua) || (navigator.hardwareConcurrency || 8) <= 2
    || (navigator.deviceMemory || 8) <= 2 || matchMedia('(prefers-reduced-motion: reduce)').matches;

  let root = null, current = '', shotN = 0, low = lowPower, shot = SHOTS.lobby;

  // the real 3D room (room3d.js) takes over the art layers and the camera when it can; the CSS set is the fallback
  function room3d() {
    const on = !low && !root.hidden && !!globalThis.MasaRoom3D?.sync(root, { id: current, art: ART[current], shot });
    root.classList.toggle('r3d', on);
    if (!on) globalThis.MasaRoom3D?.hide();
  }

  // A TV that can't keep up (under ~30 fps over the first seconds) drops to the still, lighter set.
  function watchFps() {
    let frames = 0; const t0 = performance.now();
    const tick = now => {
      frames++;
      if (now - t0 < 3000) return requestAnimationFrame(tick);
      // localStorage masa.3d = '1' keeps the 3D room on a machine the check misjudges (and in throttled test browsers)
      if (frames / ((now - t0) / 1000) < 30 && localStorage.getItem('masa.3d') !== '1') { low = true; root.classList.add('low'); root.querySelectorAll('.dust i, .grain').forEach(el => el.remove()); room3d(); }
    };
    requestAnimationFrame(tick);
  }

  // Load the art of every episode on the game's route up front, so a cut never shows an empty set.
  let preloaded = '';
  function preload(route) {
    if (!route?.length || route.join() === preloaded) return;
    preloaded = route.join();
    for (const id of route) for (const layer of ['bg', 'mid', 'fg']) if (ART[id]?.[layer]) new Image().src = `scenes/${id}/${layer}.webp`;
  }

  function build() {
    root = document.createElement('div');
    root.id = 'stage';
    root.className = 'stage' + (lowPower ? ' low' : '');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `
      <div class="cam">
        <div class="layer bg"></div>
        <div class="layer table"></div>
        <div class="layer mid"></div>
        <div class="layer rays"></div>
        <div class="layer dust">${lowPower ? '' : Array.from({ length: 28 }, (_, i) => `<i style="--i:${i};--x:${(i * 37) % 100}%;--d:${8 + (i * 7) % 11}s;--s:${2 + (i % 4)}px"></i>`).join('')}</div>
        <div class="layer fg"></div>
      </div>
      <div class="layer grade"></div>
      <div class="layer vignette"></div>
      ${lowPower ? '' : '<div class="layer grain"></div>'}`;
    document.body.prepend(root);
    if (!lowPower) watchFps();
  }

  let travelT = 0;
  function setTheme(id) {
    if (id === current) return;
    current = id;
    const p = PALETTE[id] || PALETTE.lobby;
    const s = root.style;
    s.setProperty('--sky-top', p[0]);
    s.setProperty('--sky-low', p[1]);
    s.setProperty('--light', p[2]);
    s.setProperty('--accent', p[3]);
    const art = ART[id] || {};
    for (const layer of ['bg', 'mid', 'fg']) {
      const el = root.querySelector('.layer.' + layer);
      el.style.backgroundImage = art[layer] ? `url(scenes/${id}/${layer}.webp)` : '';
      el.classList.toggle('art', !!art[layer]);
    }
    root.classList.toggle('has-art', !!art.bg);
    // a theme change is a cut, not a camera move: the camera then flies into the new set
    root.classList.add('cut');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('cut')));
    room3d();
    if (!low) { root.classList.remove('travel'); void root.offsetWidth; root.classList.add('travel'); clearTimeout(travelT); travelT = setTimeout(() => root.classList.remove('travel'), 2400); }
  }

  function setShot(phase) {
    const [x, y, z] = shot = SHOTS[phase] || ask[shotN++ % ask.length];
    root.style.setProperty('--cx', x + '%');
    root.style.setProperty('--cy', y + '%');
    root.style.setProperty('--cz', z);
    room3d();
  }

  // Called by app.js on every TV render; only acts when the theme or the moment changes.
  let lastKey = '';
  function update({ theme, phase, turn, route }) {
    if (!root) build();
    preload(route);
    const wasHidden = root.hidden;
    root.hidden = false;
    if (theme || !current) setTheme(theme || 'lobby');
    if (wasHidden) room3d();
    const key = phase + ':' + turn;
    if (key === lastKey) return;
    lastKey = key;
    setShot(phase);
    root.classList.toggle('home-bg', phase === 'home');
    // while there is something to read, the set steps back (darker, softer) so the cards stay in front
    root.classList.toggle('calm', !['home', 'lobby', 'intro', 'standings', 'end'].includes(phase));
    root.classList.remove('beat');
    void root.offsetWidth; // restart the light swell on each new moment
    root.classList.add('beat');
  }

  function hide() { if (root) { root.hidden = true; root.classList.remove('r3d'); globalThis.MasaRoom3D?.hide(); } }
  // room3d.js loads as a module, after the first update: it calls this to take over the set
  function resync() { if (root && !root.hidden && current) room3d(); }

  globalThis.MasaStage = { update, hide, resync, get lowPower() { return low; } };
})();
