(() => {
  'use strict';
  if (new URLSearchParams(location.search).has('story')) return;
  const about = document.querySelector('#about.home-contact');
  if (!about) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const intro = about.querySelector('.about-opening');
  // Timecode block: IN scrambles into place → gold rule draws → OUT scrambles → "AI로." appears. Plays once.
  const pool = '0123456789:';
  function prepare(line) {
    const final = line.textContent;
    const lead = line.querySelector('em')?.textContent.length || 0;
    line.dataset.text = final;
    line.textContent = '';
    const spans = [...final].map((c, i) => {
      const span = document.createElement('span');
      span.className = 'tc-ch' + (i < lead ? ' tc-em' : '');
      span.textContent = c === ' ' ? '\u00a0' : c;
      line.append(span);
      return span;
    });
    spans.forEach(span => { span.style.minWidth = span.getBoundingClientRect().width + 'px'; });
    return spans;
  }
  function scramble(line, spans, done) {
    const final = line.dataset.text, start = performance.now() + 160;
    line.classList.add('is-scrambling');
    let timer = 0;
    const step = () => {
      const fixed = Math.max(0, Math.min(final.length, Math.floor((performance.now() - start) / 40)));
      spans.forEach((span, i) => {
        if (final[i] === ' ') return;
        const settled = i < fixed;
        span.textContent = settled ? final[i] : pool[Math.random() * pool.length | 0];
        span.classList.toggle('is-fixed', settled);
      });
      if (fixed < final.length) return false;
      clearInterval(timer);
      line.classList.remove('is-scrambling');
      done();
      return true;
    };
    if (!step()) timer = setInterval(step, 30);
  }
  if (!motion.matches && 'IntersectionObserver' in window) {
    intro.classList.add('await-reveal');
    const inLine = intro.querySelector('.about-in');
    const outLine = intro.querySelector('.about-out');
    const rule = intro.querySelector('.about-rule');
    const words = intro.querySelector('.about-words b');
    const finish = () => intro.classList.remove('await-reveal', 'tc-play', 'tc-rule', 'tc-out', 'tc-words');
    const io = new IntersectionObserver(async entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      await document.fonts.ready;
      const inSpans = prepare(inLine), outSpans = prepare(outLine);
      intro.classList.add('tc-play');
      intro.classList.remove('await-reveal');
      scramble(inLine, inSpans, () => {
        rule.addEventListener('animationend', () => {
          intro.classList.add('tc-out');
          scramble(outLine, outSpans, () => {
            words.addEventListener('animationend', finish, {once: true});
            intro.classList.add('tc-words');
          });
        }, {once: true});
        intro.classList.add('tc-rule');
      });
    });
    io.observe(intro);
    motion.addEventListener('change', () => {
      if (motion.matches) { io.disconnect(); finish(); }
    });
  }

  const remote = document.getElementById('qn');
  new ResizeObserver(() => {
    about.style.setProperty('--remote-height', remote.offsetHeight + 'px');
  }).observe(remote);

  const marquee = about.querySelector('.about-marquee');
  const track = marquee.firstElementChild;
  track.append(track.firstElementChild.cloneNode(true));
  marquee.classList.add('is-ready');

  const copy = about.querySelector('#copy-mail');
  const resetCopyPosition = () => { copy.style.translate = ''; };
  copy.addEventListener('pointermove', event => {
    if (motion.matches || !mouse.matches || event.pointerType === 'touch') return;
    const r = copy.getBoundingClientRect();
    const x = event.clientX - r.left - r.width/2, y = event.clientY - r.top - r.height/2;
    const fraction = Math.min(.22, 8 / (Math.hypot(x, y) || 1));
    copy.style.translate = (x*fraction) + 'px ' + (y*fraction) + 'px';
  });
  copy.addEventListener('pointerleave',resetCopyPosition);
  motion.addEventListener('change',resetCopyPosition);

  const clock = about.querySelector('.seoul-clock');
  const seoulTime = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = '서울 ' + seoulTime.format(now);
    clock.hidden = false;
  }
  updateClock();
  setTimeout(() => { updateClock(); setInterval(updateClock,60000); },60000 - Date.now() % 60000);

  const signature = about.querySelector('.about-signature');
  const name = signature.firstElementChild;
  function fitName() {
    const width = signature.clientWidth - 2 * parseFloat(getComputedStyle(signature).paddingLeft);
    if (name.offsetWidth) signature.style.setProperty('--name-scale', String(width / name.offsetWidth));
  }
  new ResizeObserver(fitName).observe(signature);
  document.fonts.ready.then(fitName);

  // 12차: 배경 — 네 작품 화면을 흐리게 깔고 천천히 바꾼다(화면에 보일 때만).
  const bgs = [...about.querySelectorAll('.about-bg img')];
  let bgIndex = 0, bgTimer = 0;
  const showBg = i => bgs.forEach((img, k) => img.classList.toggle('is-on', k === i));
  showBg(0);
  const cycle = on => {
    clearInterval(bgTimer);
    if (on && !motion.matches) bgTimer = setInterval(() => { bgIndex = (bgIndex + 1) % bgs.length; showBg(bgIndex); }, 6500);
  };
  new IntersectionObserver(entries => cycle(entries[0].isIntersecting)).observe(about);

  // 경력 줄: 마우스를 올리면 그 작품이 배경으로 오고, 작품 화면이 커서를 따라온다.
  const peek = about.querySelector('.about-peek');
  const thumbs = Object.fromEntries(bgs.map(img => [img.dataset.work, img.getAttribute('src')]));
  let px = 0, py = 0, tx = 0, ty = 0, peekRaf = 0;
  const follow = () => {
    peekRaf = 0;
    tx += (px - tx) * .18; ty += (py - ty) * .18;
    peek.style.translate = `${tx + 24}px ${ty - peek.offsetHeight / 2}px`;
    if (Math.abs(px - tx) > .3 || Math.abs(py - ty) > .3) peekRaf = requestAnimationFrame(follow);
  };
  about.querySelectorAll('.about-career a').forEach(row => {
    const work = row.dataset.work;
    const enter = e => {
      about.dataset.focus = work;
      if (!mouse.matches || motion.matches || e.type === 'focus') return;
      if (peek.getAttribute('src') !== thumbs[work]) peek.src = thumbs[work];
      if (!peek.classList.contains('is-on')) { tx = px = e.clientX; ty = py = e.clientY; }
      peek.classList.add('is-on');
      follow();
    };
    const leave = () => { delete about.dataset.focus; peek.classList.remove('is-on'); };
    row.addEventListener('pointerenter', enter);
    row.addEventListener('focus', enter);
    row.addEventListener('pointerleave', leave);
    row.addEventListener('blur', leave);
    row.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!peekRaf) peekRaf = requestAnimationFrame(follow); });
  });
  addEventListener('scroll', () => { if (peek.classList.contains('is-on') && !about.querySelector('.about-career a:hover')) { peek.classList.remove('is-on'); delete about.dataset.focus; } }, {passive: true});

  // 아래 경력·도구: 보이면 줄이 차례로 그려진다.
  const lower = about.querySelector('.about-lower');
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    lower.classList.add('is-in'); io.disconnect();
  }, {rootMargin: '0px 0px -15% 0px'}).observe(lower);

  // 숫자 네 칸(Grail 참고): 보이면 숫자가 올라가고, 칸마다 작품 색 공이 숫자만큼 떨어져 쌓인다. 마우스로 밀 수 있다.
  const wrap = about.querySelector('.about-stats-wrap');
  const canvas = wrap.querySelector('.about-orbs');
  const ctx = canvas.getContext('2d');
  const cells = [...wrap.querySelectorAll('.about-stats li')];
  const plan = [
    [...Array(11)].map(() => ({r: 13})).concat([{r: 9}]),   // 11년 + 8개월
    [{r: 36, c: '#f2dfad'}, {r: 36, c: '#22c55e'}],         // 반찬통의 왕복 · 틈GO
    [{r: 42}],                                              // 비상구
    [{r: 38}]                                               // 이 사이트
  ];
  let orbs = [], W = 0, H = 0, dpr = 1, bounds = [], running = 0, last = 0, started = false;
  function measure() {
    const box = wrap.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bounds = cells.map(li => {
      const r = li.getBoundingClientRect(), pad = 10;
      const top = (li.querySelector('.as-note')?.getBoundingClientRect().bottom ?? r.top) - box.top + 12;
      return {x0: r.left - box.left + (li === cells[0] ? 0 : pad), x1: r.right - box.left - pad, top, floor: r.bottom - box.top - 8};
    });
    orbs.forEach(o => { const b = bounds[o.cell]; o.x = Math.min(Math.max(o.x, b.x0 + o.r), b.x1 - o.r); o.y = Math.min(o.y, b.floor - o.r); });
  }
  function spawn() {
    const color = cells.map(li => getComputedStyle(li).getPropertyValue('--c').trim());
    orbs = [];
    plan.forEach((list, cell) => list.forEach((o, i) => {
      const b = bounds[cell], span = Math.max(1, b.x1 - b.x0 - 2 * o.r);
      orbs.push({cell, r: o.r, c: o.c || color[cell], x: b.x0 + o.r + ((i * 0.618) % 1) * span, y: b.top - 60 - i * 46 - cell * 70, vx: (Math.random() - .5) * 40, vy: 0});
    }));
  }
  function step(dt) {
    const g = 2200;
    for (const o of orbs) {
      o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      o.vx *= .995;
      const b = bounds[o.cell];
      if (o.y + o.r > b.floor) { o.y = b.floor - o.r; o.vy *= -.32; o.vx *= .9; if (Math.abs(o.vy) < 30) o.vy = 0; }
      if (o.x - o.r < b.x0) { o.x = b.x0 + o.r; o.vx = Math.abs(o.vx) * .5; }
      if (o.x + o.r > b.x1) { o.x = b.x1 - o.r; o.vx = -Math.abs(o.vx) * .5; }
    }
    for (let i = 0; i < orbs.length; i++) for (let j = i + 1; j < orbs.length; j++) {
      const a = orbs[i], b = orbs[j];
      if (a.cell !== b.cell) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, min = a.r + b.r;
      if (d >= min) continue;
      const nx = dx / d, ny = dy / d, push = (min - d) / 2;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) { const k = -rel * .6; a.vx -= nx * k; a.vy -= ny * k; b.vx += nx * k; b.vy += ny * k; }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const o of orbs) {
      ctx.save();
      ctx.shadowColor = o.c; ctx.shadowBlur = o.r * .9;
      const grad = ctx.createRadialGradient(o.x - o.r * .35, o.y - o.r * .4, o.r * .1, o.x, o.y, o.r);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(.28, o.c); grad.addColorStop(1, o.c + '55');
      ctx.fillStyle = grad; ctx.globalAlpha = .92;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  function tick(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
    for (let s = 0; s < 3; s++) step(dt / 3);
    draw();
    const fast = orbs.some(o => Math.abs(o.vx) > 14 || Math.abs(o.vy) > 14 || o.y + o.r < bounds[o.cell].top);
    calm = fast ? 0 : calm + 1;
    if (calm > 40) { orbs.forEach(o => { o.vx = o.vy = 0; }); draw(); running = 0; return; }
    running = requestAnimationFrame(tick);
  }
  let calm = 0;
  const wake = () => { calm = 0; if (!running) { last = performance.now(); running = requestAnimationFrame(tick); } };
  function countUp() {
    wrap.querySelectorAll('b[data-count]').forEach(el => {
      const to = Number(el.dataset.count), t0 = performance.now(), dur = 1300;
      if (motion.matches) { el.textContent = to; return; }
      const run = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(run); };
      el.textContent = 0; requestAnimationFrame(run);
    });
  }
  function start() {
    if (started) return; started = true;
    wrap.classList.add('is-in');
    countUp();
    measure(); spawn();
    if (motion.matches) { for (let s = 0; s < 900; s++) step(1 / 120); orbs.forEach(o => { o.vx = o.vy = 0; }); draw(); return; }
    setTimeout(wake, 450);
  }
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect(); document.fonts.ready.then(start);
  }, {rootMargin: '0px 0px -20% 0px'}).observe(wrap);
  new ResizeObserver(() => { if (!started) return; measure(); if (motion.matches) draw(); else wake(); }).observe(wrap);
  let lx = 0, ly = 0;
  wrap.addEventListener('pointermove', e => {
    if (!started || motion.matches) return;
    const box = wrap.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const vx = (x - lx) * 18, vy = (y - ly) * 18; lx = x; ly = y;
    let hit = false;
    for (const o of orbs) {
      const d = Math.hypot(o.x - x, o.y - y);
      if (d < o.r + 26) { o.vx += vx * .5 + (o.x - x) * 6; o.vy += Math.min(0, vy * .5) - 260; hit = true; }
    }
    if (hit) wake();
  });
})();
