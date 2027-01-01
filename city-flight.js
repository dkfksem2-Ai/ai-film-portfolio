window.CityFlight = (() => {
  'use strict';
  const S = 2.2, END = 5.23, ROOF = 290, HW = 17.5, BANK = -79.5;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* ---------- 길 ---------- */
  const road = z => 25 * Math.sin(z / 92 + .55) * ss(-10, 130, z) * (1 - ss(640, 770, z)), slope = z => (road(z + 1) - road(z - 1)) / 2;
  const curve = T => { const n = T.length, d = []; for (let i = 0; i < n - 1; i++) d.push((T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0])); const m = T.map((_, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return p => { let i = 0; while (i < n - 2 && p > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], u = clamp((p - T[i][0]) / h), v = u * u, w = v * u; return (2 * w - 3 * v + 1) * T[i][1] + (w - 2 * v + u) * h * m[i] + (3 * v - 2 * w) * T[i + 1][1] + (w - v) * h * m[i + 1]; }; };
  const zAt = curve([[0, 772.5], [.35, 770.6], [.75, 762], [1.15, 728], [1.6, 660], [2.1, 560], [2.6, 450], [3.1, 342], [3.6, 236], [4.0, 126], [4.35, 56], [4.7, 2], [5.0, -25], [END, -37.3], [5.7, -45]]);
  const yAt = curve([[-37.3, 76], [4.5, 86.4], [60, 91], [130, 92], [210, 93], [300, 97], [380, 103], [450, 111], [520, 124], [590, 152], [650, 190], [700, 232], [735, 264], [758, 284], [766, 291.9], [770, 292.5], [786, 292.6]]);
  const off = curve([[-40, 0], [30, 0], [90, 3], [160, 9.4], [235, -1], [300, -8], [350, 0], [420, 9.4], [480, 1], [545, -9.8], [620, -2], [700, 3], [770, 0], [790, 0]]);
  let up_ = 0; const at = t => { const z = zAt(t); return [road(z) + off(z), yAt(z) + up_ * ss(3.5, END, t), z]; };
  // 자리에서 시선 · 기울기를 뽑는다: 조금 앞을 보고, 도는 쪽 날개를 내린다
  function pose(t, tall, wide) {
    t = clamp(t, 0, END); up_ = tall ? 25 : 0; const p = at(t), h = .10, a = at(clamp(t - h, 0, END)), b = at(clamp(t + .34, 0, END)), c = at(clamp(t + .17, 0, END)), dz = Math.max(.5, p[2] - b[2]), go = ss(.5, 1.3, t), out = ss(4.0, 4.8, t);
    const yaw = Math.atan2(b[0] - p[0], dz) * .82 * go * (1 - out * .6), y0 = Math.atan2(c[0] - a[0], Math.max(.5, a[2] - c[2])), y1 = Math.atan2(at(clamp(t + .5, 0, END))[0] - c[0], Math.max(.5, c[2] - at(clamp(t + .5, 0, END))[2]));
    const turn = (y1 - y0) * go * (1 - out), dive = Math.atan2(b[1] - p[1], dz) / Math.PI * 180, edge = ss(.1, .75, t) * (1 - ss(.95, 1.7, t));
    const pitch = mix(mix(-13, dive * .62 - 9.5, go), tall ? -17.5 : -10.5, out) - edge * 17, roll = clamp(-turn * 1.15, -.56, .56) * 180 / Math.PI;
    return { p, yaw: yaw * 180 / Math.PI * (1 - ss(4.5, END, t)), pitch, roll: 12.5 * Math.tanh(roll / 19) * (1 - ss(4.3, 4.9, t)), f: mix(mix(.50, .46, ss(.4, 1.4, t)), wide, ss(4.1, END, t)) };
  }
  // 강 그림판의 말로: [x, y, z, yaw, pitch, roll, f]
  const pull = (t, tall, wide) => { const q = pose(t, tall, wide); return [1450 - S * q.p[0], S * q.p[1], S * q.p[2], 180 + q.yaw, q.pitch, q.roll, q.f]; };

  /* ---------- 셰이더 ---------- */
  const LIB = `
  precision highp float;precision highp int;
  uniform vec3 eye;uniform float t,mir,wet;uniform vec2 fogK;
  float h1(float n){return fract(sin(n*127.1+.7)*43758.5453);}
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08;}
  float road(float z){return 25.*sin(z/92.+.55)*smoothstep(-10.,130.,z)*(1.-smoothstep(640.,770.,z));}
  // 거리에서 올라오는 빛: 바닥일수록 따뜻하고 길 위가 가장 밝다
  vec3 street(vec3 p){float d=abs(p.x-road(p.z)),n=exp(-max(d-16.,0.)/26.);return (vec3(1.,.60,.30)*exp(-p.y/15.)*1.25+vec3(.86,.62,.56)*exp(-p.y/48.)*.34)*(.30+.70*n);}
  vec3 dome(vec3 n){return mix(vec3(.055,.050,.070),vec3(.060,.098,.190),n.y*.5+.5);}
  // 공기: 낮은 곳은 거리 불빛을 머금어 누렇고, 위로 갈수록 푸르다. 멀수록 짙다
  vec4 air(vec3 p){vec3 d=p-eye;float L=length(d),H=78.,a=max(-eye.y,-30.)/H,y=d.y/H;float od=exp(a)*(abs(y)>.001?(1.-exp(-y))/y:1.);float f=1.-exp(-od*L*fogK.x-L*fogK.y);float m=mix(eye.y,p.y,.62);
    vec3 c=mix(vec3(.085,.052,.046),vec3(.016,.025,.056),smoothstep(-8.,80.,m));c+=vec3(.085,.044,.022)*exp(-max(p.y,0.)/20.)*smoothstep(30.,260.,L)*smoothstep(900.,300.,L);c=mix(c,vec3(.019,.022,.044),smoothstep(420.,1300.,L));return vec4(c,f);}
  vec3 mixAir(vec3 c,vec3 p){if(!(c.r+c.g+c.b<800.))c=vec3(.02);vec4 a=air(p);return mix(c,a.rgb,a.a);}
  vec3 env(vec3 r){float u=atan(r.x,-r.z);vec3 c=mix(vec3(.17,.10,.085),vec3(.030,.050,.110),smoothstep(-.25,.5,r.y));return c+pow(n2(vec2(u*7.,r.y*5.)),5.)*vec3(.5,.36,.26)*smoothstep(.5,-.1,r.y);}
  `;
  /* 환경 반사(81차): 길 위 일곱 자리에서 미리 찍은 사방 그림 가운데 가까운 셋을 잇는다. 반사된 빛이 협곡의 벽 · 길 · 앞뒤에 닿는 자리로 시차를 맞춘다.
     한 번 찍어 둔 그림이라 차는 비치지 않고, 여러 번 튀는 빛(GI)이 아니다. ro: 0 거울 ~ 1 무광(흐린 밉맵으로 대신한 근사) */
  const PRA = `
  uniform samplerCube P0,P1,P2;uniform vec3 pc0,pc1,pc2;uniform vec2 prK;
  vec4 cu_(vec3 p,vec3 h,float l,float par){float w=p.z<pc1.z?clamp((p.z-pc0.z)/max(pc1.z-pc0.z,1.),0.,1.):1.+clamp((p.z-pc1.z)/max(pc2.z-pc1.z,1.),0.,1.);return w<1.?mix(textureLod(P0,h-pc0*par,l),textureLod(P1,h-pc1*par,l),w):mix(textureLod(P1,h-pc1*par,l),textureLod(P2,h-pc2*par,l),w-1.);}
  // 사방에서 모여드는 빛: 가장 흐린 밉맵을 벽이 보는 쪽으로 읽는다
  vec3 irr_(vec3 p,vec3 n){if(prK.x<.01)return vec3(.10,.10,.12);vec4 a=cu_(p,n,prK.y-1.,0.);vec3 e=a.rgb+dome(n)*(1.-clamp(a.a,0.,1.));float y=dot(e,vec3(.3,.5,.2)),k=max(0.,y-.10);e=mix(vec3(y),e,mix(.9,.38,smoothstep(.08,.30,y)))*min(1.,(min(y,.10)+k/(1.+k*9.))/max(y,1e-3));return mix(vec3(.10,.10,.12),e,prK.x);} // 전광판 하나가 온 벽을 그 색으로 물들이지 않게: 센 빛은 눌러 담고 색을 뺀다
  `;
  const PRB = PRA + `
  vec3 hit_(vec3 p,vec3 r){float xc=road(p.z+r.z*16.),tx=((r.x>0.?xc+20.5:xc-20.5)-p.x)/(abs(r.x)<1e-3?1e-3:r.x),ty=r.y<-.001?-p.y/r.y:900.,tz=105./max(abs(r.z),1e-3);if(tx<1.5)tx=38.;return p+r*min(min(tx,ty),tz);}
  vec3 refl_(vec3 p,vec3 r,float ro){vec3 sk=env(r);if(prK.x<.01)return sk;vec3 h=hit_(p,r);float l=max(ro*(prK.y-1.),log2(max(length(fwidth(r))*exp2(prK.y)*.55,1.)));l=min(l,prK.y-1.);
    vec4 a=cu_(p,h,l,1.);return mix(sk,a.rgb+sk*(1.-clamp(a.a,0.,1.)),prK.x);}
  vec3 board_(vec3 p,vec3 n){float z=p.z;vec3 q,c;if(z>541.){q=vec3(24.,126.,612.);c=vec3(1.05,.56,.34);}else if(z>366.){q=vec3(-24.,91.,470.);c=vec3(1.15,.70,.54);}else if(z>195.){q=vec3(24.,82.,262.);c=vec3(.85,.66,.40);}else{q=vec3(-23.,72.,128.);c=vec3(.14,.80,1.15);}q.x=q.x*.55+road(q.z);vec3 d=q-p;d.z+=9.;float r=dot(d,d);return c*(.35+.65*max(0.,dot(normalize(d),n)))*900./(r+900.)*smoothstep(95.,30.,sqrt(r));}
  float svf(vec3 p){return .30+.70*smoothstep(0.,170.,p.y);} // 협곡 아래일수록 하늘이 좁다
  `;
  const TNT = `
  vec3 kelvin(float a){return a<.36?mix(vec3(1.42,.84,.44),vec3(1.24,.93,.64),a/.36):a<.74?mix(vec3(1.12,.99,.84),vec3(.98,1.01,1.),(a-.36)/.38):mix(vec3(.84,1.,1.16),vec3(.66,.90,1.36),(a-.74)/.26);}
  `;
  // 벽 셰이더와 같은 셈으로 '이 층 이 칸의 창이 얼마나 켜져 있나'를 구한다: 창살 · 처마가 받을 빛
  const CEL = `
  vec3 cellE(vec2 q,float x,float face,float k,float lit,float L,float H,float low){float sd=x+face*3.7,fh=3.9,pw=13.4,h=max(H-low,fh),nf=max(1.,floor(h/fh+.5));fh=h/nf;float np=max(1.,floor(L/pw+.5)),pa=L/np,pk=floor(q.x/pa),fl=floor((q.y-low)/fh);if(fl<0.||fl>=nf||pk<0.||pk>=np)return vec3(0.);
    float ten=floor(pk*.5+h1(sd+2.)),r=h2(vec2(fl*1.7+sd*13.1,ten*5.3+sd)),row=floor(pow(r,mix(2.9,.8,lit))*6.999),hab=h1(floor(x*13.)+.5),grp=floor((fl+floor(hab*3.))/(2.+floor(h1(floor(x*7.))*3.))),ta=h2(vec2(grp*3.7+floor(x*9.),ten*1.9+.5)),on_=h2(vec2(fl*5.1+sd,ten*2.7+.3));
    vec3 m=textureLod(tow,vec2((k+.5)/4.,(row+.5)/7.),6.3).rgb;float g=dot(m,vec3(.3,.5,.2));return pow(m,vec3(1.8))*smoothstep(.20,.52,g)*smoothstep(0.,.32,fract((q.y-low)/fh))*smoothstep(1.,.68,fract((q.y-low)/fh))*smoothstep(0.,.05,fract(q.x/pa))*smoothstep(1.,.95,fract(q.x/pa))*(k<.5?.55:1.)*kelvin(clamp(mix(ta,hab,.42),0.,1.))*(on_<.17?.16:on_<.40?.55:on_<.86?1.:1.5)*2.3;}
  `;
  const BV = LIB + PRA + `out vec3 ir;
  in vec3 position;in vec3 normal;in vec4 iA;in vec4 iB;in vec4 iC;in vec4 iD;uniform mat4 VP;
  out vec3 wp,nr;out vec2 uv;flat out vec4 info,ex,tr;flat out float face;
  void main(){vec3 l=position*vec3(iB.x,iB.y,iB.z);float c=cos(iA.w),s=sin(iA.w);vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+iA.xyz;wp=w;nr=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);
    face=normal.y>.5?4.:abs(normal.x)>.5?(normal.x>0.?1.:3.):(normal.z>0.?0.:2.);float wd=abs(normal.x)>.5?iB.z:iB.x;
    uv=normal.y>.5?position.xz+.5:vec2(abs(normal.x)>.5?-sign(normal.x)*l.z:sign(normal.z)*l.x,l.y)+vec2(wd*.5,0.);
    info=vec4(iB.w,wd,iB.y,iA.y);ex=iC;tr=iD;ir=irr_(w,nr);w.y*=mir;gl_Position=VP*vec4(w,1.);}`;
  const BF = LIB + PRB + TNT + `
  in vec3 wp,nr,ir;in vec2 uv;flat in vec4 info,ex,tr;flat in float face;uniform sampler2D tow,old,roof,shop,room;out vec4 o;
  // 그림에서 켜진 창을 골라낸다
  float win_(float k,vec3 s){float l=dot(s,vec3(.3,.5,.2));return k<.5?smoothstep(.30,.52,l):k<1.5?smoothstep(.10,.26,s.r-s.b)*smoothstep(.42,.62,l):k<2.5?smoothstep(.42,.60,l)*smoothstep(-.03,.03,s.r-s.b):k<3.5?smoothstep(.34,.52,s.r-s.b*.5):smoothstep(.55,.78,l);}
  // 전광판 네 개가 맞은편과 옆 벽을 물들인다
  // 불빛의 색온도: 전구색 → 주백색 → 주광색. a는 층 묶음, b는 건물의 버릇
  // 창 안의 방: 보는 각도대로 벽 · 바닥 · 천장이 따로 움직인다
  vec3 inside(vec2 c,vec3 d,float id){vec3 p=vec3(c*2.-1.,-1.),iv=1./(d+vec3(1e-5)),k=abs(iv)-p*iv;p+=min(min(k.x,k.y),k.z)*d;float z=clamp(p.z*.5+.5,0.,1.)+1.;z=(1.-1./z)*2.;vec2 q=p.xy*mix(1.,.5,z)*.5+.5;q.y=1.-q.y;if(fract(id*.37)>.5)q.x=1.-q.x;vec2 e=vec2(mod(id,4.),floor(id/4.));return pow(textureLod(room,(e+clamp(q,.01,.99))/vec2(4.,3.),mir<0.?4.:clamp(log2(max(length(dFdx(c)),length(dFdy(c)))*344.),0.,5.)).rgb,vec3(2.0));}
  // info: 벽 종류, 면 너비, 높이, 밑동 높이 · ex: 씨앗, 켜진 정도, 옥상 그림, 1층 가게
  void main(){vec3 n=normalize(nr),v=normalize(wp-eye),c;float k=info.x,sd=ex.x+face*3.7,emi=0.;vec3 em=vec3(0.);
    if(face>3.5&&ex.z>5.5){vec2 p=wp.xz;float w=smoothstep(.50,.60,fb(p*.33)),cr=smoothstep(.03,.0,abs(fb(p*.55+9.)-.5))*.5;vec2 j=abs(fract(p/3.)-.5);c=mix(vec3(.012,.040,.030),vec3(.040,.042,.046),smoothstep(.52,.66,fb(p*.8+3.)))*(.55+.7*fb(p*5.))*(1.-cr)*(1.-.5*smoothstep(.492,.497,max(j.x,j.y)));c*=vec3(.62,.80,1.15)*1.6+vec3(1.9,1.25,.7)*exp(-distance(p,vec2(12.,773.))*.13)*2.2;float fr=pow(1.-abs(v.y),3.);c=mix(c*(1.-.6*w),env(vec3(v.x,-v.y,v.z))*1.3+vec3(1.,.66,.38)*exp(-distance(p,vec2(11.,771.))*.2)*.5,w*(.12+.8*fr));o=vec4(mixAir(c,wp),1.);return;}
    if(face>3.5){vec2 q=uv;float id=ex.z;vec2 cell=vec2(mod(id,3.),floor(id/3.));if(mod(floor(ex.x*7.),2.)>.5)q=q.yx;vec2 g=(cell+clamp(q,.006,.994))/vec2(3.,2.);vec3 s=textureGrad(roof,g,dFdx(q)/vec2(3.,2.),dFdy(q)/vec2(3.,2.)).rgb;s*=s;
      c=s*(vec3(.62,.80,1.15)*1.10+street(wp)*.8)*(.75+.5*n2(wp.xz*.35));em=s*smoothstep(.42,.75,s.r-s.b*.6)*vec3(1.5,1.1,.7);o=vec4(mixAir(c+em,wp),1.);return;}
    bool T=k<3.5;float low=ex.w>.5?4.8:0.,fh=T?3.9:3.35,pw=T?13.4:8.2,cols=T?4.:5.,H=max(info.z-low,fh),nf=max(1.,floor(H/fh+.5));fh=H/nf;float np=max(1.,floor(info.y/pw+.5)),pa=info.y/np;
    float u=uv.x/pa,f=(uv.y-low)/fh;vec2 gx=dFdx(vec2(u/cols,-f/7.)),gy=dFdy(vec2(u/cols,-f/7.));if(mir<0.){gx*=3.;gy*=9.;}
    if(uv.y<low){vec2 q=vec2(uv.x/17.+h1(sd)*7.,1.-uv.y/low);vec2 e=vec2(1./17.,1./low);vec3 s=textureGrad(shop,vec2(fract(q.x),clamp(q.y,.01,.99)),dFdx(uv)*e*vec2(1.,-1.)*(mir<0.?6.:1.),dFdy(uv)*e*vec2(1.,-1.)*(mir<0.?6.:1.)).rgb;s=pow(s,vec3(2.2));c=s*(.9+2.6*smoothstep(.25,.8,s.g));o=vec4(mixAir(c,wp),1.);return;}
    float fl=floor(f),pk=floor(u),fu=fract(u);float ten=floor(pk*.5+h1(sd+2.)),r=h2(vec2(fl*1.7+sd*13.1,ten*5.3+sd));
    float row=floor(pow(r,mix(2.9,.8,ex.y))*6.999);if(h2(vec2(sd*3.1,7.))>.5)fu=1.-fu;
    float kk=T?k:k-4.;vec2 g=vec2((kk+clamp(fu,.004,.996))/cols,(row+clamp(1.-fract(f),.012,.988))/7.);
    vec3 s=(T?textureGrad(tow,g,gx,gy):textureGrad(old,g,gx,gy)).rgb;float ds=length(wp-eye),nd=smoothstep(95.,45.,ds),nf2=smoothstep(330.,110.,ds),wB=-1.;
    // 가까운 벽: 한 겹 흐린 그림을 빼서 창틀을 또렷하게 세우고, 그 차이로 틀 둘레의 음영을 얻는다
    if(nd>0.&&mir>0.){vec2 tx=vec2(3.6/2720.,0.),ty=vec2(0.,3.6/1344.);vec3 sB=T?textureGrad(tow,g,gx+tx,gy+ty).rgb:textureGrad(old,g,gx+tx,gy+ty).rgb;s=clamp(s+(s-sB)*.62*nd,0.,1.);wB=win_(k,sB);}
    float l=dot(s,vec3(.3,.5,.2)),w_=win_(k,s);
    float ao=1.;if(wB>=0.)ao=mix(1.,.56+.44*smoothstep(.12,.92,wB),nd*w_);
    // 세로 창살과 가로 처마가 벽과 만나는 자리의 그늘
    if(tr.y+tr.w>0.&&uv.y>tr.x){float fa=smoothstep(260.,80.,ds);if(tr.y>0.){float m=max(2.,floor(info.y/tr.y+.5)),st=info.y/m,hw=k>.5&&k<1.5?.35:.07,dx=max(abs(fract(uv.x/st+.5)-.5)*st-hw,0.);ao*=1.-.50*fa*exp(-dx/(tr.z*.60));}
      if(tr.w>0.){float b0=k>1.5?.60:.35,bh=k>1.5?.90:.60,d_=mod(uv.y-tr.x+b0,tr.w),un=tr.w-d_,ab=max(d_-bh,0.);ao*=1.-fa*(.58*exp(-un/.62)+.22*exp(-ab/.30));}}
    // 창은 벽보다 안쪽에 있다: 비껴 볼수록 창틀의 옆면이 드러난다(가까운 벽만)
    float side_=0.;if(nd>0.&&mir>0.&&w_>.01){vec3 tg=normalize(cross(vec3(0.,1.,0.),n));float dn=max(-dot(v,n),.16),dep=T?.34:.22;vec2 of=vec2(dot(v,tg),v.y)/dn*dep;of=clamp(of,-1.1,1.1);if(h2(vec2(sd*3.1,7.))>.5)of.x=-of.x;vec2 fb_=vec2(fu+of.x/pa,1.-fract(f)-of.y/fh);vec3 s2=(T?textureGrad(tow,vec2((kk+clamp(fb_.x,.004,.996))/cols,(row+clamp(fb_.y,.012,.988))/7.),gx,gy):textureGrad(old,vec2((kk+clamp(fb_.x,.004,.996))/cols,(row+clamp(fb_.y,.012,.988))/7.),gx,gy)).rgb;float w2=win_(k,s2);side_=w_*(1.-w2)*nd;s=mix(s,mix(s2,s,.35),nd*(1.-side_));}
    c=pow(s,vec3(2.2));vec3 bl=board_(wp,n);float vi=svf(wp);vec3 wall=street(wp)*1.35+ir*2.2+(vec3(.13,.19,.33)*(.66+.34*n.z)+.040)*vi+bl;float vr=h2(vec2(fl,pk)+sd),hab=h1(floor(ex.x*13.)+.5);
    // 같은 회사가 쓰는 몇 층은 같은 등을 쓴다
    float grp=floor((fl+floor(hab*3.))/(2.+floor(h1(floor(ex.x*7.))*3.))),ta=h2(vec2(grp*3.7+floor(ex.x*9.),ten*1.9+.5)),on_=h2(vec2(fl*5.1+sd,ten*2.7+.3));
    vec3 tint=mix(mix(vec3(1.12,.94,.74),vec3(.90,1.,1.08),step(.45,vr)),kelvin(clamp(mix(ta,hab,.42)+(vr-.5)*.10,0.,1.)),.35+.60*nf2);float pow_=mix(1.,on_<.17?.16:on_<.40?.55:on_<.86?1.:1.5,.30+.70*nf2);
    vec3 skin=mix(vec3(1.10,.97,.84),vec3(.82,.95,1.16),h1(floor(ex.x*17.)+7.));
    vec3 body=c*wall*mix(vec3(1.),skin,.8)*(k<1.5&&k>.5?.50:k<2.5&&k>1.5?.55:k>3.5?.95:.95);body*=1.-.42*nd*smoothstep(.80,1.,fract(f));
    vec3 litc=c*tint*pow_*(T?1.9:1.65)*(.62+.62*vr);if(nd>0.&&w_>.01&&(k<.5||k>1.5&&k<2.5)){float rw=pa*.5;vec3 tg=normalize(cross(vec3(0.,1.,0.),n));vec3 dv=vec3(dot(v,tg)/rw*2.,v.y/fh*2.,-dot(v,n)/6.*2.);vec2 rc=vec2(fract(uv.x/rw),fract(f));float id=floor(h2(vec2(fl*3.1+sd,floor(uv.x/rw)))*12.);litc=mix(litc,inside(rc,dv,id)*tint*pow_*(1.35+.9*vr),nd*.94);}
    // 블라인드: 창마다 내린 길이가 다르다
    if(nd>0.&&w_>.01){float bw=pa*(k<1.5&&k>.5?.25:.5),bh=h2(vec2(fl*7.3+sd,floor(uv.x/bw)+.7)),dr=max(0.,bh*1.9-.95),yb=fract(f),sl=.5+.5*sin(uv.y*38.);float cov=smoothstep(1.-dr-.01,1.-dr+.01,yb)*nd;litc=mix(litc,tint*pow_*vec3(.20,.185,.165)*(.75+.35*sl)*(.7+.6*vr),cov*.80);}
    // 재질: 유리(거울 같은 반사) · 금속 판(거친 반사) · 콘크리트와 돌(반사 거의 없음)
    float dk=smoothstep(.24,.08,l),gm=k<.5?1.:k<1.5?max(w_,dk*.75):k<2.5?max(w_,dk):k<3.5?max(w_,.55+.45*dk):max(w_*.8,dk*.45),f0=k<.5?.17:k<1.5?.10:k<2.5?.13:k<3.5?.14:.05,mt=k<.5?.0:k<1.5?.34:k<2.5?.10:k<3.5?.24:0.,nv=clamp(dot(-v,n),0.,1.);
    body*=ao;litc*=ao;c=mix(body,litc,w_);c=mix(c,wall*skin*vec3(.060,.063,.070)+litc*.34,side_*.85);c+=bl*w_*.05*(1.-clamp(pow_,0.,1.)*.5);
    if(wB>=0.)c+=litc*wB*(1.-w_)*.16*nd; // 켜진 창의 빛이 창틀 안쪽에 묻는다
    // 유리판은 한 장마다 조금씩 기울고 배가 나와 있다: 비친 맞은편 건물이 판마다 어긋난다
    vec3 tg_=normalize(cross(vec3(0.,1.,0.),n));vec2 pg=vec2(uv.x/(pa*.1),f),pi_=floor(pg),pf=fract(pg)-.5,tl=(vec2(h2(pi_+sd),h2(pi_+sd+9.))-.5)*vec2(.020,.014)+pf*vec2(.012,.016);
    vec3 ng=normalize(n+(tg_*tl.x+vec3(0.,tl.y,0.))*nf2),rg=reflect(v,ng);if(dot(rg,n)<.01)rg+=n*(.01-dot(rg,n));
    float F=f0+(1.-f0)*pow(1.-nv,5.);c*=1.-F*gm*.75;if((mir>0.||k<.5)&&F*gm>.008)c+=refl_(wp,rg,.03)*F*gm*mix(1.,.55,w_)*(.55+.45*ao);
    if(mt>0.&&mir>0.&&gm<.95)c+=refl_(wp,reflect(v,n),.52)*skin*mt*(1.-gm)*(.5+.5*pow(1.-nv,3.))*1.6*ao;
    c*=.55+.45*smoothstep(0.,1.2,min(uv.x,info.y-uv.x)+.5);
    o=vec4(mixAir(c,wp),1.);}`;
  // 부품: 단색 상자 · 원통. iC = 색과 스스로 내는 빛
  /* 81차: iD = [건물 씨앗, 벽 종류 + 켜진 정도 × .9, 면 너비, 면에서의 자리] · iE = [건물 높이, 밑동, 1층 높이, 재질 × 10 + 면 번호]. 재질 0 칠 · 콘크리트 1 알루미늄 2 돌판 */
  const PV = LIB + PRA + `out vec3 ir;
  in vec3 position;in vec3 normal;in vec4 iA;in vec4 iB;in vec4 iC;in vec4 iD;in vec4 iE;uniform mat4 VP;out vec3 wp,nr,lp,nl;out vec2 fuv;flat out vec4 col,D_,E_;flat out vec3 sz;
  void main(){vec3 l=position*iB.xyz;float a=iA.w+iB.w*t,c=cos(a),s=sin(a);vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+iA.xyz;wp=w;nr=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);nl=normal;lp=position;sz=iB.xyz;col=iC;D_=iD;E_=iE;fuv=vec2(iD.w+l.x,w.y-iE.y);ir=irr_(w,nr);w.y*=mir;gl_Position=VP*vec4(w,1.);}`;
  const PF = LIB + PRB + TNT + `uniform sampler2D tow;` + CEL + `in vec3 wp,nr,lp,nl,ir;in vec2 fuv;flat in vec4 col,D_,E_;flat in vec3 sz;out vec4 o;
  void main(){vec3 n=normalize(nr),v=normalize(wp-eye),m_=lp*sz;float mt=floor(E_.w*.1+.001),nv=clamp(dot(-v,n),0.,1.),ds=length(wp-eye),vi=svf(wp),out_=(lp.z+.5)*sz.z;
    vec3 a=col.rgb*(.80+.26*n2(wp.xz*1.7+wp.y*1.3)+.20*n2(vec2(wp.x+wp.z,wp.y*.35)*3.1));
    // 모서리까지의 거리(m): 살짝 접힌 모서리가 빛을 받고, 판과 판 사이에 이음매가 있다
    vec3 ed=vec3(.5-abs(lp.x),min(lp.y,1.-lp.y),.5-abs(lp.z))*sz+abs(nl)*9.;float e=min(ed.x,min(ed.y,ed.z)),px=max(length(fwidth(m_)),1e-4),bev=smoothstep(.022+px,.004,e)*min(1.,.03/px);
    float jo=0.;if(mt>.5&&sz.x>3.){float q=abs(fract(fuv.x/2.68+.5)-.5)*2.68;jo=(1.-smoothstep(.006,.012+px,q))*min(1.,.016/px)*smoothstep(150.,60.,ds);}
    vec3 L=street(wp)*(.95-.35*n.y)+ir*2.2+(dome(n)*vec3(1.5,1.75,1.95)+vec3(.36,.52,.86)*max(0.,dot(n,normalize(vec3(.35,.72,.60))))*.26)*vi;
    float ao=1.;
    if(mt>.5){ao=mix(.48,1.,smoothstep(0.,.34,out_));if(D_.z>0.&&ds<150.&&mir>0.&&nl.z>-.5){float k=floor(D_.y),li=fract(D_.y)/.9,fc=E_.w-mt*10.;
      // 바로 옆 · 위 · 아래 창에서 나온 빛: 벽에 가까운 안쪽일수록 많이 받는다
      vec3 w1;if(nl.z<.5)w1=out_>2.2?vec3(0.):cellE(fuv+nl.xy*vec2(.75,1.35),D_.x,fc,k,li,D_.z,E_.x,E_.z);else w1=cellE(fuv+vec2(0.,1.5),D_.x,fc,k,li,D_.z,E_.x,E_.z)*exp(-(1.-lp.y)*sz.y/.34)+cellE(fuv-vec2(0.,1.5),D_.x,fc,k,li,D_.z,E_.x,E_.z)*exp(-lp.y*sz.y/.34);
      L+=w1*(abs(nl.z)>.5?(nl.z>0.?(sz.y<2.?.42:.16):0.):1.25*exp(-out_/.60))*smoothstep(150.,60.,ds);}}
    vec3 bo=board_(wp,n);L+=mix(vec3(dot(bo,vec3(.3,.5,.2))),bo,.55)*.38; // 전광판 빛: 밝은 살이 온통 그 색이 되지 않게 덜어 낸다
    vec3 c=a*L*ao*(1.-jo*.55)+col.rgb*col.a;
    float ro=mt<.5?.75:mt<1.5?.36:.62,f0=mt>.5&&mt<1.5?.55:.045,F=f0+(1.-f0)*pow(1.-nv,5.);vec3 tc=mt>.5&&mt<1.5?mix(vec3(1.),a/max(max(a.r,max(a.g,a.b)),.01),.75)*.62:vec3(1.);
    if(mt>.5||nv<.55){if(mt>.5&&mt<1.5)c*=.55;vec3 rf=mir<0.?ir*1.3+.02:refl_(wp,reflect(v,n),ro);c+=rf*F*tc*ao*(mt<.5?.35:1.);c+=(ir*1.5+dome(vec3(0.,1.,0.))*.9)*bev*(mt>.5?.42:.16)*ao;}
    o=vec4(mixAir(c,wp),1.);}`;
  // 길: 젖은 아스팔트. 밑에 거꾸로 그려 둔 거리가 비친다
  const RV = `in vec3 position;in vec2 q;uniform mat4 VP;out vec3 wp;out vec2 u;void main(){wp=position;u=q;gl_Position=VP*vec4(position,1.);}`;
  const RF = LIB + `in vec3 wp;in vec2 u;out vec4 o;
  float ln(float a,float c,float w){float f=fwidth(a);return smoothstep(w+f,w,abs(a-c))*min(1.,w/max(f*.7,1e-3));}
  void main(){float a=u.x,s=u.y,x=abs(a);vec3 asp=vec3(.020,.021,.025)*(.7+.7*fb(wp.xz*.9));float ws=.55+.45*smoothstep(.35,.62,fb(wp.xz*.09)),pv=step(12.6,x);
    vec3 c=asp,w=vec3(0.);float ds=step(.5,fract(s/10.)),z=0.;w+=vec3(.95,.62,.10)*(ln(x,.18,.07))*.8;w+=vec3(.16,.34,.95)*ln(x,3.5,.09);w+=vec3(.8)*ds*(ln(x,6.6,.07)+ln(x,9.6,.07));w+=vec3(.7)*ln(x,12.3,.08);
    for(int i=0;i<3;i++){float q=i==0?566.:i==1?372.:168.;float d=abs(s-q);if(d<9.&&x<12.5){w*=step(7.5,d);w+=vec3(.85)*step(.5,fract(a/1.1))*step(3.2,d)*step(d,7.);}}
    w*=.45+.55*n2(wp.xz*3.);c+=w*.30;if(x<3.4)c*=vec3(1.25,.92,.85);
    vec2 b=abs(fract(wp.xz/vec2(.9,.6))-.5);if(pv>.5){c=vec3(.060,.055,.055)*(.7+.5*h2(floor(wp.xz/vec2(.9,.6))))*(1.-.35*smoothstep(.44,.5,max(b.x,b.y)));ws*=.5;}
    c*=street(vec3(wp.x,0.,wp.z))*1.2+vec3(.20,.26,.42);c+=vec3(1.,.66,.36)*smoothstep(13.,18.,x)*.10;
    vec3 v=normalize(eye-wp);float fr=mix(.16,.92,pow(1.-clamp(v.y,0.,1.),3.))*ws;vec4 ai=air(wp);float al=1.-fr*(pv>.5?.45:1.)*wet;o=vec4(mix(c*al,ai.rgb,ai.a),mix(al,1.,ai.a));}`;
  const GF = LIB + `in vec3 wp;in vec2 u;out vec4 o;
  void main(){vec2 p=wp.xz;vec3 c=vec3(.018,.019,.024)*(.6+.8*fb(p*.2));float d=abs(wp.x-road(wp.z));float al=smoothstep(.42,.5,abs(fract(p.x/62.+.5)-.5))+smoothstep(.42,.5,abs(fract(p.y/54.)-.5));c+=vec3(1.,.58,.28)*(.030+.17*clamp(al,0.,1.)*(.4+.6*n2(p*.07)))*(.5+.5*n2(p*.6));{float L=distance(wp,eye);for(int i=0;i<3;i++){float z=i==0?17.:i==1?31.:58.;vec2 g=floor(p/z),e=fract(p/z)-.5-(vec2(h2(g+3.),h2(g+5.))-.5)*.7;float r=h2(g+float(i)),R=max(.035,L*.0016/z*1.);c+=mix(vec3(1.,.56,.24),vec3(.80,.92,1.),step(.72,h2(g+9.)))*step(.45,r)*exp(-dot(e,e)/(R*R))*2.6*smoothstep(90.,320.,L)*(r*1.4);}}
    if(wp.z<-22.){float k=smoothstep(-22.,-30.,wp.z);c=mix(c,vec3(.010,.020,.014)*(.5+fb(p*.35))+vec3(.9,.66,.36)*.05*smoothstep(.93,1.,sin(p.x*.26)),k);}
    o=vec4(mixAir(c,wp),1.);}`;
  // 차: 차선을 따라 달린다
  const CV = `in vec3 position;in vec3 normal;in float part;in vec4 iA;in vec4 iC;uniform mat4 VP;uniform float t,mir;out vec3 wp,nr;flat out vec4 col;flat out float pt;
  float ss_(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}float road(float z){return 25.*sin(z/92.+.55)*ss_(-10.,130.,z)*(1.-ss_(640.,770.,z));}
  void main(){float L=790.,z=mod(iA.x+iA.z*t,L)-18.,dr=sign(iA.z),sl=(road(z+1.)-road(z-1.))*.5,a=atan(sl)+(dr>0.?0.:3.14159),c=cos(a),s=sin(a);vec3 l=position;l.z*=1.;vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+vec3(road(z)+iA.y,0.,z);wp=w;nr=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);col=iC;pt=part;w.y*=mir;gl_Position=VP*vec4(w,1.);}`;
  const CF = LIB + PRB + `in vec3 wp,nr;flat in vec4 col;flat in float pt;out vec4 o;
  void main(){vec3 n=normalize(nr),v=normalize(wp-eye);vec3 L=street(vec3(wp.x,3.,wp.z))*1.1+dome(n)*3.4;vec3 c;if(pt<.5)c=col.rgb*L+refl_(wp,reflect(v,n),.12)*(.06+.60*pow(1.-clamp(dot(-v,n),0.,1.),5.));else if(pt<1.5)c=vec3(.012,.014,.02)+env(reflect(v,n))*.34+vec3(1.,.9,.7)*col.a;else if(pt<2.5)c=vec3(1.,.93,.80)*5.5;else if(pt<3.5)c=vec3(1.,.07,.035)*3.2;else c=vec3(.012);o=vec4(mixAir(c,wp),1.);}`;
  // 빛점 · 빛 웅덩이(더하기)
  const LV = `in vec3 position;in vec4 iA;in vec4 iB;in vec4 iC;uniform mat4 VP;uniform vec3 rt,up,eye;uniform float t,mir,asp;out vec2 q;out vec3 c;
  float ss_(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}float road(float z){return 25.*sin(z/92.+.55)*ss_(-10.,130.,z)*(1.-ss_(640.,770.,z));}
  void main(){vec3 w=iA.xyz;q=position.xy*2.;c=iB.rgb;if(iC.x>.5){float z=mod(iA.x+iA.z*t,790.)-18.,dr=sign(iA.z);z+=dr*iC.y;float x=road(z)+iA.y;if(iC.x>1.5){w=vec3(x,.06,z)+vec3(position.x*iA.w,0.,position.y*iA.w*2.4);}else w=vec3(x+iC.z,.78,z);}
    float d=distance(w,eye);if(iC.w>0.)c*=.25+.75*step(.5,fract(t*iC.w+iB.a));if(iC.x<1.5)w+=(rt*position.x+up*position.y)*max(iA.w,d*.0024);c*=exp(-d*.0021);w.y*=mir;gl_Position=VP*vec4(w,1.);}`;
  const LF = `precision highp float;in vec2 q;in vec3 c;out vec4 o;void main(){float r=dot(q,q);if(r>1.)discard;float k=exp(-r*26.)*1.6+exp(-r*5.)*.26*(1.-r);o=vec4(c*k,0.);}`;
  // 간판: 안에서 불이 켜진 상자
  const SV = `in vec3 position;in vec3 normal;in vec4 iA;in vec4 iB;in vec4 iC;uniform mat4 VP;uniform float mir;out vec3 wp,nr;out vec2 uv;flat out vec4 ex;
  void main(){vec3 l=position*iB.xyz;float c=cos(iA.w),s=sin(iA.w);vec3 w=vec3(l.x*c+l.z*s,l.y,-l.x*s+l.z*c)+iA.xyz;wp=w;nr=normal;uv=vec2(normal.z<0.?.5-position.x:position.x+.5,1.-position.y);ex=iC;w.y*=mir;gl_Position=VP*vec4(w,1.);}`;
  const SF = LIB + `in vec3 wp,nr;in vec2 uv;flat in vec4 ex;uniform sampler2D sign_,led;out vec4 o;
  void main(){vec3 c;if(abs(nr.z)<.5)c=vec3(.035)+street(wp)*.06;else if(ex.x<1.5){vec2 g=ex.x<.5?vec2((ex.y+clamp(uv.x,.02,.98))/16.,clamp(uv.y,.006,.994)*.5):vec2((mod(ex.y,4.)+clamp(uv.x,.006,.994))/4.,.5+(floor(ex.y/4.)+clamp(uv.y,.02,.98))/8.);vec3 s=texture(sign_,g).rgb;c=pow(s,vec3(2.2))*ex.z*(ex.w>.5?.8+.2*step(.06,fract(t*.7+ex.w)):1.);}
    else{vec2 p=clamp(uv,.002,.998),g=(vec2(mod(ex.y,2.),floor(ex.y/2.))+p)/2.;vec3 s=texture(led,g).rgb;vec2 px=fract(uv*vec2(220.,124.))-.5;float fw=fwidth(uv.x*220.),gr=mix(1.-smoothstep(.16,.5,length(px))*.75,.72,smoothstep(.25,.7,fw));c=pow(s,vec3(1.9))*3.0*gr;c*=.97+.03*sin(uv.y*18.-t*3.);}
    o=vec4(mixAir(c,wp),1.);}`;
  const FV = `in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;
  const AF = LIB + `in vec2 u;uniform mat4 iVP;uniform float veil;out vec4 o;void main(){vec4 a=iVP*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-eye);float L=d.y<-.001?min(1500.,-eye.y/d.y):1500.;vec4 k=air(eye+d*L);float e=k.a*veil*smoothstep(.62,.02,d.y);o=vec4(k.rgb*e,e);}`;
  // 움직임 번짐: 셔터를 반으로(81차), 화면 가운데와 천천히 움직이는 곳은 또렷하게 둔다. tp 표본 수는 느릴 때만 줄인다
  const MF = `precision highp float;in vec2 u;uniform sampler2D X,D;uniform mat4 iVP,pVP;uniform vec2 px;uniform float gain,tp;out vec4 o;
  void main(){float d=texture(D,u).r;vec4 w=iVP*vec4(u*2.-1.,d*2.-1.,1.),p=pVP*vec4(w.xyz/w.w,1.);vec2 v=p.w>0.?(p.xy/p.w*.5+.5-u):vec2(0.);vec2 e=(u-.5)*px/min(px.x,px.y);v*=gain*mix(.08,.58,smoothstep(.22,.85,length(e)));float l=length(v*px)/min(px.x,px.y);v*=min(1.,.026/max(l,1e-5));
    float L=length(v*px);if(L<1.2){o=texture(X,u);return;}float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;vec4 s=vec4(0.);float W=0.;for(int i=0;i<11;i++){float q=float(i);if(q>=tp)break;float f=(q+j)/(tp-1.)-.5,g=1.-abs(f)*1.1;s+=texture(X,clamp(u+v*f,.001,.999))*g;W+=g;}o=s/W;}`;
  const DF = `precision highp float;in vec2 u;uniform sampler2D X;uniform vec2 px;uniform float th;out vec4 o;void main(){vec3 s=vec3(0.);float W=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 c=texture(X,u+vec2(i,j)/px).rgb;c=min(c,vec3(12.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.8,l);}float w=1./(1.+max(c.r,max(c.g,c.b))*.3);s+=c*w;W+=w;}o=vec4(s/W,1.);}`;
  const GB = `precision highp float;in vec2 u;uniform sampler2D X;uniform vec2 d;out vec4 o;void main(){vec3 s=texture(X,u).rgb*.227;s+=(texture(X,u+d*1.385).rgb+texture(X,u-d*1.385).rgb)*.316;s+=(texture(X,u+d*3.23).rgb+texture(X,u-d*3.23).rgb)*.0703;o=vec4(s,1.);}`;
  const OF = `precision highp float;in vec2 u;uniform sampler2D X,B0,B1,B2;uniform vec2 px;uniform vec4 gl4[4];uniform vec3 gc[4];uniform float fade,ex,t,far;uniform float home;uniform sampler2D D;out vec4 o;
  vec3 film(vec3 x){x*=ex;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 e=u-.5;float r2=dot(e,e);vec4 c=texture(X,u);c.r=texture(X,u-e*r2*.0024).r;c.b=texture(X,u+e*r2*.0024).b;vec3 b=texture(B0,u).rgb*.34+texture(B1,u).rgb*.30+texture(B2,u).rgb*.36;c.rgb+=b*.62;c.a=max(c.a,min(1.,max(b.r,max(b.g,b.b))*.5));
    for(int i=0;i<4;i++)if(gl4[i].z>0.){vec2 q=(u-gl4[i].xy)*vec2(px.x/px.y,.62);float d=dot(q,q)/(gl4[i].w*gl4[i].w),e=exp(-d*1.7)*.060+exp(-abs(q.x)/gl4[i].w*2.4)*.026;c.rgb+=gc[i]*gl4[i].z*e;}
    vec3 raw=c.rgb,k=film(c.rgb);k=pow(k,vec3(1./2.2));k*=1.-r2*.62;if(home>0.)k=mix(k,pow(clamp(texture(X,u).rgb,0.,1.),vec3(1./2.2)),home);k+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5)-.5)*.014;float al=c.a;if(far<1.){float d=texture(D,u).r,z=2.*.4*2600./(2600.4-(d*2.-1.)*2599.6),g=mix(1.,far,smoothstep(18.,46.,z));al*=g;if(al<.999)k*=1.;}
    o=vec4(k,al)*fade;o.rgb*=mix(1.,al,step(al,.999));}`;

  const add = u => new Promise((r, x) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = x; document.head.append(s); });
  async function create(opt) {
    const { small, canvas } = opt, root = opt.root || ''; if (!window.THREE?.WebGLRenderer) await add(root + 'assets/three-r170.js'); const T3 = window.THREE;
    if (location.protocol === 'file:' && !window.PF_CITY) await add(root + 'assets/city/local.js');
    const R = new T3.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.PULL_KEEP }); R.setPixelRatio(1); R.autoClear = false; R.setClearColor(0, 0); R.info.autoReset = false;
    const AN = Math.min(small ? 4 : 12, R.capabilities.getMaxAnisotropy()), pic = (n, rep) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = async () => { try { await i.decode?.(); } catch {} const x = new T3.Texture(i); x.flipY = false; x.colorSpace = T3.NoColorSpace; x.premultiplyAlpha = false; x.anisotropy = AN; x.minFilter = T3.LinearMipmapLinearFilter; x.magFilter = T3.LinearFilter; x.wrapS = rep ? T3.RepeatWrapping : T3.ClampToEdgeWrapping; x.wrapT = T3.ClampToEdgeWrapping; x.generateMipmaps = true; x.needsUpdate = true; ok(x); }; i.onerror = no; i.src = window.PF_CITY?.[n] || `${root}assets/city/${n}${small ? '-m' : ''}.webp`; });
    const [tow, old, roof, shop, sign_, led, room] = await Promise.all(['tow', 'old', 'roof', 'shop', 'sign', 'led', 'room'].map(n => pic(n, n === 'shop')));
    const v3 = (x = 0, y = 0, z = 0) => new T3.Vector3(x, y, z), U = { VP: { value: new T3.Matrix4() }, iVP: { value: new T3.Matrix4() }, eye: { value: v3() }, t: { value: 0 }, mir: { value: 1 }, wet: { value: 1 }, fogK: { value: new T3.Vector2(.00115, .00024) }, rt: { value: v3() }, up: { value: v3() }, asp: { value: 1 }, veil: { value: 1 }, tow: { value: tow }, old: { value: old }, roof: { value: roof }, shop: { value: shop }, sign_: { value: sign_ }, led: { value: led }, room: { value: room }, P0: { value: null }, P1: { value: null }, P2: { value: null }, pc0: { value: v3() }, pc1: { value: v3(0, 0, 1) }, pc2: { value: v3(0, 0, 2) }, prK: { value: new T3.Vector2(0, 7) } };
    const mat = (v, f, o = {}) => new T3.RawShaderMaterial({ glslVersion: T3.GLSL3, vertexShader: 'precision highp float;precision highp int;' + v, fragmentShader: f, uniforms: { ...U, ...(o.u || {}) }, side: o.side ?? T3.FrontSide, depthWrite: o.dw ?? true, depthTest: o.dt ?? true, transparent: !!o.blend, blending: o.blend || T3.NoBlending, ...(o.x || {}) });
    /* ---------- 도시 짓기 ---------- */
    let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0], rr = (a, b) => a + (b - a) * rnd();
    const near = [], far = [], part = [], cyl = [], sg = [], lt = [];
    const B = (L, x, z, yaw, w, d, h, k, o = {}) => { L.push([x, o.y || 0, z, yaw, w, h, d, k, o.s ?? rnd() * 50, o.lit ?? rr(.25, .75), o.roof ?? (k > 3.5 ? pick([0, 0, 4, 4, 5]) : pick([1, 3, 3, 5, 2])), o.shop ? 1 : 0, 0, 0, 0, 0]); };
    const Z8 = [0, 0, 0, 0, 0, 0, 0, 0], P = (x, y, z, yaw, w, h, d, c, e = 0, sp = 0, m = Z8) => part.push([x, y, z, yaw, w, h, d, sp, ...c, e, ...m]), C = (x, y, z, r, h, c, e = 0, sp = 0) => cyl.push([x, y, z, 0, r * 2, h, r * 2, sp, ...c, e]);
    const G = (x, y, z, r, c, bl = 0, ph = 0) => lt.push([x, y, z, r, ...c, ph, 0, 0, 0, bl]);
    const rel = (x, z, yaw, a, b) => [x + a * Math.cos(yaw) + b * Math.sin(yaw), z - a * Math.sin(yaw) + b * Math.cos(yaw)];
    const galv = [.33, .36, .40], dark = [.05, .055, .065], conc = [.20, .19, .185], white = [.55, .57, .60];
    // 옥상 살림: 난간벽 · 냉각탑 · 실외기 · 물탱크 · 옥탑 · 배관 · 안테나
    function top(x, z, yaw, w, d, y, rich, kind) {
      const q = (a, b) => rel(x, z, yaw, a, b), pc = kind > 3.5 ? [.17, .15, .14] : [.24, .25, .28]; for (const [a, b, ww, dd] of [[0, d / 2 - .15, w, .3], [0, -d / 2 + .15, w, .3], [w / 2 - .15, 0, .3, d], [-w / 2 + .15, 0, .3, d]]) { const [X, Z] = q(a, b); P(X, y, Z, yaw, ww, 1.15, dd, pc); }
      if (!rich) return; const big = w > 26; const [hx, hz] = q(-w * .22, d * .12); P(hx, y, hz, yaw, big ? 8 : 3.4, big ? 5.2 : 2.9, big ? 7 : 3.6, conc); P(hx, y + (big ? 5.2 : 2.9), hz, yaw, big ? 8.5 : 3.9, .25, big ? 7.5 : 4.1, pc);
      if (big) { for (let i = 0; i < 3; i++) { const [a, b] = q(w * .16 + (i % 2) * 5.4, -d * .24 + i * 5.6); P(a, y + .5, b, yaw, 4.8, 3.3, 4.8, [.42, .45, .49]); P(a, y + 1.5, b, yaw, 4.86, 1.5, 4.86, [.10, .11, .13]); C(a, y + 3.8, b, 1.9, .75, galv); C(a, y + 4.5, b, 1.72, .06, [.02, .02, .025]); P(a, y + 4.50, b, rnd() * 3, 3.3, .09, .36, white, 0, 5 + i); P(a, y + 4.50, b, rnd() * 3 + 1.57, 3.3, .09, .36, white, 0, 5 + i); } const [e, f] = q(w * .18, d * .30); P(e, y + .7, f, yaw, w * .42, .8, .95, galv); P(e, y + .7, f + 1.5, yaw, w * .36, .55, .55, galv); for (let i = 0; i < 5; i++) { const [a, b] = q(-w * .40 + i * 2.1, -d * .36); P(a, y + .25, b, yaw, 1.5, 1.5, .9, white); C(a, y + 1.75, b, .55, .05, dark); } const [m, n] = q(-w * .30, d * .20); if (rnd() > .45) { C(m, y + 5, n, .16, 15, [.45, .10, .08]); C(m, y + 10, n, .17, 4, white); G(m, y + 20.3, n, 2.2, [5, .25, .12], .55, rnd()); } const [g1, g2] = q(-w * .1, -d * .1); G(g1, y + 3, g2, 5, [.9, .62, .34]); }
      else { const n = 2 + rnd() * 4 | 0; for (let i = 0; i < n; i++) { const [a, b] = q(rr(-.4, .4) * w, rr(-.42, .1) * d); P(a, y + .2, b, yaw, 1.0, .85, .42, white); } if (rnd() > .35) { const [a, b] = q(w * .26, d * .2), c = pick([[.62, .47, .08], [.10, .25, .55], [.38, .40, .42]]); C(a, y + .9, b, 1.05, 2.0, c); P(a, y, b, yaw, 2, .9, 2, dark); } if (rnd() > .6) { const [a, b] = q(0, -d * .2); C(a, y, b, .05, 5.5, galv); } }
    }
    // 벽의 앞으로 나온 부품(길가 건물만)
    function trim(x, z, yaw, w, d, h, k, y0) {
      const b_ = near[near.length - 1], low = b_[11] ? 4.8 : 0; if (k < 4) { b_[12] = y0; b_[13] = k === 0 ? 1.34 : k === 1 ? 2.68 : k === 3 ? 1.9 : 0; b_[14] = k === 1 ? .55 : k === 3 ? .75 : .26; b_[15] = k === 1 || k === 2 ? (h - y0) / Math.round((h - y0) / 3.9) : 0; } let fi = [0, 2, 1, 3], fn = -1;
      const faces = [[0, d / 2, w, 0], [0, -d / 2, w, Math.PI], [w / 2, 0, d, Math.PI / 2], [-w / 2, 0, d, -Math.PI / 2]];
      for (const [a, b, L, ya] of faces) { fn++; const id = (m, u) => [b_[8], k + b_[9] * .9, L, u, h, 0, low, m * 10 + fi[fn]], [X, Z] = rel(x, z, yaw, a, b), Y = yaw + ya, n = [Math.sin(Y), Math.cos(Y)]; if (n[1] < -.5 || (X - road(Z)) * n[0] > 6) continue; /* 카메라가 못 보는 면 */
        const col = k === 0 ? [.30, .33, .38] : k === 1 ? [.345, .305, .27] : k === 2 ? [.37, .37, .38] : [.34, .22, .14], step = k === 0 ? 1.34 : k === 1 ? 2.68 : k === 3 ? 1.9 : 0;
        if (k < 4) { if (step) { const m = Math.max(2, Math.round(L / step)); for (let i = 0; i <= m; i++) { const s = -L / 2 + i * L / m, [e, f] = rel(X, Z, Y, s, .1); P(e, y0, f, Y, k === 1 ? .7 : k === 3 ? .16 : .10, h - y0, k === 1 ? .55 : k === 3 ? .75 : .26, col, 0, 0, id(k === 1 ? 2 : 1, s + L / 2)); } } if (k === 2 || k === 1) { const m = Math.round((h - y0) / 3.9); for (let i = 1; i <= m; i++) P(X + n[0] * .1, y0 + i * (h - y0) / m - (k === 2 ? .6 : .35), Z + n[1] * .1, Y, L, k === 2 ? .9 : .6, k === 2 ? .7 : .42, col, 0, 0, id(k === 2 ? 2 : 1, L / 2)); } }
        else { const m = Math.round((h - y0) / 3.35), c = Math.max(1, Math.round(L / 8.2)); for (let i = 1; i < m; i++) for (let j = 0; j < c * 2; j++) if (rnd() > .42) { const [e, f] = rel(X, Z, Y, -L / 2 + (j + .5 + rr(-.25, .25)) * L / c / 2, .32); P(e, y0 + i * 3.35 + .35, f, Y, .95, .8, .42, white); } const [e, f] = rel(X, Z, Y, L * .44, .12); C(e, y0, f, .09, h - y0, [.22, .22, .24]); } }
    }
    // 층을 끊어 주는 것들: 기계실 띠, 깊은 처마, 모서리의 세로 등
    function relief(x, z, yaw, side, w, d, h, k, y0, i) {
      const face = -side, [fx, fz] = rel(x, z, yaw, face * w / 2, 0), Y = yaw, led_ = [[2.6, 1.6, .74], [1.5, 1.9, 2.4]][i % 2], r1 = h1_(i * 3.1 + side), r2 = h1_(i * 7.7 + side * 2);
      const band = (y, hh, out, c, e = 0) => P(fx + face * out / 2 * Math.cos(Y), y, fz - face * out / 2 * Math.sin(Y), Y, out, hh, d + .5, c, e, 0, [0, 0, 0, 0, 0, 0, 0, hh > 2 ? 0 : 10]);
      const ym = y0 + (h - y0) * (.34 + .22 * r1); band(ym, 3.5, .5, [.045, .05, .06]); for (let j = 0; j < 5; j++) band(ym + .35 + j * .66, .16, .95, [.30, .33, .38]); // 기계실: 가로 루버
      if (r2 > .30 && h - y0 > 70) { const fl2 = (h - y0) / Math.max(1, Math.round((h - y0) / 3.9)), y = y0 + Math.round((h - y0) * (.62 + .14 * r1) / fl2) * fl2; B(near, x, z, yaw, w + 1.5, d + 1.5, fl2 * 2, k === 2 ? 3 : 2, { y, lit: 1, s: 3 + i * 1.7 }); band(y + fl2 * 2, .5, 1.5, [.30, .32, .37]); band(y - .5, .5, 1.5, [.30, .32, .37]); G(fx + face * 2.2, y + fl2, z, 15, [.30, .25, .18]); } // 두 층짜리 밝은 로비
      if (i % 5 === 2) for (const e of [-1, 1]) { const [a, b] = rel(x, z, yaw, face * (w / 2 + .38), e * (d / 2 - .2)); P(a, y0 + 2, b, Y, .16, h - y0 - 4, .16, led_.map(v => v * .16), 1.2); } // 모서리 등
    }
    const h1_ = n => { const v = Math.sin(n * 127.1 + .7) * 43758.5453; return v - Math.floor(v); };
    // 간판
    function signs(x, z, yaw, side, w, d, h, n) { // 길을 보는 면의 가장자리에 세로 간판을 세우고, 낮은 층 창 위에 가로 간판을 단다
      const fx = -side; for (let i = 0; i < n; i++) { const hh = rr(6, 11), y = rr(6, Math.max(7, Math.min(h - 12, 26))), b = pick([-1, 1]) * d * rr(.30, .48), [X, Z] = rel(x, z, yaw, fx * (w / 2 + .95), b); sg.push([X, y, Z, yaw, 1.7, hh, .38, 0, 0, rnd() * 16 | 0, rr(1.1, 2.0), rnd() > .9 ? rnd() + .1 : 0]); if (i < 2) G(X + fx * 1.5, y + hh / 2, Z, 8, [.34, .22, .17]); }
      for (let i = 0; i < n; i++) { const [X, Z] = rel(x, z, yaw, fx * (w / 2 + .22), rr(-.32, .32) * d); sg.push([X, pick([5.1, 8.5, 11.8, 15.2]), Z, yaw + Math.PI / 2, rr(5, 8), 1.35, .3, 0, 1, rnd() * 16 | 0, rr(1.0, 1.9), 0]); }
    }
    // 길 양쪽
    const plan = { '-1': [[176, 1], [58, 5], [224, 0], [38, 6], [150, 2], [196, 3], [64, 7], [236, 2], [46, 8], [168, 0], [212, 1], [52, 4], [158, 3], [190, 0], [70, 5], [134, 2], [44, 6], [104, 1], [60, 7]], '1': [[208, 2], [46, 8], [166, 3], [242, 0], [54, 4], [186, 1], [42, 7], [156, 2], [228, 3], [66, 6], [176, 0], [140, 1], [48, 5], [222, 2], [120, 3], [56, 8], [162, 0], [84, 4], [118, 2]] };
    for (const side of [-1, 1]) { let z = side < 0 ? 752 : 744, i = 0; while (z > 26) { let [h, k] = plan[side][i % plan[side].length]; i++; const tall = k < 4, d = tall ? rr(28, 40) : rr(13, 19), w = tall ? rr(28, 38) : rr(14, 22); let c = z - d / 2; for (const q of [566, 372, 168]) if (c - d / 2 < q + 8 && c + d / 2 > q - 8) c = q - 8 - d / 2 - .5; z = c - d / 2 - rr(.8, tall ? 5 : 2.2); if (c < 30) break; if (c < 90) h *= .72; const yaw = Math.atan(slope(c)), x = road(c) + side * (HW + (tall ? rr(.5, 4) : 0) + w / 2) * 1, pod = tall && h > 90;
      if (Math.abs(c - 318) < 24) { h = Math.max(h, 188); k = side < 0 ? 0 : 3; }
      if (pod) { const ph = rr(15, 24); B(near, x - side * 1.2, c, yaw, w + 4, d + 2, ph, pick([2, 1, 3]), { shop: 1, lit: .8 }); top(x - side * 1.2, c, yaw, w + 4, d + 2, ph, 0, 0); const set = h > 200 ? .74 : 1, h1 = h * set; B(near, x, c, yaw, w, d, h1, k, { lit: rr(.3, .7) }); trim(x, c, yaw, w, d, h1, k, ph); relief(x, c, yaw, side, w, d, h1, k, ph, i); if (set < 1) { top(x, c, yaw, w, d, h1, 0, k); B(near, x + side * 2, c, yaw, w * .76, d * .76, h - h1, k, { y: h1, lit: .55 }); top(x + side * 2, c, yaw, w * .76, d * .76, h, 1, k); } else top(x, c, yaw, w, d, h, 1, k); signs(x - side * 1.2, c, yaw, side, w + 4, d, ph, 3); }
      else { B(near, x, c, yaw, w, d, h, k, { shop: 1, lit: .8 }); trim(x, c, yaw, w, d, h, k, 5); top(x, c, yaw, w, d, h, 1, k); signs(x, c, yaw, side, w, d, h, tall ? 3 : 5); if (!tall && rnd() > .3) { const e = rnd() * 16 | 0; const [X, Z] = rel(x, c, yaw, -side * w * .3, d * .3); sg.push([X, h + 1.4, Z, yaw + side * -.5, 12, 3.4, .5, 0, 1, e, 1.9, 0]); P(X, h, Z - .4, yaw + side * -.5, 11, 1.4, .3, dark); } } } }
    // 구름다리: 두 빌딩을 잇는 유리 복도. 이 밑을 지난다
    { const z = 318, x = road(z), yaw = Math.atan(slope(z)); B(near, x, z, yaw, 46, 7.5, 8.4, 2, { y: 118, lit: 1, roof: 3, s: 3 }); for (let i = -11; i <= 11; i++) { const [a, b] = rel(x, z, yaw, i * 1.9, 0); P(a, 116.6, b, yaw, .28, 1.5, 7.9, [.30, .33, .38]); } for (const b of [-3.7, 3.7]) { const [a, c] = rel(x, z, yaw, 0, b); P(a, 116.3, c, yaw, 46, .55, .5, [.34, .37, .42]); P(a, 126.4, c, yaw, 46, .5, .4, [.34, .37, .42]); } for (let i = -4; i <= 4; i++) { const [a, c] = rel(x, z, yaw, i * 4.2, 0); G(a, 116.2, c, 5, [1.0, .84, .62]); } }
    for (const [z, side, y] of [[508, -1, 117], [206, 1, 88]]) { const yaw = Math.atan(slope(z)), x = road(z) + side * (HW - .4); P(x, y, z, yaw, 1.1, .16, 5.4, [.55, .50, .20]); for (const q of [-.5, .5]) P(x + q, y, z, yaw, .07, 1.15, 5.4, [.60, .52, .16]); for (const q of [-2.5, 2.5]) { const [a, b] = rel(x, z, yaw, 0, q); C(a, y, b, .035, 60, [.3, .3, .32]); } G(x - side * .3, y + 1.4, z, 2.4, [2.2, 1.7, 1.0]); }
    // 전광판: 작품 네 편. 날아오는 쪽을 본다
    for (const [z, side, y, w, id] of [[612, 1, 118, 27, 1], [470, -1, 84, 25, 0], [262, 1, 76, 23, 2], [128, -1, 66, 21, 3]]) { const x = road(z) + side * (HW - 1.5), yaw = Math.atan(slope(z)) - side * .62, h = w * 9 / 16; sg.push([x + side * w * .30, y, z, yaw, w, h, .9, 0, 2, id, 1, 0]); P(x + side * w * .30 - Math.sin(yaw) * .7, y - .7, z - Math.cos(yaw) * .7, yaw, w + 1.4, h + 1.4, .9, dark); G(x, y + h / 2, z + 4, 34, [.20, .17, .20]); }
    // 뒤쪽 동네: 62 × 54m 블록을 필지로 나눈다
    for (let bx = -11; bx <= 11; bx++) for (let bz = -1; bz < 20; bz++) { const X = bx * 62, Z = bz * 54 + 27, dd = Math.abs(X - road(clamp(Z, 0, 760))), tilt = (Math.sin(bx * 1.7 + bz * .6) * .07), far_ = Math.hypot(X, Z - 400) / 700, hot = Math.max(0, Math.sin(bx * .9 + 1.3) * Math.cos(bz * .47 + .4)); if (Z < 8) continue; const nx = rnd() > .5 ? 3 : 2, nz = 2;
      if (hot > .55 && rnd() > .25 && dd > 66) { const h = rr(70, 190), w = rr(28, 40), d = rr(26, 36), k = rnd() * 4 | 0; B(far, X, Z, tilt, w, d, h, k, { lit: rr(.25, .65) }); B(far, X, Z, tilt, w + 9, d + 9, rr(10, 18), pick([1, 2, 4]), { lit: .8 }); top(X, Z, tilt, w, d, h, dd < 260 ? 1 : 0, k); if (rnd() > .5) G(X, h + 2, Z, 2.4, [4, .2, .1], .5, rnd()); continue; }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = (i + .5) / nx * 50 - 25, b = (j + .5) / nz * 42 - 21, [x, z] = rel(X, Z, tilt, a, b); if (Math.abs(x - road(clamp(z, 0, 760))) < HW + 46 && z < 765 || z > 742 && Math.abs(x) < 44) continue; const w = 50 / nx - rr(1.4, 5), d = 21 - rr(1.4, 5), h = rr(10, 22) * (rnd() > .86 ? rr(1.5, 2.6) : 1); const k = 4 + (rnd() * 5 | 0); B(far, x, z, tilt + rr(-.03, .03), w, d, h, k, { lit: rr(.3, .8) }); if (!small || rnd() > .5) top(x, z, tilt, w, d, h, dd < 240 && rnd() > .3 ? 1 : 0, k); } 
      for (let i = 0; i < (small ? 3 : 7); i++) { const a = rnd() > .5; G(X + (a ? 31 : rr(-31, 31)), rr(4, 9), Z + (a ? rr(-27, 27) : 27), rr(4, 7), pick([[1.9, 1.05, .48], [1.9, 1.05, .48], [1.3, 1.35, 1.4], [1.5, .55, .35]])); } }
    // 가로등 · 강변길
    for (let z = 20; z < 750; z += 27) for (const side of [-1, 1]) { const x = road(z) + side * 12.9; C(x, 0, z, .08, 9.5, [.2, .2, .22]); P(x - side * 1.1, 9.4, z, 0, 2.4, .1, .22, [.2, .2, .22]); G(x - side * 2.1, 9.2, z, 5.5, [2.5, 1.55, .80]); }
    P(0, 7.2, -52, 0, 1500, 1.1, 13, [.16, .16, .17]); for (let x = -720; x < 720; x += 24) { P(x, 0, -52, 0, 1.4, 7.2, 6, [.15, .15, .16]); G(x + 6, 15, -52, 6, [2.0, 1.2, .60]); } for (let i = 0; i < 240; i++) { const a = rnd() > .5; G(rr(-700, 700), 9.2, a ? -49 : -55, 2.6, a ? [3.2, 2.9, 2.4] : [2.6, .25, .12]); }
    /* ---------- 그릇에 담기 ---------- */
    const scene = new T3.Scene(), cam = new T3.Camera(); cam.matrixAutoUpdate = cam.matrixWorldAutoUpdate = false;
    const unit = (() => { const g = new T3.BoxGeometry(1, 1, 1); g.translate(0, .5, 0); return g; })(), can = (() => { const g = new T3.CylinderGeometry(.5, .5, 1, small ? 8 : 14, 1); g.translate(0, .5, 0); return g; })();
    const inst = (g, L, m, n = 3, order = 0) => { if (n > 3) L = [...L].sort((a, b) => b[2] - a[2]); /* 카메라는 z가 큰 쪽에서 작은 쪽으로 난다: 가까운 것부터 그려 가려진 벽의 셈을 아낀다 */ const q = new T3.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); for (let j = 0; j < n; j++) { const f = new Float32Array(L.length * 4); L.forEach((r, i) => { for (let e = 0; e < 4; e++) f[i * 4 + e] = r[j * 4 + e] || 0; }); q.setAttribute('i' + 'ABCDE'[j], new T3.InstancedBufferAttribute(f, 4)); } q.instanceCount = L.length; const o = new T3.Mesh(q, m); o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o; };
    const byZ = L => L.sort((a, b) => a[2] - b[2]); [near, far, part].forEach(byZ); // 진행 방향에서 가까운 것부터가 아니라 먼 것부터 담겨 있으므로, 그릴 때 범위를 자른다
    const mB = mat(BV, BF), mP = mat(PV, PF), mS = mat(SV, SF), mCar = mat(CV, CF), fl = { mB: mat(BV, BF, { side: T3.BackSide }), mS: mat(SV, SF, { side: T3.BackSide }), mCar: mat(CV, CF, { side: T3.BackSide }) };
    const oN = inst(unit, near, mB, 4), oF = inst(unit, far, mB, 4), oP = inst(unit, part, mP, 5), oC = inst(can, cyl, mP, 5), oS = inst(unit, sg, mS);
    // 차
    const carGeo = (bus) => { const pos = [], nor = [], pt = [], box = (x0, x1, y0, y1, z0, z1, p, tx = 0, tz = 0) => { const v = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0 + tx, y1, z0 + tz], [x1 - tx, y1, z0 + tz], [x1 - tx, y1, z1 - tz], [x0 + tx, y1, z1 - tz]]; for (const [a, b, c, d, n] of [[3, 2, 6, 7, [0, 0, 1]], [1, 0, 4, 5, [0, 0, -1]], [2, 1, 5, 6, [1, 0, 0]], [0, 3, 7, 4, [-1, 0, 0]], [7, 6, 5, 4, [0, 1, 0]]]) for (const i of [a, b, c, a, c, d]) { pos.push(...v[i]); nor.push(...n); pt.push(p); } };
      if (bus) { box(-1.25, 1.25, .35, 1.25, -5.7, 5.7, 0); box(-1.24, 1.24, 1.25, 2.45, -5.65, 5.66, 1); box(-1.25, 1.25, 2.45, 3.15, -5.7, 5.7, 0, .08, .08); box(-1.1, -.6, .7, 1.0, 5.68, 5.74, 2); box(.6, 1.1, .7, 1.0, 5.68, 5.74, 2); box(-1.15, -.8, .8, 1.2, -5.75, -5.69, 3); box(.8, 1.15, .8, 1.2, -5.75, -5.69, 3); box(-.9, .9, 2.55, 2.95, 5.6, 5.72, 2); box(-1.2, 1.2, .05, .4, -4.6, 4.4, 4); }
      else { box(-.92, .92, .28, .86, -2.25, 2.3, 0, .05, .08); box(-.80, .80, .86, 1.42, -1.55, 1.05, 1, .16, .48); box(-.62, .62, 1.41, 1.46, -1.02, .52, 0); box(-.85, -.45, .55, .74, 2.24, 2.33, 2); box(.45, .85, .55, .74, 2.24, 2.33, 2); box(-.86, -.40, .58, .78, -2.29, -2.22, 3); box(.40, .86, .58, .78, -2.29, -2.22, 3); box(-.90, .90, .06, .30, -1.9, 1.9, 4); }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setAttribute('part', new T3.Float32BufferAttribute(pt, 1)); g.index = null; return g; };
    const cars = [], buses = [], N = small ? 110 : 210, paint = [[.55, .56, .58], [.50, .50, .52], [.03, .03, .035], [.03, .03, .035], [.10, .11, .13], [.22, .05, .05], [.06, .10, .22], [.62, .30, .07]];
    const lanes = [[5.05, 1], [8.1, 1], [11, 1], [-5.05, -1], [-8.1, -1], [-11, -1]]; for (const [x, dir] of lanes) { let z = rnd() * 20; while (z < 790) { const sp = dir * -(8 + Math.abs(x) * .25); cars.push([z, x + rr(-.2, .2), sp, 0, ...pick(paint), rnd() > .93 ? .1 : 0]); z += rr(7.5, 1580 / N * 6); } } for (const [x, dir] of [[1.8, 1], [-1.8, -1]]) { let z = rnd() * 60; while (z < 780) { buses.push([z, x, dir * -9, 0, ...pick([[.05, .16, .50], [.05, .16, .50], [.10, .36, .14], [.45, .07, .05]]), .55]); z += rr(50, 130); } }
    const carsN = L => L.map(r => [r[0], r[1], r[2], 0, 0, 0, 0, 0, r[4], r[5], r[6], r[7]]); const oCar = inst(carGeo(0), carsN(cars), mCar), oBus = inst(carGeo(1), carsN(buses), mCar);
    for (const [L, hl, tl, w] of [[cars, 3.1, -2.4, .62], [buses, 5.9, -5.8, .9]]) for (const r of L) { lt.push([r[0], r[1], r[2], 9, .50, .43, .33, 0, 2, hl + 7, 0, 0]); for (const e of [-w, w]) { lt.push([r[0], r[1], r[2], 1.5, 3.0, 2.7, 2.2, 0, 1, hl, e, 0]); lt.push([r[0], r[1], r[2], 1.25, 2.4, .16, .07, 0, 1, tl, e, 0]); } }
    const addB = { blend: T3.CustomBlending, dw: false, x: { blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendEquation: T3.AddEquation }, side: T3.DoubleSide }, over = { blend: T3.CustomBlending, dw: false, x: { blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, blendEquation: T3.AddEquation }, side: T3.DoubleSide };
    const oL = inst(new T3.PlaneGeometry(1, 1), lt, mat(LV, LF, addB), 3, 9);
    // 땅과 길
    const strip = (() => { const pos = [], q = [], ix = []; let n = 0; for (let z = -22; z <= 768; z += 5) { const s = slope(z), l = Math.hypot(1, s); for (const a of [-18.2, 18.2]) { pos.push(road(z) + a / l, 0, z - a * s / l * 0); q.push(a, z); } if (n) ix.push(n * 2 - 2, n * 2, n * 2 - 1, n * 2 - 1, n * 2, n * 2 + 1); n++; } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new T3.Float32BufferAttribute(q, 2)); g.setIndex(ix); return g; })();
    const oR = new T3.Mesh(strip, mat(RV, RF, over)); oR.frustumCulled = false; oR.renderOrder = 5; scene.add(oR);
    const plain = (() => { const pos = [], q = [], ix = []; let n = 0; const quad = (x0, x1, z0, z1, f0, f1) => { for (const [x, z] of [[x0(z0), z0], [x1(z0), z0], [x0(z1), z1], [x1(z1), z1]]) { pos.push(x, 0, z); q.push(0, 0); } ix.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); n += 4; }; for (let z = -22; z < 768; z += 10) { quad(() => -1500, a => road(a) - 18, z, z + 10); quad(a => road(a) + 18, () => 1500, z, z + 10); } quad(() => -2400, () => 2400, BANK, -22); quad(() => -1500, () => 1500, 768, 1500); const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new T3.Float32BufferAttribute(q, 2)); g.setIndex(ix); return g; })();
    const oG = new T3.Mesh(plain, mat(RV, GF, { side: T3.DoubleSide })); oG.frustumCulled = false; oG.renderOrder = 4; scene.add(oG);
    const quad = new T3.PlaneGeometry(2, 2), full = new T3.Mesh(quad, mat(FV, AF, { ...over, dt: false })); full.frustumCulled = false; full.renderOrder = -5; const back = new T3.Scene(); back.add(full);
    const post = (f, u) => { const m = new T3.RawShaderMaterial({ glslVersion: T3.GLSL3, vertexShader: 'precision highp float;' + FV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: T3.NoBlending }), o = new T3.Mesh(quad, m), s = new T3.Scene(); o.frustumCulled = false; s.add(o); return (to, set) => { for (const k in set) u[k].value = set[k]; R.setRenderTarget(to); R.render(s, cam); }; };
    const V2 = (x, y) => new T3.Vector2(x, y), e4 = () => new T3.Vector4();
    const blur = post(MF, { X: { value: null }, D: { value: null }, iVP: U.iVP, pVP: { value: new T3.Matrix4() }, px: { value: V2(1, 1) }, gain: { value: 1 }, tp: { value: 11 } }), down = post(DF, { X: { value: null }, px: { value: V2(1, 1) }, th: { value: 0 } }), gau = post(GB, { X: { value: null }, d: { value: V2(0, 0) } }), last = post(OF, { X: { value: null }, B0: { value: null }, B1: { value: null }, B2: { value: null }, px: { value: V2(1, 1) }, gl4: { value: [0, 1, 2, 3].map(e4) }, gc: { value: [0, 1, 2, 3].map(() => v3()) }, fade: { value: 1 }, far: { value: 1 }, home: { value: 0 }, D: { value: null }, ex: { value: 1.25 }, t: U.t });
    /* ---------- 그리기 ---------- */
    const me = { ready: true, W: 0, H: 0, q: 1, pose, pull, END, stats: () => R.info.render, count: { near: near.length, far: far.length, part: part.length, cyl: cyl.length, sign: sg.length, light: lt.length, car: cars.length + buses.length } }; let rt = null, mb = null, bl = [], w = 0, h = 0, wet_ = 1;
    const opts = { type: T3.HalfFloatType, format: T3.RGBAFormat, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, generateMipmaps: false };
    me.size = (W, H, dp) => { me.W = W; me.H = H; me.dp = dp; const a = Math.max(2, Math.round(W * dp * me.q)), b = Math.max(2, Math.round(H * dp * me.q)); if (a === w && b === h) return; w = a; h = b; R.setSize(w, h, false); [rt, mb, ...bl].forEach(x => x?.dispose()); rt = new T3.WebGLRenderTarget(w, h, { ...opts, samples: window.CITY_AA ?? (small ? 2 : 4), depthTexture: new T3.DepthTexture(w, h, T3.UnsignedIntType), depthBuffer: true }); mb = new T3.WebGLRenderTarget(w, h, { ...opts, depthBuffer: false }); bl = []; for (const k of [4, 12, 32]) for (let i = 0; i < 2; i++) bl.push(new T3.WebGLRenderTarget(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k)), { ...opts, depthBuffer: false })); };
    const mVP = (q, W, H, out, basis) => { const D = Math.PI / 180, y = q.yaw * D, p = q.pitch * D, r = q.roll * D, cp = Math.cos(p), sp = Math.sin(p), F = [Math.sin(y) * cp, sp, -Math.cos(y) * cp], A = [Math.cos(y), 0, Math.sin(y)], Bv = [A[1] * F[2] - A[2] * F[1], A[2] * F[0] - A[0] * F[2], A[0] * F[1] - A[1] * F[0]], cr = Math.cos(r), sr = Math.sin(r), X = A.map((a, i) => a * cr + Bv[i] * sr), Y = A.map((a, i) => Bv[i] * cr - a * sr), f = q.f * Math.max(W, H * 1.02), n = .4, fr = 2600, e = q.p, d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), sx = 2 * f / W, sy = 2 * f / H, a = (fr + n) / (fr - n), b = -2 * fr * n / (fr - n);
      out.set(X[0] * sx, X[1] * sx, X[2] * sx, d(X) * sx, Y[0] * sy, Y[1] * sy, Y[2] * sy, d(Y) * sy, F[0] * a, F[1] * a, F[2] * a, d(F) * a + b, F[0], F[1], F[2], d(F)); if (basis) { U.rt.value.set(...X); U.up.value.set(...Y); } return out; };
    /* 환경 그림: 길 위 일곱 자리에서 여섯 면씩. 도심이 화면에 나오기 전, 쉬는 틈에 한 면씩 찍는다(컴퓨터 256 · 휴대폰 128 픽셀, 반정밀도) */
    const PZ = [20, 125, 235, 330, 440, 560, 680], PN = small ? 128 : 256, prb = { rt: [], n: 0, at: 0 }, AX = [[[0, 0, -1], [0, -1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[1, 0, 0], [0, -1, 0], [0, 0, 1]], [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
    const spot_ = i => [road(PZ[i]), Math.min(yAt(PZ[i]), 125), PZ[i]];
    function probe(j) { // j번째 면
      const i = j / 6 | 0, f = j % 6, e = spot_(i), [X, Y, F] = AX[f], d = v => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), a = (2600 + 1) / (2600 - 1), b = -2 * 2600 / (2600 - 1);
      const c = prb.rt[i] ||= new T3.WebGLCubeRenderTarget(PN, { type: T3.HalfFloatType, format: T3.RGBAFormat, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter, magFilter: T3.LinearFilter, depthBuffer: true });
      const k0 = [U.P0.value, U.P1.value, U.P2.value, U.prK.value.x]; U.P0.value = U.P1.value = U.P2.value = null; U.prK.value.x = 0; U.mir.value = 1; U.eye.value.set(...e); U.rt.value.set(...X); U.up.value.set(...Y); U.fogK.value.multiplyScalar(.45);
      U.VP.value.set(X[0], X[1], X[2], d(X), Y[0], Y[1], Y[2], d(Y), F[0] * a, F[1] * a, F[2] * a, d(F) * a + b, F[0], F[1], F[2], d(F)); all_.forEach(x => { x.visible = true; }); c.texture.generateMipmaps = f === 5;
      R.setRenderTarget(c, f); R.clear(true, true, true); R.render(scene, cam); R.setRenderTarget(null); U.fogK.value.multiplyScalar(1 / .45); [U.P0.value, U.P1.value, U.P2.value] = k0; U.prK.value.x = k0[3]; prb.n = j + 1;
    }
    me.prb = prb; me.R = R; const all_ = [oN, oF, oP, oC, oS, oCar, oBus, oL, oR, oG]; me.probes = () => prb.n / (PZ.length * 6);
    function shoot() { if (me.lost || prb.n >= PZ.length * 6) return; const q = performance.now(); if (q - (me.busy || 0) < 120 && prb.n && !me.hurry) { setTimeout(shoot, 60); return; } try { probe(prb.n); } catch (e) { console.warn(e); return; } const ms = performance.now() - q; setTimeout(shoot, Math.min(160, 12 + ms * 1.5)); }
    function near2(z, now) { // 카메라 바로 뒤의 자리와 그 앞의 둘. 벽은 카메라보다 앞쪽(z가 작은 쪽)에 보인다
      if (prb.n < PZ.length * 6) { U.prK.value.set(0, Math.log2(PN)); return; } let i = 2; while (i < PZ.length - 1 && PZ[i] < z) i++;
      ['P0', 'P1', 'P2'].forEach((k, j) => { U[k].value = prb.rt[i - 2 + j].texture; U['pc' + j].value.set(...spot_(i - 2 + j)); }); prb.at ||= now; U.prK.value.set(window.CITY_NOPROBE ? 0 : clamp((now - prb.at) / 900), Math.log2(PN));
    }
    const pV = new T3.Matrix4(), gV = [0, 1, 2, 3].map(e4), gC = [0, 1, 2, 3].map(() => v3());
    // [앞뒤, 길에서 옆으로, 높이, 빛깔, 닿는 거리]
    const PASS = [[612, 24, 126, [.62, .34, .20], 52], [470, -24, 91, [.64, .40, .30], 50], [262, 24, 82, [.46, .36, .22], 48], [128, -23, 72, [.10, .44, .62], 48]];
    /* o: { sec, rate(초당 나아간 sec), now, fade, add:[yaw,pitch,roll] 도 } */
    me.draw = o => {
      if (me.lost || !rt) return; const q = pose(o.sec, o.tall, o.wide), ad = o.add || [0, 0, 0]; q.yaw += ad[0]; q.pitch += ad[1] + (o.pit || 0); q.roll += ad[2]; q.p[1] += o.lift || 0; if (o.shake) { q.yaw += o.shake[0] * .023; q.pitch += o.shake[1] * .027; } U.t.value = (o.now / 1000) % 3600; U.eye.value.set(...q.p); mVP(q, me.W, me.H, U.VP.value, true); U.iVP.value.copy(U.VP.value).invert(); U.veil.value = o.veil ?? 1;
      const p = pose(clamp(o.sec - (o.rate || 0) * .020, 0, END), o.tall, o.wide); p.yaw += ad[0]; p.pitch += ad[1] + (o.pit || 0); p.roll += ad[2]; p.p[1] += o.lift || 0; mVP(p, me.W, me.H, pV, false);
      near2(q.p[2], o.now); R.info.reset(); R.setRenderTarget(rt); R.clear(true, true, true); R.render(back, cam); const all = [oN, oF, oP, oC, oS, oCar, oBus, oL, oR, oG], show = L => all.forEach(x => { x.visible = L.includes(x); });
      // 젖은 길에 비칠 거리를 거꾸로
      const tn = me.tune || [1, 2, 11]; wet_ = tn[1] ? 1 : Math.max(.25, wet_ - .04); if (tn[1]) { U.mir.value = -1; oN.material = fl.mB; oS.material = fl.mS; oCar.material = oBus.material = fl.mCar; show(tn[1] > 1 ? [oN, oS, oCar, oBus, oL] : [oS, oCar, oBus, oL]); R.render(scene, cam); U.mir.value = 1; oN.material = mB; oS.material = mS; oCar.material = oBus.material = mCar; } U.wet.value = wet_;
      show(all); R.render(scene, cam);
      const go = Math.abs(o.rate || 0) > .02; let src = rt.texture; if (go) { blur(mb, { X: rt.texture, D: rt.depthTexture, pVP: pV, px: V2(w, h), gain: o.gain ?? 1, tp: tn[2] }); src = mb.texture; }
      down(bl[0], { X: src, px: V2(w / 2, h / 2), th: 1.0 }); for (let i = 0; i < 3; i++) { const a = bl[i * 2], b = bl[i * 2 + 1]; if (i) down(a, { X: bl[i * 2 - 2].texture, px: V2(bl[i * 2 - 2].width, bl[i * 2 - 2].height), th: 0 }); for (let j = 0; j < 2; j++) { gau(b, { X: a.texture, d: V2(1 / a.width, 0) }); gau(a, { X: b.texture, d: V2(0, 1 / a.height) }); } }
      // 옆을 스치는 빛: 전광판과 구름다리 등이 화면 밖으로 빠지는 동안 그 가장자리가 그 빛으로 물든다
      const g4 = PASS.map(([z, side, y, col, r], i) => { const d = q.p[2] - z, x = road(z) + side, m = U.VP.value.elements, W_ = m[3] * x + m[7] * y + m[11] * z + m[15], near_ = ss(-16, 6, d) * (1 - ss(r, r * 2.3, d)); gC[i].set(...col); if (near_ <= 0) return gV[i].set(0, 0, 0, 1); const w_ = Math.max(W_, 3), X_ = clamp((m[0] * x + m[4] * y + m[8] * z + m[12]) / w_ * .5 + .5, -.35, 1.35), Y_ = clamp((m[1] * x + m[5] * y + m[9] * z + m[13]) / w_ * .5 + .5, -.3, 1.3); return gV[i].set(X_, Y_, near_, mix(.55, .26, clamp(d / r))); });
      const lit_ = g4.reduce((a, g, i) => a + g.z * Math.max(...PASS[i][3]), 0), ex = (o.ex ?? 1.25) * (1 - .10 * clamp(lit_)) * (1 + .07 * ss(330, 318, q.p[2]) * ss(300, 312, q.p[2]));
      last(null, { X: src, B0: bl[0].texture, B1: bl[2].texture, B2: bl[4].texture, px: V2(w, h), gl4: g4, gc: gC, fade: o.fade ?? 1, home: 0, far: o.far ?? 1, D: rt.depthTexture, ex });
      R.setRenderTarget(null);
    };
    /* ---------- 골목 끝 현관 ----------
       A를 지나면 언덕 동네. 창밖 그림(hill)을 땅과 하늘에 비춰 그 위를 낮게 내려가다 골목으로 들어서고, 막다른 집의 열린 현관으로 그대로 들어간다.
       현관 안쪽 끝은 비워 두어 뒤에 놓인 방(room.html)이 보인다. 방향을 한 번도 바꾸지 않는다: 들어간 방의 맞은편 창에 방금 본 남산이 있다 */
    let hm = null; const H0 = 34, PX = .004, DOOR = [-.452, .468, .60, 2.65], HALL = 2.7;
    const DX = curve([[0, .2], [.16, .7], [.32, -1.0], [.46, .62], [.60, -.30], [.72, 0], [1, 0]]), DY = curve([[0, H0], [.14, 28.5], [.28, 15.5], [.40, 7.4], [.50, 4.2], [.62, 2.9], [.76, 2.28], [.88, 2.06], [1, 2.06]]), DZ = curve([[0, 96], [.14, 80], [.28, 59], [.40, 42], [.50, 29.5], [.62, 17], [.74, 7.6], [.83, 2.2], [.89, -.4], [.95, -2.3], [1, -3.1]]), DP = curve([[0, 0], [.12, -7], [.26, -17], [.40, -11], [.52, -4], [.66, -.6], [.78, 0], [1, 0]]);
    const where = u => { u = clamp(u); const e = .012, v = (DX(clamp(u + e)) - DX(clamp(u - e))) / (2 * e); return { p: [DX(u), DY(u), DZ(u)], yaw: clamp(v * .55, -7, 7) * (1 - ss(.55, .74, u)), pitch: DP(u), roll: clamp(v * 1.15, -13, 13) * (1 - ss(.6, .76, u)) }; };
    me.door = u => clamp((DZ(clamp(u)) + 3.1) / 4, 0, 30); // 방 안 카메라가 아직 얼마나 뒤에 있나(뒤 벽까지의 거리 = 1)
    me.loadHome = () => hm ||= (async () => {
      const [hill, wa, wb, villa, house] = await Promise.all(['hill', 'wa', 'wb', 'villa', 'house'].map(n => pic(n, n[0] === 'w'))), S2 = new T3.Scene(), X = { hill: { value: hill }, wa: { value: wa }, wb: { value: wb }, villa: { value: villa }, house: { value: house }, lamp: { value: v3() }, lampI: { value: 0 }, rc: { value: new T3.Vector4() }, fk: { value: new T3.Vector3() }, res: { value: new T3.Vector2() }, glow: { value: 0 }, grow: { value: 1 } };
      const L2 = `precision highp float;precision highp int;uniform vec3 eye,lamp;uniform float t,lampI,glow;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.27+n2(p*4.1+3.)*.15+n2(p*8.3)*.08;}
      // 골목 등 셋 + 앞서 날아가는 빛
      vec3 lit(vec3 p,vec3 n){vec3 s=vec3(.10,.125,.20)*(1.1+.5*n.y);for(int i=0;i<3;i++){vec3 q=i==0?vec3(-1.75,4.1,39.):i==1?vec3(1.75,4.1,23.5):vec3(-1.75,4.0,10.5);vec3 d=q-p;float r=dot(d,d);s+=vec3(1.,.62,.30)*(.25+max(0.,dot(normalize(d),n)))*9./(r+3.5);}vec3 d=lamp-p;float r=dot(d,d);s+=vec3(1.,.74,.42)*lampI*(.3+max(0.,dot(normalize(d),n)))*2.6/(r+.55);d=vec3(0.,3.1,.5)-p;s+=vec3(1.,.66,.32)*(.2+max(0.,dot(normalize(d),n)))*2.2/(dot(d,d)+1.6);return s;}
      vec3 haze(vec3 c,vec3 p){float L=distance(p,eye);return mix(c,vec3(.030,.022,.050),1.-exp(-max(L-14.,0.)*.0075));}
      uniform float grow;uniform vec4 rc;uniform vec3 fk;uniform sampler2D hill;
      // 동네가 떠오르는 동안: 같은 자리의 창밖 사진과 섞는다
      vec3 back(vec3 p){vec3 d=normalize(p-eye),q=d;if(d.y<-.004){float L=-eye.y/d.y;vec3 P=eye+d*min(L,1400.)-vec3(.2,${H0}.,96.);q=mix(normalize(P),d,smoothstep(700.,1400.,L));}vec2 g=(vec2(fk.y+fk.x*q.x/-q.z,fk.z-fk.x*q.y/-q.z)-rc.xy)/rc.zw;g=1.-abs(1.-abs(g));return pow(texture(hill,clamp(g,.001,.999)).rgb,vec3(2.2));}`, mixin = f => f.replace('void main(){', 'void main_(){') + 'void main(){main_();if(grow<1.)o.rgb=mix(back(wp),o.rgb,grow);}';
      const m2 = (v, f, o = {}) => mat(v, f, { ...o, u: { ...X, ...(o.u || {}) } }), TV = `in vec3 position;in vec3 normal;in vec2 uv;uniform mat4 VP;out vec3 wp,nr;out vec2 u;void main(){wp=position;nr=normal;u=uv;gl_Position=VP*vec4(position,1.);}`;
      const geo = () => ({ p: [], n: [], u: [], i: [] }), face = (g, a, b, c, d, n, r = [0, 0, 1, 1]) => { const k = g.p.length / 3; g.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) g.n.push(...n); g.u.push(r[0], r[3], r[2], r[3], r[2], r[1], r[0], r[1]); g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }, mesh = (g, m, order = 0) => { const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(g.p, 3)); q.setAttribute('normal', new T3.Float32BufferAttribute(g.n, 3)); q.setAttribute('uv', new T3.Float32BufferAttribute(g.u, 2)); q.setIndex(g.i); const o = new T3.Mesh(q, m); o.frustumCulled = false; o.renderOrder = order; S2.add(o); return o; };
      // 뒤에 깔린 동네: 그림을 처음 카메라에서 땅(34m 아래)과 먼 하늘에 비춘다
      const plate = new T3.Mesh(quad, m2(FV, `precision highp float;in vec2 u;uniform mat4 iVP;uniform vec3 eye,fk;uniform vec4 rc;uniform vec2 res;uniform sampler2D hill;out vec4 o;void main(){vec4 a=iVP*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-eye),q=d;if(d.y<-.004){float L=-eye.y/d.y;vec3 P=eye+d*min(L,1400.)-vec3(.2,${H0}.,96.);q=mix(normalize(P),d,smoothstep(700.,1400.,L));}vec2 s=vec2(fk.y+fk.x*q.x/-q.z,fk.z-fk.x*q.y/-q.z);vec2 g=(s-rc.xy)/rc.zw;g=1.-abs(1.-abs(g));vec3 c=texture(hill,clamp(g,.001,.999)).rgb;c=pow(c,vec3(2.2));o=vec4(c,1.);}`, { side: T3.DoubleSide, dt: false, dw: false })); plate.frustumCulled = false; plate.renderOrder = -9; S2.add(plate);
      // 골목 벽: 사진 두 장을 번갈아
      for (const [side, seq] of [[-1, ['wa', 'wb', 'wa']], [1, ['wb', 'wa', 'wb']]]) { let z = 54; seq.forEach((n, i) => { const g = geo(), w = 18.6, h = 4.65, x = side * 2.15, z1 = Math.max(4.6, z - w), e = (z - z1) / w, fl = i % 2; side < 0 ? face(g, [x, 0, z], [x, 0, z1], [x, h, z1], [x, h, z], [1, 0, 0], fl ? [1, .0, 1 - e, 1] : [0, 0, e, 1]) : face(g, [x, 0, z1], [x, 0, z], [x, h, z], [x, h, z1], [-1, 0, 0], fl ? [1, 0, 1 - e, 1] : [0, 0, e, 1]); mesh(g, m2(TV, mixin(L2 + `in vec3 wp,nr;in vec2 u;uniform sampler2D ${n};out vec4 o;void main(){vec3 s=texture(${n},u).rgb;vec3 c=pow(s,vec3(2.1));float w=smoothstep(.62,.85,s.r)*smoothstep(.12,.30,s.r-s.b);c=c*lit(wp,nr)*2.5+c*w*1.9;c*=.35+.65*smoothstep(0.,.5,wp.y);o=vec4(haze(c,wp),1.);}`), { side: T3.DoubleSide })); z = z1; }); }
      // 벽 뒤의 집들: 위층과 지붕
      let s2 = 11; const r2 = () => (s2 = s2 * 16807 % 2147483647) / 2147483647, hs = [], cap = geo(), rf = geo(); for (const side of [-1, 1]) for (let row = 0; row < 4; row++) { let z = 66 - row * 3; while (z > -26) { const d = 6.5 + r2() * 5, w = 7 + r2() * 4, h = (row ? 5 : 4.66) + r2() * (row ? 5.5 : 3.6) + row * .8, x0 = side * (2.15 + row * 10.2 + (row ? r2() * 1.4 : 0)), x1 = x0 + side * w, a = Math.min(x0, x1), b = Math.max(x0, x1), z0 = z, z1 = z - d, y0 = row ? 0 : 4.6, q = r2() * .5, f = Math.min(1, (h - y0) / 8.6); if (!(z1 < 4.5 && row === 0 && z0 > -12)) { hs.push(0); const V = [q, .06, q + d / 26, .06 + f * .62], V2_ = [q + .2, .06, q + .2 + w / 26, .06 + f * .62]; side < 0 ? face(cap, [b, y0, z0], [b, y0, z1], [b, h, z1], [b, h, z0], [1, 0, 0], V) : face(cap, [a, y0, z1], [a, y0, z0], [a, h, z0], [a, h, z1], [-1, 0, 0], V); face(cap, [a, y0, z0], [b, y0, z0], [b, h, z0], [a, h, z0], [0, 0, 1], V2_); const id = [0, 4, 4, 0, 5][r2() * 5 | 0], c = [(id % 3 + .02) / 3, ((id / 3 | 0) + .02) / 2, (id % 3 + .98) / 3, ((id / 3 | 0) + .98) / 2]; face(rf, [a, h, z0], [b, h, z0], [b, h, z1], [a, h, z1], [0, 1, 0], c); for (const [p0, p1, n] of [[[a, z0], [b, z0], [0, 0, 1]], [[b, z0], [b, z1], [1, 0, 0]], [[a, z1], [a, z0], [-1, 0, 0]]]) face(rf, [p0[0], h - .1, p0[1]], [p1[0], h - .1, p1[1]], [p1[0], h + .75, p1[1]], [p0[0], h + .75, p0[1]], n, [(1 + .1) / 3, .1 / 2, (1 + .2) / 3, .2 / 2]); } z = z1 - .5 - r2() * 1.2; } }
      mesh(cap, m2(TV, mixin(L2 + `in vec3 wp,nr;in vec2 u;uniform sampler2D villa;out vec4 o;void main(){vec3 s=texture(villa,vec2(1.-abs(1.-mod(u.x,2.)),u.y)).rgb,c=pow(s,vec3(2.1));float w=smoothstep(.60,.82,s.r)*smoothstep(.10,.28,s.r-s.b);o=vec4(haze(c*lit(wp,nr)*2.2+c*w*2.2,wp),1.);}`), { side: T3.DoubleSide }));
      mesh(rf, m2(TV, mixin(L2 + `in vec3 wp,nr;in vec2 u;uniform sampler2D roof;out vec4 o;void main(){vec3 c=pow(texture(roof,u).rgb,vec3(2.));c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.62)*(lit(wp,nr)*1.5+vec3(.26,.23,.36));o=vec4(haze(c,wp),1.);}`), { side: T3.DoubleSide }));
      // 바닥: 물기 어린 시멘트. 등불이 길게 비친다
      { const g = geo(); face(g, [-9, 0, 60], [9, 0, 60], [9, 0, 0], [-9, 0, 0], [0, 1, 0]); mesh(g, m2(TV, mixin(L2 + `in vec3 wp,nr;in vec2 u;out vec4 o;void main(){vec2 p=wp.xz;float f=fb(p*1.3),cr=smoothstep(.035,0.,abs(fb(p*.8+11.)-.5)),w=smoothstep(.46,.62,fb(p*.42+3.));vec2 j=abs(fract(vec2(p.x/2.2+.5,p.y/2.7))-.5);vec3 c=vec3(.115,.108,.105)*(.55+.8*f)*(1.-.28*cr)*(1.-.5*smoothstep(.487,.495,max(j.x,j.y)));c*=lit(wp,nr)*1.5*(1.-.45*w);vec3 v=normalize(wp-eye),r=vec3(v.x,-v.y,v.z);r.xz+=(vec2(n2(p*9.),n2(p*9.+5.))-.5)*.05;float fr=.05+.8*pow(1.-clamp(r.y,0.,1.),4.);for(int i=0;i<5;i++){vec3 q=i==0?vec3(-1.75,4.1,39.):i==1?vec3(1.75,4.1,23.5):i==2?vec3(-1.75,4.,10.5):i==3?vec3(0.,3.1,.35):lamp;vec3 d=normalize(q-wp);float k=dot(d,r);vec2 e=vec2(dot(d-r*k,normalize(cross(r,vec3(0.,1.,0.)))),d.y-r.y);c+=vec3(1.,.64,.32)*exp(-e.x*e.x*900.-e.y*e.y*22.)*(w*.9+.12)*fr*(i==4?lampI*2.5:3.);}c+=vec3(.9,.6,.3)*glow*exp(-abs(p.x)*2.2)*exp(-p.y*.55)*.35;o=vec4(haze(c,wp),1.);}`), { side: T3.DoubleSide })); }
      // 집
      { const g = geo(), x0 = -955 * PX - .012, x1 = (1980 - 955) * PX - .012, y1 = 1230 * PX, y0 = y1 - 1300 * PX; face(g, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], [0, 0, 1]); mesh(g, m2(TV, mixin(L2 + `in vec3 wp,nr;in vec2 u;uniform sampler2D house;out vec4 o;void main(){vec4 s=texture(house,u);if(s.a<.5)discard;vec3 c=pow(s.rgb,vec3(2.1));o=vec4(c*(1.25+lampI*.9*exp(-distance(lamp,wp)*1.1)),1.);}`), { side: T3.DoubleSide })); const e = geo(); for (const k of [-1, 1]) { const x = k < 0 ? x0 : x1; k < 0 ? face(e, [x, 0, 5], [x, 0, 0], [x, 4.4, 0], [x, 4.4, 5], [1, 0, 0], [0, .1, .28, .98]) : face(e, [x, 0, 0], [x, 0, 5], [x, 4.4, 5], [x, 4.4, 0], [-1, 0, 0], [.5, .1, .78, .98]); const a = k * 2.15; face(e, [Math.min(a, x), 0, 4.6], [Math.max(a, x), 0, 4.6], [Math.max(a, x), 4.4, 4.6], [Math.min(a, x), 4.4, 4.6], [0, 0, 1], [.1, .1, .2, .98]); } mesh(e, m2(TV, L2 + `in vec3 wp,nr;in vec2 u;uniform sampler2D wb;out vec4 o;void main(){vec3 c=pow(texture(wb,u).rgb,vec3(2.1));o=vec4(c*lit(wp,nr)*2.5,1.);}`, { side: T3.DoubleSide })); }
      // 현관: 문틀 두께 → 짧은 복도 → 방이 보이는 구멍. 안쪽으로 갈수록 방의 등불을 받는다
      { const [a, b, y0, y1] = DOOR, g = geo(), W = 1.16, T_ = 2.94, Q = HALL, f = (x0, y0_, z0, x1, y1_, z1, n, r) => { n[1] ? face(g, [x0, y0_, z0], [x1, y0_, z0], [x1, y0_, z1], [x0, y0_, z1], n, r) : face(g, [x0, y0_, z0], [x0, y0_, z1], [x0, y1_, z1], [x0, y1_, z0], n, r); }; f(a, y0, .02, a, y1, -.2, [1, 0, 0], [0, 0, .1, 1]); f(b, y0, .02, b, y1, -.2, [-1, 0, 0], [0, 0, .1, 1]); f(a, y1, .02, b, y1, -.2, [0, -1, 0], [0, 0, .1, 1]); f(a, y0, .02, b, y0, -.2, [0, 1, 0], [0, 0, .1, 1]); f(-W, y0, -.2, -W, T_, -Q, [1, 0, 0], [1, 0, 2, 1]); f(W, y0, -.2, W, T_, -Q, [-1, 0, 0], [1, 0, 2, 1]); f(-W, T_, -.2, W, T_, -Q, [0, -1, 0], [2, 0, 3, 1]); f(-W, y0, -.2, W, y0, -Q, [0, 1, 0], [3, 0, 4, 1]); for (const k of [-1, 1]) { const x = k < 0 ? a : b; face(g, [x, y0, -.2], [k * W, y0, -.2], [k * W, T_, -.2], [x, T_, -.2], [0, 0, -1], [1, 0, 2, 1]); }
        mesh(g, m2(TV, L2 + `in vec3 wp,nr;in vec2 u;out vec4 o;void main(){vec3 c;float k=floor(u.x);if(wp.z>-.21)c=vec3(.075,.045,.028)*(.6+.6*n2(vec2(wp.x*40.,wp.y*3.)));else if(nr.y>.5)c=mix(vec3(.102,.082,.066),vec3(.135,.082,.050),smoothstep(.4,2.5,wp.z+${HALL.toFixed(1)}))*(.6+.6*n2(vec2(wp.x*26.,wp.z*1.5)))*(1.-.6*smoothstep(.47,.5,abs(fract(wp.x/.16)-.5)));else if(nr.y<-.5)c=vec3(.20,.18,.16);else c=mix(vec3(.24,.205,.165),vec3(.10,.055,.032),step(wp.y,1.45)*(.85+.15*step(.06,fract(wp.z/.18))))*(.85+.25*n2(wp.zy*3.));float d=max(0.,wp.z+${HALL.toFixed(1)});vec3 L=vec3(.95,.66,.42)*(.035+.95*exp(min(0.,wp.z)*1.15))*(.4+.6*max(0.,dot(nr,normalize(vec3(0.,2.6,.5)-wp))))+vec3(.34,.42,.56)*.20*exp(-d*.9);if(nr.y>.5)L+=vec3(.60,.57,.54)*.80*exp(-d*1.25);vec3 q=lamp-wp;L+=vec3(1.,.74,.42)*lampI*(.25+max(0.,dot(normalize(q),nr)))*1.5/(dot(q,q)+.3);o=vec4(c*L*2.4,1.);}`, { side: T3.DoubleSide }));
        const h = geo(); face(h, [-W, y0, -Q], [W, y0, -Q], [W, T_, -Q], [-W, T_, -Q], [0, 0, 1]); mesh(h, m2(TV, `precision highp float;out vec4 o;void main(){o=vec4(0.);}`, { side: T3.DoubleSide }), 1); }
      // 전봇대 · 전깃줄 · 골목 등
      const pt2 = [], glw = []; for (const [x, z] of [[-1.95, 39], [1.95, 23.5], [-1.95, 10.5]]) { pt2.push([x, 0, z, 0, .22, 7.6, .22, 0, .16, .155, .15, 0], [x - Math.sign(x) * .1, 4.25, z, 0, .55, .05, .05, 0, .10, .10, .11, 0], [x, 6.5, z, 0, 1.5, .09, .09, 0, .14, .12, .10, 0]); glw.push([x - Math.sign(x) * .2, 4.1, z, 2.6, 3.4, 2.0, 1.0, 0, 0, 0, 0, 0]); } glw.push([0, 3.07, .28, 1.5, 2.2, 1.35, .7, 0, 0, 0, 0, 0]);
      const grow = (gm, L, m, ord) => { const o = inst(gm, L, m, 3, ord); scene.remove(o); S2.add(o); return o; }; grow(can, pt2, m2(PV, mixin(L2 + `in vec3 wp,nr,lp;flat in vec4 col;flat in vec3 sz;out vec4 o;void main(){o=vec4(haze(col.rgb*lit(wp,normalize(nr))*1.6,wp),1.);}`)), 0);
      { const pos = []; let k = 0; const line = (a, b, sag) => { let p = a; for (let i = 1; i <= 14; i++) { const e = i / 14, q = a.map((x, j) => mix(x, b[j], e)); q[1] -= sag * 4 * e * (1 - e); pos.push(...p, ...q); p = q; } }; for (const [a, b] of [[[-1.95, 39], [1.95, 23.5]], [[1.95, 23.5], [-1.95, 10.5]], [[-1.95, 39], [3, 62]], [[-1.95, 10.5], [3.2, .3]]]) for (let i = 0; i < 4; i++) line([a[0] + (i - 1.5) * .3, 6.6 - i * .1, a[1]], [b[0] + (i - 1.5) * .3, b[1] < 1 ? 4.1 : 6.6 - i * .1, b[1]], .5 + i * .12); for (let i = 0; i < 9; i++) { const z = 46 - i * 5; line([-2.2, 4.9 + r2() * 2, z], [2.2, 4.8 + r2() * 2, z - 2 + r2() * 4], .3 + r2() * .4); } const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); const o = X.wires = new T3.LineSegments(q, m2('in vec3 position;uniform mat4 VP;void main(){gl_Position=VP*vec4(position,1.);}', 'precision highp float;out vec4 o;void main(){o=vec4(.006,.006,.009,1.);}')); o.frustumCulled = false; S2.add(o); }
      const gl_ = grow(new T3.PlaneGeometry(1, 1), glw.concat(Array.from({ length: 46 }, () => [0, -50, 0, .1, 0, 0, 0, 0, 0, 0, 0, 0])), mat(LV, LF, addB), 9); const A = gl_.geometry.attributes, n0 = glw.length;
      R.setRenderTarget(rt); R.compile?.(S2, cam); R.setRenderTarget(null); return { S2, X, A, n0, ready: true };
    })().then(x => (hm = x, x), e => { console.warn(e); return null; });
    /* o: { u 진행, rate, rect 창밖 그림이 화면에 놓인 자리, horizon 지평선 높이(px), f0 초점(px), end 방의 소실점 [x, y] px, now, look } */
    me.drawHome = o => {
      if (!hm?.ready || me.lost) return false; if (DZ(clamp(o.u)) < -HALL + .45) { R.setRenderTarget(null); R.clear(true, true, true); return true; } const { X, A, n0, S2 } = hm, W = me.W, H = me.H, u = clamp(o.u), e = ss(.30, .80, u), cx = mix(o.rect[0] + o.rect[2] / 2, o.end[0], e), cy = mix(o.horizon, o.end[1], e), f = mix(o.f0, .60 * Math.max(W, H * 1.02), ss(.1, .7, u)), T = (o.now / 1000) % 3600;
      const cm_ = (u, out, basis) => { const q = where(u), lk = (o.look || [0, 0]), k = ss(.1, .3, u) * (1 - ss(.66, .8, u)); q.yaw += lk[0] * 2.2 * k; q.pitch -= lk[1] * 1.4 * k; q.f = f / Math.max(W, H * 1.02); mVP(q, W, H, out, basis); const E = out.elements, sx = (cx - W / 2) * 2 / W, sy = -(cy - H / 2) * 2 / H; for (const c of [0, 4, 8, 12]) { E[c] += E[c + 3] * sx; E[c + 1] += E[c + 3] * sy; } return q; };
      const q = cm_(u, U.VP.value, true); U.t.value = T; U.eye.value.set(...q.p); U.iVP.value.copy(U.VP.value).invert(); cm_(clamp(u - (o.rate || 0) * .017), pV, false); U.mir.value = 1;
      // 앞서 가는 빛: 골목을 먼저 지나 문 안으로 들어간다
      const lu = v => { const w = where(clamp(v)), a = ss(.72, .9, v); return [w.p[0] + Math.sin(v * 31) * .34 * (1 - a), w.p[1] - .22 + Math.sin(v * 23 + 1) * .22 * (1 - a), w.p[2] - mix(7.5, 3.4, ss(.3, .8, v))]; }, lv = u + .035, lp = lu(lv), on = ss(.10, .24, u) * (1 - ss(.80, .87, u)); X.lamp.value.set(...lp); X.lampI.value = on; X.glow.value = 1; X.grow.value = ss(.015, .15, u);
      for (let i = 0; i < 46; i++) { const k = i / 46, h = (n => n - Math.floor(n))(Math.sin(i * 91.7) * 4373.5), h3 = (n => n - Math.floor(n))(Math.sin(i * 17.3) * 9173.5), p = i ? lu(lv - k * k * .16) : lp, j = i ? .30 * k : 0, a = i ? (1 - k) * .55 * on : on; A.iA.setXYZW(n0 + i, p[0] + (h - .5) * j, p[1] + (h3 - .5) * j - k * k * .12, p[2] + (h - .5) * j, i ? mix(.22, .05, k) : .85); A.iB.setXYZW(n0 + i, 3.6 * a, 2.5 * a, 1.35 * a, 0); } A.iA.needsUpdate = A.iB.needsUpdate = true;
      X.wires.visible = u > .1; X.rc.value.set(...o.rect); X.fk.value.set(o.f0, o.rect[0] + o.rect[2] / 2, o.horizon); X.res.value.set(W, H);
      R.info.reset(); R.setRenderTarget(rt); R.clear(true, true, true); R.render(S2, cam); let src = rt.texture; if (Math.abs(o.rate || 0) > .01) { blur(mb, { X: rt.texture, D: rt.depthTexture, pVP: pV, px: V2(w, h), gain: 1 }); src = mb.texture; }
      down(bl[0], { X: src, px: V2(w / 2, h / 2), th: 1.0 }); for (let i = 0; i < 3; i++) { const a = bl[i * 2], b = bl[i * 2 + 1]; if (i) down(a, { X: bl[i * 2 - 2].texture, px: V2(bl[i * 2 - 2].width, bl[i * 2 - 2].height), th: 0 }); for (let j = 0; j < 2; j++) { gau(b, { X: a.texture, d: V2(1 / a.width, 0) }); gau(a, { X: b.texture, d: V2(0, 1 / a.height) }); } }
      last(null, { X: src, B0: bl[0].texture, B1: bl[2].texture, B2: bl[4].texture, px: V2(w, h), gl4: gV.map(g => g.set(0, 0, 0, 1)), fade: 1, far: 1, D: rt.depthTexture, ex: 1, home: 1 - ss(0, .16, u) }); R.setRenderTarget(null); return true;
    };
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); me.lost = true; opt.fail?.(); }); let shown = null; me.show = on => { if (on !== shown) { shown = on; canvas.style.display = on ? 'block' : 'none'; } }; me.dispose = () => { me.lost = true; R.dispose(); R.forceContextLoss?.(); };
    me.warm = tall => { me.draw({ sec: .3, now: 0, tall, wide: .6 }); R.getContext().finish?.(); shoot(); }; me.R = R; me.U = U; return me;
  }
  return { create, pose, pull, at, END, S, road, slope };
})();
