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

  // 숫자 네 칸(Grail 참고): 보이면 숫자가 올라가고, 칸마다 작품 색 구슬이 숫자만큼 떨어져 쌓인다.
  // 261204: 바닥은 IN → OUT 줄. OUT 핸들(물결이 퍼지는 노란 원)을 볼륨 조절처럼 왼쪽으로 끌면 바닥이 줄어들고,
  // 바닥이 사라진 자리의 구슬은 받침을 잃고 떨어져 사라진다. 놓으면 핸들이 튕기며 제자리로 돌아오고 구슬이 위에서 다시 떨어진다.
  // 구슬에 마우스를 올리면 튀고, 튈 때마다 소리가 난다.
  const wrap = about.querySelector('.about-stats-wrap');
  const canvas = wrap.querySelector('.about-orbs');
  const ctx = canvas.getContext('2d');
  const cells = [...wrap.querySelectorAll('.about-stats li')];
  const range = wrap.querySelector('.about-range');
  const rule = range.querySelector('.about-rule');
  const handle = range.querySelector('.about-handle');
  const sfxButton = range.querySelector('.about-sfx');
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32];
  const plan = [
    [...Array(11)].map((_, i) => ({r: 13, f: scale[i]})),                                  // 11년(12/18 란드님 "11년으로")
    [{r: 36, c: '#f2dfad', f: 329.63}, {r: 36, c: '#22c55e', f: 392}],                    // 반찬통의 왕복 · 틈GO
    [{r: 42, f: 261.63}],                                                                 // 비상구
    [{r: 38, f: 440}]                                                                     // 이 사이트
  ];
  let orbs = [], W = 0, H = 0, dpr = 1, bounds = [], running = 0, last = 0, started = false, calm = 0;
  let line = {x0: 0, y0: 0, x1: 0}, cut = 0, cv = 0, dragging = false, springing = false, startX = 0, startCut = 0;
  const maxCut = () => Math.max(0, line.x1 - line.x0 - 14);
  const edge = () => line.x1 - cut;   // 바닥의 오른쪽 끝

  // 효과음: 브라우저가 소리를 허락하는 첫 클릭·키 입력 뒤부터 난다.
  let actx = null, master = null, sfxOn = true, soundBudget = 0, soundStamp = 0;
  try { sfxOn = localStorage.getItem('about-sfx') !== 'off'; } catch {}
  const paintSfx = () => { sfxButton.setAttribute('aria-pressed', String(sfxOn)); sfxButton.querySelector('b').textContent = sfxOn ? '켬' : '끔'; };
  paintSfx();
  sfxButton.addEventListener('click', () => {
    sfxOn = !sfxOn; paintSfx();
    try { localStorage.setItem('about-sfx', sfxOn ? 'on' : 'off'); } catch {}
  });
  const unlock = () => {
    try {
      if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = .5; master.connect(actx.destination); }
      if (actx.state === 'suspended') actx.resume();
    } catch {}
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach(type => addEventListener(type, unlock, {passive: true}));
  function tock(o, strength) {
    if (!sfxOn || !actx || actx.state !== 'running') return;
    const now = performance.now();
    soundBudget = Math.min(16, soundBudget + (now - soundStamp) / 60); soundStamp = now;
    if (soundBudget < 1 || now - (o.sound || 0) < 70) return;
    soundBudget -= 1; o.sound = now;
    const t = actx.currentTime, gain = Math.max(.02, Math.min(.22, strength * .22));
    const osc = actx.createOscillator(), body = actx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(o.f * 1.5, t);
    osc.frequency.exponentialRampToValueAtTime(o.f, t + .035);
    body.gain.setValueAtTime(.0001, t);
    body.gain.exponentialRampToValueAtTime(gain, t + .004);
    body.gain.exponentialRampToValueAtTime(.0001, t + .18 + o.r / 220);
    const tick = actx.createOscillator(), click = actx.createGain();
    tick.type = 'triangle'; tick.frequency.value = o.f * 3.01;
    click.gain.setValueAtTime(gain * .35, t); click.gain.exponentialRampToValueAtTime(.0001, t + .03);
    osc.connect(body).connect(master); tick.connect(click).connect(master);
    osc.start(t); osc.stop(t + .5); tick.start(t); tick.stop(t + .05);
  }

  function measure() {
    const box = wrap.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rr = range.getBoundingClientRect();
    line = {x0: rr.left - box.left, y0: rr.top - box.top, x1: rr.right - box.left};
    bounds = cells.map(li => {
      const r = li.getBoundingClientRect(), pad = 10;
      const top = (li.querySelector('.as-note')?.getBoundingClientRect().bottom ?? r.top) - box.top + 12;
      // 휴대폰처럼 칸이 두 줄이면 윗줄 칸은 제 칸 바닥에 쌓인다(맨 아랫줄만 IN → OUT 줄이 바닥).
      const shelf = r.bottom < rr.top - 4 ? r.bottom - box.top - 6 : null;
      return {x0: r.left - box.left + (li === cells[0] || r.left - box.left < 4 ? 0 : pad), x1: r.right - box.left - pad, top, shelf};
    });
  }
  function spawnOne(o, i, cell, delay = 0) {
    const b = bounds[cell], span = Math.max(1, b.x1 - b.x0 - 2 * o.r);
    o.x = b.x0 + o.r + ((i * .618) % 1) * span; o.y = b.top - 60 - i * 46 - cell * 70 - delay;
    o.vx = (Math.random() - .5) * 40; o.vy = 0; o.gone = false; o.drop = false; o.alpha = 1;
  }
  function spawn() {
    const color = cells.map(li => getComputedStyle(li).getPropertyValue('--c').trim());
    orbs = [];
    plan.forEach((list, cell) => list.forEach((o, i) => {
      const orb = {cell, i, r: o.r, f: o.f, c: o.c || color[cell]};
      spawnOne(orb, i, cell); orbs.push(orb);
    }));
  }
  function step(dt) {
    const g = 2200, xe = edge();
    for (const o of orbs) {
      if (o.gone) continue;
      o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= .996;
      const b = bounds[o.cell];
      // 칸 바닥(휴대폰 윗줄) 또는 IN → OUT 줄. 줄이 줄어든 자리(xe 오른쪽)에는 받침이 없다.
      const floor = b.shelf !== null ? b.shelf : line.y0;
      if (!o.drop && o.x > xe && o.y + o.r > floor - 1) {
        // 줄 끝 모서리에 걸리면 굴러 떨어진다
        const ex = o.x - xe, ey = o.y - floor, d = Math.hypot(ex, ey);
        if (d < o.r && ey < 0) {
          const ux = ex / d, uy = ey / d;
          o.x = xe + ux * o.r; o.y = floor + uy * o.r;
          const vn = o.vx * ux + o.vy * uy;
          if (vn < 0) { o.vx -= 1.2 * vn * ux; o.vy -= 1.2 * vn * uy; }
          o.vx += 120 * dt;   // 모서리 위에서 멈춰 서지 않게
        }
        if (o.y - o.r * .2 > floor) o.drop = true;
      }
      if (!o.drop && o.x <= xe && o.y + o.r > floor && o.y < floor + o.r * .5) {
        o.y = floor - o.r;
        if (o.vy > 150) tock(o, o.vy / 900);
        o.vy *= -.32; o.vx *= .985;
        if (Math.abs(o.vy) < 30) o.vy = 0;
      } else if (!o.drop && o.y - o.r > floor + 2) o.drop = true;
      if (o.drop && o.y - o.r > floor + 24) {
        o.alpha = Math.max(0, o.alpha - dt * 3.5);
        if (o.y - o.r > H + 20 || o.alpha === 0) o.gone = true;
      }
      if (o.x - o.r < b.x0) { if (o.vx < -150) tock(o, -o.vx / 1200); o.x = b.x0 + o.r; o.vx = Math.abs(o.vx) * .5; }
      if (o.x + o.r > b.x1) { if (o.vx > 150) tock(o, o.vx / 1200); o.x = b.x1 - o.r; o.vx = -Math.abs(o.vx) * .5; }
    }
    for (let i = 0; i < orbs.length; i++) for (let j = i + 1; j < orbs.length; j++) {
      const a = orbs[i], b = orbs[j];
      if (a.cell !== b.cell || a.gone || b.gone) continue;
      const dx = b.x - a.x, dyy = b.y - a.y, d = Math.hypot(dx, dyy) || .01, min = a.r + b.r;
      if (d >= min) continue;
      const ux = dx / d, uy = dyy / d, push = (min - d) / 2;
      a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      const rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      if (rel < 0) {
        if (rel < -180) tock(a.r < b.r ? a : b, -rel / 1400);
        const k = -rel * .6; a.vx -= ux * k; a.vy -= uy * k; b.vx += ux * k; b.vy += uy * k;
      }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const o of orbs) {
      if (o.gone) continue;
      ctx.save();
      ctx.globalAlpha = .92 * o.alpha;
      ctx.shadowColor = o.c; ctx.shadowBlur = o.r * .9;
      const grad = ctx.createRadialGradient(o.x - o.r * .35, o.y - o.r * .4, o.r * .1, o.x, o.y, o.r);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(.28, o.c); grad.addColorStop(1, o.c + '55');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  function paintCut() {
    range.style.setProperty('--cut', cut.toFixed(1) + 'px');
    range.classList.toggle('is-cut', cut > 1);
  }
  function tick(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now;
    if (springing) {   // 놓으면 탄성 있게 제자리로
      cv += (-170 * cut - 11 * cv) * dt; cut += cv * dt;
      if (cut < 0 && cv < 0) cv *= .4;   // 오른쪽 끝을 넘지는 않게
      cut = Math.max(-6, cut);
      if (Math.abs(cut) < .3 && Math.abs(cv) < 4) { cut = 0; cv = 0; springing = false; }
      paintCut();
    }
    for (let s = 0; s < 3; s++) step(dt / 3);
    draw();
    const fast = dragging || springing || orbs.some(o => !o.gone && (Math.abs(o.vx) > 14 || Math.abs(o.vy) > 14 || o.y + o.r < bounds[o.cell].top));
    calm = fast ? 0 : calm + 1;
    if (calm > 40) { orbs.forEach(o => { o.vx = o.vy = 0; }); draw(); running = 0; return; }
    running = requestAnimationFrame(tick);
  }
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

  // OUT 핸들 끌기: 볼륨 조절처럼 좌우로
  function release() {
    if (!dragging) return;
    dragging = false; range.classList.remove('is-dragging');
    springing = true; wake();
    // 핸들이 돌아오는 동안, 떨어진 구슬은 위에서 다시 떨어진다
    setTimeout(() => {
      orbs.forEach(o => { if (o.gone || o.drop) spawnOne(o, o.i, o.cell, 40); });
      wake();
    }, 220);
  }
  handle.addEventListener('pointerdown', e => {
    if (e.button || !started) return;
    e.preventDefault(); unlock();
    handle.setPointerCapture(e.pointerId);
    dragging = true; springing = false; cv = 0; startX = e.clientX; startCut = cut;
    range.classList.add('is-dragging'); wake();
  });
  handle.addEventListener('pointermove', e => {
    if (!dragging || motion.matches) return;
    cut = Math.min(maxCut(), Math.max(0, startCut + startX - e.clientX));
    paintCut(); wake();
  });
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  handle.addEventListener('lostpointercapture', release);
  handle.addEventListener('keydown', e => {   // 키보드: Enter·Space·← 로 바닥을 한 번 줄였다가 되돌리기
    if (!['Enter', ' ', 'ArrowLeft'].includes(e.key) || !started || motion.matches || dragging) return;
    e.preventDefault(); unlock();
    dragging = true; range.classList.add('is-dragging'); wake();
    const t0 = performance.now(), to = maxCut();
    const shrink = now => {
      const k = Math.min(1, (now - t0) / 900); cut = to * (1 - Math.pow(1 - k, 2)); paintCut(); wake();
      if (k < 1) return requestAnimationFrame(shrink);
      setTimeout(release, 700);
    };
    requestAnimationFrame(shrink);
  });

  // 구슬에 마우스를 올리면 튄다
  let lx = 0, ly = 0;
  wrap.addEventListener('pointermove', e => {
    if (!started || motion.matches || dragging) return;
    const box = wrap.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
    const vx = (x - lx) * 14; lx = x; ly = y;
    let hit = false;
    for (const o of orbs) {
      if (o.gone) continue;
      const inside = Math.hypot(o.x - x, o.y - y) < o.r + 6;
      if (inside && !o.hovered) {
        o.vy = -(380 + Math.random() * 260) * (o.r > 20 ? .8 : 1);
        o.vx += vx * .25 + (o.x - x) * 5;
        tock(o, .8); hit = true;
      }
      o.hovered = inside;
    }
    if (hit) wake();
  });
})();
