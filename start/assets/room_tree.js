(root => {
  'use strict';
  const W = 2720, H = 1530, DIR = 'assets/nb3/tree/', OBJ = { dish: [78, 755, 560, 470], bag: [799, 990, 370, 412], monitor: [2007, 635, 296, 420], headset: [2160, 683, 466, 522] }, KEYS = Object.keys(OBJ);
  const TONE = { dish: [1., .74, .40], bag: [.36, .92, .62], monitor: [.92, .90, .86], headset: [.66, .72, 1.] };
  // 물건마다 빛이 나는 자리 [x, y, 깊이] · 퍼지는 크기 · 세기
  const LAMP = { dish: { p: [418, 1062, 1.74], r: .240, i: 1.15 }, bag: { p: [1000, 1118, 1.36], r: .200, i: 1.25 }, headset: { p: [2398, 985, 1.70], r: .250, i: 1.55 } };
  const V = '#version 300 es\nprecision highp float;\n', OUT = 'out vec4 o;void put(vec3 c){c=min(c,vec3(1.));o=vec4(c,max(c.r,max(c.g,c.b)));}\n';
  const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}\n`;
  const VS = V + 'layout(location=0)in vec2 a;out vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}';
  const HEAD = V + 'in vec2 v;uniform vec2 uD;uniform float uO,t;\n' + OUT + NOISE;
  // 창에서 드는 빛
  const FS = HEAD + `uniform sampler2D uE;uniform float sh;float bx(vec2 p,vec4 r,float e){vec2 a=smoothstep(r.xy-e,r.xy+e,p)*(1.-smoothstep(r.zw-e,r.zw+e,p));return a.x*a.y;}
    void main(){vec2 p=(v-.5)/uO+.5,A=vec2(1.7778,1.);vec2 bw=(p-uD*(-.25)-vec2(.29375,.64706))/vec2(.13603,.26928);float dk=1.;if(bw.x>0.&&bw.y>0.&&bw.x<1.&&bw.y<1.)dk=1.-.86*smoothstep(1.,-7.,(texture(uE,vec2(.25,0.)+bw*vec2(.15417,.73571)).r*255.-128.)*.25);
      vec2 S=vec2(.705,-.42)*A,Q=p*A,d=S-Q;float w=0.;for(int i=0;i<14;i++){float f=(float(i)+h(gl_FragCoord.xy))/14.*.92;vec2 z=(Q+d*f)/A;float so=.006+.030*f;w+=bx(z,vec4(.3821,.1976,.4971,.4857),so)+bx(z,vec4(.5050,.1946,.6201,.4857),so);}w/=14.;
      float an=atan(d.x,-d.y),wd=.60+.55*n(vec2(an*21.+t*.03,t*.03)),ds=length(Q-vec2(.89,.34));vec3 c=mix(vec3(.66,.60,.98),vec3(1.,.72,.72),smoothstep(-.1,.5,p.x-.45))*w*wd*exp(-ds*1.55)*smoothstep(.42,.56,p.y+.10*step(.4857,p.y))*sh*.17*dk;
      c+=(h(gl_FragCoord.xy)-.5)*.006*step(.004,max(c.r,c.b));put(max(c,vec3(0.)));}`;
  /* 창밖(2026-12-28): 사진을 유리에 붙이지 않고 거리마다 따로 움직인다. 하늘·산은 제자리, 도시는 아래로 올수록 조금, 전봇대와 전선은 훨씬 많이.
     유리에는 방 등이 두 겹으로 비치고, 창틀 안쪽에는 그늘이 진다. 불빛은 깜박이고 탑의 항공등이 천천히 켜졌다 꺼진다 */
  const FW = HEAD + `uniform sampler2D uV,uP;uniform float g;
    float bx(vec2 p,vec4 r,float e){vec2 a=clamp((p-r.xy)/e+.5,0.,1.)*clamp((r.zw-p)/e+.5,0.,1.);return a.x*a.y;}
    float inn(vec2 u){vec2 a=step(vec2(0.),u)*step(u,vec2(1.));return a.x*a.y;}
    float sh(vec2 p,vec4 r){vec4 e=vec4(p-r.xy,r.zw-p);return(1.-.62*exp(-max(e.y,0.)/7.))*(1.-.44*exp(-max(e.x,0.)/5.5))*(1.-.34*exp(-max(e.z,0.)/4.5))*(1.-.30*exp(-max(e.w,0.)/3.));}
    void main(){vec2 W=vec2(2720.,1530.),p=(v-.5)/uO+.5,q=(p+uD*.5512)*W;const vec4 A=vec4(1038.,301.,1353.4,744.4),B=vec4(1372.4,296.4,1688.,744.4),C=vec4(1342.,519.,1353.4,556.);float e=max(2.,fwidth(q.x)*1.4),L=bx(q,A,e)*(1.-bx(q,C,1.6)),R=bx(q,B,e),a=L+R;if(a<.003)discard;
      float s=.15*smoothstep(612.,770.,q.y);vec2 m=(p-uD*(s-1.55))*W,u=(m-vec2(990.,250.))/vec2(750.,545.);vec3 c=texture(uV,u).rgb;float y=max(c.r,max(c.g,c.b));
      // 멀리 있는 불빛은 공기 때문에 흔들린다
      float city=smoothstep(604.,622.,m.y);vec2 cl=floor(m/4.);float hh=h(cl);c*=1.+city*smoothstep(.55,.95,y)*(.34*sin(t*(1.6+3.*hh)+hh*40.)*step(.35,hh)-.05);
      // 불을 켠 방에서 내다보면 밖은 더 어둡고 색이 가라앉는다
      float sk=smoothstep(640.,380.,m.y);vec3 d=mix(vec3(dot(c,vec3(.3,.59,.11))),c,mix(1.,.62,sk))*mix(1.04,.70,sk)*vec3(.98,.99,1.05);c=mix(c,d,g);
      // 항공등 · 지나가는 비행기
      float bl=pow(.5+.5*sin(t*1.9),3.);for(int i=0;i<3;i++){vec2 b=i==0?vec2(1509.,467.):i==1?vec2(1476.,538.):vec2(1536.5,538.);vec2 o=m-b;c+=vec3(1.,.10,.07)*exp(-dot(o,o)/(i==0?7.:4.))*(i==0?bl:1.-bl)*.9;}
      float ft=mod(t,74.),fx=ft/46.;if(fx<1.){vec2 o=m-vec2(mix(1000.,1730.,fx),392.-34.*fx),w=m-vec2(mix(1000.,1730.,fx)-3.5,392.-34.*fx);c+=vec3(1.,.95,.86)*exp(-dot(o,o)/2.2)*(.40+1.1*step(.93,fract(t*.8)))+vec3(1.,.12,.08)*exp(-dot(w,w)/2.4)*step(.5,fract(t*.55))*.7;}
      // 가까이 선 전봇대와 바람에 흔들리는 전선
      vec2 k=(p-uD*(.46-1.55))*W,z=(k-vec2(934.,280.))/vec2(886.,490.);z.y+=smoothstep(.36,.80,z.x)*(.0030*sin(t*1.05+z.x*4.)+.0016*sin(t*2.3+z.x*11.));vec4 P=texture(uP,z)*inn(z);c=mix(c,P.rgb*mix(vec3(.50,.55,.66),vec3(.92,.72,.55),smoothstep(.55,1.,z.y)*step(z.x,.3))*1.02,P.a*g);
      c*=mix(1.,.88,R)*(L>R?sh(q,A):sh(q,B));
      // 유리에 비친 방: 천장등은 겹유리라 두 겹, 싱크대 등은 오른쪽에 옅게
      vec2 r=(p-uD*(.80-1.55))*W;float gl=0.;for(int i=0;i<2;i++){vec2 o=(r-vec2(1098.,437.)-float(i)*vec2(7.,3.))/vec2(43.,41.);float l=length(o);gl+=(smoothstep(1.05,.93,l)*(.72+.28*o.y)+.32*exp(-max(l-1.,0.)*2.6))*(i==0?.085:.050);}
      vec2 o2=(r-vec2(1652.,585.))/vec2(58.,30.);c+=g*(vec3(1.,.80,.53)*gl+vec3(1.,.74,.44)*.055*exp(-dot(o2,o2)*1.4)+vec3(.030,.022,.016)*(.55+.45*smoothstep(1500.,1040.,q.x)));
      c+=(h(gl_FragCoord.xy)-.5)*.008;o=vec4(max(c,vec3(0.))*a,a);}`;
  // 물건의 윤곽: 가리켰을 때만, 한 겹
  const FE = HEAD + `uniform sampler2D uE;uniform vec4 r,z;uniform vec3 c0;uniform float s,l;
    void main(){vec2 p=(v-.5)/uO+.5,q=p-uD*(s-1.55),w=(q-r.xy)/r.zw;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)discard;float d=(texture(uE,z.xy+w*z.zw).r*255.-128.)*.25;vec2 ed=min(w,1.-w)*r.zw*vec2(2720.,1530.);
      float w_=max(1.15,fwidth(d)*.9);put((mix(c0,vec3(1.),.6)*exp(-(d-.6)*(d-.6)/(w_*w_))*.86+c0*(d>0.?exp(-d/14.)*smoothstep(31.,14.,d)*.40:exp(d/1.6)*.18))*l*smoothstep(0.,26.,min(ed.x,ed.y)));}`;
  // 물건에서 나는 빛 셋과 이동하는 빛 셋: 자리(xy) · 깊이(z) · 세기(w)
  const FL = HEAD + `uniform sampler2D uZ;uniform vec4 L[6];uniform vec4 C[6];void main(){vec2 p=(v-.5)/uO+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)discard;float z=mix(.9,2.1,texture(uZ,p-uD*.1).r);
    vec3 s=vec3(0.);
    for(int i=0;i<6;i++){float I=L[i].w;if(I<.004)continue;vec2 d=(p-L[i].xy-uD*(L[i].z-1.55))*vec2(1.7778,1.);float dz=(z-L[i].z)*.62,r=C[i].w,q=(dot(d,d)+dz*dz)/(r*r),f=1./((1.+q)*(1.+q));s+=C[i].rgb*f*.62*I;}
    s=s/(1.+s);s+=(h(gl_FragCoord.xy+t)-.5)*.006*step(.004,max(s.r,max(s.g,s.b)));o=vec4(max(s,vec3(0.)),1.);}`;
  const AT = `uniform vec2 uD,px;uniform float uO;vec2 at(vec2 p,float s){return((p/vec2(2720.,1530.)+uD*(s-1.55)-.5)*uO+.5)*px;}vec4 clip(vec2 q){return vec4(q/px*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}\n`;
  const LV = V + AT + `layout(location=0)in vec2 a;layout(location=1)in vec4 e;layout(location=2)in vec4 c;layout(location=3)in float s;uniform float Rd;out vec2 u;out vec4 k;out float l;void main(){vec2 A=at(e.xy,s),B=at(e.zw,s),d=B-A;l=max(length(d),.001);d/=l;float f=a.y*.5+.5,R=Rd;vec2 q=mix(A,B,f)+d*(a.y*R)+vec2(-d.y,d.x)*a.x*R;u=vec2(a.x*R,f*l+a.y*R);k=c;gl_Position=clip(q);}`;
  const LF = V + `in vec2 u;in vec4 k;in float l;uniform float wd;` + OUT + `void main(){float y=u.y<0.?-u.y:max(0.,u.y-l),d=length(vec2(u.x,y));put(k.rgb*k.a*exp(-d*d/wd));}`;
  const SV = V + AT + `layout(location=0)in vec2 a;layout(location=1)in vec4 e;layout(location=2)in vec4 c;out vec2 u;out vec4 k;void main(){u=a;k=c;gl_Position=clip(at(e.xy,e.z)+a*max(e.w*px.y/1530.,3.));}`;
  const SF = V + `in vec2 u;in vec4 k;` + OUT + `void main(){float r=dot(u,u);if(r>1.)discard;put((mix(k.rgb,vec3(1.),.8)*exp(-r*95.)*1.5+k.rgb*(exp(-r*16.)*.42+exp(-r*4.)*.10))*k.a*(1.-r));}`;
  const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, pic = u => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(Error('room light image')); i.src = u; }), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  async function create(stage, before) {
    const local = location.protocol === 'file:'; if (local && !root.TREE_LOCAL) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + 'local.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const get = (n, v) => pic(local ? root.TREE_LOCAL[n] : `${DIR}${n}.webp?v=${v}`), [im, view, dep, pole] = await Promise.all([get('edge', '1228b'), get('view', '1228b'), get('dep', '1227h'), get('pole', '1228b')]);
    const cv = document.createElement('canvas'); cv.id = 'tree'; cv.setAttribute('aria-hidden', 'true'); const lc = document.createElement('canvas'), l2 = lc.getContext('2d', { alpha: false }); lc.width = 480; lc.height = 270; lc.setAttribute('aria-hidden', 'true'); lc.id = 'glowmap'; const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: !!root.TREE_KEEP }); if (!gl) throw Error('webgl2');
    let lost = false; const still = v => { root.ROOM_LIVE = v; try { root.RoomEnd.api?.repaint?.(); } catch {} }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.remove(); lc.remove(); still(false); });
    const prog = (vs, fs) => { const p = gl.createProgram(); for (const [ty, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; }
      return o => { gl.useProgram(p); for (const k in o) { const q = u[k]; if (!q) continue; const x = o[k]; typeof x === 'number' ? q[1] === gl.SAMPLER_2D ? gl.uniform1i(q[0], x) : gl.uniform1f(q[0], x) : q[1] === gl.FLOAT_VEC4 ? gl.uniform4fv(q[0], x) : q[1] === gl.FLOAT_VEC3 ? gl.uniform3fv(q[0], x) : gl.uniform2fv(q[0], x); } }; };
    const wind = prog(VS, FW), main = prog(VS, FS), glow = prog(VS, FL), edge = prog(VS, FE), line = prog(LV, LF), star = prog(SV, SF);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); [im, view, dep, pole].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); const f = i === 3 ? gl.RGBA : gl.RGB; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, t); if (i % 2) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, i % 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const vq = gl.createVertexArray(); gl.bindVertexArray(vq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const inst = (sizes, max) => { const st = sizes.reduce((a, b) => a + b, 0), d = new Float32Array(st * max), v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW); let o = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, st * 4, o * 4); gl.vertexAttribDivisor(i + 1, 1); o += n; }); let n = 0; return { reset() { n = 0; }, add(...a) { if (n < max) { d.set(a, n * st); n++; } }, draw() { if (!n) return; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n * st); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }, get n() { return n; } }; };
    const IL = inst([4, 4, 1], 96), IS = inst([4, 4], 16), LAND = [1381, 1132, 1.55], bend = { dish: [860, 1330], bag: [1230, 1290], headset: [1960, 1330] }, man = root.RoomEnd.manifest, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, lev = {}, hold = {}; for (const k of KEYS) lev[k] = 0;
    const depth = k => { const c = man.thumbCards?.[k]; return c?.s ?? { dish: 1.74, bag: 1.30, monitor: 1.67, headset: 1.67 }[k]; };
    let t = 0, g = 0, on = false, raf = 0, last = 0, cw = 0, ch = 0, hot = ''; const me = { cv, ease: u => { u = clamp(u); return u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); }, get lost() { return lost; } };
    function fit() { const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt((root.TREE_KEEP || 2.9e6) / Math.max(1, w * h))), a = Math.max(2, Math.round(w * d)), b = Math.max(2, Math.round(h * d)); if (a !== cw || b !== ch) { cw = cv.width = a; ch = cv.height = b; } }
    function draw() {
      if (lost || !stage.clientWidth) return; fit(); const api = root.RoomEnd.api, dl = api ? api.delta(0, 0, man.sp + 1) : [0, 0], o = stage.dataset.depth === 'webgl' || stage.dataset.depth === 'loading' ? man.overscan : 1, uD = [dl[0] / stage.clientWidth / o, dl[1] / stage.clientHeight / o], com = { uD, uO: o, t, px: [cw, ch], uE: 0 };
      IL.reset(); IS.reset(); const tr = ss(.02, .56, g), fly_ = tr > 0 && g < .66, k3 = Object.keys(LAMP), L = new Float32Array(24), C = new Float32Array(24);
      k3.forEach((k, i) => { const { p, r, i: I } = LAMP[k], q0 = bend[k], c = TONE[k], P = u => { u = clamp(u); const v = 1 - u; return [v * v * LAND[0] + 2 * v * u * q0[0] + u * u * p[0], v * v * LAND[1] + 2 * v * u * q0[1] + u * u * p[1]]; }, e = me.ease(tr), Q = P(e), z = mix(LAND[2], p[2], e), fade = 1 - ss(.56, .66, g);
        // 물건에서 나는 빛: 도착할 때 한 번 환해지고, 그 뒤에는 가리키거나 고른 만큼
        const burst = ss(.50, .60, g) * (1 - ss(.62, .98, g)) * 1.15, on_ = Math.max(burst, lev[k] * ss(.55, .8, g)) * (1 + .035 * Math.sin(t * 1.7 + i * 2));
        L.set([p[0] / W, p[1] / H, p[2], on_ * I], i * 4); C.set([...c, r], i * 4);
        L.set([Q[0] / W, Q[1] / H, z, fly_ ? 1.5 * ss(0, .08, tr) * fade : 0], 12 + i * 4); C.set([...c, .165], 12 + i * 4);
        if (fly_) { for (let j = 0; j < 26; j++) { const A = P(me.ease(tr - j * .018)), B = P(me.ease(tr - (j + 1) * .018)); IL.add(...A, ...B, ...c, .85 * (1 - j / 26) ** 1.5 * fade, z); } IS.add(...Q, z, 104, ...c, 1.25 * fade); } });
      gl.viewport(0, 0, 480, 270); gl.disable(gl.BLEND); gl.bindVertexArray(vq); glow({ ...com, uZ: 2, L, C }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); l2.drawImage(cv, 0, ch - 270, 480, 270, 0, 0, 480, 270);
       gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindVertexArray(vq); { const x = n => ((n - .5) * o + .5), a = Math.floor(x(1015 / W) * cw), b = Math.floor((1 - x(770 / H)) * ch); gl.enable(gl.SCISSOR_TEST); gl.scissor(a, b, Math.ceil(700 / W * o * cw), Math.ceil(500 / H * o * ch)); wind({ ...com, uV: 1, uP: 3, g: ss(.02, .5, g) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(vq); main({ ...com, sh: ss(0, 1, g) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      KEYS.forEach((k, i) => { if (lev[k] < .01) return; const r = OBJ[k]; edge({ ...com, r: [r[0] / W, r[1] / H, r[2] / W, r[3] / H], z: [i * .25, 0, r[2] / 2 / 1200, r[3] / 2 / 280], c0: TONE[k], s: depth(k), l: lev[k] * ss(.3, 1, g) }); gl.enable(gl.SCISSOR_TEST); const x = ((r[0] / W - .5) * o + .5) * cw, y = ((r[1] / H - .5) * o + .5) * ch, m = cw * .02; gl.scissor(Math.max(0, x - m), Math.max(0, ch - y - r[3] / H * ch * o - m), r[2] / W * cw * o + 2 * m, r[3] / H * ch * o + 2 * m); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.SCISSOR_TEST); });
      const px = ch / 1000;

      if (fly_) { gl.blendEquation(gl.MAX); line({ ...com, Rd: 14 * px + 4, wd: 34 * px * px + 5 }); IL.draw(); line({ ...com, Rd: 4 + 3.4 * px, wd: 1.2 + 2.6 * px }); IL.draw(); gl.blendEquation(gl.FUNC_ADD); star(com); IS.draw(); } // 겹친 마디가 구슬처럼 보이지 않게 더 밝은 쪽만 남긴다
    }
    function frame(now) { raf = 0; if (lost || !on) return; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; if (document.hidden || root.ROOM_SLEEP) { last = 0; setTimeout(kick, 300); return; } t = (t + dt) % 36000; g = Math.min(1, g + dt / 2.5); for (const k of KEYS) { const w = k === hot ? 1 : (hold[k] || 0) * (hot && hot !== 'monitor' ? .34 : .66); lev[k] += (w - lev[k]) * (1 - Math.exp(-dt * (w > lev[k] ? 5.5 : 3.6))); } draw(); kick(); }
    const kick = () => { if (!raf && on && !lost) raf = requestAnimationFrame(frame); };
    /* start: 빛이 갈라져 물건으로 간다(다 도착한 채로 보이려면 true) · hover: 가리킨 물건 · keep: 지금 고른 게임의 물건은 조금 밝게 */
    me.start = full => { on = true; if (full || calm) g = 1; cv.style.visibility = lc.style.visibility = 'visible'; if (calm) { t = 7; for (const k of KEYS) lev[k] = hold[k] || 0; draw(); return; } last = 0; kick(); };
    me.stop = () => { on = false; g = 0; cv.style.visibility = lc.style.visibility = 'hidden'; cancelAnimationFrame(raf); raf = 0; }; me.hover = k => { hot = k || ''; if (calm) { for (const j of KEYS) lev[j] = j === hot ? 1 : hold[j] || 0; draw(); } }; me.keep = k => { for (const j of KEYS) hold[j] = j === k ? 1 : 0; if (calm && on) me.hover(hot); };
    me.at = (T, G, L = {}) => { t = T; g = G; Object.assign(lev, L); draw(); }; new ResizeObserver(() => { if (on) draw(); }).observe(stage);
    lc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:color-dodge;visibility:hidden'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden'; stage.insertBefore(lc, before); stage.insertBefore(cv, before); fit(); draw(); still(true); return me;
  }
  root.RoomTree = { create };
})(window);
