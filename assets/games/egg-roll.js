(() => {
  'use strict';
  /* ---------- 접히는 계란: 옆에서 본 얇은 띠 셋(뒤 · 가운데 · 앞)을 따로 계산해 하나의 면으로 잇는다 ----------
     알갱이 사이 거리, 굽힘, 바닥, 겹친 층끼리의 두께와 끈기를 한 번에 푼다(위치 기반 계산).
     손으로 잡은 만큼 말린 덩어리를 넘기고, 놓으면 무게로 떨어진다. 익으면서 굽은 모양이 그대로 굳는다. */
  const N = 64, NP = N + 1, LEN = 1.19, DS = LEN / N, TH = .031, X0 = .045, WALL = 1.292, FOLD = .168;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  function strand(seed) {
    const x = new Float64Array(NP), y = new Float64Array(NP), px = new Float64Array(NP), py = new Float64Array(NP), rb = new Float64Array(NP).fill(2 * DS), stuck = new Uint8Array(NP).fill(1), gx = new Float64Array(NP), gy = new Float64Array(NP), im = new Float64Array(NP);
    for (let i = 0; i < NP; i++) { x[i] = px[i] = X0 + i * DS; y[i] = py[i] = TH / 2; }
    const pa = new Int16Array(6000); const s = { x, y, stuck, th: 0, om: 0, land: 0, c: 0, h: 0, w: 0, P: [0, 0], folds: 0 };
    let qx = null, qy = null;
    // 다음에 넘길 덩어리: 처음에는 왼쪽 끝자락, 그다음부터는 지금까지 말린 전부
    s.pick = () => { s.th = 0; s.om = 0; if (!s.folds) { s.c = Math.round(FOLD / DS); s.h = TH; s.w = FOLD; s.P = [x[s.c], TH * 1.0]; }
      else { let c = s.c; const R = Math.max(...x.subarray(0, s.c + 1)); while (c < N && x[c] < R - DS * .2) c++; s.c = Math.min(N, c); let h = 0, L = 9; for (let i = 0; i <= s.c; i++) { h = Math.max(h, y[i] + TH / 2); L = Math.min(L, x[i]); } s.h = h; s.w = R - L; s.P = [R + h * .22, (h + TH) / 2]; }
      qx = Float64Array.from(x); qy = Float64Array.from(y); };
    s.left = () => N - s.c; // 아직 바닥에 붙어 있는 길이(칸)
    s.step = (dt, drive) => { // drive: 가려는 각도(잡고 있을 때) 또는 null(놓았을 때)
      const sub = 3, h = dt / sub;
      for (let k = 0; k < sub; k++) {
        if (qx) { if (drive !== null) { const e = drive - s.th; s.om += (clamp(e * 26, -11, 11) - s.om) * Math.min(1, h * 22); } else { s.om += -Math.cos(s.th) * 19 * h * (s.th < .02 && s.om <= 0 ? 0 : 1); s.om *= Math.exp(-h * 1.6); }
          s.th += s.om * h; if (s.th < 0) { s.th = 0; s.om = Math.max(0, s.om * -.15); } if (s.th > Math.PI) { s.th = Math.PI; s.om = 0; } }
        for (let i = 0; i < NP; i++) { const vx = (x[i] - px[i]) * .90, vy = (y[i] - py[i]) * .90; px[i] = x[i]; py[i] = y[i]; im[i] = stuck[i] ? .015 : 1; if (!stuck[i]) { x[i] += clamp(vx, -.02, .02); y[i] += clamp(vy, -.02, .02) - 3.4 * h * h; } }
        const co = Math.cos(s.th), si = Math.sin(s.th), flip = s.th > .001, act = flip || s.folds > 0; let np = 0;
        for (let i = 0; i < NP; i++) for (let j = i + 3; j < NP; j++) { const dx = Math.abs(x[j] - x[i]); if (dx > TH * 1.5) { j += Math.max(0, Math.floor((dx - TH * 1.5) / DS) - 1); continue; } if (Math.abs(y[j] - y[i]) < TH * 1.5 && np < 5998) { pa[np++] = i; pa[np++] = j; } }
        for (let it = 0; it < 12; it++) {
          if (act) for (let i = 0; i <= s.c; i++) { const a = qx[i] - s.P[0], b = qy[i] - s.P[1], X = s.P[0] + a * co + b * si, Y = s.P[1] - a * si + b * co; const k0 = !flip ? .22 : s.folds ? .5 : i < 4 ? .75 : .05 * (1 - i / s.c); if (flip && stuck[i] && (Y > TH * .9 || s.folds)) { stuck[i] = 0; im[i] = 1; } x[i] += (X - x[i]) * k0; y[i] += (Y - y[i]) * k0; }
          for (let i = 0; i < N; i++) { const dx = x[i + 1] - x[i], dy = y[i + 1] - y[i], d = Math.hypot(dx, dy) || 1e-6, w = im[i] + im[i + 1], e = (d - DS) / d / w * .98; x[i] += dx * e * im[i]; y[i] += dy * e * im[i]; x[i + 1] -= dx * e * im[i + 1]; y[i + 1] -= dy * e * im[i + 1]; }
          for (let i = 1; i < N; i++) { const dx = x[i + 1] - x[i - 1], dy = y[i + 1] - y[i - 1], d = Math.hypot(dx, dy) || 1e-6; if (d >= rb[i]) continue; const w = im[i - 1] + im[i + 1] + 2 * im[i], e = (rb[i] - d) * .16 / d / w, ox = dx * e, oy = dy * e; x[i - 1] -= ox * im[i - 1]; y[i - 1] -= oy * im[i - 1]; x[i + 1] += ox * im[i + 1]; y[i + 1] += oy * im[i + 1]; }
          if (it % 2) for (let n = 0; n < np; n += 2) { const i = pa[n], j = pa[n + 1], dx = x[j] - x[i], dy = y[j] - y[i], q = dx * dx + dy * dy, m = TH * .97; if (q >= m * m) continue; const d = Math.sqrt(q) || 1e-6, w = im[i] + im[j], e = (m - d) / d / w * .8; let ox = dx * e, oy = dy * e; x[i] -= ox * im[i]; y[i] -= oy * im[i]; x[j] += ox * im[j]; y[j] += oy * im[j];
            const nx = dx / d, ny = dy / d, rx = x[j] - px[j] - x[i] + px[i], ry = y[j] - py[j] - y[i] + py[i], t = (rx * -ny + ry * nx) * .55 / w; x[i] += -ny * t * im[i]; y[i] += nx * t * im[i]; x[j] -= -ny * t * im[j]; y[j] -= nx * t * im[j]; }
          for (let i = 0; i < NP; i++) { if (y[i] < TH / 2) { y[i] = TH / 2; x[i] += (px[i] - x[i]) * .7; } if (x[i] > WALL - TH / 2 + y[i] * .1) x[i] = WALL - TH / 2 + y[i] * .1; }
        }
        for (let i = 0; i < NP; i++) if (stuck[i]) { const a = Math.min(N, i + 1), b = Math.max(0, i - 1), pull = Math.max(!stuck[b] ? y[b] - y[i] : 0, !stuck[a] ? y[a] - y[i] : 0); if (pull > DS * .42) stuck[i] = 0; else { x[i] = px[i]; y[i] = TH / 2; } }
      }
      for (let i = 1; i < N; i++) { const d = Math.hypot(x[i + 1] - x[i - 1], y[i + 1] - y[i - 1]); rb[i] += (Math.min(2 * DS, Math.max(d, DS * .9)) - rb[i]) * Math.min(1, dt * (d < rb[i] ? .8 : .2)); }
    };
    s.done = () => s.th >= Math.PI - .02; s.next = () => { s.folds++; s.pick(); };
    s.pick(); return s;
  }

  /* ---------- 그리기: 팬 사진을 찍은 카메라 그대로 ---------- */
  const CAMF = {"f":1358.56818,"C":[0.69194,2.15011,-1.20222],"R":[[1.0,0.0,-0.00175],[0.00165,0.33607,0.94184],[0.00059,-0.94184,0.33607]]}, F = CAMF.f, C = CAMF.C, R = CAMF.R, BOX = [40, 90, 1160, 700], RIM = 671, ZB = -.050, ZF = -.735, NV = 58, MN = N * 2, MP = MN + 1, WD = .685, RC = .105; // BOX: 팬 사진 속에서 이 그림판이 덮는 자리 · RIM: 팬 앞 테두리
  const proj = (x, y, z) => { const a = x - C[0], b = y - C[1], c = z - C[2], w = R[2][0] * a + R[2][1] * b + R[2][2] * c; return [616 + F * (R[0][0] * a + R[0][1] * b + R[0][2] * c) / w, 568 - F * (R[1][0] * a + R[1][1] * b + R[1][2] * c) / w]; };
  const HD = 'precision highp float;';
  const PJ = `uniform vec3 C;uniform mat3 R;uniform float F;uniform vec4 B;vec4 pj(vec3 p){vec3 d=R*(p-C);return vec4(((616.-B.x)*d.z+F*d.x)/B.z*2.-d.z,d.z-((568.-B.y)*d.z-F*d.y)/B.w*2.,(d.z-1.)/2.6*d.z*.9,d.z);}`;
  const VS = `${HD}attribute vec3 p,n;attribute vec4 t;attribute vec2 a;varying vec3 vn,vp;varying vec4 vt;varying vec2 va;${PJ}void main(){vn=n;vp=p;vt=t;va=a;gl_Position=pj(p);}`;
  const FS = `#extension GL_OES_standard_derivatives:enable
${HD}varying vec3 vn,vp;varying vec4 vt;varying vec2 va;uniform sampler2D L,E;uniform vec3 C;uniform vec4 B;uniform float H,cook,fade;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){float py=B.y+(1.-gl_FragCoord.y/H)*B.w,rim=smoothstep(${RIM + 1}.,${RIM - 1}.,py);if(rim<=0.)discard;
 float up=step(.5,va.y),mid=1.-abs(va.y*2.-1.);vec3 n=normalize(vn),v=normalize(C-vp);vec2 q=vt.zw;
 vec4 l=texture2D(L,vt.xy);vec3 top=texture2D(E,vec2(q.x,q.y*.5)).rgb,bot=texture2D(E,vec2(q.x,.5+q.y*.5)).rgb;l.rgb=l.a>.05?l.rgb/l.a:top;
 top=mix(l.rgb*vec3(1.03,1.03,1.),top,mix(.10,.24,cook)+.76*(1.-smoothstep(.55,.95,l.a)));
 vec3 al=mix(bot*vec3(1.02,1.,.94),top,up);float side=smoothstep(.02,.6,mid);al*=mix(1.,.93,up);al=mix(al,vec3(.98,.83,.42)*(.86+.24*n2(q*vec2(190.,60.)))*(.93+.12*n2(q*40.)),side);
 float ed=min(min(q.x,1.-q.x)*1.19,min(q.y,1.-q.y)*.685),en=n2(q*vec2(1.19,.685)*46.)*.6+n2(q*vec2(1.19,.685)*110.)*.4,cr=smoothstep(.040,.002,ed+(en-.5)*.026)*(1.-side*.4);al=mix(al,al*vec3(1.03,.80,.44)+vec3(.02,.008,0.),cr*mix(.42,.78,cook));al*=1.-.22*cr*smoothstep(.62,.80,n2(q*vec2(1.19,.685)*170.));
 float lm=dot(al,vec3(.35,.5,.15));vec3 sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(lm)*r1+dFdy(lm)*r2);n=normalize(abs(dt)*n-.0042*g*(1.-side)+1e-9);
 vec3 k=normalize(vec3(-.42,.86,.30));float nl=clamp((dot(n,k)+.38)/1.24,0.,1.),sky=n.y*.5+.5;float ao=va.x;
 vec3 li=vec3(.40,.385,.40)*(.35+.65*sky)*mix(.35,1.,ao)+vec3(.70,.655,.585)*nl*mix(.22,1.,ao)+vec3(.16,.09,.03)*(1.-sky)*ao;
 vec3 c=al*li*1.06+al*al*vec3(.20,.11,.02)*(1.-ao*.6)*.8;
 vec3 h=normalize(k+v);float wet=mix(.55,1.,up)*(1.-side*.7);c+=vec3(1.,.95,.86)*(pow(max(dot(n,h),0.),70.)*.34+pow(max(dot(n,h),0.),14.)*.07)*wet*ao;
 float f=pow(1.-max(dot(n,v),0.),4.);c+=vec3(.55,.42,.30)*f*.16*ao;c=1.-exp(-c*1.40);float gy=dot(c,vec3(.33,.52,.15));c=mix(vec3(gy),c,1.22);c=mix(c,c*c*(3.-2.*c),.35);c=clamp(c*vec3(1.03,.985,.90),0.,1.);
 float al_=rim*fade;gl_FragColor=vec4(c*al_,al_);}`;
  const SV = `${HD}attribute vec4 p;varying float k;varying float y;${PJ}void main(){k=p.w;gl_Position=pj(p.xyz);}`;
  const SF = `${HD}varying float k;uniform vec4 B;uniform float H,fade;void main(){float py=B.y+(1.-gl_FragCoord.y/H)*B.w;gl_FragColor=vec4(vec3(.03,.012,.0)*k,k)*smoothstep(${RIM + 1}.,${RIM - 1}.,py)*fade;}`;
  const wob = (u, s) => Math.sin(u * 9.1 + s) * .45 + Math.sin(u * 23.7 + s * 2.3) * .30 + Math.sin(u * 51.3 + s * 4.1) * .16 + Math.sin(u * 97 + s * 7.7) * .09;

  function create(liquid, tex, crop) { // liquid: 계란물 그림, crop: 그 그림이 팬 사진에서 놓인 자리 [x, y, w, h]
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl || !gl.getExtension('OES_standard_derivatives')) return null;
    let lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    const prog = (v, f, at) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return (o) => { gl.useProgram(p); for (const k in o) { const l = gl.getUniformLocation(p, k), x = o[k]; if (!l) continue; if (k === 'L' || k === 'E') gl.uniform1i(l, x); else if (k === 'R') gl.uniformMatrix3fv(l, false, x); else if (typeof x === 'number') gl.uniform1f(l, x); else gl['uniform' + x.length + 'fv'](l, x); } }; };
    const sheet = prog(VS, FS, ['p', 'n', 't', 'a']), shade = prog(SV, SF, ['p']);
    const load = (u, im) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, u === 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, u ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); if (u) gl.generateMipmap(gl.TEXTURE_2D); }; load(0, liquid); load(1, tex);
    const G = [0, 1, 2].map(strand), com = { C, F, B: BOX, R: [R[0][0], R[1][0], R[2][0], R[0][1], R[1][1], R[2][1], R[0][2], R[1][2], R[2][2]] };
    // 그물: 윗면 · 밑면 · 네 둘레의 두께
    const nv = MP * NV, V = new Float32Array((nv * 2 + (MP + NV) * 4) * 12), ix = []; for (const o of [0, nv]) for (let j = 0; j < NV - 1; j++) for (let i = 0; i < MN; i++) { const a = o + j * MP + i; ix.push(a, a + 1, a + MP, a + 1, a + MP + 1, a + MP); }
    const rims = []; let e = nv * 2; const strip = l => { l.forEach((q, k) => { rims.push([q, e], [q + nv, e + 1]); if (k) ix.push(e - 2, e - 1, e, e - 1, e + 1, e); e += 2; }); }; strip([...Array(MP).keys()]); strip([...Array(MP).keys()].map(i => (NV - 1) * MP + i)); strip([...Array(NV).keys()].map(j => j * MP)); strip([...Array(NV).keys()].map(j => j * MP + MN));
    const vb = gl.createBuffer(), ib = gl.createBuffer(), sb = gl.createBuffer(), si = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const SX = 96, SZ = 14, SVx = new Float32Array(SX * SZ * 4), sx = []; for (let j = 0; j < SZ - 1; j++) for (let i = 0; i < SX - 1; i++) { const a = j * SX + i; sx.push(a, a + 1, a + SX, a + 1, a + SX + 1, a + SX); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, si); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(sx), gl.STATIC_DRAW);
    const cx = new Float32Array(nv), cy = new Float32Array(nv), cz = new Float32Array(nv), at = new Float32Array(3 * NP), ab = new Float32Array(3 * NP), nx = new Float32Array(3 * NP), ny = new Float32Array(3 * NP), fine = () => [0, 1, 2].map(() => new Float32Array(MP)), QX = fine(), QY = fine(), QA = fine(), QB = fine(), QN = fine(), QM = fine();
    // 계산한 65점 사이를 부드러운 곡선으로 채워 129점으로 그린다
    const dense = (o, s, k = 0, cr = true) => { for (let i = 0; i < NP; i++) { o[i * 2] = s[k + i]; if (i < N) { const a = s[k + Math.max(0, i - 1)], b = s[k + i], c = s[k + i + 1], d = s[k + Math.min(N, i + 2)]; o[i * 2 + 1] = cr ? (9 * (b + c) - a - d) / 16 : (b + c) / 2; } } };
    const me = { cv, folds: 0, th: 0, done: false, get lost() { return lost; }, box: BOX, landed: 0, edge: [0, 0] }; let acc = 0;
    // t: 넘기려는 정도 0..1(잡고 있을 때) 또는 null · lead: 앞쪽을 먼저 들면 +, 뒤쪽을 먼저 들면 −
    me.step = (dt, t, lead = 0) => { if (me.done) { t = null; } acc = Math.min(acc + dt, .05); while (acc >= 1 / 60) { acc -= 1 / 60; G.forEach((s, j) => s.step(1 / 60, me.done ? Math.PI : t === null ? null : clamp(t * Math.PI * 1.02 + lead * .55 * (j - 1) * Math.sin(Math.min(1, t) * Math.PI), 0, Math.PI)));
        if (!me.done && G.every(s => s.done())) { me.folds++; me.landed++; const r = G[1], right = Math.max(...r.x.subarray(0, r.c + 1)); if (r.left() < 13 || right > 1.225) me.done = true; else G.forEach(s => s.next()); if (!me.done && t !== null) { acc = 0; me.fresh = true; break; } } }
      me.th = G[1].th; const s = G[1]; let L = 9, k = 0; for (let i = 0; i <= s.c; i++) if (s.x[i] - s.y[i] * .2 < L) { L = s.x[i] - s.y[i] * .2; k = i; } me.edge = proj(s.x[k], s.y[k], mix(ZB, ZF, .66)); me.w = s.w; };
    me.auto = () => .0;
    me.reach = () => 1.25 * (G[1].folds ? G[1].w : FOLD) * 580; // 한 번 넘기는 데 끌 거리(팬 사진의 점)
    function build() {
      for (let j = 0; j < 3; j++) { const s = G[j], X = s.x, Y = s.y; for (let i = 0; i < NP; i++) { const a = Math.max(0, i - 1), b = Math.min(N, i + 1), tx = X[b] - X[a], ty = Y[b] - Y[a], l = Math.hypot(tx, ty) || 1; nx[j * NP + i] = -ty / l; ny[j * NP + i] = tx / l; }
        for (let i = 0; i < NP; i++) { const NX = nx[j * NP + i], NY = ny[j * NP + i]; let u = 1, d = clamp(.45 + (Y[i] - TH / 2) * 5, .45, 1); if (NY < 0) { const m = u; u = d; d = m; } for (let k = 0; k < NP; k++) { if (k > i - 4 && k < i + 4) continue; const dx = X[k] - X[i], dy = Y[k] - Y[i]; if (dx > .16 || dx < -.16) continue; const h = dx * NX + dy * NY, t = Math.abs(-dx * NY + dy * NX), o = 1 - (1 - ss(.02, .22, Math.abs(h))) * ss(.075, .0, t); if (h > 0) u = Math.min(u, o); else d = Math.min(d, o); } at[j * NP + i] = u; ab[j * NP + i] = d; } }
      for (let j = 0; j < 3; j++) { dense(QX[j], G[j].x); dense(QY[j], G[j].y); dense(QA[j], at, j * NP, false); dense(QB[j], ab, j * NP, false); dense(QN[j], nx, j * NP, false); dense(QM[j], ny, j * NP, false); }
      const Lq = v => [2 * (v - .5) * (v - 1), 4 * v * (1 - v), 2 * v * (v - .5)], du = DS / 2;
      for (let r = 0; r < NV; r++) { const v = r / (NV - 1), q = Lq(v), b0 = Math.min(v, 1 - v) * WD, sz = v < .5 ? 1 : -1, fz = 1 - ss(0, .11, b0); for (let i = 0; i < MP; i++) { const o = r * MP + i, u = i / MN, a0 = Math.min(i, MN - i) * du, sx_ = i < N ? 1 : -1; let X = 0, Y = 0; for (let j = 0; j < 3; j++) { X += QX[j][i] * q[j]; Y += QY[j][i] * q[j]; }
          // 모서리: 네모 귀퉁이를 원의 네 귀퉁이로 옮긴다. 거기에 부친 자국처럼 들쭉날쭉한 결을 조금 얹는다
          let sa = 0, sb = 0; if (a0 < RC && b0 < RC) { const s = 1 - a0 / RC, w = 1 - b0 / RC; sa = RC * (s - s * Math.sqrt(1 - w * w / 2)); sb = RC * (w - w * Math.sqrt(1 - s * s / 2)); }
          const fx = 1 - ss(0, .11, a0); if (fx) sa += (wob(v * 1.5, sx_ > 0 ? 1.7 : 5.2) * .0105 + .006) * fx; if (fz) sb += (wob(u * 2.3, sz > 0 ? .3 : 3.9) * .0095 + .005) * fz;
          if (sa) { const k0 = Math.max(0, i - 1), k1 = Math.min(MN, i + 1); let tx = 0, ty = 0; for (let j = 0; j < 3; j++) { tx += (QX[j][k1] - QX[j][k0]) * q[j]; ty += (QY[j][k1] - QY[j][k0]) * q[j]; } const l = Math.hypot(tx, ty) || 1; X += tx / l * sa * sx_; Y += ty / l * sa * sx_; }
          cx[o] = X; cy[o] = Math.max(Y, TH * .3); cz[o] = mix(ZB, ZF, v) - sb * sz; } }
      for (let r = 0; r < NV; r++) { const v = r / (NV - 1), q = Lq(v), b0 = Math.min(v, 1 - v) * WD; for (let i = 0; i < MP; i++) { const o = r * MP + i, a = r * MP + Math.max(0, i - 3), b = r * MP + Math.min(MN, i + 3), c = Math.max(0, r - 1) * MP + i, d = Math.min(NV - 1, r + 1) * MP + i;
        const ux = cx[b] - cx[a], uy = cy[b] - cy[a], uz = cz[b] - cz[a], vx = cx[d] - cx[c], vy = cy[d] - cy[c], vz = cz[d] - cz[c]; let X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; const l = -(Math.hypot(X, Y, Z) || 1); X /= l; Y /= l; Z /= l; if (X * QN[1][i] + Y * QM[1][i] < 0) { X = -X; Y = -Y; Z = -Z; }
        const e0 = Math.min(Math.min(i, MN - i) * du, b0), tk = TH * .5 * mix(.30, 1, ss(0, .055, e0)) * (1 + .10 * wob(i / MN * 2.1 + v * 3.3, 2.2)), A = QA[0][i] * q[0] + QA[1][i] * q[1] + QA[2][i] * q[2], D = QB[0][i] * q[0] + QB[1][i] * q[1] + QB[2][i] * q[2];
        for (const [k, g, w] of [[o, 1, A], [o + nv, -1, D]]) { const p = k * 12; V[p] = cx[o] + X * tk * g; V[p + 1] = Math.max(.001, cy[o] + Y * tk * g); V[p + 2] = cz[o] + Z * tk * g; V[p + 3] = X * g; V[p + 4] = Y * g; V[p + 5] = Z * g; if (!me.uv) { const s = proj(X0 + i * du, TH, cz[o]); V[p + 6] = clamp((s[0] - crop[0]) / crop[2], .002, .998); V[p + 7] = clamp((s[1] - crop[1]) / crop[3], .002, .998); V[p + 8] = clamp(i / MN, .004, .996); V[p + 9] = clamp(v, .008, .992); } V[p + 10] = clamp(w); V[p + 11] = g > 0 ? 1 : 0; } } }
      me.uv = 1; for (let k = 0; k < rims.length; k++) { const [a, b] = rims[k], s = a * 12, p = b * 12; for (let i = 0; i < 12; i++) V[p + i] = V[s + i]; const id = a % nv, r = id / MP | 0, first = k < MP * 2, second = k < MP * 4; let X = 0, Y = 0, Z = 0; if (first) Z = 1; else if (second) Z = -1; else { const z = k < MP * 4 + NV * 2 ? 0 : 1, a0 = r * MP + (z ? MN - 1 : 1), b0 = r * MP + (z ? MN : 0); X = cx[b0] - cx[a0]; Y = cy[b0] - cy[a0]; const l = Math.hypot(X, Y) || 1; X /= l; Y /= l; } V[p + 3] = X * .8 + V[s + 3] * .4; V[p + 4] = Y * .8 + V[s + 4] * .4; V[p + 5] = Z * .8 + V[s + 5] * .4; V[p + 11] = a >= nv ? .30 : .70; }
      // 팬 바닥에 지는 그림자
      for (let j = 0; j < SZ; j++) { const w = j / (SZ - 1), z = mix(ZB + .07, ZF - .05, w), v = clamp((z - ZB) / (ZF - ZB)), q = Lq(v), edge = ss(0, 1, clamp((ZB + .07 - z) / .10)); for (let i = 0; i < SX; i++) { const X = -.02 + i / (SX - 1) * 1.36; let s = 0; for (let g = 0; g < 3; g++) { if (q[g] === 0) continue; let m = 0; const S = G[g]; for (let k = 0; k < NP; k += 1) { const y = S.y[k], dx = Math.abs(S.x[k] - X), r = .022 + y * .42, a = 1 - ss(r * .25, r * 1.25, dx); if (a <= 0) continue; m = Math.max(m, a * (.30 + .62 * Math.exp(-(y - TH / 2) * 5.5))); } s += m * q[g]; } const p = (j * SX + i) * 4; SVx[p] = X; SVx[p + 1] = .0015; SVx[p + 2] = z; SVx[p + 3] = clamp(s) * edge * .86; } }
    }
    me.draw = (scale, cook, fade) => { // scale: 팬 사진 한 점이 화면에서 몇 점인가
      if (lost) return; const w = Math.min(2200, Math.round(BOX[2] * scale)), h = Math.round(w * BOX[3] / BOX[2]); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } build();
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); shade({ ...com, H: h, fade }); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, SVx, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, si); gl.drawElements(gl.TRIANGLES, sx.length, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); sheet({ ...com, H: h, fade, cook, L: 0, E: 1 }); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); [[3, 0], [3, 3], [4, 6], [2, 10]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o * 4); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
    me.strands = G; me.proj = proj; return me;
  }
  window.EggRoll = { create, local: location.protocol === 'file:' ? new Promise(r => { const s = document.createElement('script'); s.src = 'assets/games/lunch/egg-local.js'; s.onload = () => r(window.EGG_LOCAL); s.onerror = () => r({}); document.head.append(s); }) : Promise.resolve({}) };
})();
