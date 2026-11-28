/*!
 * fx-scene.js — 팀 페이지 첫 화면
 * 마우스를 따라 화면 전체가 깊이별로 움직이고(시차), 커서가 도윤의 손전등이 되어 공포 장면에 빛을 비춘다.
 * 빛줄기 안에서만 먼지 입자와 안개가 보인다. 누르고 있으면 렌즈 두 개 안쪽만 같은 자리의 현실 MR 체험관이 보인다.
 * 이미지: 공포 / 현실 각 1장 + 깊이 지도(Depth Anything V2로 생성). 파일만 바꾸면 2K 이미지로 교체된다.
 */
(function () {
  'use strict';

  const VS = `attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
  const FS = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uDark, uLit, uDD, uDL;
  uniform vec2 uRes, uImg, uMouse, uPar, uLensC;
  uniform float uTime, uLensR, uOn, uBeamR, uFlick;

  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n));}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}

  vec2 cover(vec2 uv, float zoom){
    float ca=uRes.x/uRes.y, ia=uImg.x/uImg.y; vec2 s=vec2(1.);
    if(ca>ia) s.y=ia/ca; else s.x=ca/ia;
    return (uv-.5)*s/zoom+.5;
  }
  // 깊이 지도로 시차: 가까운 것은 많이, 먼 것은 적게 움직인다(고정점 반복으로 번짐을 줄임)
  vec2 par(sampler2D dep, vec2 uv){
    vec2 p=uv;
    for(int i=0;i<5;i++){ float d=texture2D(dep,p).r; p=mix(p, uv+uPar*(d-.42), .72); }
    return p;
  }
  float dust(vec2 px, float scale, float speed, float seed){
    vec2 g=px/scale; g.y+=uTime*speed; g.x+=sin(uTime*.13+seed)*.6;
    vec2 id=floor(g), f=fract(g)-.5;
    vec2 r=h22(id+seed)-.5;
    float tw=.55+.45*sin(uTime*(1.+r.x*2.)+r.y*30.);
    float d=length(f-r*.8);
    return smoothstep(.09,.0,d)*tw*step(.62,h21(id*1.7+seed));
  }

  void main(){
    vec2 frag=vUv*uRes;
    vec2 uv=cover(vUv,1.13);
    vec2 uvD=par(uDD,uv), uvL=par(uDL,uv);
    vec3 albedo=texture2D(uDark,uvD).rgb;
    float dep=texture2D(uDD,uvD).r;

    // 깊이로 표면 기울기 → 손전등이 닿는 면만 밝게
    vec2 e=vec2(1.5)/uImg;
    float dx=texture2D(uDD,uvD+vec2(e.x,0.)).r-texture2D(uDD,uvD-vec2(e.x,0.)).r;
    float dy=texture2D(uDD,uvD+vec2(0.,e.y)).r-texture2D(uDD,uvD-vec2(0.,e.y)).r;
    vec3 n=normalize(vec3(-dx*28.,-dy*28.,1.));

    vec2 m=uMouse*uRes;
    vec2 q=(frag-m)/uBeamR;
    q.y*=1.18;
    float r2=dot(q,q);
    float spot=exp(-r2*3.0)+.75*exp(-r2*12.);           // 넓은 빛 + 밝은 중심
    spot*=uOn*uFlick;
    vec3 L=normalize(vec3(-q*.55,1.));
    float diff=clamp(dot(n,L)*.85+.15,0.,1.);
    float atten=mix(.42,1.25,pow(dep,1.3));              // 가까운 것일수록 더 밝게

    vec3 moon=vec3(.14,.165,.215);
    vec3 warm=vec3(1.,.91,.76);
    float lum=dot(albedo,vec3(.299,.587,.114));
    float floorMask=smoothstep(.55,.9,dep);                      // 가까운 바닥
    float spec=pow(lum,2.2)*floorMask*spot*.9;                   // 젖은 바닥 반사
    vec3 col=albedo*moon + albedo*warm*spot*atten*diff*2.7 + warm*spec*.4;

    // 화면 오른쪽 아래(손전등을 든 손)에서 커서로 뻗는 빛줄기
    vec2 O=vec2(uRes.x*.86,-uRes.y*.18);
    vec2 OT=m-O; float len=max(length(OT),1.);
    float t=clamp(dot(frag-O,OT)/(len*len),0.,1.25);
    float dist=length(frag-(O+OT*t));
    float rad=mix(uBeamR*.05,uBeamR*.95,clamp(t,0.,1.));
    float fog=fbm(frag/240.+vec2(uTime*.04,-uTime*.025));
    float shaft=smoothstep(rad,rad*.15,dist)*smoothstep(0.,.25,t)*(1.-smoothstep(1.,1.25,t));
    shaft*=uOn*uFlick;
    col+=warm*shaft*(.06+.14*fog);
    col+=warm*spot*.06*(.3+fog);

    // 빛 안에서만 보이는 먼지
    float dd=dust(frag,46.,.35,1.)+dust(frag,23.,.55,7.)*.7+dust(frag,13.,.8,13.)*.45;
    col+=warm*dd*max(spot,shaft*.7)*.95;
    col=col/(1.+col*.32);

    // 렌즈: 두 개의 타원 안쪽만 현실
    float lens=0.;
    if(uLensR>1.){
      vec2 lp=(frag-uLensC);
      float w=uLensR, hgt=uLensR*.82;
      vec2 a=(lp-vec2(-w*.6,0.))/vec2(w,hgt), b=(lp-vec2(w*.6,0.))/vec2(w,hgt);
      float da=length(a), db=length(b), dmin=min(da,db);
      lens=smoothstep(1.,.93,dmin);
      vec3 real;
      vec2 ca=(lp/uRes)*.006;
      real.r=texture2D(uLit,uvL+ca).r; real.g=texture2D(uLit,uvL).g; real.b=texture2D(uLit,uvL-ca).b;
      float scan=.96+.04*sin(frag.y*1.6+uTime*6.);
      real*=scan;
      float rim=smoothstep(.86,.97,dmin)*smoothstep(1.04,.97,dmin);
      col=mix(col,real,lens);
      col+=vec3(.45,.95,1.)*rim*.9;                        // 홀로그램 테두리
    }

    // 비네트 · 필름 그레인
    vec2 v=vUv-.5; col*=1.-dot(v,v)*.9;
    col+= (h21(frag+fract(uTime)*100.)-.5)*.035;
    gl_FragColor=vec4(col,1.);
  }`;

  function HorrorScene(canvas, cfg) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    let p;
    try { p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); }
    catch (e) { return null; }
    gl.useProgram(p);
    const U = {}; ['uDark', 'uLit', 'uDD', 'uDL', 'uRes', 'uImg', 'uMouse', 'uPar', 'uLensC', 'uTime', 'uLensR', 'uOn', 'uBeamR', 'uFlick'].forEach(k => U[k] = gl.getUniformLocation(p, k));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);

    function tex(unit, url) {
      return new Promise((res, rej) => {
        const im = new Image(); im.decoding = 'async';
        im.onload = () => {
          gl.activeTexture(gl.TEXTURE0 + unit); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          res(im);
        };
        im.onerror = rej; im.src = url;
      });
    }

    const st = { mx: .62, my: .45, tx: .62, ty: .45, lr: 0, tlr: 0, lcx: 0, lcy: 0, down: false, inside: false, touch: false, on: 0, t0: performance.now(), auto: false, visible: true, running: false, ready: false };
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), raf = 0, imgSize = [1920, 1080];
    const host = cfg.host || canvas.parentElement;

    function resize() { const r = canvas.getBoundingClientRect(); const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); } }
    function pos(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    host.addEventListener('pointermove', e => { const [x, y] = pos(e); if (e.pointerType === 'mouse') { st.tx = x; st.ty = 1 - y; st.auto = false; st.inside = true; } else if (st.down) { st.tx = x; st.ty = 1 - y; } });
    host.addEventListener('pointerleave', () => { st.inside = false; st.down = false; st.tlr = 0; });
    let holdT = 0;
    host.addEventListener('pointerdown', e => {
      if (e.target.closest('button,a')) return;
      const [x, y] = pos(e); st.touch = e.pointerType !== 'mouse';
      if (st.touch) { clearTimeout(holdT); holdT = setTimeout(() => { st.down = true; st.tx = x; st.ty = 1 - y; st.auto = false; }, 220); }
      else { st.down = true; }
    });
    const up = () => { clearTimeout(holdT); st.down = false; if (st.touch) setTimeout(() => { st.auto = true; }, 1200); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    if (matchMedia('(hover: none)').matches) st.auto = true;

    function lensBase() { return Math.max(70, Math.min(170, (W / dpr) * .085)); }
    const lerp = (a, b, k) => a + (b - a) * k;

    function frame(now) {
      raf = 0; if (!st.running) return;
      resize();
      const t = (now - st.t0) / 1000;
      if (st.auto) { st.tx = .55 + Math.sin(t * .23) * .28 + Math.sin(t * .51) * .06; st.ty = .48 + Math.sin(t * .31 + 1.3) * .2; }
      st.mx = lerp(st.mx, st.tx, .09); st.my = lerp(st.my, st.ty, .09);
      st.tlr = (cfg.lensEnabled() && st.down) ? lensBase() * (st.touch ? 1.15 : 1.35) * dpr : 0;
      st.lr = lerp(st.lr, st.tlr, .14); if (st.lr < .6 && st.tlr === 0) st.lr = 0;
      st.lcx = lerp(st.lcx || st.mx * W, st.mx * W, .25); st.lcy = lerp(st.lcy || st.my * H, st.my * H, .25);
      st.on = Math.min(1, st.on + .02);
      // 켜질 때 손전등이 몇 번 깜빡인다
      const fl = t < 1.4 ? (t < .18 ? 0 : t < .26 ? .9 : t < .34 ? .1 : t < .5 ? 1 : t < .56 ? .25 : 1) : (Math.random() < .004 ? .55 : 1);
      gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uImg, imgSize[0], imgSize[1]);
      gl.uniform2f(U.uMouse, st.mx, st.my);
      gl.uniform2f(U.uPar, (st.mx - .5) * -.075, (st.my - .5) * -.045);
      gl.uniform2f(U.uLensC, st.lcx, st.lcy); gl.uniform1f(U.uLensR, st.lr);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uOn, cfg.lightOn() ? st.on : 0); gl.uniform1f(U.uFlick, fl);
      gl.uniform1f(U.uBeamR, Math.max(260, Math.min(W, H) * .42) * (W > H ? 1 : 1.2));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (cfg.onFrame) cfg.onFrame(st);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (st.running || !st.visible || !st.ready) return; st.running = true; raf = requestAnimationFrame(frame); }
    function stop() { st.running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    const ready = Promise.all([tex(0, cfg.dark), tex(1, cfg.lit), tex(2, cfg.darkDepth), tex(3, cfg.litDepth)]).then(([a]) => {
      imgSize = [a.naturalWidth, a.naturalHeight];
      gl.uniform1i(U.uDark, 0); gl.uniform1i(U.uLit, 1); gl.uniform1i(U.uDD, 2); gl.uniform1i(U.uDL, 3);
      st.ready = true; start(); return true;
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { st.visible = es[0].isIntersecting; st.visible ? start() : stop(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    return { ready, start, stop, state: st };
  }

  window.HorrorScene = HorrorScene;
})();
