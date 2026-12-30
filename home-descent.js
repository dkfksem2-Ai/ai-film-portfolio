(() => {
  'use strict';
  const root = document.documentElement, box = document.getElementById('ds');
  if (!box || root.classList.contains('story-document')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, phone58 = matchMedia('(max-width: 760px) and (max-aspect-ratio: 9/10)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let im = [...box.querySelectorAll('img')]; const by = Object.fromEntries(im.filter(i => !i.dataset.c).map(i => [i.dataset.k, i])), clouds = im.filter(i => i.dataset.c);
  const $ = s => document.querySelector(s), dim = $('.ds-dim'), room = $('#ds-room');
  const N = { sky: [3061, 1312], seoul: [2336, 1752], hill: [2336, 1752], cloud1: [2400, 644], cloud2: [2400, 608] };
  const YH = 987, HY1 = 823;                                       // 서울 그림 · 창밖 그림에서 지평선이 놓인 줄
  const SUN = [.5012, .3010];                                       // 창밖 그림에서 별이 걸리는 자리: '혼자,'와 'AI로' 사이, 안개 낀 골짜기 위
  const small = Math.max(innerWidth, innerHeight * .75) * Math.min(devicePixelRatio || 1, 2) < 1500;
  const load = i => { if (i.src) return; const n = N[i.dataset.k]; i.style.width = n[0] + 'px'; i.style.height = n[1] + 'px'; i.decoding = 'async'; i.addEventListener('load', () => { const on = () => { i.classList.add('on'); kick(); }; i.decode ? i.decode().then(on, on) : on(); }, { once: true }); i.src = `assets/ds/${live && i.dataset.k === 'sky' ? 'night' : i.dataset.k}${small ? '-m' : ''}.webp`; };
  // 구름과 별자리는 살아 움직이는 그림판(hero-live.js)이 맡는다. 그림판을 못 쓰는 브라우저에서는 예전처럼 멈춘 그림을 쓴다
  const all = im; let live = null, liveOn = false, cv = null;
  if (!calm) { live = window.HeroLive?.sky(box, clouds[0], small, ok => { if (ok) { im = all.filter(i => !i.dataset.c); clouds.forEach(i => { i.style.display = 'none'; }); liveOn = true; } else { live = null; liveOn = false; im = all; const k = by.sky; if (k.src) { k.src = `assets/ds/sky${small ? '-m' : ''}.webp`; } } cur = -1; kick(); }) || null; if (live) im = all.filter(i => !i.dataset.c); }
  const ray = $('#ray'), con = $('.n-con'), stars = !calm && con ? window.HeroLive?.con(con, con.parentElement) || null : null, hero = $('#hx'), head = $('.hx-works-head'), spacer = $('#flight'), cityGap = $('#city');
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
    const mid = (y0 + y1) / 2, room_ = H * AT() - H * .5 + (mid - y0); band.u = side > H * .7 ? [H * .08, side * .5, H * .05] : (z => [z * .42, z * .30, z * .28])(Math.max(120, room_ - H * .21));
  }
  function AT() { return W < 760 ? .52 : .86; } // 빛이 내려온 끝이 화면의 어디쯤에 있나
  function ring(u) { // u: 가로선에 빛이 닿은 뒤 내려간 거리
    if (!band?.u) return; const e = z => { z = clamp(z); return z * z * (3 - 2 * z); }, [a, b, c] = band.u, p = calm ? [1, 1, 1] : [e(u / a), clamp((u - a) / b), e((u - a - b) / c)], full = p[2] === 1;
    band.g.forEach((g, i) => g.style.setProperty('--d', (p[0] * band.t[i] + p[1] * band.s + p[2] * (band.b[i] + 2)).toFixed(1) + 'px')); band.v.style.opacity = p[0] > 0 ? 1 : 0;
    if (full !== band.on) { band.on = full; band.dot.classList.toggle('on', full); }
  }
  let W = 0, H = 0, P = {}, sky, seoul, hill, tall = false, cur = -1, raf = 0, last = 0, mx = 0, tx = 0, my = 0, ty = 0;
  const top = e => e.getBoundingClientRect().top + scrollY;
  const cover = (n, w, h) => { const s = Math.max(w / n[0], h / n[1]); return { s, w: n[0] * s, h: n[1] * s }; };
  function size() {
    W = root.clientWidth; H = innerHeight;
    tall = W < H * .8; sky = cover(N.sky, W * 1.02, H * 1.16); seoul = cover(N.seoul, W * 1.02, H * 1.32); hill = cover(N.hill, W * 1.12, H * 1.42);
    P = {}; P.hz = H * (tall ? .44 : .40);                                              // 글자가 떨어지는 동안 지평선의 높이
    hill.x = (W - hill.w) / 2; hill.y = H * (tall ? .44 : .42) - HY1 / N.hill[1] * hill.h;   // 창밖 그림이 화면에 놓이는 자리
    sky.d = sky.h - seoul.h * .34 + YH / N.seoul[1] * seoul.h;                           // 하늘 그림 맨 위에서 지평선까지
    const cT = top(cityGap), cE = cT + cityGap.offsetHeight - H, flyAt = spacer ? cE - (calm ? -H * .03 : (cE - cT) * .012) : 1e9;
    P.max = root.scrollHeight - H; P.fly = flyAt; P.cT = cT; P.cE = cE; P.work = top($('.hx-works')); P.foot = top($('.about-footer'));
    if (con && ray && head) { // 가운데 별의 한가운데에서 작품 목록의 가로선까지
      const r = con.getBoundingClientRect(), h = hero.getBoundingClientRect(), k = head.getBoundingClientRect(), x = r.left + r.width * .51545, y = r.top + r.height * .84717;
      hero.style.setProperty('--rx', x - h.left + 'px'); hero.style.setProperty('--ry', y - h.top + 'px'); hero.style.setProperty('--rh', k.bottom - y + 'px'); hero.style.setProperty('--hx', clamp((x - k.left) / k.width) * 100 + '%');
      P.r0 = y + scrollY; P.r1 = k.bottom + scrollY; P.cx = x; P.cw = r.width; lay(x);
    }
    live?.size(W, H); pull?.size(W, H); stars?.size(); cur = -1; kick();
  }
  // 망원경: 맨 위에서는 하늘을 K0배로 당겨 보고, 스크롤할수록 풀려 글자가 떨어질 자리에서 1배가 된다
  const K0 = 1.55;
  function lens(s) { const u = clamp(s / P.cT), e = 1 - (1 - u) ** 1.7, k = Math.pow(K0, 1 - ss(0, 1, u * .5 + e * .5)), hz0 = sky.d * K0 - H * (tall ? .10 : .16); return { u, k, hz: mix(hz0, P.hz, ss(0, 1, e * .55 + u * .45)) }; }
  const AHEAD = 2.2; // 화면에 들어오기 전에 미리 그려 두게 한 화면 남짓 앞에서 켠다
  const put = (e, x, y, s) => { e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})`; };
  const show = (e, on) => { const v = on ? 'block' : 'none'; if (e.style.display !== v) e.style.display = v; };
  // 물러나는 카메라 앞을 스치는 구름: [높이, 크기, 가까움, 가로 치우침, 진하기]. 가까울수록 처음에 크고 빨리 멀어진다. 도심이 다 보이면 걷힌다
  const CL = [[-.02, 1.20, .5, 0, 1], [.16, 1.35, 1.1, .34, 1], [.34, 1.20, 1.9, -.30, .92], [.52, 1.45, 2.9, .16, .85]];
  // 글자가 떨어지는 서울과 뒤로 물러나는 비행(pull-back.js). 못 쓰는 브라우저에서는 서울 그림에서 창밖 그림으로 천천히 겹쳐 바꾼다
  let pull = null, asked3 = false, pullOn = false; const pin = cityGap.querySelector('.fall-pin');
  function askPull() { if (asked3) return; asked3 = true; pull = window.PullBack?.create(box, by.hill, small, calm, ok => { if (!ok) { pull = null; pin?.classList.add('plain'); } cur = -1; kick(); }) || null; if (!pull) pin?.classList.add('plain'); pull?.size(W, H); }
  let tardy = 0, vp = 0, held = false, vt = 0, r0 = -9, turned = false, sPrev = 0, rate = 11;
    let direct = 0, lag = false;
  function voyage(raw, g, t) {
    const late = t - vt > 120, dt = clamp((t - vt) / 1000, 0, (tardy = late ? tardy + 1 : 0) > 2 ? .3 : .1), S = g.set?.(), A = S?.[3], ok = !A || A.age > .5 && S[5].u >= 1; vt = t; const leap = direct || r0 > -9 && raw - r0 > .5 && raw > .9 || r0 === -9 && raw > .9; r0 = raw; if (leap && S) { g.jump(1, 9); held = lag = false; return vp = 1; } // 메뉴로 곧장 내려간 때는 기다리게 하지 않는다
    if (raw > .57 && !ok) held = true; else if (ok) held = false;
    const to = held ? Math.min(.57, clamp(raw)) : clamp(raw), top = dt * (to < vp ? .5 : vp < .12 ? .20 : vp > .27 && vp < .42 ? .095 : vp < .52 ? .13 : .26) * (1 + clamp((Math.abs(raw - vp) - .25) * 3, 0, .9)); // 한 번에 멀리 내려갔으면 그만큼 서두른다 // 휠을 한 번에 굴려도 카메라는 이 빠르기를 넘지 않는다
    vp += clamp(to - vp, -top, top); lag = held || Math.abs(clamp(raw) - vp) > .0005; if (!lag) vp = clamp(raw);
    return vp;
  }
  function flying(s, t, L, cx, px) {
    const raw = (s - P.cT) / Math.max(1, P.cE - P.cT), g = pull?.ready ? pull : null, sail = g && !calm, q = 0, p = sail ? voyage(raw, g, t) : raw, k = L.k, S = seoul.s * k, x = W / 2 + (cx - W / 2) * k, y = L.hz - YH * S, see = !!g && L.u > .30 && f < .08;
    pin?.classList.toggle('done', sail ? raw < 1.02 && p > .50 && p < (tall ? .65 : .72) && g.set().every(L => L.u >= 1) : p > .335 && p < .545); pin?.classList.toggle('more', sail ? raw > -.15 && p < .10 : p > .70 && p < .915);
    if (sail && p > .09 !== turned) { turned = p > .09; if (turned && s > sPrev) window.SpaceSfx?.play('whoosh', .45); } sPrev = s;
    const x0 = W * (tall ? .16 : .06), y0 = -H * .56, x1 = hill.x + SUN[0] * hill.w, y1 = (SUN[1] - HY1 / N.hill[1]) * hill.h, path = a => { const b = Math.min(1, (a - .30) / .70); return b < 0 ? [x0 + (x1 - x0) * 1.5 * b, y0 + (y1 - y0) * 2.3 * b] : [mix(x0, x1, 1 - (1 - b) ** 1.5), mix(y0, y1, 1 - (1 - b) ** 2.3)]; };
    if (g) { show(g.cv, see); if (see) g.paint(t, { x, y, s: S, p: sail ? (p - .462) / .078 : p / .46, q, fl: sail ? p : 0, hurry: raw > .56 ? 1.7 : 1.15, look: [mx, my], sky: [2022 * seoul.s / sky.s, sky.d / sky.s], hr: [hill.x, hill.y, hill.w, hill.h], mx: px, path, sa: [0, 0], tail: mix(.26, .06, ss(.45, .97, q)), tl: 1 - .55 * ss(.82, 1, q) }); }
    const [a, b] = see ? g.shake : [0, 0], v = a || b ? `translate3d(${a.toFixed(1)}px,${b.toFixed(1)}px,0)` : ''; if (box.style.transform !== v) box.style.transform = v; pullOn = see;
    return { p, q, see, S, x, y, hv: sail ? (!see && p > .97 ? 1 : 0) : ss(.62, .98, p) };
  }
  /* ---------- 창으로 물러나며 방 안으로: 스크롤이 문턱을 넘으면 한 번에 끝까지 간다(중간에 걸쳐 멈추지 않는다).
     그림은 전부 room.html 안의 한 화면(room_fly.js)에서 그린다. 여기서는 동네 그림이 지금 놓인 자리와 진행만 보낸다 ---------- */
  // 세로로 밀어 들어올 때 남은 관성이 연락처까지 넘기지 않게 한다. 도착 후에는 자유롭게 내린다.
  const touchPhone = matchMedia('(max-width: 760px) and (max-aspect-ratio: 9/10) and (pointer: coarse)');
  let entrySwipe = false;
  addEventListener('touchmove', () => { entrySwipe = touchPhone.matches && !landed; }, { passive: true });
  for (const event of ['click', 'keydown', 'hashchange']) addEventListener(event, () => { entrySwipe = false; }, true);
  let lit = false, f = 0, want = 0, landed = false, asked = false, ready = 0, wait = 0, sent = -1; // ready: 1 준비됨 · -1 못 씀(그때는 천천히 겹쳐 바꾼다)
  const tell = m => room?.contentWindow?.postMessage(typeof m === 'string' ? { pfRoom: m } : m, '*');
  function askRoom() { if (asked || !room) return; asked = true; room.src = 'start/room.html?v=1229p'; }
  let upSent = 0; const tellUp = () => { const u = phone58.matches ? 0 : Math.round(P.up || 0); if (u !== upSent) { upSent = u; tell({ pfUp: u }); } }; // 연락처가 올라오면 안내 줄은 사라진다
  function land(on) {
    if (landed === on) return; landed = on; root.classList.toggle('in-room', on);
    if (on) { entrySwipe = false; tell('arrive'); openRoom(); }
  }
  // 방이 떠 있고 창문 안으로 들어온 다음에야 문을 연다
  function openRoom() { if (!window.__openRoom) return; if (landed && (ready || calm || cat > 40)) window.__openRoom(); else { cat++; setTimeout(openRoom, 90); } }
  let cat = 0;
  function fly(rect) {
    const u = clamp(f), live = ready === 1 && !calm;
    if (live) { if (u < 1 || sent !== 1) tell({ pfFly: u, r: rect }); } else if (sent !== 1) tell({ pfFly: 1, r: rect, still: 1 });
    sent = live ? u : 1;
    room.style.visibility = u > 0 || live ? 'visible' : 'hidden'; room.style.opacity = Math.max(.002, live ? ss(0, .03, u) : ss(.15, .9, u)); // 들어가기 직전부터 거의 투명하게 켜 두어 첫 순간에 멈추지 않게
    room.style.transform = u === 1 && P.up ? `translate3d(0,${-P.up.toFixed(1)}px,0)` : 'none'; tellUp();
  }
  function draw(s, t = shot) {
    const px = mx * W * .004, L = lens(s), cx0 = tall ? -(seoul.w - W) * .5 : (W - seoul.w) / 2, F = flying(s, t, L, cx0, px), cam = F.see ? pull.cam : null, k = cam ? L.k * cam.k : L.k, hz = cam ? cam.hz : L.hz, vx = cam ? cam.px - (cam.px0 - W / 2) * cam.k - W / 2 : 0;
    // 하늘은 끝없이 멀리 있다: 렌즈가 풀리는 만큼만 작아지고 지평선을 따라 움직인다
    const sk = sky.s * k, sx = W / 2 + vx - sky.w * k / 2 + px * .4, sy = hz - sky.d * k, on = sy + sky.h * k > 0 && !(F.see && pull.so >= 1); show(by.sky, on); put(by.sky, sx, sy, sk);
    show(by.seoul, L.u > .12 && f < .5 && !F.see && !(pull?.ready && !calm && F.p > .3)); put(by.seoul, F.x, F.y, F.S); // 그림판이 준비되면 서울 그림은 그 안에서 입체로 선다
    const row = n => hz + (n - YH) * seoul.s * k;
    if (live) { live.layers.length = 0; live.bank = on ? { x: sx + px * .4, y: sy, s: sk, fade: [row(193), row(587)] } : null; if (live.bank && live.bank.fade[1] <= 0) live.bank = null; }
    clouds.forEach((e, i) => {
      const [dy, z0, d, off, op0] = CL[i], n = N[e.dataset.k], m = 1 + d * (1 - ss(0, .92, L.u)), z = Math.max(W, H * .9) * z0 / n[0] * m, y = hz + (row(280) - hz) * (1 + (m - 1) * .30) + dy * H * m * .55 - n[1] * z / 2 - (tall ? H * .20 * (1 - ss(0, .34, L.u)) : 0), op = op0 * (1 - ss(.74, .96, L.u)), see = op > .01 && y < H * (live ? 1 : AHEAD) && y + n[1] * z > 0; if (!live) show(e, see);
      if (see) { const x = (W - n[0] * z) / 2 + off * W * .4 * m + px * (1 + d); if (live) live.layers.push({ k: 'band' + e.dataset.k.slice(-1), x, y, z, h: n[1] * z, v: 1.2 + d * .3, op, zl: [.36, .58, .78, .97][i] }); else { put(e, x, y, z); e.style.opacity = op; } }
    });
    P.up = f !== 1 ? 0 : phone58.matches ? clamp(s + H - P.foot, 0, H) : clamp((s + H - P.foot) * .72, 0, H * .34); // 맨 끝에서는 방이 조금 올라가 연락처에 가리지 않는다
    if (touchPhone.matches) root.classList.toggle('past-room', P.up > 44);
    const hx = hill.x, hy = hill.y; show(by.hill, F.hv > 0 && f < .5); by.hill.style.opacity = Math.max(.003, F.hv).toFixed(3); put(by.hill, hx, hy, hill.s);
    if (pin?.classList.contains('plain')) pin.querySelector('.fall-t').style.opacity = (1 - ss(0, .3, F.hv)).toFixed(2); // 그림판이 없으면 큰 제목 글자를 쓰는데, 창밖 그림에도 같은 글자가 서 있다
    if (asked && (f > 0 || s > P.fly - H * .4)) fly([hx, hy, hill.w]); else if (sent >= 0) { sent = -1; room.style.visibility = 'hidden'; tell('sleep'); }
    dim.style.opacity = (.06 + (live ? .40 : .30) * ss(P.work - H * .6, P.work - H * .05, s) * (1 - ss(P.cT - H * .5, P.cT - H * .05, s))).toFixed(3);
    if (P.r1) { const at = H * AT(), lead = (s + at - P.r0) / (P.r1 - P.r0), rp = clamp(Math.max(lead, .10)); hero.style.setProperty('--rp', rp.toFixed(4)); ring(s + at - P.r1); }
  }
  // 그림판 다시 그리기. 가만히 있을 때도 구름과 별은 움직인다(초당 60번까지)
  let shot = 0, drawn = false; const star = [0, 0, 0], cool = [0, 0, 0];
  const hidden = () => document.hidden || root.classList.contains('front-on') && !root.classList.contains('front-out');
  function alive(t, force) {
    const heroOn = stars && P.r0 - cur > -H * .55 && !root.classList.contains('story-open'), sky_ = liveOn && (live.bank || live.layers.length), wet = pullOn && pull?.ready;
    if (!sky_ && drawn) { drawn = false; live?.paint(t, [star, cool]); } // 하늘이 화면에서 나가면 마지막 구름이 강 위에 남지 않게 바로 지운다
    if (!heroOn && !sky_ && !wet) return false;
    if (force || t - shot > (wet && !pull.moving && !sky_ ? 31 : 15)) { shot = t;
      if (heroOn) stars.paint(t);
      if (con && P.cx !== undefined) { const y = P.r0 - cur; star[0] = P.cx; star[1] = y; star[2] = heroOn ? stars.light : 0; cool[0] = P.cx - P.cw * .22; cool[1] = y - P.cw * .16; cool[2] = star[2]; }
      if (sky_) { live.paint(t, [star, cool]); drawn = true; fore(); }
      if (wet) pull.idle = !force && !pull.moving; if (wet && !force) draw(cur, t); // 스크롤이 멈춰도 물결과 별은 반짝인다
    }
    return true;
  }
  let seenOnce = 0, behind = 0;
  const s0 = () => clamp(scrollY, 0, P.max), enter = s => s > P.fly + (want ? -H * .08 : 0) && (want || calm || !pull?.ready || vp > .985) ? 1 : 0; // 방으로 들어갈 때인가
  function tick(t) {
    raf = 0; const off = hidden(); if (off && seenOnce > 3 && cur === clamp(scrollY, 0, P.max)) { last = 0; return; }
    if (cur >= 0 && cur === clamp(scrollY, 0, P.max) && f === want && !lag && !direct && enter(s0()) === want && Math.abs(mx - tx) + Math.abs(my - ty) <= .003) { if (off) seenOnce++; if (alive(t)) kick(); last = 0; return; } // 멈춰 있을 때는 그림판만
    const gap = (t - last) / 1000 || .016, dt = Math.min(.05, gap), df = Math.min((behind = gap > .12 ? behind + 1 : 0) > 1 ? .5 : .12, gap); last = t; /* df: 느린 컴퓨터에서도 들어오는 장면이 늘어지지 않게 */ let s = clamp(scrollY, 0, P.max);
    if (entrySwipe && !landed && touchPhone.matches && s > Math.floor(P.foot - H) && P.foot - H > P.fly) {
      s = Math.floor(P.foot - H);
      scrollTo({ top: s, behavior: 'instant' });
    }
    const air = pull?.ready && s > P.cT - H * .1 && s < P.cE && !f, k = calm ? 1 : 1 - Math.exp(-df * (rate = mix(rate, air ? 4.6 : 11, 1 - Math.exp(-dt * 5)))); /* 도시 위에서는 드론처럼 조금 묵직하게 따라간다 */ if (cur < 0) cur = s; cur = mix(cur, s, k); if (!calm) { mx = mix(mx, tx, 1 - Math.exp(-dt * 4)); my = mix(my, ty, 1 - Math.exp(-dt * 4)); } if (Math.abs(cur - s) < .3) cur = s;
    if (s > H * .12) askPull(); if (s > mix(P.cT, P.cE, .55)) askRoom();
    const w = enter(s);
    if (direct && s < P.fly - H * .2) direct = 0; if (direct && w && (ready || calm || wait > 3)) { direct = 0; f = want = 1; root.classList.add('flying'); }
    if (w !== want) { want = w; if (w) { window.SpaceSfx?.play('whoosh', .9); } else land(false); root.classList.toggle('flying', !!w); }
    if (f !== want) { if (want && !f && !ready && !calm && (wait += dt) < 3) kick(); else f = clamp(f + (want ? df / (calm ? 1.2 : 4.3) : -df / (calm ? .6 : 2.2))); }
    if (want && f > .90 && !lit) { lit = true; window.SpaceSfx?.play('light', .6); } else if (!f) lit = false;
    draw(cur, t); if (f === 1) land(true); const more = alive(t, true);
    if (cur !== s || f !== want || lag || direct || Math.abs(mx - tx) + Math.abs(my - ty) > .003) kick(); else { last = 0; if (more) kick(); }
    if (cur > H * .3) im.forEach(load); else if (!by.seoul.src) setTimeout(() => im.forEach(load), 1200);
  }
  // 휴대폰: 내려가는 동안에는 '인트로' 단추를 치우고, 올리거나 맨 위 · 방에 오면 다시 보인다
  let lastY = scrollY, trip = 0;
  if (matchMedia('(max-width: 760px)').matches) addEventListener('scroll', () => { const y = scrollY, d = y - lastY; lastY = y; trip = Math.sign(d) === Math.sign(trip) ? trip + d : d; if (Math.abs(trip) > 24 || y < H * .4) root.classList.toggle('nav-away', trip > 0 && y > H * .4 && y < P.max - 60); if (!touchPhone.matches) root.classList.toggle('past-room', trip > 0 && (P.up || 0) > 90); }, { passive: true });
  function kick() { if (!raf && !root.classList.contains('front-hold')) raf = requestAnimationFrame(tick); }
  load(by.sky); load(clouds[0]); size();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', size); addEventListener('load', size); document.fonts?.ready.then(size); 
  // 인트로에서 넘어온 첫 순간: 먼 하늘에서 번쩍인 빛이 구름을 지나 별의 자리에 앉으면, 거기서 별자리와 노란 선이 자란다
  const comet = document.createElement('canvas'); comet.className = 'n-comet'; comet.setAttribute('aria-hidden', 'true'); comet.width = comet.height = 640;
  if (live && con) { const g = comet.getContext('2d'), d = g.createImageData(640, 640), X = Math.exp; for (let y = 0; y < 640; y++) for (let x = 0; x < 640; x++) { const u = Math.abs(x - 319.5) / 320, v = Math.abs(y - 319.5) / 320, r = Math.hypot(u, v), e = 1 - ss(.55, 1, r); if (e <= 0) continue; const w = X(-r * r * 5200) * 1.5, a = X(-r * 42) * 1.05, b = X(-r * 9) * .34, s_ = X(-v * 230) * X(-u * 5.2) * .72 * 1 + X(-u * 260) * X(-v * 17) * .42, R = (w + a + b + s_) * e, G = (w * .985 + a * .88 + b * .72 + s_ * .90) * e, B = (w * .95 + a * .64 + b * .42 + s_ * .70) * e, A = Math.min(1, Math.max(R, G, B)), i = (y * 640 + x) * 4; if (A < .003) continue; d.data[i] = Math.min(1, R / A) * 255; d.data[i + 1] = Math.min(1, G / A) * 255; d.data[i + 2] = Math.min(1, B / A) * 255; d.data[i + 3] = A * 255; } g.putImageData(d, 0, 0); con.parentElement.append(comet); }
  let shown_ = 0; const fore = () => { const v = live?.front; if (v) { const k = v[2] / 320, r = con.parentElement.getBoundingClientRect(); comet.style.transform = `translate3d(${(v[0] - r.left - 320).toFixed(1)}px,${(v[1] - r.top - 320).toFixed(1)}px,0) scale(${k.toFixed(4)})`; comet.style.opacity = v[3].toFixed(3); shown_ = 1; } else if (shown_) { shown_ = 0; comet.style.opacity = 0; } };
  let landing_ = 0, textAt = 0; const arrived = () => { clearTimeout(landing_); landing_ = 0; if (!root.classList.contains('n-wait')) return; root.classList.remove('n-wait'); if (stars) { stars.hold = false; stars.go(); } dispatchEvent(new Event('hero:go')); kick(); };
  const early = () => { if (landing_ && live?.entering) live.leave(); else if (landing_) arrived(); };
  const greet = () => { window.__greet49 = 1; size(); if (calm || !live || !stars || !con || scrollY > H * .12 || location.hash && location.hash !== '#hx') { if (root.classList.contains('n-wait')) arrived(); else stars?.go(); return; }
    root.classList.remove('n-text', 'n-go'); root.classList.add('n-wait'); clearTimeout(textAt); textAt = setTimeout(() => { if (root.classList.contains('n-wait')) root.classList.add('n-text'); }, 1900); stars.hold = true; live.enter(() => [P.cx, P.r0 - cur], arrived); let heard = 0; const watch = () => { if (!landing_) return; if (live && live.et > .02 && !heard) { heard = 1; window.SpaceSfx?.play('comet', .8); } if (!live || live.dead || live.et < .02 && performance.now() - t0_ > 2600) arrived(); else if (performance.now() - t0_ > 6600) early(); else landing_ = setTimeout(watch, 40); }, t0_ = performance.now(); landing_ = setTimeout(watch, 20); };
  addEventListener('front:open', greet); if (root.classList.contains('n-wait')) greet(); // 인트로에서 넘어온 길: index.html 맨 위에서 n-wait를 걸어 둔다
  for (const k of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(k, early, { passive: true }); addEventListener('scroll', () => { if (landing_ && scrollY > H * .04) early(); }, { passive: true }); document.addEventListener('visibilitychange', kick); new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });
  new ResizeObserver(size).observe(hero); // 앞 층이 걷히며 스크롤 막대가 생기면 폭이 달라진다. 그때 별의 자리를 다시 잰다
  new ResizeObserver(() => { if (Math.abs(root.scrollHeight - innerHeight - P.max) > 4) size(); }).observe(document.querySelector('main'));
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm) return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });
  ray?.addEventListener('click', e => { e.preventDefault(); $('#hx-works').scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' }); });
  $('.to-works')?.addEventListener('click', e => { e.preventDefault(); const c = document.querySelector('.pf-curtain'), go = () => { const el = document.getElementById('hx-works'); scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - 12), behavior: 'instant' }); history.replaceState(null, '', '#hx-works'); }; if (calm || !c) return go(); c.classList.remove('is-out'); c.classList.add('is-in'); setTimeout(() => { go(); setTimeout(() => { c.classList.remove('is-in'); c.classList.add('is-out'); setTimeout(() => c.classList.remove('is-out'), 520); }, 180); }, 520); });
  $('.to-intro').addEventListener('click', e => { if (!window.PortfolioFront?.intro) return; e.preventDefault(); window.PortfolioFront.intro(); });
  // 방에서 물건이나 카드를 누르면 그 작품의 영상 창을 연다
  addEventListener('message', e => {
    if (!room || e.source !== room.contentWindow || !e.data) return;
    if (e.data.pfOpen) document.querySelector(`.hx-films [data-open="${e.data.pfOpen}"], #qn-pop [data-open="${e.data.pfOpen}"]`)?.click();
    if (e.data.pfGame) play(e.data.pfGame, e.data.box);
    if (e.data.pfRoom === 'ready') { sent = -1; if (!f) tell('sleep'); if (landed) tell('arrive'); }
    if (e.data.pfRoom === 'show') { const t = room.getBoundingClientRect().top; if (Math.abs(t) > 1 && Math.abs(t) < innerHeight * .45) scrollBy({ top: t, behavior: calm ? 'instant' : 'smooth' }); }
    if (e.data.pfRoom === 'fly' || e.data.pfRoom === 'nofly') { ready = e.data.pfRoom === 'fly' ? 1 : -1; sent = -1; kick(); }
  });

  // 별자리 방에서 게임을 고르면: 숨겨 둔 링크를 눌러 다른 곳에서 누를 때와 같은 전환으로 넘어간다
  const games = $('#games');
  function play(href, box) { try { sessionStorage.setItem('pf-room', '1'); } catch {} const a = games.querySelector(`a[href="${href}"]`); if (!a) return; if (box) { games.hidden = false; games.style.cssText = `position:fixed;left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px;opacity:0;pointer-events:none;overflow:hidden`; a.style.cssText = 'position:absolute;inset:0'; } a.click(); games.hidden = true; games.style.cssText = ''; a.style.cssText = ''; }
  window.__games = () => { askPull(); askRoom(); direct = 1; cur = -1; setTimeout(kick, 40); return Math.min(P.max, P.fly + H * .55); }; // 아래 막대의 '게임'(app.js의 장막 전환)이 갈 자리
  if (location.hash === '#games') addEventListener('load', () => setTimeout(() => scrollTo({ top: window.__games(), behavior: 'instant' }), 60), { once: true });
  window.__ds = { size, get P() { return P; }, get pull() { return pull; }, at(s, fl = 0, t = 4000) { cur = s; f = fl; want = fl ? 1 : 0; draw(s, t); if (f === 1) land(true); alive(t, true); }, get f() { return f; }, get v() { return [vp, lag, held, direct]; }, set v(x) { vp = x; }, room };
})();
