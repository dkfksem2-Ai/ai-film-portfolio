/* 체험 게임 두 편(반찬통의 왕복 · 틈GO)이 함께 쓰는 연장 (2026-12-26)
   소리는 음악을 빼고 전부 여기서 직접 만든다. 짧고 둥글게, 길게 울리지 않게. */
window.Kit = (() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const ease = { out: t => 1 - (1 - t) ** 3, inOut: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.6 * (t - 1) ** 3 + 1.6 * (t - 1) ** 2 };
  const wait = s => new Promise(r => setTimeout(r, s * 1000)), seeded = a => () => ((a = Math.imul(a ^ a >>> 15, a | 1) ^ (a + Math.imul(a ^ a >>> 7, a | 61)), ((a ^ a >>> 14) >>> 0) / 4294967296));

  /* ---------- 소리 ---------- */
  let ac = null, out = null, noiseBuf = null, muted = false; try { muted = localStorage.getItem('game-sound') === 'off'; } catch {}
  const boot = () => { try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; out = ac.createGain(); out.gain.value = muted ? 0 : .80; out.connect(lim); lim.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === 'suspended') ac.resume(); } catch {} };
  for (const t of ['pointerdown', 'keydown', 'touchend']) addEventListener(t, boot, { passive: true, capture: true });
  const ok = () => ac && ac.state === 'running' && !muted;
  function tone(f, d = .18, v = .16, o = {}) { if (!ok()) return; const t = ac.currentTime + (o.t || 0), s = ac.createOscillator(), g = ac.createGain(); g.gain.value = 0; /* 처음 값이 1이라, 비워 두면 시작하는 순간 가끔 '틱' 하고 튄다 */ s.type = o.type || 'sine'; s.frequency.value = f; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.dt || d)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d); let n = s; if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; s.connect(l); n = l; } n.connect(g).connect(out); s.start(t); s.stop(t + d + .02); }
  function hiss(f, d = .08, v = .14, o = {}) { if (!ok()) return; const t = ac.currentTime + (o.t || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; b.type = o.type || 'bandpass'; b.Q.value = o.q ?? 1.1; g.gain.value = 0; b.frequency.value = f; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 1.6, d + .05); }
  // 이어지는 소리(지글지글 · 붓기 · 발걸음 바람): set(세기)
  function loop(make) { let g = null, cur = 0; return { set(v) { if (!ac || ac.state !== 'running') return; if (!g) { if (!v) return; g = ac.createGain(); g.gain.value = 0; g.connect(out); make(g); } if (Math.abs(v - cur) < .004) return; cur = v; g.gain.setTargetAtTime(v, ac.currentTime, .06); } }; }
  const src = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); s.start(0, Math.random()); return b; };
  const PENTA = [523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];
  const felt = (f, v = .15, t = 0) => { tone(f, .20, v, { t, a: .003 }); tone(f * 2, .08, v * .18, { t }); };
  const snd = {
    felt, tone, hiss,
    pick() { tone(430, .07, .07, { to: 610 }); }, place(i = 0) { felt(PENTA[i % 10] / 2, .17); hiss(260, .07, .22, { type: 'lowpass' }); }, back() { tone(420, .11, .07, { to: 250 }); },
    latch(i = 0) { hiss(3300, .018, .20, { type: 'highpass', q: .7 }); hiss(1700, .022, .16, { t: .046 }); tone(205, .06, .20, { t: .046, to: 120 }); felt(PENTA[i % 10], .07, .05); },
    lid() { hiss(480, .13, .34, { type: 'lowpass' }); tone(128, .11, .24, { to: 74 }); }, pop() { tone(280, .09, .13, { to: 720 }); }, press(p = 0) { tone(150 + p * 90, .05, .05, { type: 'triangle' }); },
    whoosh(v = .10) { hiss(420, .46, v, { to: 2300, a: .16, q: .8 }); }, step(i = 0) { hiss(i % 2 ? 820 : 960, .05, .05); tone(118, .05, .05, { to: 66 }); }, petal(i = 0) { felt(PENTA[i % 10], .085); },
    stone() { tone(190, .12, .20, { type: 'triangle', to: 70 }); hiss(700, .09, .16); }, splash() { hiss(1500, .24, .17, { to: 520 }); hiss(3200, .12, .06, { t: .03 }); }, giggle() { [880, 1046, 987].forEach((f, i) => tone(f, .07, .05, { t: i * .07, to: f * 1.12 })); },
    eat() { hiss(2300, .045, .13); hiss(1900, .05, .10, { t: .07 }); }, chop() { hiss(2700, .024, .20); tone(230, .07, .22, { to: 130 }); hiss(420, .06, .18, { type: 'lowpass' }); }, miss() { tone(180, .10, .09, { to: 140 }); },
    slap() { hiss(3000, .02, .24); tone(740, .05, .10, { to: 520 }); }, take() { tone(520, .12, .08, { to: 260 }); }, tick() { hiss(4200, .012, .07); }, page() { hiss(2600, .16, .07, { to: 900, a: .05 }); },
    win() { [0, 2, 4, 5].forEach((n, i) => felt(PENTA[n], .12, i * .085)); }, blip(f = 880, v = .05) { tone(f, .05, v, { type: 'square', lp: 2600 }); }, scan() { tone(1180, .05, .05, { to: 1480 }); }, found() { felt(PENTA[3], .11); felt(PENTA[5], .11, .07); }, deny() { tone(210, .09, .11, { type: 'triangle' }); tone(170, .12, .11, { type: 'triangle', t: .09 }); },
    thud(v = .3) { tone(96, .16, v, { to: 46 }); hiss(220, .12, v * .6, { type: 'lowpass' }); }, servo(i = 0) { tone(300 + (i % 2) * 40, .05, .018, { type: 'sawtooth', lp: 900, to: 240 }); hiss(520, .035, .05); },
    sizzle: loop(g => { const a = src('bandpass', 5200, .5), k = ac.createGain(); k.gain.value = .5; a.connect(k).connect(g); const b = src('highpass', 7600, .4), m = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); l.type = 'square'; l.frequency.value = 17; lg.gain.value = .3; m.gain.value = .3; l.connect(lg).connect(m.gain); l.start(); b.connect(m).connect(g); }),
    pour: loop(g => { const a = src('bandpass', 760, 1.3); a.connect(g); const o = ac.createOscillator(), f = ac.createGain(), k = ac.createGain(); o.frequency.value = 9; f.gain.value = 260; o.connect(f).connect(a.frequency); o.start(); k.gain.value = .5; src('bandpass', 1900, 3).connect(k).connect(g); }),
    wind: loop(g => { src('lowpass', 520, .4).connect(g); }),
  };
  const btns = []; const setMute = v => { muted = v; try { localStorage.setItem('game-sound', v ? 'off' : 'on'); } catch {} if (out) out.gain.setTargetAtTime(v ? 0 : .80, ac.currentTime, .05); if (music.el) music.el.muted = v; btns.forEach(paintBtn); };
  const paintBtn = b => { b.setAttribute('aria-pressed', String(!muted)); b.querySelector('b').textContent = muted ? '소리 꺼짐' : '소리 켜짐'; };
  const soundButton = b => { btns.push(b); paintBtn(b); b.addEventListener('click', () => { boot(); setMute(!muted); if (!muted) snd.pop(); }); };

  /* ---------- 음악: 파일 하나를 시대마다 다른 스피커로 튼다 ---------- */
  const music = { el: null, lp: null, hp: null, g: null, v: 0,
    play(url, { v = .3, lp = 18000, hp = 20, rate = 1 } = {}) { boot(); if (!this.el || this.url !== url) { this.el?.pause(); this.el = new Audio(url); this.el.loop = true; this.url = url; this.g = null; if (ac && location.protocol !== 'file:') try { const s = ac.createMediaElementSource(this.el); this.lp = ac.createBiquadFilter(); this.hp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.hp.type = 'highpass'; this.lp.frequency.value = lp; this.hp.frequency.value = hp; this.g = ac.createGain(); this.g.gain.value = 0; s.connect(this.lp).connect(this.hp).connect(this.g).connect(ac.destination); } catch {} }
      this.el.muted = muted; this.el.playbackRate = rate; this.el.preservesPitch = false; this.tone(v, lp, hp); this.el.play().catch(() => {}); },
    tone(v, lp = 18000, hp = 20) { this.v = v; if (this.g) { const t = ac.currentTime; this.g.gain.setTargetAtTime(v, t, .5); this.lp.frequency.setTargetAtTime(lp, t, .3); this.hp.frequency.setTargetAtTime(hp, t, .3); } else if (this.el) this.el.volume = v; },
    stop() { if (!this.el) return; const e = this.el; this.tone(0); setTimeout(() => { if (this.v === 0) e.pause(); }, 1600); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { music.el?.pause(); ac?.suspend(); } else { ac?.resume(); if (music.el && music.v > 0) music.el.play().catch(() => {}); } });

  /* ---------- 나가기: 홈에서 온 자리로 되돌아간다 ---------- */
  function exit(url) { let saved = null; try { saved = sessionStorage.getItem('pf-return'); if (saved) sessionStorage.setItem('pf-return-now', '1'); } catch {} let back = false; if (saved && !/play=/.test(url)) { url = 'index.html?return=1'; try { const r = new URL(document.referrer); back = r.origin === location.origin && /(index\.html)?$/.test(r.pathname); } catch {} } const o = document.getElementById('veil'); music.stop(); snd.whoosh(.07); o?.classList.add('on'); setTimeout(() => { if (back && history.length > 1) history.back(); else location.href = url; }, calm ? 0 : 420); }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-exit]'); if (!a || e.ctrlKey || e.metaKey || e.button) return; e.preventDefault(); exit(a.getAttribute('href')); });
  addEventListener('pageshow', () => document.getElementById('veil')?.classList.remove('on'));
  return { calm, touch, clamp, mix, ss, ease, wait, seeded, snd, music, boot, soundButton, exit, PENTA, get muted() { return muted; } };
})();
