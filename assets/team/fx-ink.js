/*!
 * fx-ink.js — 검은 잉크 유체 + 그을음 입자 (포트폴리오 '팀 프로젝트' 칸, 팀 페이지 MR 장면)
 * 유체 계산식(이류·발산·압력·소용돌이)은 Pavel Dobryakov의 WebGL Fluid Simulation을 줄여 옮겼다.
 * Copyright (c) 2017 Pavel Dobryakov — MIT License
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
 * following conditions: The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
 */
(function () {
  'use strict';

  function InkFluid(host, opts) {
    opts = Object.assign({
      emit: 'edges',        // 'edges' = 칸 둘레에서 계속 새어 나옴, 'none' = 커서만
      edgeEl: null,         // 둘레 기준 요소(없으면 host)
      simRes: 64, dyeRes: 384,
      densityDissipation: 1.25, velocityDissipation: 0.9,
      curl: 12, pressureIters: 16,
      splatRadius: 0.0032, splatForce: 3600,
      inkPerSplat: 0.42, pointerInk: 0.26, sheen: 0.12, maxAlpha: 0.94,
      edge: [0.16, 0.16, 0.18, 0.22],   // 캔버스 가장자리에서 잉크가 사라지는 폭(왼·오·아래·위)
      particles: 70, particleColor: '14,11,8',
      emitRate: 0.55, emitForce: 1, timeScale: 1   // v108: 둘레 잉크 양·세기, 전체 속도(1 = 원래)
    }, opts || {});

    const wrap = document.createElement('div');
    wrap.className = 'ink-fx';
    wrap.setAttribute('aria-hidden', 'true');
    const cv = document.createElement('canvas');
    const pc = document.createElement('canvas');
    cv.className = 'ink-gl'; pc.className = 'ink-pt';
    wrap.appendChild(cv); wrap.appendChild(pc);
    host.appendChild(wrap);

    const params = { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false };
    let gl = cv.getContext('webgl2', params);
    const isGL2 = !!gl;
    if (!gl) gl = cv.getContext('webgl', params) || cv.getContext('experimental-webgl', params);
    if (!gl) { wrap.remove(); return null; }

    let halfFloat, linear;
    if (isGL2) { gl.getExtension('EXT_color_buffer_float'); linear = gl.getExtension('OES_texture_float_linear'); }
    else { halfFloat = gl.getExtension('OES_texture_half_float'); linear = gl.getExtension('OES_texture_half_float_linear'); }
    const texType = isGL2 ? gl.HALF_FLOAT : (halfFloat && halfFloat.HALF_FLOAT_OES);
    if (!texType) { wrap.remove(); return null; }

    function supportRT(internalFormat, format) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, texType, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }
    function fmt(i, f) {
      if (supportRT(i, f)) return { i, f };
      if (isGL2 && i === gl.R16F) return fmt(gl.RG16F, gl.RG);
      if (isGL2 && i === gl.RG16F) return fmt(gl.RGBA16F, gl.RGBA);
      return null;
    }
    const RGBA = isGL2 ? fmt(gl.RGBA16F, gl.RGBA) : fmt(gl.RGBA, gl.RGBA);
    const RG = isGL2 ? fmt(gl.RG16F, gl.RG) : fmt(gl.RGBA, gl.RGBA);
    const R = isGL2 ? fmt(gl.R16F, gl.RED) : fmt(gl.RGBA, gl.RGBA);
    if (!RGBA || !RG || !R) { wrap.remove(); return null; }

    const VS = `precision highp float;attribute vec2 aP;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 tx;
      void main(){vUv=aP*.5+.5;vL=vUv-vec2(tx.x,0.);vR=vUv+vec2(tx.x,0.);vT=vUv+vec2(0.,tx.y);vB=vUv-vec2(0.,tx.y);gl_Position=vec4(aP,0.,1.);}`;
    const FS = {
      clear: `precision mediump float;varying vec2 vUv;uniform sampler2D uT;uniform float v;void main(){gl_FragColor=v*texture2D(uT,vUv);}`,
      splat: `precision highp float;varying vec2 vUv;uniform sampler2D uT;uniform float ar;uniform vec3 col;uniform vec2 pt;uniform float r;
        void main(){vec2 p=vUv-pt;p.x*=ar;vec3 s=exp(-dot(p,p)/r)*col;gl_FragColor=vec4(texture2D(uT,vUv).xyz+s,1.);}`,
      adv: `precision highp float;varying vec2 vUv;uniform sampler2D uV,uS;uniform vec2 tx;uniform float dt,dis;
        void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*tx;gl_FragColor=texture2D(uS,c)/(1.+dis*dt);}`,
      div: `precision mediump float;varying highp vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;
        void main(){float L=texture2D(uV,vL).x,Rr=texture2D(uV,vR).x,T=texture2D(uV,vT).y,B=texture2D(uV,vB).y;vec2 C=texture2D(uV,vUv).xy;
        if(vL.x<0.)L=-C.x;if(vR.x>1.)Rr=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(Rr-L+T-B),0.,0.,1.);}`,
      curl: `precision mediump float;varying highp vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV;
        void main(){float L=texture2D(uV,vL).y,Rr=texture2D(uV,vR).y,T=texture2D(uV,vT).x,B=texture2D(uV,vB).x;gl_FragColor=vec4(.5*(Rr-L-T+B),0.,0.,1.);}`,
      vort: `precision highp float;varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uV,uC;uniform float curl,dt;
        void main(){float L=texture2D(uC,vL).x,Rr=texture2D(uC,vR).x,T=texture2D(uC,vT).x,B=texture2D(uC,vB).x,C=texture2D(uC,vUv).x;
        vec2 f=.5*vec2(abs(T)-abs(B),abs(Rr)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;
        vec2 v=texture2D(uV,vUv).xy+f*dt;gl_FragColor=vec4(clamp(v,-1000.,1000.),0.,1.);}`,
      pres: `precision mediump float;varying highp vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uD;
        void main(){float L=texture2D(uP,vL).x,Rr=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;gl_FragColor=vec4((L+Rr+B+T-texture2D(uD,vUv).x)*.25,0.,0.,1.);}`,
      grad: `precision mediump float;varying highp vec2 vUv,vL,vR,vT,vB;uniform sampler2D uP,uV;
        void main(){float L=texture2D(uP,vL).x,Rr=texture2D(uP,vR).x,T=texture2D(uP,vT).x,B=texture2D(uP,vB).x;vec2 v=texture2D(uV,vUv).xy-vec2(Rr-L,T-B);gl_FragColor=vec4(v,0.,1.);}`,
      show: `precision highp float;varying vec2 vUv,vL,vR,vT,vB;uniform sampler2D uT;uniform float sheen,maxA;uniform vec4 edge;
        void main(){float d=max(texture2D(uT,vUv).r,0.);
        float l=texture2D(uT,vL).r,r=texture2D(uT,vR).r,t=texture2D(uT,vT).r,b=texture2D(uT,vB).r;
        vec3 n=normalize(vec3(l-r,b-t,.09));float s=pow(clamp(dot(n,normalize(vec3(-.35,.55,1.))),0.,1.),12.);
        float e=smoothstep(0.,edge.x,vUv.x)*smoothstep(1.,1.-edge.y,vUv.x)*smoothstep(0.,edge.z,vUv.y)*smoothstep(1.,1.-edge.w,vUv.y);
        float a=(1.-exp(-d*2.4))*maxA*e;gl_FragColor=vec4(vec3(.8,.76,.7)*s*sheen*a,a);}`
    };
    function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    const vs = sh(gl.VERTEX_SHADER, VS);
    function prog(src) {
      const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, src));
      gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p);
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u, use() { gl.useProgram(p); return u; } };
    }
    let P;
    try { P = {}; for (const k in FS) P[k] = prog(FS[k]); } catch (e) { wrap.remove(); return null; }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);

    function fbo(w, h, f, filter) {
      gl.activeTexture(gl.TEXTURE0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, f.i, w, h, 0, f.f, texType, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t, fb, w, h, tx: [1 / w, 1 / h], bind(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, t); return id; } };
    }
    function dbl(w, h, f, filter) { let a = fbo(w, h, f, filter), b = fbo(w, h, f, filter); return { w, h, tx: a.tx, get r() { return a; }, get wr() { return b; }, swap() { const t = a; a = b; b = t; } }; }
    function blit(target) {
      if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb); }
      else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    }

    let dye, vel, divg, crl, pres, W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const ctx = pc.getContext('2d');
    function res(n) { const ar = W / H; return ar >= 1 ? { w: Math.round(n * ar), h: n } : { w: n, h: Math.round(n / ar) }; }
    function resize() {
      const r = wrap.getBoundingClientRect(); const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if (w === W && h === H) return; W = cv.width = pc.width = w; H = cv.height = pc.height = h;
      const filt = linear ? gl.LINEAR : gl.NEAREST; const s = res(opts.simRes), d = res(opts.dyeRes);
      dye = dbl(d.w, d.h, RGBA, filt); vel = dbl(s.w, s.h, RG, filt);
      divg = fbo(s.w, s.h, R, gl.NEAREST); crl = fbo(s.w, s.h, R, gl.NEAREST); pres = dbl(s.w, s.h, R, gl.NEAREST);
    }

    function splat(x, y, dx, dy, amt, rad) {
      const u = P.splat.use(); const ar = W / H; let r = (rad || opts.splatRadius); if (ar > 1) r *= ar;
      gl.uniform1i(u.uT, vel.r.bind(0)); gl.uniform1f(u.ar, ar); gl.uniform2f(u.pt, x, y); gl.uniform3f(u.col, dx, dy, 0); gl.uniform1f(u.r, r);
      blit(vel.wr); vel.swap();
      gl.uniform1i(u.uT, dye.r.bind(0)); gl.uniform3f(u.col, amt, amt, amt); blit(dye.wr); dye.swap();
    }

    function step(dt) {
      gl.disable(gl.BLEND);
      let u = P.curl.use(); gl.uniform2fv(u.tx, vel.tx); gl.uniform1i(u.uV, vel.r.bind(0)); blit(crl);
      u = P.vort.use(); gl.uniform2fv(u.tx, vel.tx); gl.uniform1i(u.uV, vel.r.bind(0)); gl.uniform1i(u.uC, crl.bind(1)); gl.uniform1f(u.curl, opts.curl); gl.uniform1f(u.dt, dt); blit(vel.wr); vel.swap();
      u = P.div.use(); gl.uniform2fv(u.tx, vel.tx); gl.uniform1i(u.uV, vel.r.bind(0)); blit(divg);
      u = P.clear.use(); gl.uniform1i(u.uT, pres.r.bind(0)); gl.uniform1f(u.v, 0.8); blit(pres.wr); pres.swap();
      u = P.pres.use(); gl.uniform2fv(u.tx, vel.tx); gl.uniform1i(u.uD, divg.bind(0));
      for (let i = 0; i < opts.pressureIters; i++) { gl.uniform1i(u.uP, pres.r.bind(1)); blit(pres.wr); pres.swap(); }
      u = P.grad.use(); gl.uniform2fv(u.tx, vel.tx); gl.uniform1i(u.uP, pres.r.bind(0)); gl.uniform1i(u.uV, vel.r.bind(1)); blit(vel.wr); vel.swap();
      u = P.adv.use(); gl.uniform2fv(u.tx, vel.tx); let id = vel.r.bind(0); gl.uniform1i(u.uV, id); gl.uniform1i(u.uS, id); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dis, opts.velocityDissipation); blit(vel.wr); vel.swap();
      gl.uniform1i(u.uV, vel.r.bind(0)); gl.uniform1i(u.uS, dye.r.bind(1)); gl.uniform1f(u.dis, opts.densityDissipation); blit(dye.wr); dye.swap();
    }
    function show() {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      const u = P.show.use(); gl.uniform2f(u.tx, 1 / dye.w, 1 / dye.h); gl.uniform1i(u.uT, dye.r.bind(0)); gl.uniform1f(u.sheen, opts.sheen); gl.uniform1f(u.maxA, opts.maxAlpha); gl.uniform4f(u.edge, opts.edge[0], opts.edge[1], opts.edge[2], opts.edge[3]); blit(null);
    }

    // ---- 입자 (그을음) ----
    const parts = [];
    function spawn(x, y, vx, vy) { if (parts.length > opts.particles) parts.shift(); parts.push({ x, y, vx: vx + (Math.random() - .5) * 18, vy: vy - 10 - Math.random() * 26, life: 0, max: 1.6 + Math.random() * 2.2, s: (.5 + Math.random() * 1.6) * dpr }); }
    function drawParticles(dt) {
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
        const k = p.life / p.max; p.vx += Math.sin((p.y + p.life * 60) * .03) * 8 * dt; p.vy -= 6 * dt;
        p.x += p.vx * dt * dpr; p.y += p.vy * dt * dpr;
        const a = Math.sin(Math.PI * k) * .75;
        ctx.fillStyle = 'rgba(' + opts.particleColor + ',' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - k * .4), 0, 6.283); ctx.fill();
      }
    }

    // ---- 입력 ----
    const ptr = { x: 0, y: 0, px: 0, py: 0, in: false, moved: false };
    function onMove(e) {
      const r = wrap.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      if (!inside) { ptr.in = false; return; }
      if (!ptr.in) { ptr.px = x; ptr.py = y; }
      ptr.in = true; ptr.x = x; ptr.y = y; ptr.moved = true;
    }
    window.addEventListener('pointermove', onMove, { passive: true });

    function edgePoint() {
      const er = (opts.edgeEl || host).getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      const ex = er.left - wr.left, ey = er.top - wr.top, ew = er.width, eh = er.height;
      const side = Math.random();
      if (side < .55) return { x: ex + Math.random() * ew, y: ey + 2, nx: (Math.random() - .5) * .6, ny: -1 };            // 윗변: 위로
      if (side < .72) return { x: ex + 2, y: ey + Math.random() * eh, nx: -1, ny: -.35 };                                  // 왼쪽
      if (side < .89) return { x: ex + ew - 2, y: ey + Math.random() * eh, nx: 1, ny: -.35 };                              // 오른쪽
      return { x: ex + Math.random() * ew, y: ey + eh - 2, nx: (Math.random() - .5), ny: .5 };                              // 아랫변
    }

    let last = performance.now(), running = false, visible = true, raf = 0, boost = 0;
    function frame(now) {
      raf = 0; if (!running) return;
      const rdt = Math.min((now - last) / 1000, 1 / 30); last = now; const dt = rdt * opts.timeScale;
      resize();
      if (opts.emit === 'edges') {
        const n = 1 + (boost > .3 ? 1 : 0);
        for (let i = 0; i < n; i++) if (Math.random() < opts.emitRate * (1 + boost * .7)) {
          const e = edgePoint(); const f = (120 + Math.random() * 220 + boost * 180) * opts.emitForce;
          splat(e.x / (W / dpr), 1 - e.y / (H / dpr), e.nx * f, -e.ny * f, opts.inkPerSplat * (.5 + Math.random() * .6), opts.splatRadius * (.6 + Math.random() * .9));
          if (Math.random() < .35) spawn(e.x * dpr, e.y * dpr, e.nx * 30, e.ny * 30);
        }
      }
      if (ptr.moved && ptr.in && (!opts.active || opts.active())) {
        const dx = ptr.x - ptr.px, dy = ptr.y - ptr.py;
        if (dx * dx + dy * dy > 0.5) {
          const sp = Math.min(1, Math.hypot(dx, dy) / 30);
          splat(ptr.x / (W / dpr), 1 - ptr.y / (H / dpr), dx * opts.splatForce / (W / dpr), -dy * opts.splatForce / (H / dpr), opts.pointerInk * (.35 + .65 * sp), opts.splatRadius * 1.15);
          if (Math.random() < .6) spawn(ptr.x * dpr, ptr.y * dpr, dx * 6, dy * 6);
        }
        ptr.px = ptr.x; ptr.py = ptr.y; ptr.moved = false;
      }
      boost = Math.max(0, boost - rdt * .8);
      step(dt); show(); drawParticles(dt);
      raf = requestAnimationFrame(frame);
    }
    const calm = matchMedia('(prefers-reduced-motion: reduce)');   // v14: 움직임 줄이기 설정이면 한 장면만 그리고 멈춘다
    function start() { if (running || !visible) return; if (calm.matches) { requestAnimationFrame(() => { step(1 / 60); show(); drawParticles(1 / 60); }); return; } running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }, { rootMargin: '80px' }).observe(wrap);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    resize(); start();
    return { wrap, start, stop, puff() { boost = 1; }, splat };
  }

  window.InkFluid = InkFluid;
})();
