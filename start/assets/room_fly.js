(root => {
  'use strict';
  const W = 2720, H = 1530, VP = [1356, 672], T0 = 1.12, DIR = 'assets/nb3/fly/', LAY = 'assets/nb3/layers_v3/';
  const WIN = [790 / 3840, 130 / 2160, 2020 / 3840, 1136 / 2160];                      // 또렷한 창문 그림이 놓이는 자리(방 그림 0..1)
  const PANE = [[1039.3, 302.4, 1352.2, 743.1], [1373.6, 297.8, 1686.7, 743.1]];       // 유리 두 장(2720 기준)
  const LATCH = [1342, 519, 1353.4, 556];
  const TOWER = [1512.3, 589.2, .4896], HTW = [1479, 716], HILL = [2336, 1752];        // 창밖 남산타워 밑동의 자리와 배율 / 동네 그림에서의 밑동
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const local = location.protocol === 'file:';

  const HEAD = 'precision highp float;';
  // uMap: 방 그림 0..1을 화면 -1..1로 옮기는 배율과 소실점 · uVP: 소실점의 화면 자리 · uCam: 옆으로 옮긴 만큼(xy)과 벽 쪽으로 나간 거리(z)
  const VS = HEAD + `attribute vec3 a;uniform vec4 uCam,uMap;uniform vec2 uVP;varying vec2 v;
    void main(){v=a.xy;float w=1.-uCam.z*a.z;vec2 d=(a.xy-uMap.zw)*uMap.xy-uCam.xy*a.z;gl_Position=vec4(d+uVP*w,w*1.0305-.0609,w);}`;
  const FS_ROOM = HEAD + `varying vec2 v;uniform sampler2D uTex,uWin,uClear;uniform vec4 uWR,uP0,uP1,uL;uniform float uSharp,uOpen,uLit;uniform vec3 uStar;uniform vec2 uRes;
    float box(vec2 p,vec4 r){vec2 e=vec2(.00045,.0008);vec2 a=smoothstep(r.xy-e,r.xy+e,p)*(1.-smoothstep(r.zw-e,r.zw+e,p));return a.x*a.y;}
    void main(){vec3 c=mix(texture2D(uTex,v).rgb,texture2D(uClear,v).rgb,uSharp);vec2 w=(v-uWR.xy)/uWR.zw;vec2 g=min(w,1.-w);float m=smoothstep(.0,.055,g.x)*smoothstep(.0,.06,g.y)*uSharp;
    if(m>0.)c=mix(c,texture2D(uWin,w).rgb,m);
    vec3 k=texture2D(uWin,w).rgb;float pane=box(v,uP0)*(1.-box(v,uL)*(1.-smoothstep(.17,.30,k.b)))+box(v,uP1);
    vec2 f=(gl_FragCoord.xy-uStar.xy)/uRes.y;float l=uStar.z/(1.+dot(f,f)*13.);
    c+=(c*1.25+.012)*vec3(1.,.84,.62)*l*(1.-pane);c*=uLit;
    float al=1.-pane*uOpen;gl_FragColor=vec4(c*al,al);}`;
  // 창틀의 두께: 유리 둘레의 옆면. 바깥으로 갈수록 하늘빛을 받는다
  const VS_SIDE = VS.replace('v=a.xy;', 'v=vec2((1.-a.z)/.017,0.);');
  const FS_SIDE = HEAD + 'varying vec2 v;uniform vec4 uTone;uniform float uOpen;void main(){float d=v.x;float g=.55+.35*d+.55*smoothstep(.80,.96,d)-.40*(smoothstep(.40,.44,d)-smoothstep(.50,.54,d));gl_FragColor=vec4(uTone.rgb*g,1.)*uOpen;}';
  const FS_CARD = HEAD + `varying vec2 v;uniform sampler2D uTex;uniform vec4 uR;uniform vec3 uStar;uniform vec2 uRes;uniform float uA;
    void main(){vec2 u=(v-uR.xy)/uR.zw;vec4 c=texture2D(uTex,u);vec2 f=(gl_FragCoord.xy-uStar.xy)/uRes.y;float l=uStar.z/(1.+dot(f,f)*13.);
    c.rgb+=c.rgb*vec3(1.,.84,.62)*l*1.1;gl_FragColor=c*uA;}`;
  // 동네: 가까운 지붕일수록 빨리 작아진다. 끝에서는 창밖 풍경처럼 초점이 풀린다
  const VS_HILL = HEAD + `attribute vec3 a;uniform vec4 uRect;uniform vec4 uNear;uniform vec2 uRes;varying vec2 v;
    void main(){v=a.xy;float s=uNear.z*smoothstep(.50,1.05,a.y);float k=(1.-uNear.x*s)/(1.-uNear.y*s);vec2 h=vec2(.633,.44);
    vec2 p=uRect.xy+(h+(a.xy-h)*k)*uRect.zw;gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
  const FS_HILL = HEAD + `varying vec2 v;uniform sampler2D uTex;uniform float uBlur;uniform vec3 uGrade;
    vec2 fold(vec2 p){return 1.-abs(1.-abs(p));}
    void main(){vec3 c=texture2D(uTex,fold(v)).rgb;if(uBlur>0.){vec3 s=c;float n=1.;for(int i=0;i<12;i++){float f=float(i)+.5,r=sqrt(f/12.),t=f*2.39996;vec2 o=vec2(cos(t),sin(t)*1.3333)*r*uBlur;vec3 e=texture2D(uTex,fold(v+o)).rgb;float w=1.+3.*max(e.r,max(e.g,e.b));s+=e*w;n+=w;}c=s/n;}
    gl_FragColor=vec4(mix(c,c*uGrade+vec3(.02,.05,.10)*(1.-v.y)*(1.-c),step(1.0001,uGrade.b)*1.),1.);}`;
  // 돌아온 별과 꼬리
  const VS_DOT = HEAD + 'attribute vec4 a;uniform vec2 uRes;varying float k;void main(){k=a.w;gl_Position=vec4(a.xy/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=a.z;}';
  const FS_DOT = HEAD + `varying float k;uniform float uHead;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float e=(1.-r)*(1.-r);
    vec3 c=vec3(1.,.80,.52)*exp(-r*r*9.)*.55+vec3(1.,.96,.88)*exp(-r*r*(uHead>.5?150.:34.))*1.2;
    if(uHead>.5){vec2 a=abs(p);c+=vec3(1.,.90,.72)*(exp(-a.y*70.-a.x*3.6)+exp(-a.x*70.-a.y*5.))*.9;}
    gl_FragColor=vec4(c*e*k,0.);}`;
  // 별자리가 별에서부터 켜지도록 그 자리부터 걷어 낸다
  const VS_FULL = HEAD + 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS_HOLE = HEAD + 'uniform vec3 uHole;uniform vec2 uRes;void main(){float d=length(gl_FragCoord.xy-uHole.xy)/uRes.y;gl_FragColor=vec4(smoothstep(uHole.z-.26,uHole.z,d));}';

  const pic = u => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(Error('image')); i.src = u; });
  const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });

  async function create(stage, man) {
    const small = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1500, sfx = small ? '-m' : '';
    if (local) { if (!root.FLY_LOCAL) await script(DIR + 'local.js'); if (!root.ROOM_LOCAL) await script('assets/local_depth.js'); }
    const fly = n => local ? root.FLY_LOCAL[n] : DIR + n + sfx + '.webp', lay = f => local ? root.ROOM_LOCAL[f] : LAY + f;
    const order = man.order, jobs = { hill: fly('hill'), room: fly('room'), win: fly('win'), sharp: fly('sharp'), depth: lay(man.room.depth) };
    for (const k of order) { jobs['c_' + k] = lay(man.cards[k].file); if (man.cards[k].depth) jobs['d_' + k] = lay(man.cards[k].depth); }
    const names = Object.keys(jobs), im = {}; (await Promise.all(names.map(n => pic(jobs[n])))).forEach((x, i) => { im[names[i]] = x; });
    // 그림은 뒤에서 미리 풀어 두고 한 장씩 나눠 올린다(스크롤이 멈추지 않게)
    const D3 = root.RoomDepth || {}, breath = D3.rest || (() => new Promise(r => setTimeout(r, 0))), cut = D3.bitmap || ((b, o) => createImageBitmap(b, o)), shot = {};
    if (root.createImageBitmap) await Promise.all(names.filter(n => !/^(depth|d_)/.test(n)).map(async n => { try { shot[n] = await cut(await fetch(jobs[n], { cache: 'force-cache' }).then(r => { if (!r.ok) throw 0; return r.blob(); }), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); } catch { /* 예전 방식으로 올린다 */ } }));

    const cv = document.createElement('canvas'); cv.id = 'fly'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!root.FLY_KEEP }); if (!gl) throw Error('webgl');
    let lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.style.display = 'none'; });
    const prog = (vs, fs) => {
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u };
    };
    const P = { hill: prog(VS_HILL, FS_HILL), room: prog(VS, FS_ROOM), side: prog(VS_SIDE, FS_SIDE), card: prog(VS, FS_CARD), dot: prog(VS_DOT, FS_DOT), hole: prog(VS_FULL, FS_HOLE) };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.enableVertexAttribArray(0);
    const tex = {}; for (const n of names) if (!/^(depth|d_)/.test(n)) {
      const t = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shot[n] || im[n]); shot[n]?.close?.();
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      await breath();
    }
    const pixels = i => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height); return (u, v) => { const X = clamp(u) * (d.width - 1), Y = clamp(v) * (d.height - 1), a = X | 0, b = Y | 0, e = Math.min(a + 1, d.width - 1), f = Math.min(b + 1, d.height - 1), p = X - a, q = Y - b, g = (x, y) => d.data[(y * d.width + x) * 4]; return ((g(a, b) * (1 - p) + g(e, b) * p) * (1 - q) + (g(a, f) * (1 - p) + g(e, f) * p) * q) / 255; }; };
    // 그물망: x·y는 그림 0..1, z는 깊이 s
    const line = (n, at = []) => [...Array(n + 1).keys()].map(i => i / n).filter(x => !at.some(a => Math.abs(a - x) < .35 / n)).concat(at).sort((a, b) => a - b);
    function grid(gx, gy, r, s) {
      const X = Array.isArray(gx) ? gx : line(gx), Y = Array.isArray(gy) ? gy : line(gy), nx = X.length - 1, ny = Y.length - 1;
      const v = new Float32Array((nx + 1) * (ny + 1) * 3), ix = new Uint16Array(nx * ny * 6); let o = 0;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = X[i], y = Y[j]; v[o++] = r[0] + x * r[2]; v[o++] = r[1] + y * r[3]; v[o++] = s(x, y); }
      o = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix[o++] = a; ix[o++] = a + 1; ix[o++] = a + nx + 1; ix[o++] = a + 1; ix[o++] = a + nx + 2; ix[o++] = a + nx + 1; }
      const b = gl.createBuffer(), e = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); return { b, e, n: ix.length };
    }
    const put = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
    const [S0, S1] = man.sRange, dep = pixels(im.depth);
    // 깊이 지도는 앞면만 상자로 그려 두었다. 찬장 · 냉장고의 옆면과 싱크대 윗면은 그림 속 모서리에 맞춰 비스듬히 잇는다
    const KX = [861, 907, 967, 992, 1732, 1759].map(x => x / W), KY = [230, 590, 592, 598, 616, 626, 838, 860].map(y => y / H);
    const sRoom = (x, y) => {
      const X = x * W, Y = y * H, base = mix(S0, S1, dep(x, y)); let s = base;
      if (X > 640 && X < 1000 && Y > 236 && Y < 591 + clamp((X - 967) / 25) * 6) s = X <= 967.5 ? base : mix(mix(S0, S1, dep(940 / W, .3)), 1, clamp((X - 967) / 25));
      if (X > 1720 && X < 2060 && Y > 236 && Y < 541) s = X >= 1758.5 ? mix(S0, S1, dep(1800 / W, .3)) : mix(1, mix(S0, S1, dep(1800 / W, .3)), clamp((X - 1732) / 27));
      const c = mix(S0, S1, dep(1300 / W, 900 / H));
      if (X > 906 && X < 2070 && Y > 830 && Y < 862) s = mix(1, c, clamp((Y - 838) / 22));
      if (X > 860 && X < 925 && Y > 614 && Y < 1000) { const f = mix(S0, S1, dep(800 / W, .5)), k = clamp((X - 861) / 46), b = mix(f, 1.02, k); s = Y < 838 ? (X > 907.5 ? 1 : b) : mix(b, Math.max(b, c), clamp((Y - 838) / 22)); }
      return s;
    };
    const M = { room: grid(line(300, KX), line(168, KY), [0, 0, 1, 1], sRoom), hill: grid(30, 48, [-.35, 0, 1.7, 1.3], () => 0) }, cards = order.map(k => {
      const c = man.cards[k], r = [c.rect[0] / W, c.rect[1] / H, c.rect[2] / W, c.rect[3] / H], d = c.depth && pixels(im['d_' + k]);
      return { k, r, s: c.s, m: d ? grid(40, 30, r, (x, y) => mix(c.dRange[0], c.dRange[1], d(x, y))) : grid(1, 1, r, () => c.s) };
    });
    // 창틀 옆면 여덟 장
    const OUT = .983, sides = []; for (const p of PANE) { const [x0, y0, x1, y1] = [p[0] / W, p[1] / H, p[2] / W, p[3] / H]; for (const [a, b, t] of [[[x0, y0], [x0, y1], .82], [[x1, y0], [x1, y1], .82], [[x0, y0], [x1, y0], .5], [[x0, y1], [x1, y1], 1.25]]) { const v = new Float32Array([...a, 1, ...b, 1, ...a, OUT, ...b, OUT]), bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); sides.push({ bf, t }); } }
    const full = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const dots = gl.createBuffer(), TR = 110, dv = new Float32Array((TR + 1) * 4);
    const bind = (u, t, l) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, u); };

    let vw = 0, vh = 0, dpr = 1, q = 1, seen = 0, slow = 0;
    // 화면을 못 따라가면 이 장면만 해상도를 낮춘다(두 번까지)
    function pace() { const t = performance.now(), d = t - seen; seen = t; if (d > 250 || document.hidden) return; slow = d > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 5 && q > .6) { q *= .75; slow = 0; } }
    function fit() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5, 2560 / w) * q; if (w === vw && h === vh && d === dpr) return; vw = w; vh = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    // 쉴 때 방 그림이 화면에 놓이는 자리(room_end.js와 같은 계산)
    function place() { const r = stage.getBoundingClientRect(), o = stage.dataset.depth === 'webgl' || stage.dataset.depth === 'loading' ? man.overscan : 1; return { x: r.left + r.width * (.5 - .5 * o), y: r.top + r.height * (.5 - .5 * o), w: r.width * o, h: r.height * o }; }
    const Tof = u => T0 * (1 - ss(0, 1, Math.pow(clamp(u), .92)));
    // 카메라: 왼쪽 유리의 한가운데보다 가운데 창살과 아래 틀 쪽에 붙어 지난다(인트로와 같은 길)
    const pass = [mix(PANE[0][0], PANE[0][2], .60), mix(PANE[0][1], PANE[0][3], .56)];
    function pose(u, R, rect) {
      const T = Tof(u), S = R.w / W, c = ss(.10, .80, T), vp = [R.x + VP[0] * S, R.y + VP[1] * S], C = [(pass[0] - VP[0]) * S * c, (pass[1] - VP[1]) * S * c], o = [mix(vp[0], vw * .5, c), mix(vp[1], vh * .47, c)];
      const E = 1 - T / T0, z = rect[2] / (TOWER[2] * HILL[0] * S), q = Math.pow(E, 1.7), w = rect[2] * Math.pow(z, -q), tx0 = rect[0] + HTW[0] / HILL[0] * rect[2], ty0 = rect[1] + HTW[1] / HILL[1] * rect[2] * HILL[1] / HILL[0];
      const k = ss(.42, .78, u), W1 = 1 - T, gx = W1 > .05 ? o[0] + ((TOWER[0] - VP[0]) * S - C[0]) / W1 : 0, gy = W1 > .05 ? o[1] + ((TOWER[1] - VP[1]) * S - C[1]) / W1 : 0, g = ss(0, 1, E);
      const tx = mix(mix(tx0, R.x + TOWER[0] * S, g), gx, k), ty = mix(mix(ty0, R.y + TOWER[1] * S, g), gy, k), ww = k > 0 ? Math.exp(mix(Math.log(w), Math.log(TOWER[2] * HILL[0] * S / W1), k)) : w, h = ww * HILL[1] / HILL[0];
      return { T, S, C, o, E, hill: [tx - HTW[0] / HILL[0] * ww, ty - HTW[1] / HILL[1] * h, ww, h] };
    }
    const at = (p, x, y, s) => { const w = 1 - p.T * s; return [p.o[0] + ((x - VP[0]) * p.S - p.C[0] * s) / w, p.o[1] + ((y - VP[1]) * p.S - p.C[1] * s) / w, w]; };
    // 별: 남산 위 밤하늘에서 와서 유리를 지나 별자리의 뿌리에 앉는다
    const ROOT = [1381, 1132, 1.55];
    function star(u, R, rect) {
      const k = clamp((u - .06) / .90), p = pose(u, R, rect), a = [mix(p.hill[0] + p.hill[2] * .52, vw * .5, 0), p.hill[1] + p.hill[3] * .23], b = at({ ...p, T: 0, C: [0, 0], o: [R.x + VP[0] * p.S, R.y + VP[1] * p.S] }, ...ROOT), e = k * k * (3 - 2 * k), m = [mix(a[0], b[0], .35) - vw * .05, mix(a[1], b[1], .10) - vh * .03];
      const i = 1 - e; return [i * i * a[0] + 2 * i * e * m[0] + e * e * b[0], i * i * a[1] + 2 * i * e * m[1] + e * e * b[1], k];
    }
    function draw(u, rect, hole = 0, fade = 1) {
      if (lost) return; pace(); fit(); const R = place(), p = pose(u, R, rect), X = cv.width, Y = cv.height, st = star(u, R, rect), lit = ss(.0, .08, st[2]) * fade;
      const map = pr => { gl.useProgram(pr.p); const k = 2 / vw, l = -2 / vh; gl.uniform4f(pr.u.uMap, R.w * k, R.h * l, VP[0] / W, VP[1] / H); gl.uniform4f(pr.u.uCam, p.C[0] * k, p.C[1] * l, p.T, 0); gl.uniform2f(pr.u.uVP, p.o[0] * k - 1, p.o[1] * l + 1); };
      const lamp = pr => { gl.uniform3f(pr.u.uStar, st[0] * dpr, Y - st[1] * dpr, lit * (.35 + 1.5 * ss(.35, .9, u)) * (hole > 0 ? 1 - ss(0, .9, hole) : 1)); gl.uniform2f(pr.u.uRes, X, Y); };
      gl.viewport(0, 0, X, Y); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const open = 1 - ss(.76, .95, u);
      if (open > 0) {
        const h = P.hill; gl.useProgram(h.p); gl.uniform4f(h.u.uRect, ...p.hill); gl.uniform4f(h.u.uNear, T0, p.T, .27, 0); gl.uniform2f(h.u.uRes, vw, vh); bind(0, tex.hill, h.u.uTex); gl.uniform1f(h.u.uBlur, .0040 * ss(.50, .84, u)); const e = ss(.30, .80, u); gl.uniform3f(h.u.uGrade, 1 + .06 * e, 1 + .16 * e, 1 + .30 * e); put(M.hill);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); map(P.side); gl.uniform1f(P.side.u.uOpen, open);
        for (const s of sides) { gl.uniform4f(P.side.u.uTone, .150 * s.t, .165 * s.t, .195 * s.t, 1); gl.bindBuffer(gl.ARRAY_BUFFER, s.bf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      }
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const r = P.room; map(r); lamp(r); bind(0, tex.room, r.u.uTex); bind(1, tex.win, r.u.uWin); bind(2, tex.sharp, r.u.uClear); gl.uniform4f(r.u.uWR, ...WIN); PANE.forEach((q, i) => gl.uniform4f(r.u['uP' + i], q[0] / W, q[1] / H, q[2] / W, q[3] / H)); gl.uniform4f(r.u.uL, LATCH[0] / W, LATCH[1] / H, LATCH[2] / W, LATCH[3] / H);
      gl.uniform1f(r.u.uSharp, 1 - ss(.55, .97, u)); gl.uniform1f(r.u.uOpen, open); gl.uniform1f(r.u.uLit, 1); put(M.room);
      gl.disable(gl.DEPTH_TEST); const c = P.card; map(c); lamp(c);
      for (const q of cards) { const w = 1 - p.T * q.s; if (w < .02 && !man.cards[q.k].depth) continue; bind(0, tex['c_' + q.k], c.u.uTex); gl.uniform4f(c.u.uR, ...q.r); gl.uniform1f(c.u.uA, ss(.03, .16, w)); put(q.m); }
      if (lit > 0) {
        const big = (24 + 190 * ss(0, 1, st[2])) * (vh / 800) * dpr * (hole > 0 ? 1 - .5 * ss(0, .8, hole) : 1); let o = 0;
        for (let i = TR; i >= 0; i--) { const b = i ? Math.max(0, u - .00175 * i * (1 + 1.2 * (1 - u))) : u, q = i ? star(b, R, rect) : st, f = i / TR; dv[o++] = q[0]; dv[o++] = q[1]; dv[o++] = i ? big * (.42 * (1 - f) + .05) : big; dv[o++] = i ? .16 * Math.pow(1 - f, 1.7) * lit * (hole > 0 ? 1 - ss(0, .35, hole) : 1) : lit * (hole > 0 ? 1 - ss(.25, 1, hole) : 1); }
        gl.blendFunc(gl.ONE, gl.ONE); const d = P.dot; gl.useProgram(d.p); gl.uniform2f(d.u.uRes, vw, vh); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, dv, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.uniform1f(d.u.uHead, 0); gl.drawArrays(gl.POINTS, 0, TR); gl.uniform1f(d.u.uHead, 1); gl.drawArrays(gl.POINTS, TR, 1);
      }
      if (hole > 0) { gl.blendFuncSeparate(gl.ZERO, gl.SRC_ALPHA, gl.ZERO, gl.SRC_ALPHA); const h = P.hole; gl.useProgram(h.p); gl.uniform3f(h.u.uHole, st[0] * dpr, Y - st[1] * dpr, hole * (1.15 * Math.max(1, vw / vh) + .3)); gl.uniform2f(h.u.uRes, X, Y); gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    }
    cv.style.visibility = 'hidden'; document.getElementById('intro').append(cv);
    // 창을 지나고 별자리가 열리는 순간에 쓸 것까지 미리 한 번씩 그려 둔다
    for (const [u, h] of [[.5, 0], [.03, 0], [.93, 0], [1, .4]]) { draw(u, [0, 0, innerWidth, innerWidth * .75], h); await breath(); }
    seen = slow = 0; q = 1; fit();
    return { cv, draw, pose, at, get R() { return place(); }, get lost() { return lost; }, PANE };
  }
  root.RoomFly = { create };
})(window);
