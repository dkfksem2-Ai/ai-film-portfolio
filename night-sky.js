window.PFSky = (() => {
  'use strict';
  const HEAD = '#version 300 es\nprecision highp float;\n';
  const VS = HEAD + 'void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(c*2.-1.,0.,1.);}';
  const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
  // 구름 속을 지나는 안개: 부드러운 덩어리들이 가운데에서 바깥으로 자라며 스쳐 지나간다. q 화면 자리(세로 1), g 지나온 거리
  const MIST = `vec4 mist(vec2 q,float g){vec3 a=vec3(.120,.128,.200),b=vec3(.430,.395,.485);float s=0.,w=0.;for(int i=0;i<3;i++){float u=g+float(i)/3.,p=fract(u),k=floor(u)*3.+float(i),z=mix(3.3,.42,sqrt(p));vec2 e=q*z+vec2(h2(vec2(k,3.7)),h2(vec2(k,9.1)))*37.;e+=(vec2(n2(e*1.7+3.),n2(e*1.7+11.))-.5)*.75;float n=n2(e)*.44+n2(e*2.13+4.)*.25+n2(e*4.7+9.)*.15+n2(e*10.3+2.)*.10+n2(e*22.+5.)*.06,o=sin(p*3.14159);s+=n*o;w+=o;}s/=w;float d=clamp((s-.5)*1.45+.5+.08*(1.-length(q)*.9),0.,1.);return vec4(mix(a,b,smoothstep(.24,.80,d)),smoothstep(.10,.60,s));}
`;
  const FS = HEAD + `uniform vec2 R,C,M;uniform mat3 B;uniform vec3 P;uniform vec4 L,Fl;uniform float f,k,t,g,ms,op,ga,h1_,h2_,hw,Q,al,cr;uniform sampler2D uS,uD;out vec4 o;
` + NOISE + MIST + `const float PF=1056.;
float tri(float x){return .90-abs(mod(x,1.80)-.90);}
// 수평으로 보이는 하늘과 구름 바다(사진). 옆으로 넘어가면 접어서 잇는다
vec3 sea(vec3 d){float a=atan(d.x,d.z),s=a<0.?-1.:1.,l=length(d.xz),b=tri(abs(a)),X=tan(b)*s*PF,Y=d.y/max(l,1e-4)/cos(b)*PF;vec2 z=vec2(1376.,744.);
 if(Y<0.){vec2 gp=vec2(X,PF)/max(-Y,26.);vec2 w=vec2(n2(gp*1.5+vec2(t*.050,0.)),n2(gp*1.5+vec2(7.3,t*.064)))-.5;w+=(vec2(n2(gp*4.+vec2(3.1,t*.10)),n2(gp*4.+vec2(11.7,t*.12)))-.5)*.4;X+=w.x*-Y*.085;Y+=w.y*-Y*.060;}
 vec2 uv=vec2(z.x+X,z.y-Y)/vec2(2752.,1536.);float lo=max(0.,log2(PF/f*M.x));vec3 c=textureLod(uS,clamp(uv,vec2(.002),vec2(.998)),lo).rgb;
 if(Y>0.){float v=dot(c,vec3(.34)),bs=dot(textureLod(uS,uv,3.5).rgb,vec3(.34)),pk=smoothstep(.05,.30,v-bs);c*=1.+pk*(.75*sin(t*(1.+2.6*h2(floor(uv*vec2(420.,234.))))+40.*h2(floor(uv*vec2(420.,234.))+7.)));
  float up=smoothstep(.20,.03,uv.y);if(up>0.){float sx=abs(mod(uv.x*.86+.31,.68)-.34)+.015;vec3 c2=textureLod(uS,vec2(sx,clamp(.235-uv.y*.9,.004,.47)),lo).rgb;c=mix(c,c2*vec3(1.05,1.12,1.18)+vec3(.004,.010,.014),up);}}
 return c;}
// 구름 한 층: 카메라에서 아래로 h 미터, 두께 T. 사진의 밝고 두꺼운 데를 높이로 보고 광선을 걸어 내려가 가려짐과 원근을 만든다
vec4 deck(vec3 d,float h,float W,vec2 of,float T,mat2 ro){if(h<=1.||d.y>-.035)return vec4(0.);T=min(T,h*mix(.10,.36,smoothstep(150.,800.,h)));vec2 e=d.xz/-d.y;float pa=1./f,s=h/-d.y,lo=log2(max(1.,s*pa*pow(-d.y,-.55)*1728./W*M.x)),jt=h2(gl_FragCoord.xy+fract(t)*9.)*.5;int N=int(Q);float dy=T/float(N),y=T*(1.)-dy*jt;vec2 u;vec4 c=vec4(0.);float ph=0.,py=T;bool hit=false;
 for(int i=0;i<N;i++){u=ro*(e*max(h-y,1.)+of)/W;float H_=textureLod(uD,u,max(lo,4.6)).a;H_=smoothstep(.10,1.,H_)*T;if(H_>y){float a=H_-y,b=max(py-ph,1e-3);y=mix(y,py,a/(a+b));hit=true;break;}ph=H_;py=y;y-=dy;}
 if(!hit)y=0.;u=ro*(e*max(h-y,1.)+of)/W;c=textureLod(uD,u,lo-.35);float mg=clamp(-log2(max(s*pa*1728./W,1e-4)),0.,4.);if(mg>.3){float n=n2(u*W*.030)*.6+n2(u*W*.085)*.4;c.a=clamp(c.a+(n-.5)*.34*min(mg,1.6)*smoothstep(.02,.5,c.a),0.,1.);c.rgb*=1.+(n-.5)*.30*min(mg,1.6);}
 c.a*=smoothstep(.0,.14,c.a);float dl=y/T;c.rgb*=mix(.60,1.05,smoothstep(.0,.75,dl));float hz=1.-exp(-s/11000.);c.rgb=mix(c.rgb,vec3(.15,.14,.20),hz);c.a=mix(c.a,1.,smoothstep(.10,.55,hz)*.8);return c;}
vec3 city(vec3 d,float h){vec2 p=d.xz/-d.y*h+P.xz;float n=n2(p/900.+3.),r=0.;for(int i=0;i<2;i++){vec2 q=p/(i==0?46.:120.)+float(i)*5.,e=fract(q)-.5;float a=h2(floor(q));r+=step(.62,a)*exp(-dot(e,e)*26.)*(i==0?.9:.6);}float ro=exp(-pow(abs(fract(p.x/420.+.12*sin(p.y/600.))-.5)*26.,2.))+exp(-pow(abs(fract(p.y/510.+.1*sin(p.x/700.))-.5)*30.,2.));ro*=n2(p/26.)*n2(p/90.+4.)*2.2;return vec3(1.,.60,.25)*(r*.60+ro*.22)*smoothstep(.30,.75,n)*.8+vec3(.050,.034,.026)*smoothstep(.2,.8,n)+vec3(.008,.011,.020);}
void main(){vec2 fc=gl_FragCoord.xy,q=(fc-C)/f;float r=max(length(q),1e-5),th=mix(atan(r),2.*atan(r*.5),k);vec3 d=B*vec3(q/r*sin(th),cos(th));
 float el=asin(clamp(d.y,-1.,1.)),ed=d.y/max(length(d.xz),1e-4)/cos(tri(abs(atan(d.x,d.z)))),wz=smoothstep(-.70,-.40,ed+.16*(n2(d.xz*6.)-.5)+.08*(n2(d.xz*17.)-.5))*hw;vec3 c=vec3(0.);float a=0.;
 if(wz<1.){float cs=max(0.,-d.y);if(op>0.&&d.y<-.02){c=city(d,P.y)*ga;}a=op;
  vec4 w2=deck(d,P.y-h2_,2300.,P.xz+vec2(t*9.+700.,300.),30.,mat2(.80,.60,-.60,.80));w2.rgb=mix(vec3(dot(w2.rgb,vec3(.33))),w2.rgb,.66)*vec3(.43,.47,.55);w2.a*=smoothstep(0.,130.,P.y-h2_);c=1.-(1.-c)*(1.-clamp(w2.rgb,0.,1.)*w2.a);a=mix(a,1.,w2.a);
  vec4 w1=deck(d,P.y-h1_,3600.,P.xz+vec2(t*15.,0.),52.,mat2(1.));w1.rgb=mix(vec3(dot(w1.rgb,vec3(.33))),w1.rgb,.72)*vec3(.78,.80,.86);w1.a*=smoothstep(0.,190.,P.y-h1_);c=1.-(1.-c)*(1.-clamp(w1.rgb,0.,1.)*w1.a);a=mix(a,1.,w1.a);}
 if(wz>0.){vec3 z=sea(d);z=1.-(1.-clamp(z,0.,1.))*(1.-vec3(.050,.058,.098)*smoothstep(.02,-.10,d.y));
  c=mix(c*1.,z,wz);a=mix(a,1.,wz);}
 // 날아오는 빛이 구름과 하늘에 번진다
 if(L.z+Fl.x>.002){vec2 e=(fc-L.xy)/R.y;float r2=dot(e,e),lu=dot(c,vec3(.34)),bl=step(d.y,0.);c+=vec3(1.,.72,.42)*(L.z*(exp(-r2*22.)*.30+exp(-r2*4.)*.10)+Fl.x*exp(-r2*2.4)*.22)*mix(.10,.30+2.6*lu,bl);}
 if(ms>.001){vec4 m=mist((fc-R*.5)/R.y,g);float w=clamp(ms*2.2-(1.-m.a)*1.25*(1.-ms)-.10*(1.-ms),0.,1.);w=w*w*(3.-2.*w);c=mix(c,m.rgb,w);a=mix(a,1.,w);}
 float vg=1.-cr*.55*smoothstep(.45,1.25,length((fc-R*.5)/R.y)*1.05);c*=vg;c+=(h2(fc+fract(t)*61.)-.5)*.012;c=max(c,0.);a*=al;o=vec4(c*a,a);}`;
  const FM = HEAD + 'uniform vec2 R;uniform float g,a;out vec4 o;\n' + NOISE + MIST + 'void main(){vec2 fc=gl_FragCoord.xy;vec4 m=mist((fc-R*.5)/R.y,g);float w=clamp(a*2.2-(1.-m.a)*1.25*(1.-a)-.10*(1.-a),0.,1.);w=w*w*(3.-2.*w);vec3 c=m.rgb+(h2(fc)-.5)*.012;o=vec4(c*w,w);}';
  const prog = (gl, f) => { const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, x); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); let ok = 0; const u = {}; return { p, done: () => ok || (ok = gl.getProgramParameter(p, gl.LINK_STATUS) ? 1 : -1, ok < 0 && console.warn('sky', gl.getProgramInfoLog(p), gl.getShaderInfoLog(gl.getAttachedShaders(p)[1])), ok), use(o) { gl.useProgram(p); for (const n in o) { const l = n in u ? u[n] : u[n] = gl.getUniformLocation(p, n), x = o[n]; if (!l) continue; typeof x === 'number' ? gl.uniform1f(l, x) : x.length === 9 ? gl.uniformMatrix3fv(l, false, x) : gl['uniform' + x.length + 'fv'](l, x); } } }; };
  // 두 화면(인트로 창과 홈)이 같은 값을 갖는 시계: 안개가 지나가는 거리
  const pace = () => ((performance.timeOrigin + performance.now()) / 1000 % 3600) * .62;
  const mist = gl => { const p = prog(gl, FM); return { ready: () => p.done() > 0, draw(w, h, a) { if (p.done() < 0) return; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p.use({ R: [w, h], g: pace(), a }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); } }; };
  function create(box, before, small, done, base = '') {
    const cv = document.createElement('canvas'); cv.className = 'ds-sky';
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const P = prog(gl, FS), me = { cv, ready: false, dead: false, W: 0, H: 0, d: 1, q: 1, size, paint, clock: 0 };
    const fail = () => { if (me.dead) return; me.dead = true; cv.remove(); done(false); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
    const T = {}, bmp = async n => { const u = window.PF_BANDS?.[n] || `${base}assets/ds/${n}${small ? '-m' : ''}.webp?v=0101`; try { const r = await fetch(u); if (!r.ok) throw 0; return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { const i = new Image(); i.src = u; await i.decode(); return i; } };
    const an = gl.getExtension('EXT_texture_filter_anisotropic'), wait = () => new Promise(r => setTimeout(r, 0));
    const up = async (n, i, wrap) => { const t = T[n] = gl.createTexture(), w = i.width, h = i.height, G2 = gl.TEXTURE_2D; let y = 0; gl.bindTexture(G2, t); gl.texStorage2D(G2, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(G2, a, b); if (an) gl.texParameterf(G2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      while (y < h) { const m = Math.min(256, h - y); gl.bindTexture(G2, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(G2, 0, 0, y, w, m, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); y += m; await wait(); } gl.bindTexture(G2, t); gl.generateMipmap(G2); i.close?.(); };
    const local = location.protocol === 'file:' && !window.PF_BANDS?.sea ? new Promise((r, x) => { const s = document.createElement('script'); s.src = base + 'assets/ds/local.js'; s.onload = r; s.onerror = x; document.head.append(s); }) : Promise.resolve();
    local.then(() => Promise.all([bmp('sea').then(i => up('sea', i, gl.CLAMP_TO_EDGE)), bmp('deck').then(i => up('deck', i, gl.REPEAT))])).then(() => { if (P.done() < 0) return fail(); gl.bindVertexArray(gl.createVertexArray()); me.ready = true; done(true); }).catch(e => { console.warn(e); fail(); });
    box.insertBefore(cv, before);
    function size(W, H) { me.W = W; me.H = H; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt((small ? 1.05e6 : 2.6e6) / (W * H))) * me.q, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } me.d = d; }
    let prev = 0, slow = 0, lagged = 0;
    /* S: pitch · yaw · roll(라디안), f 초점(css px), k 어안 정도, pos [좌우, 높이, 앞] 미터, mist, op 구름 틈을 막는 정도(0이면 뒤의 3D 서울이 비친다), ga 틈으로 새는 도시 불빛, lamp [x, y, 세기, 깊이], flash, al */
    function paint(now, S) {
      if (!me.ready || me.dead) return; const gap = now - prev; lagged = gap > 90 ? lagged + 1 : 0; const dt = prev ? Math.min(lagged > 1 ? .5 : .05, gap / 1000) : 0; prev = now; if (!S.still) me.clock += dt;
      if (gap > 24 && gap < 1600) { slow += gap > 90 ? 12 : 1; if (slow > 60 && me.q > (gap > 90 ? .35 : .55)) { slow = 0; me.q = Math.max(.35, me.q * (gap > 90 ? .65 : .82)); size(me.W, me.H); } } else slow = Math.max(0, slow - 1);
      const w = cv.width, h = cv.height, d = me.d, cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), cy = Math.cos(S.yaw || 0), sy = Math.sin(S.yaw || 0), cr = Math.cos(S.roll || 0), sr = Math.sin(S.roll || 0);
      const F = [sy * cp, sp, cy * cp], X0 = [cy, 0, -sy], U0 = [-sy * sp, cp, -cy * sp], X = X0.map((v, i) => v * cr + U0[i] * sr), U = U0.map((v, i) => v * cr - X0[i] * sr), l = S.lamp;
      gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); for (const [i, n] of ['sea', 'deck'].entries()) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n]); }
      P.use({ R: [w, h], C: [w / 2, h / 2 + (S.cy || 0) * d], M: [small ? .60 : 1, 0], B: [...X, ...U, ...F], P: [S.pos[0], S.pos[1], S.pos[2]], L: l ? [l[0] * d, h - l[1] * d, l[2], l[3]] : [0, 0, 0, 0], Fl: [S.flash || 0, 0, 0, 0], f: S.f * d, k: S.k, t: me.clock % 4000, g: pace(), ms: S.mist || 0, op: S.op ?? 1, ga: S.ga ?? 1, h1_: S.h1 ?? 1700, h2_: S.h2 ?? 1240, hw: S.hw ?? 1, Q: small ? 9 : 16, al: S.al ?? 1, cr: S.vig || 0 });
      gl.uniform1i(gl.getUniformLocation(P.p, 'uS'), 0); gl.uniform1i(gl.getUniformLocation(P.p, 'uD'), 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return me;
  }
  return { create, mist, pace };
})();
