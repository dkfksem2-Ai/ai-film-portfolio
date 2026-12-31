(() => {
  'use strict';
  if (window.PFWarp) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), KEY = 'pf-warp', DUR = 2100, OUT = 640, V = '?v=1230b';
  const here = new URL('.', document.currentScript?.src || document.baseURI).href, local = location.protocol === 'file:';
  const WORLD = { '#ff5f9e': 'reel', '#ffb057': 'memory', '#4fe0cf': 'tumgo', '#4b8dff': 'team' };
  /* w·h: 그림 크기. x·y: 화면보다 그림이 클 때 가운데로 올 자리. 틈GO는 표지와 같은 규칙으로 위쪽부터 채운다 */
  const PLACE = { reel: { w: 1920, h: 1025, x: .53, y: .52 }, memory: { w: 1920, h: 1072, x: .522, y: .5, box: [.5234, .7547, .180, .162] }, 'memory-t': { w: 1080, h: 1935, x: .53, y: .5, box: [.555, .7023, .4324, .1168] }, tumgo: { w: 1024, h: 1528, x: .5, y: .279, r: 1.2 }, team: { w: 1920, h: 1080, x: .55, y: .5 } };
  /* 세로로 긴 화면의 반찬통은 머리와 통이 양 끝에 걸리지 않는 세로 그림을 쓴다. box: 그림 속 통의 자리(가운데 x · y, 너비, 높이) */
  const pick = k => k === 'memory' && innerWidth / innerHeight < .8 ? 'memory-t' : k;
  function place(k, W = innerWidth, H = innerHeight) {
    const p = PLACE[pick(k)] || PLACE.reel, s = Math.max(W / p.w, H / p.h, p.r ? p.r * H / p.w : 0) * 1.07, w = p.w * s, h = p.h * s, at = (S, d, f) => Math.min(0, Math.max(S - d, S / 2 - d * f));
    return { w, h, l: at(W, w, p.x), t: at(H, h, p.y) };
  }
  const valid = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s), rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), small = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2) < 1500;
  const url = k => here + 'start/assets/warp/' + pick(k) + (small ? '-m' : '') + '.webp' + V;
  const pics = {}, pic = k => pics[pick(k)] || (pics[pick(k)] = Object.assign(new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode?.() || Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = () => { delete pics[pick(k)]; ok(null); }; i.src = local && window.WARP_LOCAL?.[pick(k)] || url(k); }), { im: { src: local && window.WARP_LOCAL?.[pick(k)] || url(k) } }));
  const bundle = () => !local || window.WARP_LOCAL ? Promise.resolve() : bundle.p || (bundle.p = new Promise(ok => { const s = document.createElement('script'); s.src = here + 'start/assets/warp/local.js'; s.onload = s.onerror = () => ok(); document.head.append(s); }));
  const HEAD = '#version 300 es\nprecision highp float;\n', VS = HEAD + 'void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
  const FS = HEAD + `uniform vec2 R,P0,Fo,Is;uniform vec3 T;uniform float s,has;uniform sampler2D uS,uD;out vec4 o;
    float h1(float n){return fract(sin(n*91.345)*47453.5453);}float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
    float ss(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
    float A;vec2 C,S0;float rho,Z,q;
    vec3 lin(vec3 c){return c*c;}
    // 떠 둔 은하. 화면 밖은 거울처럼 접고 어둡게
    vec3 sky(vec2 p){vec2 u=(p+S0)/vec2(A,1.)+.5;vec2 e=abs(u-.5);float m=max(e.x,e.y)-.5;vec2 v=1.-abs(1.-abs(mod(u,2.)));vec3 c=lin(textureLod(uS,v,0.).rgb);
      // 떠 둔 그림의 바깥: 거울처럼 보이지 않게, 같은 색의 다른 결로 이어 준다
      if(m>0.){float l=dot(textureLod(uS,1.-abs(1.-abs(mod(vec2(v.y*.55+.11+m*.3,.18+v.x*.5-m*.4),2.))),2.5).rgb,vec3(.3,.45,.25));c=mix(c,T*T*(l*l*1.5+.012),smoothstep(0.,.09,m))*(1.-.6*smoothstep(.1,.5,m));}return c;}
    // 작품 그림. Is = 화면 높이를 1로 잰 그림 크기, Fo = 화면 가운데에 놓이는 그림 속 자리
    vec3 dst(vec2 p,vec2 f,float lod){vec2 u=f+p/Is;u=1.-abs(1.-abs(mod(u,2.)));vec3 c=textureLod(uD,u,lod).rgb;return has>.5?lin(c):mix(T*T*.02,T*T*.5,n2(p*3.));}
    // 별줄: 가운데에서 바깥으로
    float rays(float a,float r,float n,float sp,float id){float x=(a/6.28318+.5)*n,i=floor(x),f=fract(x)-.5,h=h1(i+id*57.);float z=fract(h*7.3+s*sp*(.6+.8*h)),ro=.05+1.5*z*z,ln=(.02+.34*z)*q,w=exp(-f*f*mix(40.,14.,h)*clamp(r*3.,.6,3.));return step(.42,h1(i*3.1+id))*w*smoothstep(ro-ln-.01,ro,r)*smoothstep(ro+.03+.06*z,ro,r)*z;}
    void main(){A=R.x/R.y;vec2 g=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R-.5;g.x*=A;S0=(P0-.5)*vec2(A,1.);
      float hd=.5*length(vec2(A,1.));                                        // 화면 반대각선(높이=1)
      C=mix(S0,vec2(0.),ss(.10,1.35,s));vec2 p=g-C;float r=length(p),a=atan(p.y,p.x);vec2 d=p/max(r,1e-5);
      float u=clamp((s-.16)/1.46,0.,1.);                                      // 1.62초에 입구가 화면을 넘어선다
      rho=s<1.62?.012*ss(.02,.18,s)+.030*(exp(3.62*pow(u,1.12))-1.)*hd/1.09:hd*(1.+pow((s-1.62)/.32,1.6)*2.6);
      q=max(.55*ss(.03,.45,s),ss(.35,1.35,s))*(1.-ss(1.62,1.95,s));Z=1.+.42*ss(0.,.62,s)+3.4*pow(u,2.3); // 12/31 04:21 "뒷배경은 그대로 있는게 너무 어색함": 누르는 순간부터 하늘이 함께 끌려간다
      float px=1.5/R.y,soft=max(px*1.5,rho*.012);vec3 c=vec3(0.);float ins=1.-smoothstep(rho-soft,rho+soft,r);
      float j=h2(gl_FragCoord.xy+fract(s*7.)*91.);
      if(ins<1.){ // 바깥: 구멍 둘레로 빛이 휜다. 가까울수록 반대쪽 하늘까지 끌려온다
        float rs=r-rho*rho*1.12/max(r,1e-4),bl=.30*q*r;vec3 b=vec3(0.);
        for(int i=0;i<7;i++){float k=(float(i)+j)/7.;vec2 w=d*(rs/Z)*(1.-bl*k);b+=sky(w);}b/=7.;
        b*=1.+.9*exp(-pow((r-rho*1.32)/(rho*.22+.004),2.))*ss(.1,.5,s);          // 아인슈타인 고리에 모인 빛
        float st=rays(a,r,190.,.95,1.)*.7+rays(a,r,96.,1.35,2.)+rays(a,r,44.,1.9,3.)*1.2;b+=mix(vec3(.78,.88,1.),T,.35)*st*.85*q*smoothstep(rho,rho*1.5+.05,r);
        // 구멍 둘레에서 흘러드는 가스. 카메라 곁을 스쳐 커진다
        float gas=0.;for(int i=0;i<3;i++){float f=fract(s*.62+float(i)/3.),zz=mix(5.,.55,f*f),v=smoothstep(0.,.25,f)*smoothstep(1.,.62,f);vec2 w=mat2(.8,.6,-.6,.8)*(p*zz)+float(i)*9.7;gas+=v*smoothstep(.46,.86,fbm(w*1.4+.4*fbm(w*2.3)));}
        gas*=q*smoothstep(rho*.9,rho*1.7+.08,r)*smoothstep(1.25,.35,r);b=b*(1.-.42*min(gas,1.))+T*T*gas*.42+T*gas*gas*.10;
        b*=1.-.55*ss(1.0,1.62,s)*smoothstep(.2,1.1,r);c=b;}
      if(ins>0.){ // 안: 저쪽 세계가 공 하나에 통째로 담겨 보이고, 지나면서 펴진다
        float n=clamp(r/rho,0.,1.),set=ss(1.04,1.50,s),F=n*(.80+.20*n*n),zm=mix(1.068,1.,ss(1.3,2.40,s));vec2 fo=mix(vec2(.5),Fo,set); // 가장자리는 온 세계가 겹쳐 눌린다
        vec2 bx=Is*.5;vec2 e4=pow(abs(d)/bx,vec2(3.2));float ext=mix(1.70*min(bx.x,bx.y),pow(e4.x+e4.y,-1./3.2),.62*n*n);
        vec2 w=mix(d*min(F,1.)*ext*.985,g*zm,set);float rb=(.012+.20*exp(-pow((s-1.52)/.20,2.)))*n*n;vec3 b=vec3(0.);float ca=.007*(1.-set)*n*n*n;
        for(int i=0;i<8;i++){float k=((float(i)+j)/8.-.5)*rb;vec2 x=w*(1.+k*length(w));float lod=clamp(log2(max(hd/max(rho,.02),1.))-.6,0.,5.)+n*n*2.*(1.-set);b+=vec3(dst(x*(1.+ca),fo,lod).r,dst(x,fo,lod).g,dst(x*(1.-ca),fo,lod).b);}b/=8.;
        float e=pow(n,14.)*(1.-set);b=mix(b,sky(d*(1.-n)*2.2*hd/Z+d*.12),.55*e);  // 입구 가장자리에는 두 하늘이 겹친다
        b*=mix(1.15,1.,set)*(1.-.30*(1.-set)*(1.-n)*0.);b+=T*T*.30*pow(n,5.)*(1.-set);
        float st=rays(a,r,120.,1.5,5.)+rays(a,r,52.,2.2,6.);b+=mix(vec3(1.),T,.45)*st*.26*exp(-pow((s-1.30)/.16,2.))*smoothstep(.55,1.,n);
        c=mix(c,b,ins);}
      // 빛의 테: 가늘고 뜨겁게, 바깥으로 색이 번진다
      float w=max(px*1.1,rho*.0042),x=r-rho,on=ss(.03,.20,s)*(1.-ss(1.60,1.80,s));float tw=.72+.28*n2(vec2(a*5.+s*2.,s*3.))+.35*pow(n2(vec2(a*14.-s*3.,3.)),3.);
      c+=(vec3(1.,.985,.96)*exp(-x*x/(w*w))*.95+mix(vec3(1.),T,.62)*exp(-abs(x)/(rho*.034+.003))*.34+T*exp(-max(x,0.)/(rho*.30+.012))*.20*step(0.,x))*on*tw;
      // 별이 열리는 순간의 빛
      c+=vec3(1.,.97,.93)*(exp(-r*r*2600.)*2.6+exp(-r*26.)*.55+exp(-abs(p.y)*420.)*exp(-abs(p.x)*9.)*.9)*exp(-pow((s-.13)/.15,2.));
      // 지나는 순간: 하얗게 덮지 않고 노출만 잠깐 오른다
      c*=1.+.28*exp(-pow((s-1.60)/.14,2.));c=mix(c,c/(1.+max(c-.85,0.)*.55),1.-ss(2.0,2.4,s));
      c=sqrt(max(c,0.));c+=(j-.5)/255.;o=vec4(c,1.);}`;
  let g = null, act = null, fall = '';
  const read = () => { try { return sessionStorage.getItem(KEY) || fall; } catch { return fall; } }, keep = v => { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); fall = ''; } catch { fall = v; } };
  const frame = el => { el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;z-index:2147483647;pointer-events:auto;touch-action:none;overflow:hidden;margin:0;border:0;padding:0;opacity:1;visibility:visible;transition:none'; return el; };
  function gpu() {
    if (g && !g.gl.isContextLost()) return g;
    const cv = frame(document.createElement('canvas')), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.WARP_KEEP }); if (!gl) return null;
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
    const U = {}; for (const n of ['R', 'P0', 'Fo', 'Is', 'T', 's', 'has', 'uS', 'uD']) U[n] = gl.getUniformLocation(p, n); gl.uniform1i(U.uS, 0); gl.uniform1i(U.uD, 1);
    const tx = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 6, 14, 255])); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.generateMipmap(gl.TEXTURE_2D); return t; });
    cv.addEventListener('webglcontextlost', () => { g = null; });
    return g = { cv, gl, U, tx, w: 0, h: 0, q: 1, key: '', k: 'reel',
      put(i, im) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } catch { return false; } gl.generateMipmap(gl.TEXTURE_2D); return true; },
      size() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2.6e6 / (w * h))) * this.q, a = Math.round(w * d), b = Math.round(h * d); if (a !== this.w || b !== this.h) { this.w = cv.width = a; this.h = cv.height = b; gl.viewport(0, 0, a, b); gl.uniform2f(U.R, a, b); } const p = place(this.k, w, h); gl.uniform2f(U.Is, p.w / h, p.h / h); gl.uniform2f(U.Fo, (w / 2 - p.l) / p.w, (h / 2 - p.t) / p.h); },
      async world(k) { const n = pick(k); if (this.key === n) return; const im = await bundle().then(() => pic(k)); if (g !== this || !im) return; if (n === pick(k) && this.put(1, im)) { this.key = n; gl.uniform1f(U.has, 1); } },
      draw(s) { gl.uniform1f(U.s, s * 2450 / DUR); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  }
  const safe = () => { try { return gpu(); } catch { return null; } };
  function clear() { if (!act) return; const a = act; act = null; cancelAnimationFrame(a.raf); clearTimeout(a.guard); clearTimeout(a.slow); a.el.remove(); }
  function sheet() { const el = frame(document.createElement('div')); el.className = 'pf-warp'; (document.body || document.documentElement).append(el); if (document.querySelector('dialog[open]') && el.showPopover) try { el.popover = 'manual'; el.showPopover(); } catch { el.removeAttribute('popover'); } return el; }
  const back = c => { const k = WORLD[c], p = k && place(k); return `#05070d ${k ? `url("${local && window.WARP_LOCAL?.[pick(k)] || url(k)}") ${p.l}px ${p.t}px/${p.w}px ${p.h}px no-repeat` : ''}`; };
  /* source: 지금 막 그린 은하 캔버스(같은 순간에 떠야 비지 않는다) */
  function enter({ x = .5, y = .5, tint = '#4b8dff', source, onCover } = {}) {
    if (act) return false; const color = valid(tint) ? tint : '#4b8dff', k = WORLD[color];
    if (parent !== window) try { parent.postMessage({ pfWarpStart: color, at: performance.timeOrigin + performance.now() }, local ? '*' : location.origin); } catch {}
    const z = reduce.matches ? null : safe(), el = sheet(), a = act = { el, raf: 0, guard: 0 }; let done = false;
    const cover = () => { if (act !== a || done) return; done = true; cancelAnimationFrame(a.raf); clearTimeout(a.guard); keep(color); a.guard = setTimeout(() => { if (act === a) read() ? arrive() : clear(); }, 2600); onCover ? onCover() : arrive(); };
    if (!z) { el.style.background = back(color); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' }); a.guard = setTimeout(cover, 170); return true; }
    z.k = k || 'reel'; if (source) z.put(0, source); z.size(); z.gl.uniform2f(z.U.P0, x, y); z.gl.uniform3f(z.U.T, ...rgb(color)); if (z.key !== pick(k)) z.gl.uniform1f(z.U.has, 0); z.world(k); z.draw(0); el.append(z.cv);
    const t0 = performance.now(); let last = t0, slow = 0;
    const tick = n => { if (act !== a) return; const s = n - t0; if (s >= DUR || z.gl.isContextLost()) { z.draw(DUR / 1000); return cover(); } slow = n - last > 30 ? slow + 1 : 0; last = n; if (slow > 5 && z.q > .5) { z.q *= .8; slow = 0; } z.size(); z.draw(Math.max(0, s / 1000)); a.raf = requestAnimationFrame(tick); };
    a.raf = requestAnimationFrame(tick); a.guard = setTimeout(cover, DUR + 500); return true;
  }
  /* 도착: 같은 그림이 화면을 덮은 채 기다린다. 작품의 첫 표지가 그려지면 그 자리 · 그 크기로 들어가 앉는다 */
  function arrive() {
    const c = read(); if (!valid(c)) { if (c) keep(''); return false; } keep(''); clear();
    const k = WORLD[c] || 'reel', el = sheet(), a = act = { el, raf: 0, guard: 0, slow: 0, k, step: 0 };
    const im = new Image(); im.alt = ''; im.decoding = 'sync'; im.src = (pics[pick(k)] && pics[pick(k)].im || {}).src || local && window.WARP_LOCAL?.[pick(k)] || url(k);
    const fit = () => { const p = place(k); a.p = p; im.style.cssText = `position:absolute;left:0;top:0;width:${p.w}px;height:${p.h}px;max-width:none;max-height:none;transform-origin:0 0;transform:translate(${p.l}px,${p.t}px)`; };
    fit(); el.append(im); a.im = im; el.style.background = 'none'; if (!im.complete) im.style.backgroundColor = '#05070d';
    a.fit = fit; document.documentElement.classList.remove('pf-star');
    // 오래 걸리면 무엇을 기다리는지 알린다. 끝내 소식이 없으면 그냥 걷는다
    a.slow = setTimeout(() => { if (act !== a || a.step) return; const n = document.createElement('p'); n.textContent = '작품을 여는 중'; n.style.cssText = 'position:absolute;left:0;right:0;bottom:max(28px,env(safe-area-inset-bottom));margin:0;text-align:center;font:600 15px/1.4 "Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif;color:#fff;text-shadow:0 1px 10px #000,0 0 3px #000'; el.append(n); n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); }, 1600);
    a.guard = setTimeout(() => settle(null), 6500);
    if (seat && seat.work === k) settle(seat);
    return true;
  }
  let seat = null;
  const told = () => dispatchEvent(new Event('warp:seated'));
  /* at: { img:[왼쪽, 위, 너비, 높이], clip:[…], r } — 모두 이 창의 자리. 통은 표지의 통 위에 겹치며 넘어간다 */
  function settle(at) {
    const a = act; if (!a || !a.im || a.step) return; a.step = 1; clearTimeout(a.slow); clearTimeout(a.guard); a.el.style.pointerEvents = 'none'; a.el.querySelector('p')?.remove();
    const end = () => { if (act === a) { clear(); } told(); };
    if (!at || !at.img || reduce.matches) { a.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce.matches ? 160 : 320, easing: 'ease', fill: 'forwards' }).onfinish = end; a.guard = setTimeout(end, 700); told(); return; }
    a.fit(); const bx = PLACE[pick(a.k)]?.box; if (at.melt && bx) { const mw = at.clip[2], mx = at.clip[0] + mw / 2, my = at.clip[1] + at.clip[3] / 2, w = mw / bx[2], h = w * PLACE[pick(a.k)].h / PLACE[pick(a.k)].w, ch = h * bx[3]; at.img = [mx - w * bx[0], my - h * bx[1], w, h]; at.clip = [mx - mw / 2, my - ch / 2, mw, ch]; at.r = ch * .3; }
    const p = a.p, W = innerWidth, H = innerHeight, [l, t, w] = at.img, [x, y, cw, ch] = at.clip, ease = 'cubic-bezier(.42,0,.12,1)', o = { duration: OUT, easing: ease, fill: 'forwards' };
    a.im.animate([{ transform: `translate(${p.l}px,${p.t}px) scale(1)` }, { transform: `translate(${l}px,${t}px) scale(${w / p.w})` }], o);
    const go = a.el.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${y}px ${W - x - cw}px ${H - y - ch}px ${x}px round ${at.r || 0}px)` }], o);
    if (at.melt) a.im.animate([{ opacity: 1 }, { opacity: 1, offset: .46 }, { opacity: 0 }], { duration: OUT, fill: 'forwards' });
    setTimeout(told, OUT * .72);
    go.onfinish = () => { if (act !== a) return; if (at.melt) return end(); a.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }).onfinish = end; };
    a.guard = setTimeout(end, OUT + 500);
  }
  addEventListener('story:cover', e => { seat = e.detail; if (seat && act?.im && seat.work === act.k) settle(seat); });
  addEventListener('story:gone', () => { seat = null; if (act?.im) clear(); });
  addEventListener('resize', () => { if (act?.im && !act.step) act.fit(); });
  const ready = c => { const k = WORLD[c]; if (reduce.matches || act) return; const z = safe(); if (!k) return; bundle().then(() => pic(k)).then(() => { if (z && !act) z.world(k); }); };
  window.PFWarp = { enter, arrive, clear, ready, preload: c => { const k = WORLD[c]; if (k) bundle().then(() => pic(k)); }, DUR, _g: () => gpu() };
  addEventListener('pagehide', () => { clear(); fall = ''; });
})();
