(root => {
  'use strict';
  const W = 2720, H = 1530, VP = [1356, 672], T0 = 1.12, DIR = 'assets/nb3/fly/', LAY = 'assets/nb3/layers_v3/';
  const WIN = [790 / 3840, 130 / 2160, 2020 / 3840, 1136 / 2160];                      // 또렷한 창문 그림이 놓이는 자리(방 그림 0..1)
  const PANE = [[1039.3, 302.4, 1352.2, 743.1], [1373.6, 297.8, 1686.7, 743.1]];       // 유리 두 장(2720 기준)
  const LATCH = [1342, 519, 1353.4, 556];
  const SUN = [.5012, .3010], SUNCARD = {"L":[0.0,0.0,0.3818359375,0.577485380116959],"side":[0.3857421875,0.0,0.25537109375,0.5752923976608187],"R2":[0.64501953125,0.0,0.2001953125,0.391812865497076],"pend":[0.84912109375,0.0,0.0810546875,0.30994152046783624],"Dtop":[0.0,0.5833333333333334,0.32666015625,0.30701754385964913],"chair":[0.33056640625,0.5833333333333334,0.18994140625,0.40862573099415206],"Dnear":[0.5244140625,0.5833333333333334,0.08837890625,0.34210526315789475],"Dfar":[0.61669921875,0.5833333333333334,0.1640625,0.266812865497076]}; // 동네 그림에서 해가 걸린 자리 / 노을 든 가구 그림이 놓인 자리
  const TOWER = [1363, 612, .47], HTW = [1168, 823], HILL = [2336, 1752];        // 창밖 풍경의 가운데가 창에 놓이는 자리와 배율 / 그 가운데의 그림 속 자리
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const local = location.protocol === 'file:';

  const HEAD = 'precision highp float;';
  // uMap: 방 그림 0..1을 화면 -1..1로 옮기는 배율과 소실점 · uVP: 소실점의 화면 자리 · uCam: 옆으로 옮긴 만큼(xy)과 벽 쪽으로 나간 거리(z)
  const VS = HEAD + `attribute vec3 a;uniform vec4 uCam,uMap;uniform vec2 uVP;varying vec2 v;
    void main(){v=a.xy;float w=1.-uCam.z*a.z;vec2 d=(a.xy-uMap.zw)*uMap.xy-uCam.xy*a.z;gl_Position=vec4(d+uVP*w,w*1.0305-.0609,w);}`;
  const FS_ROOM = HEAD + `varying vec2 v;uniform sampler2D uTex,uWin;uniform vec4 uWR,uP0,uP1,uL,uLg;uniform sampler2D uSunT;uniform float uSharp,uOpen,uLit;uniform vec3 uStar;uniform vec2 uRes;
    float box(vec2 p,vec4 r){vec2 e=vec2(.00045,.0008);vec2 a=smoothstep(r.xy-e,r.xy+e,p)*(1.-smoothstep(r.zw-e,r.zw+e,p));return a.x*a.y;}
    void main(){vec3 c=texture2D(uTex,v).rgb;vec2 w=(v-uWR.xy)/uWR.zw;vec2 g=min(w,1.-w);float m=smoothstep(.0,.055,g.x)*smoothstep(.0,.06,g.y)*uSharp;
    if(m>0.)c=mix(c,texture2D(uWin,w).rgb,m);
    vec3 k=texture2D(uWin,w).rgb;float pane=box(v,uP0)*(1.-box(v,uL)*(1.-smoothstep(.17,.30,k.b)))+box(v,uP1);
    // 바닥에 앉은 빛이 방을 밝힌다: 빛이 앉은 자리에서 바깥으로 번진다
    float dw=length((v-vec2(.508,.755))*vec2(1.,.5625)),L=uLg.z*smoothstep(uLg.x,uLg.x-uLg.y,dw);if(L>0.)c=mix(c,texture2D(uSunT,v).rgb,L);
    vec2 f=(gl_FragCoord.xy-uStar.xy)/uRes.y;float l=uStar.z/(1.+dot(f,f)*30.);
    vec3 ad=(c*2.2+.008)*vec3(1.,.78,.50)*l*(1.-pane)*(1.-.6*L);c+=(1.-exp(-ad*1.25))*(1.-c*.55);c*=uLit;
    float al=1.-pane*uOpen;gl_FragColor=vec4(c*al,al);}`;
  // 창틀의 두께: 유리 둘레의 옆면. 바깥으로 갈수록 하늘빛을 받는다
  const VS_SIDE = VS.replace('v=a.xy;', 'v=vec2((1.-a.z)/.017,0.);');
  const FS_SIDE = HEAD + 'varying vec2 v;uniform vec4 uTone;uniform float uOpen;void main(){float d=v.x;float g=.55+.35*d+.55*smoothstep(.80,.96,d)-.40*(smoothstep(.40,.44,d)-smoothstep(.50,.54,d));gl_FragColor=vec4(uTone.rgb*g,1.)*uOpen;}';
  const FS_CARD = HEAD + `varying vec2 v;uniform sampler2D uTex,uSunT;uniform vec4 uR,uSR,uLg;uniform vec3 uStar;uniform vec2 uRes;uniform float uA;
    void main(){vec2 u=(v-uR.xy)/uR.zw;vec4 c=texture2D(uTex,u);float dw=length((v-vec2(.508,.755))*vec2(1.,.5625)),L=uLg.z*smoothstep(uLg.x,uLg.x-uLg.y,dw);if(L<1.)c=mix(texture2D(uSunT,uSR.xy+clamp(u,.004,.996)*uSR.zw),c,L);vec2 f=(gl_FragCoord.xy-uStar.xy)/uRes.y;float l=uStar.z/(1.+dot(f,f)*30.);
    vec3 ad=c.rgb*vec3(1.,.78,.50)*l*2.1*(1.-.6*L);c.rgb+=(1.-exp(-ad*1.25))*(1.-c.rgb*.55)*c.a;gl_FragColor=c*uA;}`;
  // 동네: 가까운 지붕일수록 빨리 작아진다. 끝에서는 창밖 풍경처럼 초점이 풀린다
  const VS_HILL = HEAD + `attribute vec3 a;uniform vec4 uRect;uniform vec4 uNear;uniform float uDrop;uniform vec2 uRes;varying vec2 v;
    void main(){v=a.xy;float s=uNear.z*smoothstep(.50,1.05,a.y);float k=(1.-uNear.x*s)/(1.-uNear.y*s);vec2 h=vec2(.633,.44);
    vec2 p=uRect.xy+(h+(a.xy-h)*k+vec2(0.,uDrop))*uRect.zw;gl_Position=vec4(p/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
  const FS_HILL = HEAD + `varying vec2 v;uniform sampler2D uTex;uniform float uBlur,uA;
    vec4 pick(vec2 p){return texture2D(uTex,1.-abs(1.-abs(p)));}
    void main(){vec4 c=pick(v);if(uBlur>0.){vec4 s=c;float n=1.;for(int i=0;i<12;i++){float f=float(i)+.5,r=sqrt(f/12.),t=f*2.39996;vec2 o=vec2(cos(t),sin(t)*1.3333)*r*uBlur;vec4 e=pick(v+o);float w=1.+3.*max(e.r,max(e.g,e.b));s+=e*w;n+=w;}c=s/n;}gl_FragColor=c*uA;}`;
  // 돌아온 별과 꼬리
  const VS_DOT = HEAD + 'attribute vec4 a;uniform vec2 uRes;varying float k;void main(){k=a.w;gl_Position=vec4(a.xy/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=a.z;}';
  const FS_DOT = HEAD + `varying float k;uniform float uHead;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float e=(1.-r)*(1.-r);
    vec3 c=vec3(1.,.80,.52)*exp(-r*r*9.)*.55+vec3(1.,.96,.88)*exp(-r*r*(uHead>.5?150.:34.))*1.2;
    if(uHead>.5){vec2 a=abs(p);c+=vec3(1.,.90,.72)*(exp(-a.y*150.-a.x*7.)+exp(-a.x*150.-a.y*9.))*.55;}
    gl_FragColor=vec4(c*e*k,0.);gl_FragColor.a=min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));}`;
  const VS_RIB = HEAD + 'attribute vec4 a;uniform vec2 uRes;varying vec2 k;void main(){k=a.zw;gl_Position=vec4(a.xy/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}';
  const FS_RIB = HEAD + 'varying vec2 k;uniform float uI;void main(){float e=abs(k.x),f=k.y*k.y;gl_FragColor=vec4((vec3(1.,.97,.90)*exp(-e*e*46.)*.95+vec3(1.,.80,.50)*exp(-e*e*7.)*.34*(1.-e))*f*uI,0.);gl_FragColor.a=min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));}';
  const VS_FULL = HEAD + 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  // 인트로 1.9초의 금빛: 흰 심 · 길이가 제각각인 빛살 · 화면을 가로지르는 가는 줄 · 둘레의 금빛 안개
  const FS_FLARE = HEAD + `uniform vec3 uC;uniform vec2 uRes;uniform float uT;float h(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
    float ray(float a,float n,float sd,float r,float w,float l0,float l1){float k=a*n,c=floor(k),f=k-c-.5;c=mod(c,n);float q=h(c+sd),o=(h(c+sd+17.)-.5)*.5,l=mix(l0,l1,q*q);return exp(-abs(f-o)*w*(1.+r*2.))*exp(-r/l)*(.45+.55*h(c+sd+5.));}
    void main(){vec2 p=(gl_FragCoord.xy-uC.xy)/uRes.y;float r=length(p),a=atan(p.y,p.x)/6.2832+.5,i=uC.z,g=.5+.5*sin(uT*3.1);
    float s=ray(a,15.,1.,r,13.,.035,.20)*1.25+ray(a,24.,40.,r,11.,.025,.115)*.85+ray(a,41.,90.,r,9.,.02,.075)*.55;
    float core=exp(-r*r*2600.)*2.2+exp(-r*24.)*.85+exp(-r*8.5)*.26;
    float bar=exp(-abs(p.y)*(330.-90.*g))*exp(-abs(p.x)*1.05)*.62+exp(-abs(p.y)*62.)*exp(-abs(p.x)*2.6)*.17+exp(-abs(p.x)*150.)*exp(-abs(p.y)*3.4)*.34+exp(-abs(p.x)*46.)*exp(-abs(p.y)*3.1)*.10;
    vec3 c=vec3(1.,.93,.74)*core+vec3(1.,.79,.42)*s*.95+vec3(1.,.76,.42)*bar+vec3(1.,.66,.34)*exp(-r*2.3)*.20;gl_FragColor=vec4(c*i,0.);gl_FragColor.a=min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));}`;
  // 창에서 방 안으로 비스듬히 내려오는 빛줄기: 화면의 점에서 해 쪽으로 거슬러 가며 유리를 지나는 만큼 밝다
  const FS_RAY = HEAD + `uniform vec2 uL,uRes;uniform vec4 uQ0,uQ1;uniform vec2 uI;float b(vec2 p,vec4 r,float e){vec2 a=smoothstep(r.xy-e,r.xy+e,p)*(1.-smoothstep(r.zw-e,r.zw+e,p));return a.x*a.y;}
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.99)*4375.5),fract(sin((i+1.)*12.99)*4375.5),f);}
    void main(){vec2 p=gl_FragCoord.xy,d=uL-p;float s=0.,j=h(p+uI.y),e=uRes.y*.006;for(int i=0;i<22;i++){float k=(float(i)+j)/22.*.94;vec2 q=p+d*k;s+=b(q,uQ0,e+uRes.y*.085*k)+b(q,uQ1,e+uRes.y*.085*k);}s/=22.;
    float a=atan(d.x,d.y),m=.55+.45*n1(a*34.+uI.y*.22)*n1(a*13.-uI.y*.13+4.)*2.,w=length(p-vec2((uQ0.x+uQ1.z)*.5,(uQ0.y+uQ0.w)*.5))/uRes.y;
    float o=1.-max(b(p,uQ0,e),b(p,uQ1,e))*.75;gl_FragColor=vec4(vec3(.62,.66,.92)*s*m*uI.x*exp(-w*.80)*o,0.);gl_FragColor.a=min(1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));}`;
  // 별자리가 별에서부터 켜지도록 그 자리부터 걷어 낸다
  const FS_HOLE = HEAD + 'uniform vec3 uHole;uniform vec2 uRes;void main(){float d=length(gl_FragCoord.xy-uHole.xy)/uRes.y;gl_FragColor=vec4(smoothstep(uHole.z-.46,uHole.z,d));}';

  const pic = u => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(Error('image')); i.src = u; });
  const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });

  async function create(stage, man) {
    const small = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1500, sfx = small ? '-m' : '';
    if (local) { if (!root.FLY_LOCAL) await script(DIR + 'local.js'); if (!root.ROOM_LOCAL) await script('assets/local_depth.js'); }
    const fly = n => local ? root.FLY_LOCAL[n] : DIR + n + sfx + '.webp?v=1227h', lay = f => local ? root.ROOM_LOCAL[f] : LAY + f + (/_lit/.test(f) ? '?v=1227h' : '');
    const order = man.order, jobs = { hill: fly('hill'), room: fly('room'), win: fly('win'), town: fly('town'), lit: lay(man.room.file), duskcard: fly('duskcard'), depth: lay(man.room.depth) };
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
    const P = { hill: prog(VS_HILL, FS_HILL), room: prog(VS, FS_ROOM), side: prog(VS_SIDE, FS_SIDE), card: prog(VS, FS_CARD), dot: prog(VS_DOT, FS_DOT), flare: prog(VS_FULL, FS_FLARE), ray: prog(VS_FULL, FS_RAY), rib: prog(VS_RIB, FS_RIB), hole: prog(VS_FULL, FS_HOLE) };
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
    const dots = gl.createBuffer(), TR = 420, MO = 54, dv = new Float32Array((TR + 1 + MO) * 4), quad = () => { gl.bindBuffer(gl.ARRAY_BUFFER, full); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const bind = (u, t, l) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, u); };

    let vw = 0, vh = 0, dpr = 1, q = 1, seen = 0, slow = 0;
    // 화면을 못 따라가면 이 장면만 해상도를 낮춘다(두 번까지)
    function pace() { const t = performance.now(), d = t - seen; seen = t; if (d > 1600 || document.hidden) return; slow = d > 30 ? slow + (d > 110 ? 4 : 1) : Math.max(0, slow - 1); if (slow > 5 && q > (d > 110 ? .3 : .6)) { q = Math.max(.3, q * (d > 110 ? .6 : .75)); slow = 0; } }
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
    /* 빛의 길: 왼쪽 하늘 밖에서 나타나 도심 앞을 한 번 휘돌고, 창 왼쪽 짝으로 들어와 부엌을 돌아 바닥 가운데(뿌리 자리)에 앉는다.
       앞쪽은 창밖 그림의 자리[진행, x, y], 뒤쪽은 방의 자리[진행, x, y, 깊이] */
    const ROOT = [1381, 1132, 1.55], GO = [0, .955], OUTP = [[-.08, -.40, .42], [-.01, -.20, .34], [.07, .03, .345], [.145, .13, .27], [.23, .26, .20], [.315, .41, .30], [.385, .52, .44], [.455, .43, .50], [.53, .38, .46]], INP = [[.38, 1290, 470, .96], [.45, 1196, 560, .99], [.53, 1230, 690, 1.06], [.62, 1470, 800, 1.18], [.715, 1640, 930, 1.30], [.80, 1420, 1040, 1.44], [.875, 1230, 1060, 1.52], [.955, ...ROOT], [1.05, ...ROOT]];
    const cat = (P_, u) => { let i = 1; while (i < P_.length - 3 && u > P_[i + 1][0]) i++; const [a, b, c, d] = [P_[i - 1], P_[i], P_[i + 1], P_[i + 2]], h = c[0] - b[0], k = clamp((u - b[0]) / h), k2 = k * k, k3 = k2 * k; return b.slice(1).map((_, j) => { const m0 = (c[j + 1] - a[j + 1]) / (c[0] - a[0]) * h, m1 = (d[j + 1] - b[j + 1]) / (d[0] - b[0]) * h; return (2 * k3 - 3 * k2 + 1) * b[j + 1] + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * c[j + 1] + (k3 - k2) * m1; }); };
    function star(u, R, rect, cam = u) {
      const p = pose(cam, R, rect), e = ss(.40, .505, u), fr = (1 - ss(.84, .95, u)) * vh * .010, k = clamp(u / GO[1]); let x = 0, y = 0;
      if (e < 1) { const o = cat(OUTP, clamp(u, -.01, .455)); x += (p.hill[0] + o[0] * p.hill[2]) * (1 - e); y += (p.hill[1] + o[1] * p.hill[3]) * (1 - e); }
      if (e > 0) { const o = cat(INP, clamp(u, .45, .955)), q = at(p, o[0], o[1], o[2]); x += q[0] * e; y += q[1] * e; }
      return [x + Math.sin(u * 61) * fr, y + Math.cos(u * 47 + 1) * fr, k];
    }
    // 방이 밝아지는 정도: 빛이 바닥에 가까워질수록, 앉으면 끝까지
    const lights = u => ({ room: [mix(-.05, .30, ss(.93, 1, u)), .30, .85], flare: (.11 + .05 * Math.sin(u * 40)) * ss(.0, .06, u) * (1 - ss(.90, .955, u)) + 1.25 * ss(.930, .966, u) * (1 - ss(.985, 1, u) * .35), ray: ss(.40, .66, u) * .62 });
    function draw(u, rect, hole = 0) {
      if (lost) return; pace(); fit(); const R = place(), p = pose(u, R, rect), X = cv.width, Y = cv.height, st = star(u, R, rect), G = lights(u), clock = performance.now() / 1000, lit = 1;
      const map = pr => { gl.useProgram(pr.p); const k = 2 / vw, l = -2 / vh; gl.uniform4f(pr.u.uMap, R.w * k, R.h * l, VP[0] / W, VP[1] / H); gl.uniform4f(pr.u.uCam, p.C[0] * k, p.C[1] * l, p.T, 0); gl.uniform2f(pr.u.uVP, p.o[0] * k - 1, p.o[1] * l + 1); };
      const lamp = pr => { gl.uniform3f(pr.u.uStar, st[0] * dpr, Y - st[1] * dpr, (ss(.40, .52, u) * 1.9 + .9 * ss(.90, .955, u)) * (1 - .75 * ss(.955, 1, u)) * (hole > 0 ? 1 - ss(.3, 1, hole) : 1)); gl.uniform2f(pr.u.uRes, X, Y); };
      gl.viewport(0, 0, X, Y); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const open = 1 - ss(.80, .97, u);
      if (open > 0) {
        const h = P.hill; gl.useProgram(h.p); gl.uniform4f(h.u.uRect, ...p.hill); gl.uniform4f(h.u.uNear, T0, p.T, .27, 0); gl.uniform2f(h.u.uRes, vw, vh); bind(0, tex.hill, h.u.uTex); gl.uniform1f(h.u.uBlur, 0); gl.uniform1f(h.u.uA, 1); gl.uniform1f(h.u.uDrop, 0); gl.uniform4f(h.u.uNear, T0, p.T, .27, 0); put(M.hill);
        // 가까운 지붕: 물러날수록 창턱 아래로 내려간다
        const dn = 1; if (dn < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); bind(0, tex.town, h.u.uTex); gl.uniform4f(h.u.uNear, T0, p.T, .27, 0); gl.uniform1f(h.u.uDrop, .40 * dn * (.35 + .65 * dn)); put(M.hill); gl.disable(gl.BLEND); }
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); map(P.side); gl.uniform1f(P.side.u.uOpen, open);
        for (const s of sides) { gl.uniform4f(P.side.u.uTone, .245 * s.t, .225 * s.t, .290 * s.t, 1); gl.bindBuffer(gl.ARRAY_BUFFER, s.bf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      }
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const r = P.room; map(r); lamp(r); bind(0, tex.room, r.u.uTex); bind(1, tex.win, r.u.uWin); gl.uniform4f(r.u.uWR, ...WIN); PANE.forEach((q, i) => gl.uniform4f(r.u['uP' + i], q[0] / W, q[1] / H, q[2] / W, q[3] / H)); gl.uniform4f(r.u.uL, LATCH[0] / W, LATCH[1] / H, LATCH[2] / W, LATCH[3] / H);
      bind(3, tex.lit, r.u.uSunT); gl.uniform4f(r.u.uLg, ...G.room, 0); gl.uniform1f(r.u.uSharp, 1 - ss(.55, .97, u)); gl.uniform1f(r.u.uOpen, open); gl.uniform1f(r.u.uLit, 1); put(M.room);
      gl.disable(gl.DEPTH_TEST); const c = P.card; map(c); lamp(c); bind(1, tex.duskcard, c.u.uSunT); gl.uniform4f(c.u.uLg, ...G.room, 0);
      for (const q of cards) { const w = 1 - p.T * q.s; if (w < .02 && !man.cards[q.k].depth) continue; bind(0, tex['c_' + q.k], c.u.uTex); gl.uniform4f(c.u.uR, ...q.r); gl.uniform4f(c.u.uSR, ...SUNCARD[q.k]); gl.uniform1f(c.u.uA, ss(.03, .16, w)); put(q.m); }
      // 창으로 드는 빛줄기와 그 속의 먼지
      gl.blendFunc(gl.ONE, gl.ONE); const pane = PANE.map(q => { const a = at(p, q[0], q[1], 1), b = at(p, q[2], q[3], 1); return [a[0] * dpr, Y - b[1] * dpr, b[0] * dpr, Y - a[1] * dpr]; }), cw = (pane[0][0] + pane[1][2]) / 2, ch = (pane[0][1] + pane[0][3]) / 2, pw = pane[1][2] - pane[0][0], ph = pane[0][3] - pane[0][1];
      if (G.ray > .004 && p.T < .9) { const y = P.ray; gl.useProgram(y.p); gl.uniform2f(y.u.uL, cw + pw * .62, ch + ph * 1.75); gl.uniform2f(y.u.uRes, X, Y); gl.uniform4f(y.u.uQ0, ...pane[0]); gl.uniform4f(y.u.uQ1, ...pane[1]); gl.uniform2f(y.u.uI, G.ray * 1.35, clock % 1000); quad(); }
      const d = P.dot, fadeH = hole > 0 ? 1 - ss(.25, 1, hole) : 1, big = (128 + 74 * ss(.88, .955, u)) * (vh / 800) * dpr * (hole > 0 ? 1 - .5 * ss(0, .8, hole) : 1), fl = ss(.0, .05, u); let o = 0;
      // 꼬리: 인트로와 같은 결의 고운 금빛 입자가 지나온 길에 흩어진다
      for (let i = TR; i > 0; i--) { const h = n => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }, a = (h(1) + clock * (.14 + .22 * h(2))) % 1, f = a * a * .88 + a * .12, q = star(Math.max(0, Math.min(u, GO[1]) - .17 * f), R, rect, u), sp = (.002 + .040 * f * h(3)) * vh, g = h(4) * 6.2832; dv[o++] = q[0] + Math.cos(g) * sp; dv[o++] = q[1] + Math.sin(g) * sp + f * f * vh * .014; dv[o++] = (3 + 9 * h(5) ** 3 + 4 * (1 - f)) * dpr * vh / 900; dv[o++] = Math.pow(1 - a, 1.25) * fl * (.62 + .38 * Math.sin(clock * (3 + 8 * h(6)) + i)) * (hole > 0 ? 1 - ss(0, .35, hole) : 1) * (1 - .8 * ss(.965, 1, u)); }
      dv[o++] = st[0]; dv[o++] = st[1]; dv[o++] = big; dv[o++] = fl * fadeH;
      const mo = G.ray * (1 - ss(.0, .6, hole)); for (let i = 0; i < MO; i++) { const h = n => { const s = Math.sin(i * 78.233 + n * 37.719) * 43758.5453; return s - Math.floor(s); }, k = (h(1) + clock * (.012 + .02 * h(2))) % 1, x = cw / dpr + (h(3) - .5) * pw / dpr * 1.1 - k * vh * (.42 + .3 * h(4)), y = (Y - ch) / dpr + k * vh * (.40 + .34 * h(5)) + Math.sin(clock * (.4 + h(6)) + i) * 9; dv[o++] = x; dv[o++] = y; dv[o++] = (3.5 + 7 * h(7) * h(7)) * dpr * (vh / 900); dv[o++] = mo * (.18 + .55 * h(8)) * Math.min(1, k * 6) * (1 - k) * (.6 + .4 * Math.sin(clock * (1.2 + 2 * h(9)) + i * 2.1)); }
      // 빛줄기: 지나온 길을 따라 세 가닥이 서로 감기며 가늘어진다
      if (fl > 0 && u < .995) { const N = 44, y = P.rib, dir = []; for (let i = 0; i <= N; i++) dir.push(star(Math.max(-.06, Math.min(u, GO[1]) - .165 * i / N), R, rect, u)); const rb = new Float32Array((N + 1) * 8); gl.useProgram(y.p); gl.uniform2f(y.u.uRes, vw, vh); gl.uniform1f(y.u.uI, fl * (1 - ss(.955, .99, u)) * fadeH);
        for (let j = 0; j < 3; j++) { let c = 0; for (let i = 0; i <= N; i++) { const a = dir[Math.max(0, i - 1)], b = dir[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = i / N, w = vh * (j ? .0085 : .0190) * (1 - f) ** 1.3 + .4, tw = j ? Math.sin(f * 9 + clock * 5 + j * 3.14) * vh * .022 * f ** .7 : 0, nx = -dy / l, ny = dx / l, x = dir[i][0] + nx * tw, z = dir[i][1] + ny * tw, k = (1 - f) * (j ? .62 : 1); rb[c++] = x + nx * w; rb[c++] = z + ny * w; rb[c++] = 1; rb[c++] = k; rb[c++] = x - nx * w; rb[c++] = z - ny * w; rb[c++] = -1; rb[c++] = k; }
          gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, rb, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); } }
      gl.useProgram(d.p); gl.uniform2f(d.u.uRes, vw, vh); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, dv, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.uniform1f(d.u.uHead, 0); if (fl > 0) gl.drawArrays(gl.POINTS, 0, TR); if (mo > .01) gl.drawArrays(gl.POINTS, TR + 1, MO); gl.uniform1f(d.u.uHead, 1); gl.drawArrays(gl.POINTS, TR, 1);
      if (G.flare > .004 && hole < 1) { const f = P.flare; gl.useProgram(f.p); gl.uniform3f(f.u.uC, st[0] * dpr, Y - st[1] * dpr, G.flare * fadeH); gl.uniform2f(f.u.uRes, X, Y); gl.uniform1f(f.u.uT, clock % 1000); quad(); }
      if (hole > 0) { gl.blendFuncSeparate(gl.ZERO, gl.SRC_ALPHA, gl.ZERO, gl.SRC_ALPHA); const h = P.hole; gl.useProgram(h.p); gl.uniform3f(h.u.uHole, st[0] * dpr, Y - st[1] * dpr, hole * (1.15 * Math.max(1, vw / vh) + .5)); gl.uniform2f(h.u.uRes, X, Y); quad(); }
    }
    cv.style.visibility = 'hidden'; document.getElementById('intro').append(cv);
    // 창을 지나고 별자리가 열리는 순간에 쓸 것까지 미리 한 번씩 그려 둔다
    for (const [u, h] of [[.5, 0], [.03, 0], [.93, 0], [1, .4]]) { draw(u, [0, 0, innerWidth, innerWidth * .75], h); await breath(); }
    seen = slow = 0; q = 1; fit();
    return { cv, draw, pose, at, star, SUN, get R() { return place(); }, get lost() { return lost; }, PANE };
  }
  root.RoomFly = { create };
})(window);
