/* 첫 문구 (2026-12-24)
   '담아 둔 생각'은 글자 윤곽을 새로 짜서 모델링하고 조명을 놓아 렌더링한 그림이다(assets/hero-title-*.webp). 어두운 판 위로 주광이 왼쪽에서 오른쪽으로 한 번 켜진다.
   '생성된 세계'는 숫자와 알파벳이 비처럼 내려와 채우는 글자다. 커서가 글자 위를 지나가면 그 자리의 문자만 빨리 바뀐다.
   커서를 따라다니는 빛, 벽의 그림자, 저절로 움직이는 조명은 없다.
   문자 비의 원리는 Rezmason의 matrix를 참고해 새로 썼다. 가져온 코드와 글꼴은 없다. */
(function () {
  'use strict';
  const root = document.documentElement, host = document.querySelector('.hx-gate .cl-hero-in'), title = document.getElementById('portfolio-title'), gen = title && title.querySelector('.gen');
  if (!host || !gen || matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('story-document')) return;
  const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o;
uniform sampler2D uForm; uniform vec2 uRes; uniform float uTime,uEm;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
  // 커서가 지나간 자리. 천천히 식는다
  const HEAT = HEAD + `uniform sampler2D uHeat; uniform vec2 uFrom,uTo; uniform float uAsp,uCool,uPush,uWide;
void main(){vec2 k=vec2(uAsp,1.),a=(v-uFrom)*k,b=(uTo-uFrom)*k;float h=clamp(dot(a,b)/max(dot(b,b),1e-9),0.,1.);vec2 d=a-b*h;
 o=vec4(max(texture(uHeat,v).r-uCool,uPush*exp(-dot(d,d)/(uWide*uWide))),0.,0.,1.);}`;
  const FACE = HEAD + `uniform sampler2D uGlyph,uHeat; uniform float uUnit,uBorn; uniform vec4 uBox; uniform vec2 uHand;
float slope(float d,float w){float t=clamp(d/w,0.,1.);return (1.-t)*(1.-t*.35);}
// 문자 비. x: 흘러내리는 밝기, y: 맨 앞 글자, z: 글자 모양, w: 이 줄의 난수
vec4 rain(vec2 p,float heat){
  vec2 cs=vec2(1.,1.474)*max(uEm*.0665,6.4*uUnit); float c=floor(p.x/cs.x),rnd=hash(vec2(c,3.1)),y=(uRes.y-p.y)/cs.y+rnd*3.,row=floor(y);
  float L=9.+8.*hash(vec2(c,8.7)),s=(5.5+7.*hash(vec2(c,1.3)))/L;
  float a=fract(uTime*s-row/L+rnd*9.),b=fract(uTime*s*.61-row/(L*1.7)+rnd*5.+.37);
  float bright=max(pow(1.-a,1.9),.62*pow(1.-b,2.6)),head=smoothstep(1.55/L,.2/L,a);
  float pace=mix(.7,4.5,pow(hash(vec2(c+4.,row)),2.)); float beat=heat>.10?floor(uTime*17.+rnd*9.):floor(uTime*pace+rnd*31.);
  float n=floor(hash(vec2(c*1.7+beat*.731,row*2.3+beat*.417))*64.);
  vec2 f=vec2(fract(p.x/cs.x),fract(y)); f=(f-.5)*vec2(.94,.96)+.5; vec2 uv=(vec2(mod(n,8.),floor(n/8.))+f)/8.;
  return vec4(bright,head,textureGrad(uGlyph,uv,dFdx(p)/(cs*8.),dFdy(p)/(cs*8.)).r,rnd);
}
void main(){
  vec2 p=v*uRes; float d=texture(uForm,v).r; vec2 e=vec2(1.2*uUnit,0.);
  vec2 g=vec2(texture(uForm,(p+e)/uRes).r-texture(uForm,(p-e)/uRes).r,texture(uForm,(p+e.yx)/uRes).r-texture(uForm,(p-e.yx)/uRes).r)/(2.*e.x);
  float heat=texture(uHeat,v).r,b=uBorn,yn=(uBox.y+uBox.w-p.y)/uBox.w,R0=hash(vec2(floor(p.x/max(uEm*.0665,6.4*uUnit)),5.5));
  vec2 away=p-uHand,q=p-away/(length(away)+uEm*.38)*heat*heat*uEm*.09; vec4 R=rain(q,heat);
  // 처음 한 번 위에서 쏟아진다. 다 차고 나면 글자 밖에는 아무것도 남지 않는다
  float inX=smoothstep(uBox.x-.02*uEm,uBox.x+.06*uEm,p.x)*smoothstep(uBox.x+uBox.z+.02*uEm,uBox.x+uBox.z-.06*uEm,p.x);
  float pour=smoothstep(0.,.05,b)*(1.-smoothstep(.62,.98,b))*smoothstep(0.,.9,mix(-6.,1.9,smoothstep(0.,.40,b))-yn-R0*1.6)*smoothstep(1.12,.96,yn)*smoothstep(-.42,-.12,yn)*inX;
  vec3 col=vec3(.10,.72,.33)*R.z*(R.x*.85+R.y*.9)*pour*.75; float alpha=min(1.,R.z*R.x*pour*.75);
  float w=uEm*.050,k=slope(d,w); vec3 l=normalize(vec3(-.42,.74,.60)),n=normalize(vec3(-g*k*1.6,1.)),h=normalize(l+vec3(0.,0.,1.));
  float diff=max(dot(n,l),0.),spec=pow(max(dot(n,h),0.),52.),edge=pow(max(dot(n,h),0.),14.)*k,at=.62;
  float cov=smoothstep(-.75*uUnit,.75*uUnit,d)*smoothstep(0.,.22,b*1.95-.46-clamp(yn,0.,1.)*.70-R.w*.48);
  vec3 glyph=mix(vec3(.15,.90,.43),vec3(.80,1.,.88),clamp(R.y+heat*heat*.30,0.,1.)); float power=.40+.78*R.x+.62*R.y+.22*heat;
  vec3 c=vec3(.020,.215,.098)*(.82+.42*diff*at)+vec3(.03,.22,.10)*R.x; c=mix(c,glyph*min(1.25,power),R.z*min(1.,.55+.6*power));
  float rw=min(3.4*uUnit,uEm*.022),rim=smoothstep(rw,rw*.15,d); c=mix(c,vec3(.16,.86,.42)*(.72+.5*at),rim*.92)+vec3(.65,1.,.78)*(spec*.30+edge*.22)*at;
  col=mix(col,min(c,vec3(1.)),cov); alpha=max(alpha,cov); o=vec4(max(col,0.),clamp(alpha,0.,1.));
}`;
  let gl, cv, P = {}, tex = {}, heat, trail = null, box = {}, em = 100, raf = 0, last = 0, t0 = 0, seen = true, dead = false, ready = false, scale = 1, slow = 0, begun = false;
  const mouse = { x: 0, y: 0, on: false };
  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

  function program(fs) {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  function wrap(t) { gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; }
  // 정확한 거리 변환(Felzenszwalb)
  function edt(f, w, h) {
    const n = Math.max(w, h), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
    const line = (get, set, len) => {
      for (let q = 0; q < len; q++) g[q] = get(q);
      let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
      for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (g[q] - g[r] + q * q - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + g[r]; }
      for (let q = 0; q < len; q++) set(q, d[q]);
    };
    for (let x = 0; x < w; x++) line(q => f[q * w + x], (q, y) => { f[q * w + x] = y; }, h);
    for (let y = 0; y < h; y++) line(q => f[y * w + q], (q, x) => { f[y * w + q] = x; }, w);
    return f;
  }
  // 화면의 글자 자리와 글꼴을 그대로 읽어 거리장으로 바꾼다. 그림판은 이 줄의 둘레만 덮는다
  function form() {
    const st = getComputedStyle(gen), R0 = host.getBoundingClientRect(), G = gen.getBoundingClientRect(); em = parseFloat(st.fontSize);
    const X = Math.floor(G.left - R0.left - em * .25), Y = Math.floor(G.top - R0.top - em * .35), W = Math.ceil(G.width + em * .5), H = Math.ceil(G.height + em * .55), s = Math.min(3, Math.max(1, 1700 / W)), cw = Math.round(W * s), ch = Math.round(H * s);
    cv.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(s, s); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    const node = gen.firstChild, mark = document.createElement('span'); mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; gen.insertBefore(mark, node); const base = mark.getBoundingClientRect().bottom - R0.top - Y; mark.remove();
    const range = document.createRange(), q = [1e9, base - em * .84, -1e9, base + em * .1];
    [...node.data].forEach((chr, i) => { if (chr === ' ') return; range.setStart(node, i); range.setEnd(node, i + 1); const b = range.getBoundingClientRect(), l = b.left - R0.left - X; x.fillText(chr, l, base); q[0] = Math.min(q[0], l); q[2] = Math.max(q[2], b.right - R0.left - X); });
    const im = x.getImageData(0, 0, cw, ch).data, N = cw * ch, A = new Float32Array(N), B = new Float32Array(N), F = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const a = im[i * 4 + 3] / 255; A[i] = a >= 1 ? 1e10 : a <= 0 ? 0 : Math.max(0, a - .5) ** 2; B[i] = a <= 0 ? 1e10 : a >= 1 ? 0 : Math.max(0, .5 - a) ** 2; }
    edt(A, cw, ch); edt(B, cw, ch);
    for (let y = 0; y < ch; y++) for (let k = 0; k < cw; k++) { const i = y * cw + k; F[((ch - 1 - y) * cw + k) * 4] = Math.max(-60, Math.sqrt(A[i]) - Math.sqrt(B[i])) / s; }
    tex.form = tex.form || gl.createTexture(); wrap(tex.form); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cw, ch, 0, gl.RGBA, gl.FLOAT, F);
    box = { X, Y, W, H, b: q, gw: G.width, gl: G.left - R0.left, gt: G.top - R0.top };
  }
  async function prepare() {
    cv = document.createElement('canvas'); cv.className = 'hero-light'; cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no gl');
    P.face = program(FACE); P.heat = program(HEAT);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    await Promise.race([document.fonts.load(`${getComputedStyle(gen).fontWeight} 40px ${getComputedStyle(gen).fontFamily}`, gen.textContent).catch(() => 0), new Promise(r => setTimeout(r, 2500))]);
    form();
    // 문자판: 숫자 · 알파벳 · 기호 64자
    const set = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}[]=+*#$%&:;?!', cw = 48, ch = 64, sheet = document.createElement('canvas'); sheet.width = cw * 8; sheet.height = ch * 8;
    const x = sheet.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, sheet.width, sheet.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 52px Consolas, "SF Mono", Menlo, "DejaVu Sans Mono", monospace';
    [...set].slice(0, 64).forEach((g, i) => { x.save(); x.translate((i % 8 + .5) * cw, (Math.floor(i / 8) + .54) * ch); const m = x.measureText(g).width; x.scale(Math.min(1.25, 40 / Math.max(m, 8)), 1.06); x.fillText(g, 0, 0); x.restore(); });
    tex.glyph = wrap(gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const side = () => { const t = wrap(gl.createTexture()), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 240, 135, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; };
    heat = [side(), side()];
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); quit(); });
    host.append(cv);
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2) * scale, w = Math.round(box.W * dpr), h = Math.round(box.H * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function pass(q, set) {
    gl.useProgram(q.p); let n = 0;
    for (const k in set) { const l = q.u[k], x = set[k]; if (!l) continue; if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, n++); } else if (typeof x === 'number') gl.uniform1f(l, x); else gl['uniform' + x.length + 'fv'](l, x); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw(now) {
    raf = 0; if (dead || !seen || document.hidden) { last = 0; return; }
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016), t = (now - t0) / 1000; last = now;
    size();
    const u = cv.width / box.W, hand = mouse.on && t > 2.6, born = t < .95 ? 0 : t > 2.9 ? 1 : ease((t - .95) / 1.95) * .999, common = { uForm: tex.form, uRes: [cv.width, cv.height], uTime: now / 1000 % 900, uEm: em * u };
    gl.disable(gl.BLEND);
    const to = [(mouse.x - box.X) / box.W, 1 - (mouse.y - box.Y) / box.H], was = trail || to;
    gl.bindFramebuffer(gl.FRAMEBUFFER, heat[1].f); gl.viewport(0, 0, 240, 135);
    pass(P.heat, { uHeat: heat[0].t, uFrom: was, uTo: to, uAsp: box.W / box.H, uCool: Math.max(1.01 / 255, dt * .8), uPush: hand ? .85 : 0, uWide: em / box.H * .40 }); heat.reverse(); trail = hand ? to : null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    pass(P.face, { ...common, uGlyph: tex.glyph, uHeat: heat[0].t, uHand: [to[0] * cv.width, to[1] * cv.height], uUnit: u, uBorn: born, uBox: [box.b[0] * u, (box.H - box.b[3]) * u, (box.b[2] - box.b[0]) * u, (box.b[3] - box.b[1]) * u] });
    if (t > 2.2 && !root.classList.contains('hero-said')) root.classList.add('hero-said');
    slow = dt > .027 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && scale > .6) { scale *= .85; slow = 0; }
    wake();
  }
  function wake() { if (ready && begun && !raf && !dead) raf = requestAnimationFrame(draw); }
  function quit() { dead = true; cancelAnimationFrame(raf); root.classList.remove('hero-wait', 'hero-lit', 'hero-on'); root.classList.add('hero-said'); cv && cv.remove(); }
  const pics = [...title.querySelectorAll('.t3 img')], shown = Promise.race([Promise.all(pics.map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 3000))]);
  function begin() {
    begun = true; root.classList.remove('hero-said', 'hero-on'); void title.offsetWidth;
    shown.then(() => { t0 = performance.now(); last = 0; root.classList.add('hero-on'); wake(); });
  }
  root.classList.add('hero-wait');
  const fail = setTimeout(() => { if (!ready) quit(); }, 6000);
  prepare().then(() => { clearTimeout(fail); if (dead) return; ready = true; root.classList.remove('hero-wait'); root.classList.add('hero-lit'); if (begun) t0 = performance.now(); wake(); }, e => { clearTimeout(fail); console.info('hero: still', e.message); quit(); });
  // 맨 앞 층이 걷힐 때 시작한다. 층이 없으면 바로 시작한다.
  addEventListener('front:open', begin);
  if (!root.classList.contains('front-on')) begin();
  host.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = host.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; });
  host.addEventListener('pointerleave', () => { mouse.on = false; });
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) wake(); }).observe(host);
  document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  let timer = 0; const again = () => { clearTimeout(timer); timer = setTimeout(() => { if (!ready || dead) return; try { form(); } catch { quit(); } wake(); }, 120); };
  new ResizeObserver(() => { if (!ready) return; const r = host.getBoundingClientRect(), g = gen.getBoundingClientRect(); if (Math.abs(g.width - box.gw) > .5 || Math.abs(g.left - r.left - box.gl) > .5 || Math.abs(g.top - r.top - box.gt) > .5) again(); }).observe(host);
})();
