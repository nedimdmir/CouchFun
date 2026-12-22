/* Sound effects and background music, synthesised with the Web Audio API (no audio files, no licensing). */
(() => {
  'use strict';

  let ctx = null;
  const flag = (key, on) => {
    try {
      if (on === undefined) return localStorage.getItem(key) !== '0';
      localStorage.setItem(key, on ? '1' : '0');
    } catch {}
    return on;
  };

  function context() {
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Browsers only allow audio after a user gesture; start any pending music then.
  function unlock() {
    const c = context();
    if (c && wanted && !song) startSong(wanted);
  }
  globalThis.addEventListener('pointerdown', unlock, { passive: true });
  globalThis.addEventListener('keydown', unlock, { passive: true });

  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  function tone(freq, dur = 0.12, type = 'sine', vol = 0.08, delay = 0, slideTo = null, dest = null) {
    const c = context();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(dest || c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur = 0.08, vol = 0.05, delay = 0, dest = null, highpass = 6000) {
    const c = context();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + delay;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    f.type = 'highpass';
    f.frequency.value = highpass;
    g.gain.value = vol;
    src.buffer = buf;
    src.connect(f);
    f.connect(g);
    g.connect(dest || c.destination);
    src.start(t);
  }

  const patterns = {
    tap: () => tone(520, 0.05, 'triangle', 0.06, 0, 660),
    join: () => { tone(523.25, 0.09, 'triangle', 0.08); tone(659.25, 0.12, 'triangle', 0.09, 0.07); tone(783.99, 0.16, 'triangle', 0.09, 0.14); },
    submit: () => { tone(587.33, 0.08, 'sine', 0.08); tone(880, 0.14, 'triangle', 0.09, 0.06); },
    tick: () => tone(1046, 0.05, 'square', 0.035),
    whoosh: () => { noise(0.35, 0.06, 0, null, 1200); tone(300, 0.3, 'sine', 0.04, 0, 900); },
    drumroll: () => { for (let i = 0; i < 14; i++) noise(0.05, 0.03 + i * 0.003, i * 0.045, null, 2500); },
    reveal: () => {
      patterns.drumroll();
      [440, 554.37, 659.25, 880].forEach((n, i) => tone(n, 0.18, 'triangle', 0.08, 0.66 + i * 0.07));
    },
    points: () => [784, 988, 1175].forEach((n, i) => tone(n, 0.1, 'square', 0.04, i * 0.06)),
    sad: () => { tone(392, 0.18, 'triangle', 0.07, 0, 370); tone(330, 0.3, 'triangle', 0.07, 0.18, 290); },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((n, i) => tone(n, i > 3 ? 0.5 : 0.2, 'triangle', 0.1, i * 0.13));
      for (let i = 0; i < 6; i++) noise(0.12, 0.04, 0.6 + i * 0.08, null, 4000);
    }
  };

  // ---------- music: a tiny step sequencer, one bar per chord, eighth notes ----------
  const SONGS = {
    // Laid-back lobby groove (I–vi–IV–V in C).
    lobby: { bpm: 96, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], arp: [0, 1, 2, 1, 2, 1, 0, 2], vol: 0.05 },
    // Lighter, bouncier "thinking" loop for answering.
    play: { bpm: 118, chords: [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]], arp: [0, 2, 1, 2, 0, 2, 1, 2], vol: 0.035 },
    // Bright celebration for the podium.
    // The card table: a bouncy minor groove (Am–F–C–G); its dark side drops lower and slower (Dm–B♭–Gm–A).
    cards: { bpm: 112, chords: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]], arp: [0, 2, 1, 2, 3, 2, 1, 2], vol: 0.04 },
    cardsDark: { bpm: 96, chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], arp: [0, 1, 2, 3, 2, 1, 2, 1], vol: 0.045 },
    end: { bpm: 132, chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], arp: [0, 1, 2, 3, 2, 1, 2, 3], vol: 0.055 }
  };
  let song = null;
  let wanted = null;

  function startSong(name) {
    stopSong();
    const c = context();
    const s = SONGS[name];
    if (!c || c.state !== 'running' || !s) return;
    const out = c.createGain();
    out.gain.setValueAtTime(0.0001, c.currentTime);
    out.gain.exponentialRampToValueAtTime(1, c.currentTime + 1.2);
    out.connect(c.destination);
    song = { name, s, out, step: 0, at: c.currentTime + 0.1 };
    song.timer = setInterval(schedule, 60);
  }

  function schedule() {
    const c = ctx;
    if (!song || !c) return;
    const { s, out } = song;
    const eighth = 60 / s.bpm / 2;
    while (song.at < c.currentTime + 0.3) {
      const delay = Math.max(0, song.at - c.currentTime);
      const chord = s.chords[Math.floor(song.step / 8) % s.chords.length];
      const i = song.step % 8;
      if (i === 0 || i === 4) tone(hz(chord[0] - 24), eighth * 3.5, 'triangle', s.vol * 1.6, delay, null, out);
      if (i === 0) chord.forEach(n => tone(hz(n), eighth * 7.5, 'sine', s.vol * 0.45, delay, null, out));
      const n = s.arp[i];
      tone(hz((chord[n % 3] || chord[0]) + 12 * (n > 2 ? 2 : 1)), eighth * 0.9, 'triangle', s.vol * 0.7, delay, null, out);
      if (i % 2 === 1) noise(0.03, s.vol * 0.5, delay, out);
      if (i === 4) noise(0.09, s.vol * 0.8, delay, out, 1800);
      song.at += eighth;
      song.step++;
    }
  }

  function stopSong() {
    if (!song) return;
    clearInterval(song.timer);
    const { out } = song;
    try {
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setValueAtTime(out.gain.value || 0.5, ctx.currentTime);
      out.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
      setTimeout(() => out.disconnect(), 800);
    } catch {}
    song = null;
  }

  globalThis.MasaSfx = {
    enabled: () => flag('masa.sfx'),
    setEnabled: on => flag('masa.sfx', on),
    play(name) {
      if (!flag('masa.sfx')) return;
      try { patterns[name]?.(); } catch {}
    },
    musicEnabled: () => flag('masa.music'),
    setMusicEnabled(on) {
      flag('masa.music', on);
      if (!on) stopSong();
      else if (wanted) startSong(wanted);
    },
    // Switch the background loop; null stops it.
    music(name) {
      wanted = name;
      if (!flag('masa.music') || !name) return stopSong();
      if (song?.name !== name) startSong(name);
    }
  };
})();
