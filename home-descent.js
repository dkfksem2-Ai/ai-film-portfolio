(() => {
  'use strict';
  const root = document.documentElement, box = document.getElementById('ds');
  if (!box || root.classList.contains('story-document')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let im = [...box.querySelectorAll('img')]; const by = Object.fromEntries(im.filter(i => !i.dataset.c).map(i => [i.dataset.k, i])), clouds = im.filter(i => i.dataset.c);
  const $ = s => document.querySelector(s), dim = $('.ds-dim'), room = $('#ds-room');
  const N = { sky: [3061, 1312], seoul: [2336, 1752], mid: [2048, 1124], river: [2400, 1792], hill: [2336, 1752], cloud1: [2400, 644], cloud2: [2400, 608] };
  const WATER = .649;                    // 한강 그림에서 수면이 시작되는 높이
  const SUN = [.42508, .42694], HTX = .6331, HTY = .4087;        // 언덕 동네 그림에서 남산타워 밑동의 자리
  const small = Math.max(innerWidth, innerHeight * .75) * Math.min(devicePixelRatio || 1, 2) < 1500;
  const load = i => { if (i.src) return; const n = N[i.dataset.k]; i.style.width = n[0] + 'px'; i.style.height = n[1] + 'px'; i.decoding = 'async'; i.addEventListener('load', () => { const on = () => { i.classList.add('on'); kick(); }; i.decode ? i.decode().then(on, on) : on(); }, { once: true }); i.src = `assets/ds/${live && i.dataset.k === 'sky' ? 'night' : i.dataset.k}${small ? '-m' : ''}.webp`; };
  // 구름과 별자리는 살아 움직이는 그림판(hero-live.js)이 맡는다. 그림판을 못 쓰는 브라우저에서는 예전처럼 멈춘 그림을 쓴다
  const all = im; let live = null, liveOn = false, cv = null;
  if (!calm) { live = window.HeroLive?.sky(box, clouds[0], small, ok => { if (ok) { im = all.filter(i => !i.dataset.c); clouds.forEach(i => { i.style.display = 'none'; }); liveOn = true; } else { live = null; liveOn = false; im = all; const k = by.sky; if (k.src) { k.src = `assets/ds/sky${small ? '-m' : ''}.webp`; } } cur = -1; kick(); }) || null; if (live) im = all.filter(i => !i.dataset.c); }
  const ray = $('#ray'), con = $('.n-con'), stars = !calm && con ? window.HeroLive?.con(con, con.parentElement) || null : null, hero = $('#hx'), head = $('.hx-works-head'), spacer = $('#flight'), span = $('#cross'), cityGap = $('#city');
  // 작품 네 편을 두르는 노란 띠: 별에서 내려온 빛이 가로선에서 양쪽으로 갈라져 네 편을 감싸고 아래에서 다시 만난다
  const works = $('#hx-works'), films = $('.hx-films'), NS = 'http://www.w3.org/2000/svg'; let band = null;
  if (works && films && head) {
    const v = document.createElementNS(NS, 'svg'); v.setAttribute('class', 'hx-band'); v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<defs><path id="hxb0"/><path id="hxb1"/></defs>' + [0, 1].map(i => `<g>${[18, 10, 5.5, 2].map((w, j) => `<use href="#hxb${i}" class="b${j}" stroke-width="${w}"/>`).join('')}</g>`).join('');
    const dot = document.createElement('i'); dot.className = 'hx-spark'; dot.setAttribute('aria-hidden', 'true'); works.prepend(v, dot); works.classList.add('banded');
    band = { v, dot, p: [v.querySelector('#hxb0'), v.querySelector('#hxb1')], g: [...v.querySelectorAll('g')], on: false };
    new IntersectionObserver(e => dot.classList.toggle('run', e[0].isIntersecting), { rootMargin: '40px' }).observe(films);
  }
  function lay(x) { // x: 별이 내려오는 자리(화면 좌표)
    if (!band) return; const w = works.getBoundingClientRect(), k = head.getBoundingClientRect(), f = { t: films.offsetTop, b: films.offsetTop + films.offsetHeight }, y0 = k.bottom - w.top - .5, gap = f.t - y0, m = Math.min(gap, 48, k.left - 6), x0 = k.left - w.left - m, x1 = k.right - w.left + m, y1 = f.b + Math.min(gap, 48), q = Math.min(26, m * 1.4), c = Math.min(x1 - q - 20, Math.max(x0 + q + 20, x - w.left)), n = v => v.toFixed(1);
    band.v.setAttribute('viewBox', `0 0 ${n(w.width)} ${n(w.height)}`);
    band.p[0].setAttribute('d', `M${n(c)} ${n(y0)}H${n(x0 + q)}A${n(q)} ${n(q)} 0 0 0 ${n(x0)} ${n(y0 + q)}V${n(y1 - q)}A${n(q)} ${n(q)} 0 0 0 ${n(x0 + q)} ${n(y1)}H${n(c)}`);
    band.p[1].setAttribute('d', `M${n(c)} ${n(y0)}H${n(x1 - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x1)} ${n(y0 + q)}V${n(y1 - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x1 - q)} ${n(y1)}H${n(c)}`);
    band.dot.style.offsetPath = `path("M${n(c)} ${n(y0)}H${n(x1 - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x1)} ${n(y0 + q)}V${n(y1 - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x1 - q)} ${n(y1)}H${n(x0 + q)}A${n(q)} ${n(q)} 0 0 1 ${n(x0)} ${n(y1 - q)}V${n(y0 + q)}A${n(q)} ${n(q)} 0 0 1 ${n(x0 + q)} ${n(y0)}Z")`;
    const a = q * Math.PI / 2, side = y1 - y0 - 2 * q; band.t = [c - x0 - q + a, x1 - q - c + a]; band.b = [a + c - x0 - q, a + x1 - q - c]; band.s = side;
    // 화면보다 긴 휴대폰에서는 스크롤하는 자리를 따라 내려가고, 한눈에 들어오는 화면에서는 작품이 다 보일 때 이미 이어져 있다
    band.u = side > H * .7 ? [H * .08, side * .5, H * .05] : (z => [z * .42, z * .30, z * .28])(Math.max(180, Math.min(H * .5, H * .72 - (k.bottom - w.top) - 40)));
  }
  function ring(u) { // u: 가로선에 빛이 닿은 뒤 내려간 거리
    if (!band?.u) return; const e = z => { z = clamp(z); return z * z * (3 - 2 * z); }, [a, b, c] = band.u, p = calm ? [1, 1, 1] : [e(u / a), clamp((u - a) / b), e((u - a - b) / c)], full = p[2] === 1;
    band.g.forEach((g, i) => g.style.setProperty('--d', (p[0] * band.t[i] + p[1] * band.s + p[2] * (band.b[i] + 2)).toFixed(1) + 'px')); band.v.style.opacity = p[0] > 0 ? 1 : 0;
    if (full !== band.on) { band.on = full; band.dot.classList.toggle('on', full); }
  }
  let W = 0, H = 0, P = [], sky, seoul, mid, river, hill, cur = -1, raf = 0, last = 0, mx = 0, tx = 0;
  const top = e => e.getBoundingClientRect().top + scrollY;
  const cover = (n, w, h) => { const s = Math.max(w / n[0], h / n[1]); return { s, w: n[0] * s, h: n[1] * s }; };
  function size() {
    W = root.clientWidth; H = innerHeight;
    sky = cover(N.sky, W * 1.02, H * 1.16); seoul = cover(N.seoul, W * 1.02, H * 1.32); hill = cover(N.hill, W * 1.12, H * 1.42);
    // 도심 세 장(서울 · 이어지는 도심 · 한강)은 폭이 같은 한 장으로 그렸다. O: 세 장을 맞춘 자(폭 = 1)의 0
    const w = seoul.w; seoul.y = sky.h - seoul.h * .34; const O = seoul.y + w * .444010; mid = { s: w / N.mid[0], w, h: w * N.mid[1] / N.mid[0], y: O + w * .265625 }; river = { s: w / N.river[0], w, h: w * N.river[1] / N.river[0], y: O + w * .477214 };
    hill.x = clamp(clamp((HTX - SUN[0]) * hill.w + W * .10, W * .655, W * .94) - HTX * hill.w, W - hill.w, 0); hill.y = H * .37 - HTY * hill.h; // 화면에 놓이는 자리 그대로. 세로 화면에서도 남산타워와 해가 걸릴 자리가 함께 보이게
    const game = seoul.y + seoul.h * .585 - H * .48, bank = river.y + river.h * WATER - H * .70; // 도심이 시작되는 자리 / 소개: 아래 30%는 한강
    const flyAt = spacer ? top(spacer) - H * .16 : 1e9, stats = top($('.about-stats-wrap') || $('#about')), s1 = span ? top(span) - H * .10 : flyAt - H, s2 = flyAt - H * .10; // s1에서 강물만 남고, s2에서 건너편에 닿는다
    const m = [[0, 0], [top($('.hx-works')) - H * .1, game - H * .62], [top(cityGap), game], [top($('#about')), bank], [Math.min(stats, s1 - H * 1.4), bank + H * .04], [s1 - H * .95, bank + H * .12], [s1, river.y + river.h * WATER + H * .16]];
    P = [m[0]]; for (const q of m.slice(1)) { const l = P[P.length - 1]; P.push([Math.max(q[0], l[0] + 1), Math.max(q[1], l[1])]); }
    P.max = root.scrollHeight - H; P.fly = flyAt; P.s1 = s1; P.s2 = s2; P.work = top($('.hx-works')); P.about = top($('#about')); P.stats = stats; P.foot = top($('.about-footer'));
    if (con && ray && head) { // 가운데 별의 한가운데에서 작품 목록의 가로선까지
      const r = con.getBoundingClientRect(), h = hero.getBoundingClientRect(), k = head.getBoundingClientRect(), x = r.left + r.width * .51545, y = r.top + r.height * .84717;
      hero.style.setProperty('--rx', x - h.left + 'px'); hero.style.setProperty('--ry', y - h.top + 'px'); hero.style.setProperty('--rh', k.bottom - y + 'px'); hero.style.setProperty('--hx', clamp((x - k.left) / k.width) * 100 + '%');
      P.r0 = y + scrollY; P.r1 = k.bottom + scrollY; P.cx = x; P.cw = r.width; lay(x);
    }
    live?.size(W, H); river3?.size(W, H); stars?.size(); cur = -1; kick();
  }
  // 구간마다 부드럽게 이어지는 단조 곡선
  function cam(s) {
    const n = P.length; if (s <= P[0][0]) return P[0][1]; if (s >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (s > P[i + 1][0]) i++;
    const sl = j => (P[j + 1][1] - P[j][1]) / (P[j + 1][0] - P[j][0]), tg = j => j <= 0 ? sl(0) : j >= n - 1 ? 0 : 2 * sl(j - 1) * sl(j) / (sl(j - 1) + sl(j) || 1);
    const h = P[i + 1][0] - P[i][0], t = (s - P[i][0]) / h, a = tg(i) * h, b = tg(i + 1) * h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * a + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * b;
  }
  const AHEAD = 2.2; // 화면에 들어오기 전에 미리 그려 두게 한 화면 남짓 앞에서 켠다
  const put = (e, x, y, s) => { e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})`; };
  const show = (e, on) => { const v = on ? 'block' : 'none'; if (e.style.display !== v) e.style.display = v; };
  // 하늘과 산 사이를 스쳐 올라가는 구름: [높이, 크기, 빠르기, 가로 치우침, 진하기]. 도심부터는 구름이 없다
  const CL = [[-.10, 1.30, 1.30, 0, 1], [.14, 1.75, 1.55, .32, 1], [.36, 1.45, 1.9, -.25, .9], [.60, 2.1, 2.3, .12, .8]];
  // 한강을 건너는 그림판(river-cross.js). 소개 구역에 다가설 때 만든다. 못 쓰는 브라우저에서는 강물에서 건너편 동네로 천천히 겹쳐 바꾼다
  let river3 = null, crossAsked = false, crossOn = false;
  function askCross() { if (crossAsked) return; crossAsked = true; if (calm) return; river3 = window.RiverCross?.create(box, by.hill, small, ok => { if (!ok) river3 = null; cur = -1; kick(); }) || null; river3?.size(W, H); }
  function crossing(s, wl, t, px) { // p 0..1: 강물 → 고개를 들어 건너편과 하늘 → 별을 따라 물 위를 지나 → 동네 그림과 겹친다
    const p = clamp((s - P.s1) / (P.s2 - P.s1)), g = river3?.ready ? river3 : null, tall = W < H, pw = Math.max(W * 1.06, H * 1.72), F = .99 * pw, D = .99 / ((.9728 - .680) * .4136), T = hill.w * 1.43751 / pw, M = 7.2;
    const go = clamp((p - .10) / .90), m = M * (go * go * go * (go * (go * 6 - 15) + 10) * .5 + go * go * (3 - 2 * go) * .5), S = 1 + (T - 1) * m / M, far = M / (T - 1), E = far * S, road = (E, m) => { const q = .0894 * (E - (E - D) * D * .0894); return q / (E - (E - D) * D * .0894 - m); }; // road: 강변도로가 화면에서 놓인 높이
    const ce = [hill.x + HTX * hill.w, H * .37 + .0879 * .4136 * pw * T], tilt = ss(0, .36, p), y0 = Math.max(wl, -H * .16) - H * .62, y = mix(mix(y0, H * .46, tilt), ce[1], ss(.40, 1, p)), x = mix(W * (tall ? .64 : .524), ce[0], ss(.30, 1, p)) + (px || 0) * (1 - ss(.8, 1, p));
    const re = road(far * T, M), grow = Math.max(0, (H * 1.08 - ce[1]) / (F * re) - 1), rr = road(E, m) * (1 + grow * ss(.66, 1, p)), rk = rr / (re * (1 + grow));
    // 별: 왼쪽 하늘에서 내려와 남산 옆 산마루에 걸린다(room_fly.js의 별이 거기서 이어받는다). 높이는 수평선에서 잰다
    const sun = [hill.x + SUN[0] * hill.w, hill.y + SUN[1] * hill.h - ce[1]], fall = q => { const k = clamp((q - .10) / .90); return [mix(W * (tall ? .30 : .09), sun[0], 1 - (1 - k) ** 1.5), mix(-H * .78, sun[1], 1 - (1 - k) ** 2.3)]; }, a = fall(p), b = fall(p - .04), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, tail = mix(.36, .03, ss(.42, .96, p));
    const see = !!g && s > P.s1 - H * 1.2 && wl + river.h * .14 < H && f < .08, hv = g ? 0 : ss(.08, .40, p), up = ss(0, .10, p) * H * .7;
    if (g) { show(g.cv, see); if (see) g.paint(t, { x, y, F, m, X: 0, D, E, pw, night: ss(.02, .34, p), a0: wl + river.h * .15 - up, a1: wl + river.h * .30 - up, ga: ss(.46, .84, p), ce, hr: [hill.x, hill.y, hill.w, hill.h], k0: S / T, rr, rk, sa: [a[0], y + a[1], ss(.02, .20, p), ss(.45, 1, p)], tl: [(b[0] - a[0]) / l * tail, (b[1] - a[1]) / l * tail] }); }
    crossOn = see; return { p, hv, g: !!g };
  }

  /* ---------- 창으로 물러나며 방 안으로: 스크롤이 문턱을 넘으면 한 번에 끝까지 간다(중간에 걸쳐 멈추지 않는다).
     그림은 전부 room.html 안의 한 화면(room_fly.js)에서 그린다. 여기서는 동네 그림이 지금 놓인 자리와 진행만 보낸다 ---------- */
  let lit = false, f = 0, want = 0, landed = false, asked = false, ready = 0, wait = 0, sent = -1; // ready: 1 준비됨 · -1 못 씀(그때는 천천히 겹쳐 바꾼다)
  const tell = m => room?.contentWindow?.postMessage(typeof m === 'string' ? { pfRoom: m } : m, '*');
  function askRoom() { if (asked || !room) return; asked = true; room.src = 'start/room.html'; }
  let upSent = 0; const tellUp = () => { const u = Math.round(P.up || 0); if (u !== upSent) { upSent = u; tell({ pfUp: u }); } }; // 연락처가 올라오면 안내 줄은 사라진다
  function land(on) {
    if (landed === on) return; landed = on; root.classList.toggle('in-room', on);
    if (on) tell('arrive');
  }
  function fly(rect) {
    const u = clamp(f), live = ready === 1 && !calm;
    if (live) { if (u < 1 || sent !== 1) tell({ pfFly: u, r: rect }); } else if (sent !== 1) tell({ pfFly: 1, r: rect, still: 1 });
    sent = live ? u : 1;
    room.style.visibility = u > 0 || live ? 'visible' : 'hidden'; room.style.opacity = Math.max(.002, live ? ss(0, .03, u) : ss(.15, .9, u)); // 들어가기 직전부터 거의 투명하게 켜 두어 첫 순간에 멈추지 않게
    room.style.transform = u === 1 && P.up ? `translate3d(0,${-P.up.toFixed(1)}px,0)` : 'none'; tellUp();
  }
  function draw(s, t = shot) {
    const c = cam(s), px = mx * W * .004;
    show(by.sky, c < sky.h); put(by.sky, (W - sky.w) / 2 + px * .4, -c, sky.s);
    const cx = W < seoul.w * .8 ? -(seoul.w - W) * mix(.23, .50, ss(P[1][0], P[2][0] + H * .4, s)) : (W - seoul.w) / 2 + px * .7;
    for (const [e, q] of [[by.seoul, seoul], [by.mid, mid], [by.river, river]]) { const y = q === river && !river3?.ready ? Math.max(q.y - c, H - q.h) : q.y - c; show(e, f < .5 && y < H * AHEAD && y + q.h > 0); put(e, cx, y, q.s); } // 그림판을 못 쓰면 강물 그림이 끝까지 화면을 채운다
    if (live) { live.layers.length = 0; const b = live.bank = c < sky.h ? { x: (W - sky.w) / 2 + px * .8, y: -c, s: sky.s, fade: [seoul.y + seoul.h * .11 - c, seoul.y + seoul.h * .335 - c] } : null; if (b && b.fade[1] <= 0) live.bank = null; }
    clouds.forEach((e, i) => {
      const [dy, k, v, off, op] = CL[i], n = N[e.dataset.k], seam = seoul.y + seoul.h * .16 - c, z = Math.max(W, H * .9) * k / n[0], y = (seam - H * .5) * v + H * .5 + dy * H - n[1] * z / 2, on = y < H * (live ? 1 : AHEAD) && y + n[1] * z > 0; if (!live) show(e, on);
      if (on) { const x = (W - n[0] * z) / 2 + off * W * .4 + (seam / H) * off * W * .25 + px * v; if (live) live.layers.push({ k: 'band' + e.dataset.k.slice(-1), x, y, z, h: n[1] * z, v, op }); else { put(e, x, y, z); e.style.opacity = op; } }
    });
    const wl = river.y + river.h * WATER - c, k = crossing(s, wl, t, px);
    P.up = f === 1 ? clamp((s + H - P.foot) * .72, 0, H * .34) : 0; // 맨 끝에서는 방이 조금 올라가 연락처에 가리지 않는다
    const hx = hill.x, hy = hill.y; show(by.hill, (k.p > .4 || k.hv > 0) && f < .5); by.hill.style.opacity = Math.max(.003, k.hv).toFixed(3); put(by.hill, hx, hy, hill.s);
    if (asked && (f > 0 || s > P.fly - H * .4)) fly([hx, hy, hill.w]); else if (sent >= 0) { sent = -1; room.style.visibility = 'hidden'; tell('sleep'); }
    dim.style.opacity = (.06 + (live ? .40 : .30) * ss(P.work - H * .6, P.work - H * .05, s) * (1 - ss(P[2][0] - H * .5, P[2][0] - H * .05, s)) + .02 * ss(P[2][0] - H * .4, P[2][0], s) + .20 * ss(P.about - H * .3, P.about, s) * (1 - ss(P.s1 - H * .7, P.s1 - H * .1, s)) + .28 * ss(P.stats - H * .9, P.stats - H * .35, s) * (1 - ss(P.s1 - H * .7, P.s1 - H * .1, s)) - .08 * ss(P.s1 - H * .7, P.s1, s)).toFixed(3);
    if (P.r1) { const at = H * (W < 760 ? .52 : .72), lead = (s + at - P.r0) / (P.r1 - P.r0), rp = clamp(Math.max(lead, .10)); hero.style.setProperty('--rp', rp.toFixed(4)); ring(s + at - P.r1); }
    window.PfAlone?.set(wl, (s - P.about) / H);
  }
  // 그림판 다시 그리기. 가만히 있을 때도 구름과 별은 움직인다(초당 60번까지)
  let shot = 0, drawn = false; const star = [0, 0, 0], cool = [0, 0, 0];
  const hidden = () => document.hidden || root.classList.contains('front-on') && !root.classList.contains('front-out');
  function alive(t, force) {
    const heroOn = stars && P.r0 - cur > -H * .55 && !root.classList.contains('story-open'), sky_ = liveOn && (live.bank || live.layers.length), wet = crossOn && river3?.ready;
    if (!heroOn && !sky_ && !wet) { if (drawn) { drawn = false; live?.paint(t, [star, cool]); } return false; }
    if (force || t - shot > 15) { shot = t;
      if (heroOn) stars.paint(t);
      if (con && P.cx !== undefined) { const y = P.r0 - cur; star[0] = P.cx; star[1] = y; star[2] = heroOn ? stars.light : 0; cool[0] = P.cx - P.cw * .22; cool[1] = y - P.cw * .16; cool[2] = star[2]; }
      if (sky_) { live.paint(t, [star, cool]); drawn = true; }
      if (wet && !force) draw(cur, t); // 스크롤이 멈춰도 물결과 별은 반짝인다
    }
    return true;
  }
  let seenOnce = 0;
  function tick(t) {
    raf = 0; const off = hidden(); if (off && seenOnce > 3 && cur === clamp(scrollY, 0, P.max)) { last = 0; return; }
    if (cur >= 0 && cur === clamp(scrollY, 0, P.max) && f === want && Math.abs(mx - tx) <= .002) { if (off) seenOnce++; if (alive(t)) kick(); last = 0; return; } // 멈춰 있을 때는 그림판만
    const gap = (t - last) / 1000 || .016, dt = Math.min(.05, gap), df = Math.min(.12, gap); last = t; /* df: 느린 컴퓨터에서도 들어오는 장면이 늘어지지 않게 */ const s = clamp(scrollY, 0, P.max);
    const k = calm ? 1 : 1 - Math.exp(-dt * 11); if (cur < 0) cur = s; cur = mix(cur, s, k); if (!calm) mx = mix(mx, tx, 1 - Math.exp(-dt * 4)); if (Math.abs(cur - s) < .3) cur = s;
    if (s > P.about - H * 1.0) askCross(); if (s > P.stats - H * .6) askRoom();
    const w = s > P.fly + (want ? -H * .08 : 0) ? 1 : 0;
    if (w !== want) { want = w; if (w) { window.SpaceSfx?.play('whoosh', .9); } else land(false); root.classList.toggle('flying', !!w); }
    if (f !== want) { if (want && !f && !ready && !calm && (wait += dt) < 3) kick(); else f = clamp(f + (want ? df / 3.9 : -df / 1.7)); }
    if (want && f > .15 && !lit) { lit = true; window.SpaceSfx?.play('light', .6); } else if (!f) lit = false;
    draw(cur, t); if (f === 1) land(true); const more = alive(t, true);
    if (cur !== s || f !== want || Math.abs(mx - tx) > .002) kick(); else { last = 0; if (more) kick(); }
    if (cur > H * .3) im.forEach(load); else if (!by.seoul.src) setTimeout(() => im.forEach(load), 1200);
  }
  // 휴대폰: 내려가는 동안에는 '인트로' 단추를 치우고, 올리거나 맨 위 · 방에 오면 다시 보인다
  let lastY = scrollY, trip = 0;
  if (matchMedia('(max-width: 760px)').matches) addEventListener('scroll', () => { const y = scrollY, d = y - lastY; lastY = y; trip = Math.sign(d) === Math.sign(trip) ? trip + d : d; if (Math.abs(trip) > 24 || y < H * .4) root.classList.toggle('nav-away', trip > 0 && y > H * .4 && y < P.max - 60); }, { passive: true });
  function kick() { if (!raf && !root.classList.contains('front-hold')) raf = requestAnimationFrame(tick); }
  load(by.sky); load(clouds[0]); size();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', size); addEventListener('load', size); document.fonts?.ready.then(size); addEventListener('front:open', () => { stars?.go(); size(); }); document.addEventListener('visibilitychange', kick); new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });
  new ResizeObserver(size).observe(hero); // 앞 층이 걷히며 스크롤 막대가 생기면 폭이 달라진다. 그때 별의 자리를 다시 잰다
  new ResizeObserver(() => { if (Math.abs(root.scrollHeight - innerHeight - P.max) > 4) size(); }).observe(document.querySelector('main'));
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm) return; tx = e.clientX / innerWidth * 2 - 1; kick(); }, { passive: true });
  ray?.addEventListener('click', e => { e.preventDefault(); $('#hx-works').scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' }); });
  $('.to-intro').addEventListener('click', e => { if (!window.PortfolioFront?.intro) return; e.preventDefault(); window.PortfolioFront.intro(); });
  // 방에서 물건이나 카드를 누르면 그 작품의 영상 창을 연다
  addEventListener('message', e => {
    if (!room || e.source !== room.contentWindow || !e.data) return;
    if (e.data.pfOpen) document.querySelector(`.hx-films [data-open="${e.data.pfOpen}"], #qn-pop [data-open="${e.data.pfOpen}"]`)?.click();
    if (e.data.pfGame) play(e.data.pfGame, e.data.box);
    if (e.data.pfRoom === 'ready') { sent = -1; if (!f) tell('sleep'); if (landed) tell('arrive'); }
    if (e.data.pfRoom === 'fly' || e.data.pfRoom === 'nofly') { ready = e.data.pfRoom === 'fly' ? 1 : -1; sent = -1; kick(); }
  });

  // 별자리 방에서 게임을 고르면: 숨겨 둔 링크를 눌러 다른 곳에서 누를 때와 같은 전환으로 넘어간다
  const games = $('#games');
  function play(href, box) { const a = games.querySelector(`a[href="${href}"]`); if (!a) return; if (box) { games.hidden = false; games.style.cssText = `position:fixed;left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px;opacity:0;pointer-events:none;overflow:hidden`; a.style.cssText = 'position:absolute;inset:0'; } a.click(); games.hidden = true; games.style.cssText = ''; a.style.cssText = ''; }
  window.__games = () => { askCross(); askRoom(); return Math.min(P.max, P.fly + H * .7); }; // 아래 막대의 '게임'(app.js의 장막 전환)이 갈 자리
  if (location.hash === '#games') addEventListener('load', () => setTimeout(() => scrollTo({ top: window.__games(), behavior: 'instant' }), 60), { once: true });
  window.__ds = { size, get P() { return P; }, get cross() { return river3; }, at(s, fl = 0, t = 4000) { cur = s; f = fl; want = fl ? 1 : 0; draw(s, t); if (f === 1) land(true); }, get f() { return f; }, room };
})();
