window.HeroLive = (() => {
  'use strict';
  const NO = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
  const QV = 'uniform vec2 S;uniform vec4 Q;out vec2 p;void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);p=Q.xy+c*Q.zw;gl_Position=vec4(p/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}';
  const CF = NO + `in vec2 p;out vec4 o;uniform sampler2D T;uniform vec4 B;uniform vec2 S,F,A;uniform float t,op,amp;uniform vec3 La,Lb;
void main(){vec2 uv=(p-B.xy)/B.zw,as=vec2(B.w/B.z,1.),k=uv/as;
 // 구름 속이 천천히 부풀어 오른다: 큰 덩어리와 작은 덩어리가 다른 빠르기로 말려 올라간다
 vec2 w=vec2(n2(k*2.6+vec2(0.,t*.050)),n2(k*2.6+vec2(7.3,t*.072)))-.5;w+=(vec2(n2(k*6.8+vec2(3.1,t*.11)),n2(k*6.8+vec2(11.7,t*.13)))-.5)*.46;
 vec2 q=uv+w*amp*as;q.y=min(q.y,.998);vec4 c=texture(T,q);float cut=op*(1.-smoothstep(F.x,F.y,p.y))*step(0.,q.y);
 if(c.a*cut<.002)discard;
 float lum=dot(c.rgb,vec3(.3,.55,.15))/max(c.a,.05);
 // 빛: 가운데 별(따뜻함)과 푸른 별자리. 빛 쪽을 향한 가장자리는 테가 밝게 선다
 vec2 da=(La.xy-p)/S.y,db=(Lb.xy-p)/S.y;float ra=dot(da,da),rb=dot(db,db);
 float ea=max(0.,c.a-texture(T,q+normalize(da)*.030*as).a),eb=max(0.,c.a-texture(T,q+normalize(db)*.030*as).a);
 vec3 add=(vec3(1.,.66,.30)*La.z*(exp(-ra*17.)*.62+exp(-ra*3.6)*.22)+vec3(.42,.72,1.)*Lb.z*exp(-rb*4.2)*.15)*(.25+1.5*lum);add+=vec3(1.,.78,.46)*La.z*ea*exp(-ra*3.2)*.55+vec3(.55,.82,1.)*Lb.z*eb*exp(-rb*3.2)*.30;
 c.rgb+=add*max(vec3(0.),vec3(c.a)-c.rgb*.92); // 밝은 구름이 하얗게 타지 않게 남은 만큼만 더한다
 o=vec4(min(c.rgb,vec3(1.)),c.a)*cut;}`;
  const SV = `layout(location=0) in vec3 a;uniform vec2 S,O,F;uniform float t,s,d;out float g;out vec3 c;void main(){vec2 p=O+a.xy*s;float r=fract(a.x*.137+a.y*.071),q=fract(a.x*.311+a.y*.193);
 float n=pow(.5+.5*sin(t*(.5+1.0*r)+q*40.),3.)*(.70+.30*sin(t*(1.1+1.*q)+r*30.));g=clamp(n,0.,1.)*a.z*1.35*(1.-smoothstep(F.x,F.y,p.y));c=mix(vec3(.74,.86,1.),vec3(1.,.88,.72),q);gl_PointSize=(16.+34.*a.z)*d;gl_Position=vec4(p/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
  const SF = 'in float g;in vec3 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;vec2 a=abs(q);float r=dot(q,q),v=exp(-r*46.)*1.1+exp(-r*9.)*.16+(exp(-a.y*34.)*exp(-a.x*4.6)+exp(-a.x*34.)*exp(-a.y*4.6))*.62;v*=1.-smoothstep(.7,1.,max(a.x,a.y));vec3 k=c*v*g;o=vec4(k,min(1.,max(k.r,max(k.g,k.b))));}';
  const SKY = [[510,40,0.63],[1738,90,0.62],[807,262,0.61],[1736,213,0.56],[678,315,0.55],[1132,75,0.55],[1645,218,0.53],[844,79,0.53],[902,99,0.53],[1183,101,0.52],[1595,105,0.52],[1080,117,0.51],[2617,119,0.51],[1608,320,0.5],[1032,41,0.5],[1348,120,0.5],[618,70,0.5],[1637,156,0.49],[2499,188,0.49],[1280,330,0.48],[266,184,0.48],[1408,213,0.47],[2379,127,0.47],[2737,137,0.47],[1741,368,0.47],[393,26,0.47],[1511,43,0.46],[2104,84,0.46],[1194,394,0.46],[1578,377,0.46],[1147,251,0.46],[529,269,0.46],[2079,5,0.45],[2507,16,0.45],[1438,86,0.45],[1105,195,0.45],[1423,24,0.44],[514,99,0.44],[1219,114,0.44],[1302,41,0.44],[378,132,0.43],[1280,802,0.43],[1598,458,0.43],[653,124,0.43],[1733,676,0.43],[1095,376,0.43],[650,257,0.43],[1051,172,0.42],[674,224,0.42],[3020,69,0.42],[169,87,0.42],[1744,278,0.42],[1246,3,0.41],[1859,283,0.41],[2148,500,0.41],[977,345,0.41],[2131,211,0.4],[2223,427,0.4],[1172,483,0.4],[489,154,0.4],[925,570,0.4],[1924,578,0.4],[1557,550,0.4],[2581,292,0.39],[2091,416,0.39],[2071,147,0.39],[1411,682,0.39],[1130,574,0.38],[1615,59,0.38],[730,274,0.38],[1526,627,0.38],[2599,179,0.38],[2305,153,0.38],[1509,94,0.38],[1256,110,0.38],[222,21,0.37],[1521,277,0.37],[2800,215,0.37],[2262,23,0.37],[1470,101,0.36],[447,343,0.36],[658,88,0.36],[1239,52,0.36],[1927,537,0.36],[2682,161,0.36],[1483,11,0.36],[1401,296,0.36],[952,293,0.36],[2331,19,0.35],[1100,651,0.35]], CON = [[1133,899,34,-1,0,255,245,230],[1209,840,16,0,96,255,219,184],[1074,798,16,0,117,219,242,255],[1259,800,16,1,160,255,219,181],[986,743,21,2,221,224,247,255],[1322,750,16,3,241,255,230,181],[978,649,16,4,315,204,242,255],[1396,760,16,5,315,255,230,181],[889,736,9,4,318,184,219,255],[1354,669,12,5,328,255,207,194],[844,799,6,4,373,222,247,255],[959,575,21,6,391,196,240,255],[1367,602,21,9,396,255,189,145],[786,738,12,8,421,171,217,255],[1320,583,6,12,447,255,166,166],[1418,591,6,12,448,255,181,168],[1530,751,21,7,450,255,235,178],[898,557,6,11,455,212,247,255],[763,830,27,10,460,227,245,255],[1292,571,9,14,477,255,178,171],[1009,483,16,11,496,178,204,255],[1407,500,16,12,506,255,199,184],[702,728,12,13,506,176,222,255],[1479,576,16,15,511,255,178,125],[1565,700,9,16,512,255,224,171],[836,539,16,17,520,199,237,255],[1076,634,16,11,523,250,222,255],[1248,541,12,19,530,255,194,186],[1607,794,6,16,538,255,194,196],[1593,659,21,24,561,255,230,163],[1051,433,0,20,561,224,209,255],[1633,811,16,28,569,255,201,196],[1524,533,9,23,573,255,173,161],[782,515,16,25,579,186,235,255],[1202,559,12,27,580,255,196,194],[1456,437,12,21,585,255,181,163],[1092,519,16,20,587,219,214,255],[659,800,12,22,589,199,224,255],[943,402,12,20,601,178,209,255],[1553,627,6,23,601,255,196,186],[1635,650,9,29,604,255,224,150],[1673,837,6,31,617,255,191,207],[1088,387,16,30,621,255,201,196],[1574,487,16,32,641,255,176,138],[774,443,16,33,651,125,214,255],[1490,371,16,35,660,255,171,128],[1692,639,21,40,662,255,227,156],[890,354,16,38,672,161,222,255],[575,814,12,37,675,173,214,255],[1724,873,16,41,679,255,207,207],[993,335,6,38,684,199,207,255],[693,450,16,33,689,196,242,255],[1060,311,16,42,702,255,199,196],[1462,329,6,45,710,255,163,153],[841,340,6,47,723,145,199,255],[1647,447,16,43,724,255,166,130],[988,285,16,38,726,250,219,255],[1749,589,6,46,738,255,230,158],[1768,635,9,46,738,255,224,156],[514,773,6,48,748,150,204,255],[608,412,21,51,782,201,242,255],[752,313,16,44,783,120,219,255],[1823,630,16,58,793,255,212,130],[1794,550,6,57,798,255,224,150],[1719,430,16,55,798,255,171,148],[1410,256,16,53,800,255,176,115],[472,741,12,59,801,171,222,255],[578,378,6,60,827,135,207,255],[1866,616,9,62,839,255,214,143],[1393,219,6,65,840,255,176,158],[1671,394,6,64,858,255,184,166],[548,347,12,67,871,163,222,255],[559,490,6,60,874,217,250,255],[1854,500,27,63,876,255,230,163],[1783,375,16,64,883,255,166,115],[1373,181,16,69,883,255,191,130],[1492,217,16,65,891,255,196,178],[483,401,12,60,908,176,224,255],[540,521,6,72,911,219,250,255],[1814,355,16,74,920,255,173,122],[1959,585,6,68,937,255,201,89],[1606,345,16,70,940,255,189,128],[1790,312,12,74,946,255,178,156],[881,201,12,61,954,189,214,255],[516,559,16,78,955,207,245,255],[481,282,6,71,964,171,217,255],[1865,325,6,79,979,255,168,153],[494,568,16,84,979,204,245,255],[399,434,12,77,998,161,212,255],[1802,242,16,82,1017,255,178,110],[427,269,16,85,1019,156,222,255],[1904,304,12,86,1023,255,161,107],[927,138,9,83,1032,196,217,255],[594,592,16,84,1040,181,227,255],[430,596,16,87,1049,199,240,255],[387,284,6,90,1062,115,191,255],[2082,544,27,80,1066,255,227,145],[460,222,16,90,1077,163,224,255],[349,371,6,88,1078,125,204,255],[1860,192,12,89,1094,255,163,128],[353,297,6,95,1099,120,199,255],[356,599,6,94,1123,217,250,255],[899,49,21,92,1125,222,217,255],[1995,244,12,91,1132,255,178,150],[303,315,16,98,1151,140,212,255],[1904,148,16,99,1156,255,181,128],[320,601,6,101,1159,217,250,255],[497,100,16,97,1204,168,222,255],[250,604,6,106,1229,212,250,255],[482,67,9,107,1241,196,214,255],[214,296,12,104,1242,130,209,255],[544,138,6,107,1265,140,199,255],[601,177,12,111,1334,168,217,255],[153,381,9,110,1346,150,209,255],[121,609,27,108,1358,212,245,255],[112,492,12,113,1465,209,204,255]];

  function sky(box, before, small, done) {
    const cv = document.createElement('canvas'); cv.className = 'ds-live';
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (k, x) => { const o = gl.createShader(k); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const pr = (v, f) => { const p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); return o => { gl.useProgram(p); for (const k in o) { const l = k in u ? u[k] : u[k] = gl.getUniformLocation(p, k), x = o[k]; if (l) typeof x === 'number' ? gl.uniform1f(l, x) : gl['uniform' + x.length + 'fv'](l, x); } }; };
    let cloud, star; try { cloud = pr(QV, CF); star = pr(SV, SF); } catch (e) { console.warn(e); return null; }
    const va = gl.createVertexArray(), vs = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(vs); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SKY.flat()), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const T = {}, me = { cv, ready: false, dead: false, W: 0, H: 0, q: 1, layers: [], bank: null, drift: 0, clock: 0, paint, size, tw: 2040 };
    const put = (k, m, pre) => { const x = T[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    const get = async k => { // 그림을 푸는 일은 화면을 그리는 줄 밖에서 한다
      const u = window.PF_BANDS?.[k] || `assets/ds/${k}${small ? '-m' : ''}.webp`;
      try { const r = await fetch(u); if (!r.ok) throw 0; const m = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }); await new Promise(requestAnimationFrame); put(k, m, true); m.close(); }
      catch { const m = new Image(); m.src = u; await m.decode(); put(k, m, false); }
    };
    const fail = () => { if (me.dead) return; me.dead = true; cv.remove(); done(false); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
    const local = location.protocol === 'file:' ? new Promise((r, x) => { const s = document.createElement('script'); s.src = 'assets/ds/local.js'; s.onload = r; s.onerror = x; document.head.append(s); }) : Promise.resolve();
    local.then(() => Promise.all(['bank', 'band1', 'band2'].map(get))).then(() => { me.ready = true; done(true); requestAnimationFrame(() => cv.classList.add('on')); }).catch(fail);
    box.insertBefore(cv, before);
    function size(W, H) { me.W = W; me.H = H; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))) * me.q, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } me.d = d; }
    let slow = 0, prev = 0;
    function paint(now, L) { // L: [[x, y, 세기], [x, y, 세기]] 가운데 별, 푸른 별자리
      if (!me.ready || me.dead) return; const gap = now - prev, dt = prev ? Math.min(.05, gap / 1000) : 0; prev = now; me.clock += dt; me.drift += dt * me.H;
      if (gap > 30 && gap < 90) { if (++slow > 45 && me.q > .5) { slow = 0; me.q *= .8; size(me.W, me.H); } } else slow = Math.max(0, slow - 1);
      const { W, H, clock: t, bank: b } = me, S = [W, H]; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
      if (b) { gl.bindVertexArray(vs); gl.blendFunc(gl.ONE, gl.ONE); star({ S, O: [b.x, b.y], F: b.fade, t, s: b.s, d: me.d }); gl.drawArrays(gl.POINTS, 0, SKY.length); }
      gl.bindVertexArray(va); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const one = (k, x, y, w, h, op, F, amp) => { const y0 = Math.max(0, y), y1 = Math.min(H, y + h); if (y1 <= y0) return; gl.bindTexture(gl.TEXTURE_2D, T[k]); cloud({ S, Q: [0, y0, W, y1 - y0], B: [x, y, w, h], F, t, op, amp, La: L[0], Lb: L[1] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      if (b) one('bank', b.x - me.drift * .0085, b.y, 2681 * b.s, 1312 * b.s, 1, b.fade, .016);
      for (const l of me.layers) one(l.k, l.x - me.drift * .0098 * l.v * l.v, l.y, 2040 * l.z, l.h, l.op, [1e6, 2e6], .030);
    }
    return me;
  }

  function con(img, host) {
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); if (!x) return null; cv.className = 'n-con-live'; cv.setAttribute('aria-hidden', 'true');
    const M = 330, IW = 2200, IH = 1060, rnd = (a, b) => a + Math.random() * (b - a), cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = v => { v = cl(v); return v * v * (3 - 2 * v); };
    const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
    const halo = c => mk(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.10, `rgba(${c},.95)`); r.addColorStop(.26, `rgba(${c},.36)`); r.addColorStop(.55, `rgba(${c},.09)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
    const glint = c => mk(256, 256, g => { g.globalCompositeOperation = 'lighter'; for (const [a, l, w, o] of [[0, 126, 3.4, 1], [Math.PI / 2, 126, 3.4, 1], [Math.PI / 4, 58, 2.2, .5], [-Math.PI / 4, 58, 2.2, .5]]) { g.save(); g.translate(128, 128); g.rotate(a); g.scale(l, w); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(255,255,255,${o})`); r.addColorStop(.22, `rgba(${c},${.75 * o})`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); } });
    const hole = mk(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#000'); r.addColorStop(.55, 'rgba(0,0,0,.8)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    const burst = mk(512, 512, g => { g.translate(256, 256); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { g.save(); g.rotate(i / 22 * Math.PI * 2 + rnd(-.1, .1)); g.scale(rnd(120, 250), rnd(2.5, 8)); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(255,236,196,.55)'); r.addColorStop(.4, 'rgba(255,208,130,.16)'); r.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = r; g.fillRect(0, -1, 1, 2); g.restore(); } });
    const pal = {}, col = s => { const c = [s[5], s[6], s[7]].map(v => Math.min(255, Math.round(v / 36) * 36 + 3)).join(','); return pal[c] || (pal[c] = { h: halo(c), g: glint(c) }); };
    const st = CON.map((s, i) => ({ x: s[0], y: s[1], r: s[2], up: s[3], d: Math.hypot(s[0] - CON[0][0], s[1] - CON[0][1]), c: col(s), a: rnd(0, 6.3), b: rnd(0, 6.3), w: rnd(.55, 1.15), v: rnd(1.2, 2.1), f: -9, next: rnd(6, 26), k: 0, bead: s[2] < 9 }));
    const leaf = st.map((_, i) => i).filter(i => i && !st.some(s => s.up === i)), run = [];
    let glow = null, t0 = -1, t = 0, prev = 0, sp = 0, k = 1, d = 1, ok = false, mx = -9e3, my = 0;
    const me = { cv, light: 0, size, paint, go() { t0 = -1; }, at: [0, 0], cool: [0, 0] };
    addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / k - M; my = (e.clientY - r.top) / k - M; }, { passive: true });
    const begin = () => { // 선과 별이 번지는 옅은 빛: 작게 줄였다가 키워 만든다
      let a = img, w = IW, h = IH; for (let i = 0; i < 5; i++) { w = Math.round(w / 2); h = Math.round(h / 2); const p = a; a = mk(w + 8, h + 8, g => { g.imageSmoothingQuality = 'high'; i ? g.drawImage(p, 4, 4, p.width - 8, p.height - 8, 4, 4, w, h) : g.drawImage(p, 4, 4, w, h); }); } glow = a; me.gw = w; me.gh = h;
      ok = true; img.classList.add('live'); host.insertBefore(cv, img.nextSibling); size();
    };
    img.decode ? img.decode().then(begin, () => img.complete && img.naturalWidth && begin()) : img.addEventListener('load', begin, { once: true });
    function size() { if (!ok) return; const w = img.offsetWidth; if (!w) return; k = w / IW; const cw = (IW + 2 * M) * k, ch = (IH + 2 * M) * k; d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3e6 / (cw * ch))); cv.style.cssText = `left:${img.offsetLeft - M * k}px;top:${img.offsetTop - M * k}px;width:${cw}px;height:${ch}px`; const bw = Math.round(cw * d), bh = Math.round(ch * d); if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; } }
    const dot = (s, px, py, r, a) => { if (a <= .004) return; x.globalAlpha = a > 1 ? 1 : a; x.drawImage(s, px - r, py - r, r * 2, r * 2); };
    function paint(now) {
      if (!ok) return; const dt = prev ? Math.min(.05, (now - prev) / 1000) : 0; prev = now; t += dt; if (t0 < 0) t0 = t; const age = t - t0, front = age < 6.4 ? Math.pow(age / 5, 1.35) * 1500 : 9e3;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, cv.width, cv.height); x.setTransform(k * d, 0, 0, k * d, M * k * d, M * k * d);
      const O = st[0]; if (front < 60) { me.light = 0; }
      x.drawImage(img, 0, 0, IW, IH);
      if (front < 1700) { x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(O.x, O.y, Math.max(0, front - 260), O.x, O.y, front + 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-M, -M, IW + 2 * M, IH + 2 * M); }
      for (const s of st) { // 별빛의 떨림: 큰 별은 느리게, 작은 별은 잘게
        s.on = front > 1700 ? 1 : ss((front - s.d) / 150); if (!s.seen && s.on > .5) { s.seen = 1; s.f = t; } if (s.on < .01) s.seen = 0;
        const n = .5 + .5 * Math.sin(t * s.w + s.a) * Math.sin(t * s.v * .61 + s.b), m = Math.hypot(mx - s.x, my - s.y); s.k = s.k0 = (s.k0 ?? .5) + (.36 + .46 * n + .7 * Math.exp(-m * m / 26000) - (s.k0 ?? .5)) * (1 - Math.exp(-dt * 2.2));
        if (t > s.next) { s.next = t + rnd(14, 34) * (s.r > 14 ? .7 : 1); if (!s.bead) s.f = t; }
        const u = (t - s.f) / 3.2; s.p = u < 0 || u > 1 ? 0 : .68 * (u < .34 ? ss(u / .34) : 1 - ss((u - .34) / .66));
      }
      x.globalCompositeOperation = 'destination-out'; for (const s of st) if (s.up >= 0 && !s.bead) dot(hole, s.x, s.y, s.r * 1.25, .46 * cl(1 - s.k - s.p));
      x.globalCompositeOperation = 'lighter';
      if (glow) { x.globalAlpha = .55 * (front > 1700 ? 1 : cl(front / 1700)) * (.88 + .12 * Math.sin(t * .42)); const e = IW / me.gw * 4; x.drawImage(glow, -e, -e, IW + 2 * e, IH + 2 * e); }
      // 빛 알갱이: 가운데 별 → 가지 끝
      if (age > 5 && t > sp) { sp = t + rnd(2.0, 3.8); if (run.length < 3) { let i = leaf[Math.floor(rnd(0, leaf.length))]; const p = []; while (i >= 0) { p.unshift(i); i = st[i].up; } run.push({ p, i: 0, q: 0, tr: [] }); } }
      for (let j = run.length - 1; j >= 0; j--) {
        const r = run[j]; if (r.i < r.p.length - 1) { const a = st[r.p[r.i]], b = st[r.p[r.i + 1]], L = Math.hypot(b.x - a.x, b.y - a.y) || 1; r.q += dt * 215 / L; while (r.q >= 1 && r.i < r.p.length - 1) { r.i++; r.q = 0; const h = st[r.p[r.i]]; if (!h.bead && t - h.f > 3.4) h.f = t; } const c = st[r.p[r.i]], e = st[r.p[Math.min(r.p.length - 1, r.i + 1)]]; r.tr.unshift([c.x + (e.x - c.x) * r.q, c.y + (e.y - c.y) * r.q]); r.s = e; } else r.tr.pop();
        if (r.tr.length > 54) r.tr.pop(); if (!r.tr.length || r.i >= r.p.length - 1 && r.tr.length < 2) { run.splice(j, 1); continue; }
        for (let n = r.tr.length - 1; n >= 0; n -= 3) { const z = 1 - n / 54; dot(r.s.c.h, r.tr[n][0], r.tr[n][1], 5 + 11 * z * z, .62 * z * z); }
      }
      for (const s of st) { if (s.up < 0) continue; const b = s.on * s.k; if (s.bead) { if (s.p) dot(s.c.h, s.x, s.y, 14, s.on * s.p * .7); continue; }
        dot(s.c.h, s.x, s.y, s.r * (1.5 + 1.5 * s.k), b * b * .62); dot(s.c.g, s.x, s.y, s.r * (1.5 + 1.1 * s.k), b * b * .46); if (s.p) { dot(s.c.h, s.x, s.y, s.r * 2.2 + 44 * s.p, s.on * s.p * .7); dot(s.c.g, s.x, s.y, s.r * 2.6 + 74 * s.p, s.on * s.p * .85); } }
      // 가운데 별: 화면의 광원
      const br = .5 + .5 * Math.sin(t * .46), fl = .5 + .5 * Math.sin(t * .83) * Math.sin(t * .57 + 1), I = ss(age / 1.8) * (.84 + .13 * br + .03 * fl); me.light = I;
      x.save(); x.translate(O.x, O.y); x.globalAlpha = .55 * I; x.rotate(t * .015); x.drawImage(burst, -300, -300, 600, 600); x.rotate(-t * .036); x.globalAlpha = .40 * I; x.drawImage(burst, -230, -230, 460, 460); x.restore();
      dot(O.c.h, O.x, O.y, 290 + 26 * br, .50 * I); dot(O.c.h, O.x, O.y, 92 + 10 * fl, .80 * I); dot(O.c.g, O.x, O.y, 205 + 34 * br, .95 * I);
    }
    return me;
  }
  return { sky, con };
})();
