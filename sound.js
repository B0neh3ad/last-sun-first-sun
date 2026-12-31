/* 소리: 음원 파일 없이 Web Audio로 그때그때 만든다.
   밤 = 잔잔한 즉흥 연주, 불꽃놀이 = 올드 랭 사인(전통곡), 해돋이 = 그리그 "아침의 기분"(1875). 두 곡 모두 저작권이 끝난 곡을 직접 편곡했다. */
function makeSound(ctx, dest) {
  const hz = m => 440 * 2 ** ((m - 69) / 12), R = Math.random;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const press = ctx.createDynamicsCompressor();
  press.threshold.value = -16; press.ratio.value = 5; press.attack.value = .004; press.release.value = .25; 
  // 마지막에 부드럽게 눌러, 폭음이 겹쳐도 깨지지 않게
  const soft = ctx.createWaveShaper(); soft.curve = Float32Array.from({ length: 2049 }, (_, i) => .92 * Math.tanh((i / 1024 - 1) * 1.6)); soft.oversample = '2x'; press.connect(soft); soft.connect(dest);
  const main = gain(.85, press), music = gain(1.05, main), fx = gain(.5, main), sea = gain(.0001, main);
  // 울림
  const noise = (sec, f) => { const n = ctx.sampleRate * sec | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * f(i / n); } return b; };
  const hall = ctx.createConvolver(); hall.buffer = noise(2.8, x => (1 - x) ** 3.2); hall.connect(gain(.5, main));
  const hiss = noise(4, () => 1);
  const play = (t, d, f, q, type, to, v, rate = 1) => { const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = gain(0, to); s.buffer = hiss; s.loop = true; s.playbackRate.value = rate; l.type = type; l.frequency.value = f; l.Q.value = q; s.connect(l).connect(g); g.gain.setValueAtTime(v, t); s.start(t, R() * 3); s.stop(t + d + .05); return { l, g }; };
  // 파도: 느리게 밀려오고 빠지는 두 겹
  for (const [f, v, period] of [[420, .11, 9.5], [950, .045, 6.7]]) {
    const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = gain(v, sea), o = ctx.createOscillator(), a = gain(v * .75, g.gain);
    s.buffer = hiss; s.loop = true; l.type = 'lowpass'; l.frequency.value = f; s.connect(l).connect(g); o.frequency.value = 1 / period; o.connect(a); s.start(); o.start();
  }
  sea.gain.setTargetAtTime(1, ctx.currentTime, 1.2);

  // 악기. 모두 (버스, 음, 시작, 길이, 세기)
  const osc = (type, f, t, d, to, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; };
  const fade = (g, t, v, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const bell = (b, m, t, d, v) => { for (const [k, w, q] of [[1, 1, 1], [2.01, .35, .6], [4.1, .14, .3]]) { const g = gain(0, b); fade(g, t, v * w, .004, d * q); osc('sine', hz(m) * k, t, d * q, g); } };
  const piano = (b, m, t, d, v) => { const l = ctx.createBiquadFilter(), g = gain(0, b); l.type = 'lowpass'; l.frequency.setValueAtTime(2600, t); l.frequency.exponentialRampToValueAtTime(500, t + d); l.connect(g); fade(g, t, v, .008, d); osc('triangle', hz(m), t, d, l); osc('sine', hz(m) * 2, t, d, l, 4); };
  const hold = (g, t, d, v, a, r) => { const e = Math.max(t + a, t + d - r * .4); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, e); g.gain.linearRampToValueAtTime(.0001, e + r); return e + r - t; };
  const strings = (b, m, t, d, v, a = .5, bright = 1100) => { const l = ctx.createBiquadFilter(), g = gain(0, b); l.type = 'lowpass'; l.frequency.value = bright; l.connect(g); const D = hold(g, t, d, v, a, a * 1.4); osc('sawtooth', hz(m), t, D, l, -7); osc('sawtooth', hz(m), t, D, l, 7); };
  const flute = (b, m, t, d, v) => { const g = gain(0, b), D = hold(g, t, d, v, .05, .14), o = osc('sine', hz(m), t, D, g), h = gain(.16, g); osc('triangle', hz(m) * 2, t, D, h); const w = gain(0, o.detune); w.gain.setValueAtTime(0, t); w.gain.linearRampToValueAtTime(11, t + Math.min(d, .6)); osc('sine', 5.1, t, D, w); };
  const kick = (b, t, v) => { const g = gain(0, b); fade(g, t, v, .003, .32); const o = osc('sine', 120, t, .34, g); o.frequency.exponentialRampToValueAtTime(42, t + .16); };
  const shake = (b, t, v) => { const { g } = play(t, .07, 6500, .5, 'highpass', b, v); g.gain.exponentialRampToValueAtTime(.0001, t + .07); };

  // 곡. 각 곡은 한 마디씩 이어 쓰고 그 길이를 돌려준다
  const songs = {
    calm(b) { let i = 0; const C = [[38, 57, 61, 64], [35, 57, 62, 66], [31, 54, 59, 62], [33, 52, 59, 64]], S = [74, 76, 78, 81, 83, 86];
      let n = 2; return t => { const c = C[i++ % 4]; c.forEach((m, k) => strings(b, m, t, 7, k ? .016 : .03, 2.2, 620)); piano(b, c[0] + 12, t, 5, .09);
        for (const s of [0, 1.5, 3, 4, 5.5, 6.5]) if (R() < .58) { n = Math.min(5, Math.max(0, n + (R() * 5 | 0) - 2)); piano(b, S[n], t + s + R() * .04, 4, .075 + R() * .035); } return 8; }; },
    party(b) { const q = 60 / 104; // 올드 랭 사인, 바장조
      const M = [[[65, 1.5], [65, .5], [65, 1], [69, 1]], [[67, 1.5], [65, .5], [67, 1], [69, 1]], [[65, 1.5], [65, .5], [69, 1], [72, 1]], [[74, 3], [74, 1]], [[72, 1.5], [69, .5], [69, 1], [65, 1]], [[67, 1.5], [65, .5], [67, 1], [69, 1]], [[65, 1.5], [62, .5], [62, 1], [60, 1]], [[65, 3], [74, 1]],
        [[72, 1.5], [69, .5], [69, 1], [65, 1]], [[67, 1.5], [65, .5], [67, 1], [74, 1]], [[72, 1.5], [69, .5], [69, 1], [72, 1]], [[74, 3], [74, 1]], [[72, 1.5], [69, .5], [69, 1], [65, 1]], [[67, 1.5], [65, .5], [67, 1], [69, 1]], [[65, 1.5], [62, .5], [62, 1], [60, 1]], [[65, 3], [60, 1]]];
      const F = [41, 57, 60, 65], C = [36, 58, 60, 64], B = [34, 58, 62, 65], H = [[F, F], [C, C], [F, F], [B, B], [F, F], [C, C], [B, C], [F, F], [F, F], [C, C], [F, F], [B, B], [F, F], [C, C], [B, C], [F, F]];
      let i = -1; return t => { if (i < 0) { i = 0; bell(b, 72, t, 1.2, .1); strings(b, 60, t, q, .05, .03, 2200); return q; }
        const k = i % 16, full = i >= 8; let x = 0;
        for (const [m, d] of M[k]) { bell(b, m + 12, t + x * q, 1.6, .1); strings(b, m, t + x * q, d * q * .95, .05, .04, 2300); if (full) strings(b, m + 12, t + x * q, d * q * .95, .022, .05, 2600); x += d; }
        H[k].forEach((c, h) => { const s = t + h * 2 * q; piano(b, c[0], s, 1.4, .2); c.slice(1).forEach(m => strings(b, m, s, 2 * q, .02, .06, 1300)); [1, 2, 3, 2].forEach((n, j) => piano(b, c[n] + 12, s + j * q / 2, .9, .05)); });
        for (let j = 0; j < 4; j++) { if (j % 2 === 0) kick(b, t + j * q, .34); shake(b, t + j * q, .02); shake(b, t + (j + .5) * q, .035); }
        if (k % 8 === 7) for (let j = 0; j < 8; j++) bell(b, [77, 81, 84, 89][j % 4] + (j > 3 ? 12 : 0), t + (2 + j / 4) * q, 1, .04);
        i++; return 4 * q; }; },
    dawn(b) { const e = .37; // 아침의 기분, 마장조 6/8
      const M = [[[83, 1], [80, 1], [78, 1], [76, 1], [78, 1], [80, 1]], [[83, 1], [80, 1], [78, 1], [76, 1], [78, .5], [80, .5], [78, .5], [80, .5]], [[83, 1], [80, 1], [83, 1], [85, 1], [80, 1], [85, 1]], [[83, 1], [80, 1], [78, 1], [76, 3]]];
      const E = [40, 59, 64, 68], C = [37, 56, 61, 64], H = [E, E, C, E], K = [0, -12, 4, -8, 7, 0];
      let i = 0; return t => { const p = i >> 2, k = i % 4, s = K[p % 6], up = s < -5 ? s + 12 : s, full = p % 6 === 5; let x = 0;
        for (const [m, d] of M[k]) { if (full) { strings(b, m - 12, t + x * e, d * e, .05, .06, 2100); strings(b, m, t + x * e, d * e, .026, .06, 2600); } flute(b, m + s, t + x * e, d * e * .96, s < -5 ? .12 : .085); x += d; }
        H[k].forEach((m, n) => strings(b, m + up, t, 6 * e, n ? .016 + p % 6 * .002 : .034, .7, 700 + p % 6 * 130)); piano(b, H[k][0] + up + 12, t, 2.6, .07);
        for (const n of [1, 2, 3]) bell(b, H[k][n] + up + 12, t + n * e + 2 * e, 1.6, .012);
        if (R() < .5) { const a = t + R() * 1.6, f = 2700 + R() * 1300; for (let j = 0; j < 3 + R() * 3; j++) { const g = gain(0, b); fade(g, a + j * .13, .012, .015, .09); osc('sine', f, a + j * .13, .1, g).frequency.exponentialRampToValueAtTime(f * (1.15 + R() * .25), a + j * .13 + .08); } }
        i++; return 6 * e; }; },
  };
  let now = null;
  const scene = name => {
    if (now?.name === name) return; const t = ctx.currentTime;
    if (now?.bus) { const b = now.bus; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0, t, .45); setTimeout(() => b.disconnect(), 5e3); }
    if (!songs[name]) { now = { name }; return; }
    const bus = gain(1, music); bus.connect(hall); now = { name, bus, song: songs[name](bus), at: t + (name === 'party' ? .05 : .5) };
  };
  const pump = (ahead = .7) => { if (!now?.song) return; if (now.at < ctx.currentTime) now.at = ctx.currentTime + .05; while (now.at < ctx.currentTime + ahead) now.at += now.song(now.at); };

  // 효과음. pan은 보는 방향에서 불꽃이 있는 쪽
  let busy = 0;
  const spot = pan => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(fx); p.connect(hall); return p; };
  const boom = (kind, pan, size = 1) => { const t = ctx.currentTime + .03, to = spot(pan); busy = Math.max(0, busy - (t - (boom.t || 0)) * 5) + 1; boom.t = t; const v = size * (.75 + R() * .35) / Math.sqrt(Math.max(1, busy * .8));
    const { l, g } = play(t, 1.7, 1500, .4, 'lowpass', to, v * .85, .7 + R() * .3); l.frequency.exponentialRampToValueAtTime(90, t + .8); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6);
    const s = gain(0, to); fade(s, t, v * .8, .004, .7); osc('sine', 95, t, .72, s).frequency.exponentialRampToValueAtTime(30, t + .4);
    const c = play(t, .09, 1800, .3, 'highpass', to, v * .22); c.g.gain.exponentialRampToValueAtTime(.0001, t + .08);
    if (kind === 'crackle') for (let i = 0; i < 26; i++) { const a = t + .72 + R() ** 1.4 * 1.3, k = play(a, .03, 3200 + R() * 3500, 1, 'bandpass', to, .3 * R() + .08); k.g.gain.exponentialRampToValueAtTime(.0001, a + .03); }
    if (kind === 'picture') [0, 4, 7, 12, 16].forEach((n, i) => bell(to, 84 + n - 7, t + .12 + i * .07, 1.4, .035)); };
  const rise = pan => { const t = ctx.currentTime + .02, to = spot(pan), g = gain(0, to), o = osc('sine', 620, t, 1.15, g); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.02, t + .15); g.gain.linearRampToValueAtTime(.0001, t + 1.1); o.frequency.exponentialRampToValueAtTime(1500 + R() * 700, t + 1.1); };
  const tick = n => { const t = ctx.currentTime + .01; bell(fx, n <= 3 ? 81 : 76, t, .9, n <= 3 ? .17 : .11); kick(fx, t, .22); };
  const cheer = () => { const t = ctx.currentTime + .01; [65, 69, 72, 77, 81, 84].forEach((m, i) => bell(fx, m, t + i * .045, 3, .075)); };
  return { scene, pump, boom, rise, tick, cheer, name: () => now?.name };
}
