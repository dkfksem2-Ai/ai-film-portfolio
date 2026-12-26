window.RiverCross = (() => {
  'use strict';
  const VS = '#version 300 es\nvoid main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(c*2.-1.,0.,1.);}';
  // 길이 단위: 처음 카메라 높이 = 1. 강 너비 D. SA: 별의 화면 자리(xy) · 밝기(z) · 노을기(w), TL: 꼬리가 뻗는 쪽(xy, 화면)
  const FS = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D P,G,Q;uniform vec2 S,C,PS,PH,CE,TL;uniform vec4 HR,SA;uniform float dp,F,h,D,E,m,t,night,X,ga,k0,rr,rk;uniform vec3 A;
const mat2 R1=mat2(.80,.60,-.60,.80);
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float gd(vec2 i,vec2 f){float a=h2(i)*6.2832;return dot(vec2(cos(a),sin(a)),f);}
float g2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return .5+.72*mix(mix(gd(i,f),gd(i+vec2(1,0),f-vec2(1,0)),u.x),mix(gd(i+vec2(0,1),f-vec2(0,1)),gd(i+vec2(1,1),f-vec2(1,1)),u.x),u.y);}
vec3 far(vec2 q,float l){return textureLod(P,clamp(PH+q*F/PS,vec2(.002),vec2(.998)),l).rgb;} // q: 처음 카메라에서 본 방향(오른쪽, 아래)
// 별: 흰 심, 금빛 번짐, 가는 십자 빛, 뒤로 길게 끌리는 꼬리
vec3 star(vec2 px){vec2 p=(px-SA.xy)/S.y;float r=length(p),l=length(TL),b=.86+.14*sin(t*2.3)+.05*sin(t*7.1);vec2 a=abs(p);
 vec3 c=vec3(1.,.95,.84)*(exp(-r*r*9000.)*1.6+exp(-r*70.)*.8)+vec3(1.,.74,.42)*(exp(-r*17.)*.42+exp(-r*5.)*.13)+vec3(1.,.86,.62)*(exp(-a.y*420.-a.x*13.)+exp(-a.x*420.-a.y*17.))*.55;
 if(l>.001){vec2 d=TL/l;float u=dot(p,d),v=abs(p.x*d.y-p.y*d.x),k=clamp(u/l,0.,1.);if(u>0.&&u<l){float w=.0010+.0062*k;c+=vec3(1.,mix(.86,.60,k),mix(.62,.34,k))*(exp(-v*v/(w*w))*.75+exp(-v*110.)*.16)*pow(1.-k,1.7);float g=fract(sin(floor(k*46.-t*2.)*78.2+floor(v*900.)*37.7)*43758.5);c+=vec3(1.,.78,.5)*step(.955,g)*exp(-v*v/(w*w*9.))*(1.-k)*.7;}}
 return c*SA.z*b;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,S.y*dp-gl_FragCoord.y)/dp;float al=A.z>0.?smoothstep(A.x,A.y,px.y):1.;if(al<=0.){o=vec4(0);return;}
 vec2 q=(px-C)/F;vec3 rd=vec3(q.x,-q.y,1.),ro=vec3(X,h,m);vec3 col;float tw=rd.y<-1e-5?h/-rd.y:1e9;
 // 건너편 그림: 기슭(D)에서 먼 산(E)까지 줄마다 다른 거리에 서 있다고 보고, 앞으로 간 만큼 다가온다
 float rq=q.y,b=(E-D)*D,r0=rq*(E-m)/E,de=E;if(rq>0.){float k=E+rq*b;r0=(k-sqrt(max(0.,k*k-4.*b*rq*(E-m))))/(2.*b);de=E-b*r0;}
 if(m+tw>D){col=far(vec2((q.x*(de-m)+X)/de,r0),0.);
 }else{
  vec2 w=vec2(X+rd.x*tw,m+tw);float d=tw,fr=1./(1.+d*d*.10),fw=1./(1.+d*.55);
  vec2 g=w*vec2(1.25,.80);float e=.012;
  #define WV(p) (g2(R1*p*1.7+vec2(t*.07,t*.20))*.55+g2(R1*R1*p*5.3+vec2(-t*.17,t*.36))*.25+g2(R1*R1*R1*p*14.+vec2(t*.26,-t*.44))*.105+g2(p*41.+vec2(-t*.5,t*.6))*.042*fr)
  float a0=WV(g);vec2 n=vec2(WV((g+vec2(e,0.)))-a0,WV((g+vec2(0.,e)))-a0)/e*.16; // 물결의 기울기
  float up=-rd.y/length(rd),fre=clamp(.05+.95*pow(1.-up,4.2),0.,.94)*mix(.8,1.,night);
  float dz=max(.02,D-w.y),rip=clamp(.5+n.y*1.6,0.,1.4);vec3 rf=vec3(0);float ws=0.;
  for(int i=0;i<9;i++){float k=(float(i)+.5)/9.,y=k*k*1.55+abs(n.y)*.12,wt=1.-.55*k;vec2 b=vec2(w.x+rd.x*dz+n.x*dz*.045,y);vec3 c=far(vec2(b.x,1.-b.y)/D,2.3+1.1*k);rf+=c*(.16+3.1*dot(c,vec3(.4,.45,.15)))*wt;ws+=wt;}
  rf=rf/ws*(.35+1.35*rip); // 기슭 불빛이 물결 면마다 끊겼다 이어지며 아래로 길게 늘어진다
  vec3 deep=mix(vec3(.050,.066,.168),vec3(.012,.019,.046),night),sk=mix(vec3(.125,.108,.255),vec3(.046,.058,.112),night);
  col=deep+sk*(clamp(.30+n.y*.95+n.x*.35,0.,1.2))*mix(.62,.8,night);
  float gx=pow(clamp(n.y*1.15+n.x*.25,0.,1.),3.);col+=mix(vec3(.80,.42,.30),vec3(1.,.62,.30),night)*gx*(.10+.55*pow(n2(w*vec2(2.6,.35)+3.),3.));
  col=mix(col,rf,fre);
  // 별이 물에 내는 빛의 길: 물결마다 되비친 방향이 별을 향하는 만큼 반짝인다
  if(SA.z>.002){vec3 sd=normalize(vec3((SA.x-C.x)/F,(C.y-SA.y)/F,1.)),N=normalize(vec3(-n.x*.55,1.,-n.y*.85)),rr=reflect(normalize(rd),N);float mm=max(dot(rr,sd),0.),gl=pow(n2(w*vec2(7.,3.4)+vec2(t*.5,-t*.8)),2.);col+=(vec3(1.,.80,.50)*pow(mm,700.)*(1.2+4.*gl)+vec3(1.,.62,.34)*pow(mm,70.)*.34+vec3(.85,.42,.30)*pow(mm,12.)*.10)*SA.z;}
  col+=vec3(.50,.23,.13)*SA.w*fre*exp(-pow((px.x-SA.x)/(S.x*.42),2.))*(.5+rip*.5);
  o=vec4(col,1.)*al;o.rgb+=(h2(px+fract(t))-.5)*.012*al;return;}
 // 언덕 동네 그림: 강기슭 나무 뒤에 서서 같은 흐름으로 다가온다. 기슭이 화면 밖으로 빠지면 그 그림만 남는다
 if(ga>0.){float g=q.y/rr;if(g<1.){vec2 u=(CE+(px-C+vec2(X*F/(E-m),0.))/mix(k0,rk,max(g,0.))-HR.xy)/HR.zw;u=1.-abs(1.-abs(u));vec3 hc=texture(G,u).rgb;float sl=.42*SA.w*smoothstep(.34,0.,length((u-vec2(.42508,.42694))*vec2(1.3333,1.)));if(sl>0.)hc=mix(hc,texture(Q,u).rgb,sl);col=mix(col,hc,ga*smoothstep(1.,.90,g));}}
 // 별빛이 번지는 하늘. 산마루에 가까워질수록 노을기가 돈다
 {float hy=(px.y-SA.y)/S.y,hx=(px.x-SA.x)/S.x,sk=smoothstep(.10,-.02,(px.y-SA.y)/S.y);vec3 w=vec3(1.,.58,.30)*exp(-hy*hy*34.)*exp(-hx*hx*7.)*.40+vec3(.90,.42,.34)*exp(-hy*hy*7.)*exp(-hx*hx*3.)*.16;col=1.-(1.-col)*(1.-w*SA.w*(1.-.86*ga)*(.35+.65*sk));}
 col+=star(px);col+=(h2(px+fract(t))-.5)*.010;o=vec4(col,1.)*al;}`;
  function create(box, before, small, done) {
    const cv = document.createElement('canvas'); cv.className = 'ds-cross'; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (k, x) => { const s = gl.createShader(k); gl.shaderSource(s, x); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    let p; try { p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); } catch (e) { console.warn(e); return null; }
    gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); const U = {}, set = o => { for (const k in o) { const l = k in U ? U[k] : U[k] = gl.getUniformLocation(p, k), x = o[k]; if (l) typeof x === 'number' ? gl.uniform1f(l, x) : gl['uniform' + x.length + 'fv'](l, x); } };
    gl.uniform1i(gl.getUniformLocation(p, 'P'), 0); gl.uniform1i(gl.getUniformLocation(p, 'Q'), 1); gl.uniform1i(gl.getUniformLocation(p, 'G'), 2);
    const me = { cv, ready: false, dead: false, W: 0, H: 0, q: 1, size, paint, far: [1, .4136], ph: [.4993, .680], bank: .9728 };
    const img = async (u, unit, wrap) => { const m = new Image(); m.src = u; await m.decode(); await new Promise(requestAnimationFrame); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return m; };
    const fail = () => { if (me.dead) return; me.dead = true; me.ready = false; cv.remove(); done(false); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
    const src = k => window.PF_BANDS?.[k] || `assets/ds/${k}${small ? '-m' : ''}.webp`;
    const pack = location.protocol === 'file:' && !window.PF_BANDS?.far ? new Promise((r, x) => { const s = document.createElement('script'); s.src = 'assets/ds/local.js'; s.onload = r; s.onerror = x; document.head.append(s); }) : Promise.resolve();
    pack.then(() => Promise.all([img(src('far'), 0, gl.CLAMP_TO_EDGE), img(window.PF_BANDS?.sunhill || `start/assets/nb3/fly/sunhill${small ? '-m' : ''}.webp`, 1, gl.CLAMP_TO_EDGE), img(src('hill'), 2, gl.CLAMP_TO_EDGE)])).then(() => { me.ready = true; done(true); }).catch(e => { console.warn(e); fail(); });
    box.insertBefore(cv, before);
    function size(W, H) { me.W = W; me.H = H; const d = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.3e6 / (W * H))) * me.q, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } me.dp = w / W; }
    let slow = 0, prev = 0;
    // v: { x, y 소실점(화면) · F 초점거리 · m 앞으로 간 거리 · E 먼 산까지의 거리 · X 옆으로 비킨 거리 · night 물빛 · a0, a1 위쪽을 비워 두는 자리 · ga 언덕 동네 그림의 진하기 · sa 별 · tl 꼬리 }
    function paint(now, v) {
      if (!me.ready || me.dead) return; const gap = now - prev; prev = now; if (gap > 34 && gap < 120) { if (++slow > 30 && me.q > .5) { slow = 0; me.q *= .8; size(me.W, me.H); } } else slow = Math.max(0, slow - 1);
      set({ S: [me.W, me.H], dp: me.dp, C: [v.x, v.y], PS: [v.pw, v.pw * me.far[1] / me.far[0]], PH: me.ph, CE: v.ce || [0, 0], HR: v.hr || [0, 0, 1, 1], ga: v.ga || 0, k0: v.k0 || 1, rr: v.rr || 1, rk: v.rk || 1, F: v.F, h: v.h || 1, D: v.D, E: v.E || 14, m: v.m, X: v.X, t: now / 1000 % 4000, night: v.night, A: v.a1 > 0 ? [v.a0, v.a1, 1] : [0, 0, 0], SA: v.sa || [0, 0, 0, 0], TL: v.tl || [0, 0] });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return me;
  }
  return { create };
})();
