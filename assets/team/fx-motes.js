/*!
 * fx-motes.js — 공기 중에 떠 있는 먼지(부유물)
 * 떨어지지 않고 느린 공기 흐름을 따라 떠다닌다. 깊이(z)마다 크기·속도·흐림이 다르고,
 * 손전등 빛 원과 빛줄기 안에 들어올 때만 밝게 반짝인다. 빛 밖에서는 거의 보이지 않는다.
 * MotesFX(host, { light: () => ({x, y, on}) })  x·y는 0–1(왼쪽 위 기준)
 */
(function () {
  'use strict';
  function MotesFX(host, cfg) {
    cfg = cfg || {};
    const cv = document.createElement('canvas'); cv.className = 'motes'; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const ctx = cv.getContext('2d'); if (!ctx) return null;
    const dpr = 1;   // v9: 흐린 먼지라 고해상도가 필요 없어 1배로(그리는 양을 줄임)
    const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
    const N = cfg.count || (touch ? 36 : 110);   // v9: 170 → 110(PC), 70 → 48(휴대폰)
    let W = 0, H = 0, raf = 0, running = false, visible = true;
    // 부드러운 점 하나를 미리 그려 두고 크기만 바꿔 찍는다
    const spr = document.createElement('canvas'); spr.width = spr.height = 64;
    const sg = spr.getContext('2d'); const g = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,238,210,1)'); g.addColorStop(.35, 'rgba(255,228,190,.55)'); g.addColorStop(1, 'rgba(255,220,180,0)');
    sg.fillStyle = g; sg.fillRect(0, 0, 64, 64);
    const P = [];
    for (let i = 0; i < N; i++) P.push({ x: Math.random(), y: Math.random(), z: .15 + Math.random() * .85, ph: Math.random() * 100, tw: .5 + Math.random() * 1.5 });
    // v9: 매 장면마다 레이아웃을 다시 재지 않고, 크기가 바뀔 때만 잰다(강제 레이아웃 방지)
    let hw = 0, hh = 0, dirty = true;
    function measure() { const r = host.getBoundingClientRect(); hw = r.width; hh = r.height; dirty = true; }
    measure(); if ('ResizeObserver' in window) new ResizeObserver(measure).observe(host); else addEventListener('resize', measure);
    function resize() { if (!dirty) return; dirty = false; const w = Math.round(hw * dpr), h = Math.round(hh * dpr); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; } }
    // 천천히 소용돌이치는 공기 흐름(사인 합)
    function flow(x, y, t) {
      const a = Math.sin(x * 3.1 + t * .11) + Math.sin(y * 2.3 - t * .07) + Math.sin((x + y) * 4.7 + t * .05);
      return a * 1.3;
    }
    let last = performance.now();
    function frame(now) {
      raf = 0; if (!running) return;
      if (now - (frame._t || 0) < 31) { raf = requestAnimationFrame(frame); return; } frame._t = now;   // v9: 초당 약 30장으로
      resize();
      const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
      const L = cfg.light ? cfg.light() : { x: .6, y: .5, on: 1 };
      const lx = L.x * W, ly = L.y * H, R = Math.max(240 * dpr, Math.min(W, H) * .42) * (W > H ? 1 : 1.2);
      const ox = W * .86, oy = H * 1.18, vx0 = lx - ox, vy0 = ly - oy, len2 = Math.max(1, vx0 * vx0 + vy0 * vy0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        const ang = flow(p.x, p.y, t + p.ph * .01);
        const sp = .006 + .018 * p.z;
        p.x += Math.cos(ang) * sp * dt + Math.sin(t * .7 + p.ph) * .0009 * dt * 60 * .016;
        p.y += Math.sin(ang) * sp * dt * .7 - .0025 * dt;        // 아주 약하게 위로 뜬다
        if (p.x < -.05) p.x += 1.1; if (p.x > 1.05) p.x -= 1.1; if (p.y < -.05) p.y += 1.1; if (p.y > 1.05) p.y -= 1.1;
        const px = p.x * W, py = p.y * H;
        // 빛 원
        const dx = (px - lx) / R, dy = (py - ly) / (R / 1.18); const r2 = dx * dx + dy * dy;
        let light = Math.exp(-r2 * 2.6);
        // 빛줄기
        let tt = ((px - ox) * vx0 + (py - oy) * vy0) / len2; tt = Math.max(0, Math.min(1.2, tt));
        const qx = ox + vx0 * tt, qy = oy + vy0 * tt, dist = Math.hypot(px - qx, py - qy), rad = R * (.06 + .9 * Math.min(1, tt));
        const shaft = Math.max(0, 1 - dist / rad) * (tt > .2 ? 1 : tt / .2) * (tt < 1 ? 1 : Math.max(0, 1 - (tt - 1) / .2));
        light = Math.max(light, shaft * .55) * (L.on == null ? 1 : L.on);
        const tw = .65 + .35 * Math.sin(t * p.tw * 2 + p.ph);
        const a = (.035 + .95 * light) * tw * (p.z > .82 ? .5 : 1);
        if (a < .02) continue;
        const s = (1.1 + 5.5 * p.z * p.z) * dpr * (p.z > .82 ? 2.4 : 1);   // 가까운 먼지는 크고 흐리게(초점 밖)
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(spr, px - s, py - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    }
    function start() { if (document.hidden || running || !visible || (cfg.enabled && !cfg.enabled())) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(host);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    start();
    return { start, stop, canvas: cv };
  }
  window.MotesFX = MotesFX;
})();
