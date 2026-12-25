(() => {
  'use strict';
  const root = document.documentElement, box = document.getElementById('ds');
  if (!box || root.classList.contains('story-document')) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const im = [...box.querySelectorAll('img')], by = Object.fromEntries(im.filter(i => !i.dataset.c).map(i => [i.dataset.k, i])), clouds = im.filter(i => i.dataset.c);
  const $ = s => document.querySelector(s), dim = $('.ds-dim'), room = $('#ds-room');
  const N = { sky: [3061, 1312], seoul: [2336, 1752], river: [2400, 1792], hill: [2336, 1752], cloud1: [2400, 644], cloud2: [2400, 608] };
  const WATER = .649;                    // 한강 그림에서 수면이 시작되는 높이
  const HTX = .6331, HTY = .4087;        // 언덕 동네 그림에서 남산타워 밑동의 자리
  const small = Math.max(innerWidth, innerHeight * .75) * Math.min(devicePixelRatio || 1, 2) < 1500;
  const load = i => { if (i.src) return; const n = N[i.dataset.k]; i.style.width = n[0] + 'px'; i.style.height = n[1] + 'px'; i.decoding = 'async'; i.addEventListener('load', () => { const on = () => { i.classList.add('on'); kick(); }; i.decode ? i.decode().then(on, on) : on(); }, { once: true }); i.src = `assets/ds/${i.dataset.k}${small ? '-m' : ''}.webp`; };
  const ray = $('#ray'), con = $('.n-con'), hero = $('#hx'), head = $('.hx-works-head'), spacer = $('#flight');
  let W = 0, H = 0, P = [], sky, seoul, river, hill, cur = -1, raf = 0, last = 0, mx = 0, tx = 0;
  const top = e => e.getBoundingClientRect().top + scrollY;
  const cover = (n, w, h) => { const s = Math.max(w / n[0], h / n[1]); return { s, w: n[0] * s, h: n[1] * s }; };
  function size() {
    W = root.clientWidth; H = innerHeight;
    sky = cover(N.sky, W * 1.02, H * 1.16); seoul = cover(N.seoul, W * 1.02, H * 1.32); river = cover(N.river, W * 1.02, H * 1.32); hill = cover(N.hill, W * 1.12, H * 1.42);
    seoul.y = sky.h - seoul.h * .34; river.y = seoul.y + seoul.h - river.h * .17; hill.y = river.y + river.h - H * .34; hill.x = clamp(W * .655 - HTX * hill.w, W - hill.w, 0);
    const game = seoul.y + seoul.h * .585 - H * .48, bank = river.y + river.h * WATER - H * .70; // 체험 구역: 위 절반은 산, 아래 절반은 서울 / 소개: 아래 30%는 한강
    const flyAt = spacer ? top(spacer) - H * .16 : 1e9, stats = top($('.about-stats-wrap') || $('#about'));
    const m = [[0, 0], [top($('.hx-works')) - H * .1, game - H * .62], [top($('#obs')), game], [top($('#about')), bank], [Math.min(stats, flyAt - H * 1.5), bank + H * .04], [flyAt - H * .12, hill.y + HTY * hill.h - H * .37]];
    P = [m[0]]; for (const q of m.slice(1)) { const l = P[P.length - 1]; P.push([Math.max(q[0], l[0] + 1), Math.max(q[1], l[1])]); }
    P.max = root.scrollHeight - H; P.fly = flyAt; P.work = top($('.hx-works')); P.about = top($('#about')); P.stats = stats; P.foot = top($('.about-footer'));
    if (con && ray && head) { // 가운데 별의 한가운데에서 작품 목록의 가로선까지
      const r = con.getBoundingClientRect(), h = hero.getBoundingClientRect(), k = head.getBoundingClientRect(), x = r.left + r.width * .51545, y = r.top + r.height * .84717;
      hero.style.setProperty('--rx', x - h.left + 'px'); hero.style.setProperty('--ry', y - h.top + 'px'); hero.style.setProperty('--rh', k.bottom - y + 'px'); hero.style.setProperty('--hx', clamp((x - k.left) / k.width) * 100 + '%');
      P.r0 = y + scrollY; P.r1 = k.bottom + scrollY;
    }
    cur = -1; kick();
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
  // 이음새 앞을 스쳐 올라가는 구름: [어느 이음새, 높이, 크기, 빠르기, 가로 치우침, 진하기]
  const CL = [[0, -.10, 1.30, 1.30, 0, 1], [0, .14, 1.75, 1.55, .32, 1], [0, .36, 1.45, 1.9, -.25, .9], [0, .60, 2.1, 2.3, .12, .8], [1, .02, 1.7, 1.35, -.18, .82], [1, .22, 2.0, 1.7, .22, .7], [2, .06, 1.9, 1.25, .16, .5], [2, .30, 2.3, 1.6, -.2, .42]];

  /* ---------- 창으로 물러나며 방 안으로: 스크롤이 문턱을 넘으면 한 번에 끝까지 간다(중간에 걸쳐 멈추지 않는다).
     그림은 전부 room.html 안의 한 화면(room_fly.js)에서 그린다. 여기서는 동네 그림이 지금 놓인 자리와 진행만 보낸다 ---------- */
  let f = 0, want = 0, landed = false, asked = false, ready = 0, wait = 0, sent = -1; // ready: 1 준비됨 · -1 못 씀(그때는 천천히 겹쳐 바꾼다)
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
  function draw(s) {
    const c = cam(s), px = mx * W * .004;
    show(by.sky, c < sky.h); put(by.sky, (W - sky.w) / 2 + px * .4, -c, sky.s);
    show(by.seoul, f < .5 && seoul.y - c < H * AHEAD && seoul.y + seoul.h - c > 0); put(by.seoul, W < seoul.w * .8 ? mix(-(seoul.w - W) * .23, -(seoul.w - W) * .50, ss(P[1][0], P[2][0] + H * .4, s)) : (W - seoul.w) / 2 + px * .7, seoul.y - c, seoul.s);
    clouds.forEach((e, i) => {
      const [q, dy, k, v, off, op] = CL[i], n = N[e.dataset.k], seam = q > 1 ? hill.y + hill.h * .10 - c : q ? river.y + river.h * .06 - c : seoul.y + seoul.h * .16 - c, z = Math.max(W, H * .9) * k / n[0], y = (seam - H * .5) * v + H * .5 + dy * H - n[1] * z / 2, on = y < H * AHEAD && y + n[1] * z > 0; show(e, on);
      if (on) { put(e, (W - n[0] * z) / 2 + off * W * .4 + (seam / H) * off * W * .25 + px * v, y, z); e.style.opacity = op * Math.max(.003, q > 1 ? ss(P.stats - H * .2, P.stats + H * .4, s) : q ? ss(P[2][0] + H * .16, P[2][0] + H * .46, s) * (1 - ss(P.about - H * .35, P.about - H * .02, s)) : 1); }
    });
    const cx = W < river.w * .8 ? clamp(W / 2 - 1200 * river.s, W - river.w, 0) : (W - river.w) / 2, cy = river.y - c, wl = river.y + river.h * WATER - c;
    P.up = f === 1 ? clamp((s + H - P.foot) * .72, 0, H * .34) : 0; // 맨 끝에서는 방이 조금 올라가 연락처에 가리지 않는다
    show(by.river, cy < H * AHEAD && cy + river.h > 0); put(by.river, cx, cy, river.s);
    const hy = hill.y - c, hx = hill.x + px * 1.2 * (1 - ss(P.fly - H * .5, P.fly - H * .1, s)); show(by.hill, hy < H * AHEAD && f < .5); put(by.hill, hx, hy, hill.s);
    if (asked && (f > 0 || s > P.fly - H * 1.1)) fly([hx, hy, hill.w]); else if (sent >= 0) { sent = -1; room.style.visibility = 'hidden'; tell('sleep'); }
    dim.style.opacity = (.06 + .30 * ss(P.work - H * .6, P.work - H * .05, s) * (1 - ss(P[2][0] - H * .5, P[2][0] - H * .05, s)) + .10 * ss(P[2][0] - H * .4, P[2][0], s) + .14 * ss(P.about - H * .3, P.about, s) + .30 * ss(P.stats - H * .9, P.stats - H * .35, s) * (1 - ss(P.fly - H * .9, P.fly - H * .25, s)) - .20 * ss(P.fly - H * .9, P.fly - H * .25, s)).toFixed(3);
    if (P.r1) { const at = H * (W < 760 ? .52 : .72), lead = (s + at - P.r0) / (P.r1 - P.r0), rp = clamp(Math.max(lead, .10)); hero.style.setProperty('--rp', rp.toFixed(4)); hero.style.setProperty('--hp', ss(0, 1, (s + at - P.r1) / (H * .28)).toFixed(4)); }
    window.PfAlone?.set(wl, (s - P.about) / H);
  }
  function tick(t) {
    raf = 0; const gap = (t - last) / 1000 || .016, dt = Math.min(.05, gap), df = Math.min(.12, gap); last = t; /* df: 느린 컴퓨터에서도 들어오는 장면이 늘어지지 않게 */ const s = clamp(scrollY, 0, P.max);
    const k = calm ? 1 : 1 - Math.exp(-dt * 11); if (cur < 0) cur = s; cur = mix(cur, s, k); if (!calm) mx = mix(mx, tx, 1 - Math.exp(-dt * 4)); if (Math.abs(cur - s) < .3) cur = s;
    if (s > P.about - H * 1.2) askRoom();
    const w = s > P.fly + (want ? -H * .08 : 0) ? 1 : 0;
    if (w !== want) { want = w; if (w) { window.SpaceSfx?.play('whoosh', .9); } else land(false); root.classList.toggle('flying', !!w); }
    if (f !== want) { if (want && !f && !ready && !calm && (wait += dt) < 3) kick(); else f = clamp(f + (want ? df / 2.9 : -df / 1.6)); }
    draw(cur); if (f === 1) land(true);
    if (cur !== s || f !== want || Math.abs(mx - tx) > .002) kick(); else last = 0;
    if (cur > H * .3) im.forEach(load); else if (!by.seoul.src) setTimeout(() => im.forEach(load), 1200);
  }
  // 휴대폰: 내려가는 동안에는 '인트로' 단추를 치우고, 올리거나 맨 위 · 방에 오면 다시 보인다
  let lastY = scrollY, trip = 0;
  if (matchMedia('(max-width: 760px)').matches) addEventListener('scroll', () => { const y = scrollY, d = y - lastY; lastY = y; trip = Math.sign(d) === Math.sign(trip) ? trip + d : d; if (Math.abs(trip) > 24 || y < H * .4) root.classList.toggle('nav-away', trip > 0 && y > H * .4 && y < P.max - 60); }, { passive: true });
  function kick() { if (!raf && !root.classList.contains('front-hold')) raf = requestAnimationFrame(tick); }
  load(by.sky); load(clouds[0]); size();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', size); addEventListener('load', size); document.fonts?.ready.then(size); addEventListener('front:open', size);
  new ResizeObserver(size).observe(hero); // 앞 층이 걷히며 스크롤 막대가 생기면 폭이 달라진다. 그때 별의 자리를 다시 잰다
  new ResizeObserver(() => { if (Math.abs(root.scrollHeight - innerHeight - P.max) > 4) size(); }).observe(document.querySelector('main'));
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || calm) return; tx = e.clientX / innerWidth * 2 - 1; kick(); }, { passive: true });
  ray?.addEventListener('click', e => { e.preventDefault(); $('#hx-works').scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' }); });
  $('.to-intro').addEventListener('click', e => { if (!window.PortfolioFront?.intro) return; e.preventDefault(); window.PortfolioFront.intro(); });
  // 방에서 물건이나 카드를 누르면 그 작품의 영상 창을 연다
  addEventListener('message', e => {
    if (!room || e.source !== room.contentWindow || !e.data) return;
    if (e.data.pfOpen) document.querySelector(`.hx-films [data-open="${e.data.pfOpen}"], #qn-pop [data-open="${e.data.pfOpen}"]`)?.click();
    if (e.data.pfRoom === 'ready') { sent = -1; if (!f) tell('sleep'); if (landed) tell('arrive'); }
    if (e.data.pfRoom === 'fly' || e.data.pfRoom === 'nofly') { ready = e.data.pfRoom === 'fly' ? 1 : -1; sent = -1; kick(); }
  });

  // 게임 체험하기: 가리킨 물건의 이름이 뒤에 크게 선다. 누르면 그 작품의 체험으로
  const obs = $('#obs'), word = obs.querySelector('.obs-word'), it = [...obs.querySelectorAll('.ob')], ws = [...word.children];
  let at = -1, timer = 0, hold = false, seen = false;
  function pick(i) { if (i === at) return; ws.forEach((s, j) => { const b = s.classList; b.toggle('on', j === i); b.toggle('off', j === at); if (j !== i && j !== at) { s.style.transition = 'none'; b.remove('on', 'off'); s.offsetWidth; s.style.transition = ''; } }); it.forEach((a, j) => a.classList.toggle('on', j === i)); at = i; }
  const auto = () => { clearInterval(timer); if (seen && !hold && !calm) timer = setInterval(() => { if (!document.hidden) pick((at + 1) % it.length); }, 3600); };
  it.forEach((a, i) => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; hold = true; pick(i); auto(); }); a.addEventListener('focus', () => { hold = true; pick(i); auto(); }); });
  obs.addEventListener('pointerleave', () => { hold = false; auto(); });
  obs.addEventListener('pointermove', e => { if (!calm && e.pointerType !== 'touch') obs.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); }, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && at < 0) pick(0); auto(); }, { threshold: .35 }).observe(obs);
  window.__ds = { size, get P() { return P; }, at(s, fl = 0) { cur = s; f = fl; want = fl ? 1 : 0; draw(s); if (f === 1) land(true); }, get f() { return f; }, room };
})();
