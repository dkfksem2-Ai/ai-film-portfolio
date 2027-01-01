window.PullBack = (() => {
  'use strict';
  const IW = 2336, IH = 1752, YH = 987, F = 2022, CAM = 448, DY = 760, F1 = 2108, HY1 = 823, OFF = -880, UP = 60, KM = 1.2295, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // [글자, 가운데 x, 바닥 y, 기준 높이, 돌아선 각도, 떨어질 때 기울기, 착지 뒤 기울기, 문턱] · 자리는 서울 그림의 폭을 1900으로 본 값. 넓은 화면에서는 창 두 짝에 '혼자,'와 'AI로'가 하나씩 들어오는 자리
  const WIDE = [['H', 412, 772, 326, 9, -7, -1.1, .06], ['J', 706, 768, 326, -8, 6, .8, .17], [',', 878, 796, 400, -9, 18, -3, .25], ['A', 1172, 794, 348, 10, 6, 1.0, .36], ['I', 1366, 797, 348, -6, -9, -1.4, .46], ['R', 1570, 800, 348, -11, 7, .7, .55]];
  const TALL = [['H', 820, 604, 196, 9, -7, -1.1, .06], ['J', 1010, 602, 196, -8, 6, .8, .17], [',', 1124, 614, 200, 14, 18, -3, .25], ['A', 822, 800, 214, 12, 6, 1.0, .36], ['I', 942, 804, 214, -7, -9, -1.4, .46], ['R', 1068, 808, 214, -11, 7, .7, .55]];
  const SUN = [.5012, .3010];
  const H3 = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;';
  const PJ = `uniform vec3 C,K;uniform mat3 Rm;uniform vec2 S;uniform float mir;vec4 pj(vec3 w){w.y*=mir;vec3 d=Rm*(w-C);return vec4((K.y*d.z+K.x*d.x)/S.x*2.-d.z,d.z-(K.z*d.z-K.x*d.y)/S.y*2.,d.z-1.2,d.z);}`;
  const NO = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h1(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.4+3.)*.15+n2(p*9.3+5.)*.08;}`;
  /* 강 건너편의 실사 그림(assets/ds/bank2): 이 도시를 강 위 한 자리(CP)에서 찍어 나노바나나로 실사로 바꾼 뒤, 같은 자리에서 상자 건물과 땅에 되비춘다(카메라 프로젝션).
     그래서 카메라가 움직여도 건물이 저마다의 거리에 서 있다. CP에서 가려져 있던 면은 원래 재질이 받친다. PZ: CP에서 본 깊이. 단위는 뒤집은 도시의 좌표 */
  const CP = [-21.6, 166, -1047], PLW = [5214, 1090, 2607, 496.647, 3000];
  const PLT = `uniform sampler2D PL;uniform highp sampler2D PZ;uniform float pf;const vec3 CP_=vec3(${CP.map(v => v.toFixed(1)).join()});
vec4 plate(vec3 w,float slack){vec3 d=w-CP_;if(d.z<80.)return vec4(0.);vec2 q=vec2(${PLW[2]}.-${PLW[4]}.*d.x/d.z,${PLW[3]}-${PLW[4]}.*d.y/d.z)/vec2(${PLW[0]}.,${PLW[1]}.);float e=smoothstep(0.,.035,min(q.x,1.-q.x))*smoothstep(1.,.985,q.y)*step(0.,q.y);if(e<=0.)return vec4(0.);
 vec2 zs=vec2(textureSize(PZ,0)),z0=q*vec2(1.,-1.)*zs+vec2(0.,zs.y)-.5;ivec2 i=ivec2(floor(z0));float m=0.;for(int k=0;k<4;k++)m=max(m,texelFetch(PZ,clamp(i+ivec2(k&1,k>>1),ivec2(0),ivec2(zs)-1),0).r);float far=.6/max(1.-m,1e-5);
 return vec4(texture(PL,q).rgb,e*(1.-smoothstep(1.008,1.022,d.z/(far+slack))));}
vec3 cool(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.94,.96,1.10),.34*pf);}`;
  // 화면 자리, 먼 공기, 노을기(SA.w). 수평선 가까이부터 물든다
  const PX = `uniform vec4 SA;uniform float dp,sy;vec2 pxl(){return vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp;}
vec3 dusk(vec3 c,vec2 px){float hy=(px.y-SA.y)/S.y,hx=(px.x-SA.x)/S.x,k=smoothstep(.10,-.02,hy);vec3 w=vec3(1.,.58,.30)*exp(-hy*hy*34.)*exp(-hx*hx*7.)*.40+vec3(.90,.42,.34)*exp(-hy*hy*7.)*exp(-hx*hx*3.)*.16;return 1.-(1.-c)*(1.-w*SA.w*mix(.62,.14,SA.w)*(.35+.65*k));}
vec3 air(vec3 c,float d){return mix(c,vec3(.150,.128,.178),1.-exp(-max(d-350.,0.)*.00017));}
vec3 air2(vec3 c,float d,float y){return mix(c,mix(vec3(.235,.150,.105),vec3(.140,.126,.180),smoothstep(0.,130.,y)),1.-exp(-max(d-250.,0.)*.00021));}`;
  const WV_ = `uniform vec4 WA[6];uniform float dm,md;const vec3 GOLD=vec3(1.,.66,.30);
vec2 wave(vec2 p){float l=0.,b=0.;for(int i=0;i<6;i++){float r=WA[i].z;if(r<=0.)continue;float d=r-distance(p,WA[i].xy);l=max(l,smoothstep(-10.,240.,d));b+=WA[i].w*(d>0.?exp(-d/120.):exp(d/7.));}return vec2(l,min(b,1.5));}`;
  const FULL = `${H3}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(c*2.-1.,.99998,1.);}`;
  // 1. 서울 그림을 거리대로 세운 입체. 색은 처음 찍은 자리에서 본 그대로 붙어 있다
  const EV = `${H3}layout(location=0)in vec4 a;uniform float bk;out vec2 u,wp;out float zz;${PJ}void main(){u=a.xy;float z=mix(a.z,a.w,bk);zz=a.z;vec3 w=vec3((a.x*${IW}.-1168.)/${F}.*z,${CAM}.-(a.y*${IH}.-${YH}.)/${F}.*z,z);wp=w.xz;gl_Position=pj(w);}`;
  const EF = `${H3}in vec2 u,wp;in float zz;uniform vec3 C;uniform sampler2D G;uniform vec2 S;uniform float q,mir,bk;out vec4 o;${PX}${NO}${WV_}
void main(){vec2 gu=vec2(1.-abs(1.-abs(u.x)),u.y);vec4 c=bk>0.?textureLod(G,gu,4.5):texture(G,gu);if(bk>0.)c.rgb*=.86;float e=min(smoothstep(1.,.955,u.y),mix(1.,smoothstep(0.,.028,u.x)*smoothstep(1.,.972,u.x),smoothstep(.735,.775,u.y)*smoothstep(0.,.05,q)));float nr=smoothstep(1168.,1214.,u.y*1752.),go=max(smoothstep(.055,.15,-C.z/zz),md)*nr,dz=n2(u*vec2(60.,80.))*.45+n2(u*vec2(23.,31.))*.55;e*=1.-smoothstep(dz*.62,dz*.62+.38,go);e*=smoothstep(.795,.73,abs(u.x-.5));if(e<.004)discard;
 c.rgb/=max(c.a,.001);{float ct=smoothstep(.555,.60,u.y);if(ct>0.){vec2 wv=wave(wp);float lu=dot(c.rgb,vec3(.3,.55,.15));c.rgb*=mix(vec3(1.),mix(vec3(.72,.78,.90),vec3(1.),wv.x),dm*ct);c.rgb+=GOLD*wv.y*ct*(lu*1.1+.03);}}if(mir>0.)c.rgb=dusk(c.rgb,pxl());o=vec4(c.rgb*c.a,c.a)*e;}`;
  const CV_ = `${H3}uniform vec4 R,U;uniform float z;out vec2 u;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2),i=R.xy+c*R.zw;u=U.xy+c*U.zw;gl_Position=pj(vec3((i.x-1168.)/${F}.*z,${CAM}.-(i.y-${YH}.)/${F}.*z,z));gl_Position.z=gl_Position.w-1.2*1.004;}`;
  const CF_ = `${H3}in vec2 u;uniform sampler2D TW;uniform vec2 S;uniform float mir;out vec4 o;${PX}void main(){vec4 c=texture(TW,u);if(c.a<.01)discard;c.rgb/=c.a;if(mir>0.)c.rgb=dusk(c.rgb,pxl());o=vec4(c.rgb*c.a,c.a);}`;
  const SKF = `${H3}uniform vec3 K;uniform mat3 Rm;uniform vec2 S,SKP;uniform float dp,sy,so;uniform sampler2D SKY;out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp;vec3 d=transpose(Rm)*vec3((p.x-K.y)/K.x,(K.z-p.y)/K.x,1.);float l=max(length(d.xz),1e-4),az=atan(d.x,d.z),e=d.y/l;vec2 u=vec2(.5+tan(clamp(az,-1.2,1.2))*SKP.x/3061.,(SKP.y-e*SKP.x)/1312.);u.x=1.-abs(1.-abs(fract(u.x*.5)*2.));float lo=smoothstep(.90,1.,u.y);u.y=clamp(u.y<0.?.34*(1.-abs(1.-mod(-u.y/.34,2.))):u.y,.002,.998);vec3 c=textureLod(SKY,u,0.).rgb;if(lo>0.){vec3 a=vec3(0.);for(int i=-5;i<6;i++)a+=textureLod(SKY,vec2(clamp(u.x+float(i)*.03,.01,.99),.97),0.).rgb;c=mix(c,a/11.,lo);}o=vec4(c*so,so);}`;
  // 2. 도심 상자: 카메라가 늘 북쪽을 보므로 남쪽 벽과 보이는 옆벽, 옥상 세 면만 그린다
  const BV = `${H3}layout(location=0)in ivec4 a;layout(location=1)in uvec4 b;layout(location=2)in vec2 nb;flat out vec2 na;out vec3 w;out vec2 uv;out float hh;flat out ivec4 id;flat out vec3 sz;flat out vec3 nn;out vec2 ec;flat out vec2 el;uniform float md;${PJ}
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));const float CW[8]=float[8](13.,14.,16.,14.,16.,12.,14.,12.5),CH[8]=float[8](11.2,11.6,15.,14.4,12.8,12.8,14.4,11.2),RS[8]=float[8](1.,1.,4.,4.,2.,4.,4.,1.);
void main(){na=nb;int fc=gl_VertexID/6;vec2 c=Q[gl_VertexID%6];vec3 p0=vec3(float(a.x)/7.,float(a.w)/32.,float(a.y)/7.);bool mid=p0.z>1215.&&abs(p0.x)<.5776*p0.z-70.;float up=mid?max(smoothstep(.028,.092,-C.z/p0.z-.02*fract(float(a.x)*.37)),md):1.;if(up<.02){gl_Position=vec4(0.,0.,-2.,1.);return;}p0.y-=(1.-up)*(float(b.z)/100.+p0.y+1.);if(p0.y>9.){float q_=smoothstep(860.,640.,distance(p0.xz,C.xz));if(q_<.02){gl_Position=vec4(0.,0.,-2.,1.);return;}}float yw=float(a.z)/10000.,cs=cos(yw),sn=sin(yw);vec3 d=vec3(b.xyz)/100.;int k=int(b.w),f=k&7,s=(k>>3)&7,r=(k>>6)&15;
 vec2 lc=C.xz-p0.xz;float side=lc.x*cs+lc.y*sn>0.?1.:-1.;vec3 q;float len;int st=f;
 float fs=-lc.x*sn+lc.y*cs>0.?1.:-1.;if(fc==0){q=vec3((c.x-.5)*d.x,c.y*d.z,fs*d.y*.5);len=d.x;}else if(fc==1){q=vec3(side*d.x*.5,c.y*d.z,(c.x-.5)*d.y*side);len=d.y;st=s;}else{q=vec3((c.x-.5)*d.x,d.z,(c.y-.5)*d.y);len=0.;}
 w=p0+vec3(cs*q.x-sn*q.z,q.y,sn*q.x+cs*q.z);nn=fc==0?vec3(-sn,0.,cs)*fs:fc==1?vec3(cs,0.,sn)*side:vec3(0.,1.,0.);hh=q.y;sz=d;el=fc<2?vec2(len,d.z):d.xy;ec=c*el;id=ivec4(st,fc,r,(k>>10)+a.x*7+a.y*3);if(fc<2){float n=max(1.,floor(d.z/CH[st]*4.+.5));uv=vec2(c.x*max(1.,floor(len/CW[st]*RS[st]+.5))/RS[st],c.y*n*.25);}else uv=c;gl_Position=pj(w);}`;
  const BF = `${H3}in vec3 w;in vec2 uv;in float hh;flat in ivec4 id;flat in vec3 sz,nn;in vec2 ec;flat in vec2 el,na;uniform sampler2DArray FC,RF;uniform float WP[5];uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}${WV_}${PLT}float lw(float q,float p,float m){return mod(q-p+m*.5,m)-m*.5;}
float pool(float al,float ac,float h){float r=al*al+ac*ac;return pow(1.+r/(h*h),-1.5);}

void main(){vec4 pl=pf>0.?plate(w,2.):vec4(0.);pl.a*=pf;if(pl.a>.995){o=vec4(pl.rgb,1.);return;}float sd=float(id.w&2047);vec3 al,em=vec3(0.);float dst=distance(w,C),bk=n2(w.xz*.0065+3.),y=w.y;
 vec3 kd=normalize(vec3(-.80,.34,-.30));float key=max(dot(nn,kd),0.);
 vec3 sky=vec3(.40,.46,.70)*(.16+.60*smoothstep(-2.,46.,y))+vec3(1.,.50,.44)*key*.62*smoothstep(4.,60.,y),st=vec3(1.,.55,.24)*(.95*exp(-y/7.)+.42*exp(-y/30.))*(.30+1.5*bk);
 if(y<26.&&dst<1700.&&id.y<2){float U=w.x-WP[0]*sin(w.z*WP[1]+.8),V=w.z-WP[2]*sin(w.x*WP[3]+2.1),L=0.;{float d=U-na.x,a=abs(d);if(a<52.){float al=lw(V,d>0.?30.:14.,34.);L+=pool(al,length(vec2(a-14.,y-9.)),8.)*(1.+.8*exp(-pow((y-7.)/4.,2.)));}}{float d=V-na.y,a=abs(d);if(a<52.){float al=lw(U,d>0.?8.:26.,34.);L+=pool(al,length(vec2(a-14.,y-9.)),8.)*(1.+.8*exp(-pow((y-7.)/4.,2.)));}}if(w.z<24.&&nn.z<-.3)L+=.55*pool(lw(w.x,0.,30.),length(vec2((w.z+101.)*.16,y-9.)),10.);st+=vec3(1.,.60,.28)*L*7.5*smoothstep(1700.,1000.,dst);}
 if(id.y==2){vec2 e=min(uv,1.-uv)*sz.xy;float m=min(e.x,e.y);al=texture(RF,vec3(uv.x,1.-uv.y,float(id.z))).rgb;al*=al*1.25;float pa=smoothstep(.55,.35,m);al=mix(al*mix(.45,1.,smoothstep(.4,2.2,m)),vec3(.30),pa*.8);sky*=1.15;st*=.12;}
 else{vec4 tx=texture(FC,vec3(uv.x+floor(h1(sd*6.7)*4.)*.5,-uv.y-floor(h1(sd*3.9)*4.)*.25,float(id.x)));al=tx.rgb*tx.rgb;al*=mix(vec3(.74,.86,1.12),vec3(1.20,1.,.76),h1(sd*.73))*(.50+.90*h1(sd*2.3))*(.70+.45*n2(vec2(ec.x*.055+sd*3.1,ec.y*.035))+.16*n2(vec2(ec.x*.45+sd,ec.y*.10)));if(id.y==1)al*=.62;
  int k=id.x;float bays=k==0?2.:k==4?2.:4.;vec2 cell=vec2(floor(uv.x*bays),floor(uv.y*4.));float fw=max(fwidth(uv.x*bays),fwidth(uv.y*4.)),h=h1(cell.x*1.7+cell.y*17.3+sd*3.1),hf=h1(cell.y*7.7+sd*5.3),hu=h1(cell.x*9.1+cell.y*3.3+sd);
  float p=k==2||k==6?mix(.08,.78,step(.62,hf)):k==3?mix(.14,.60,step(.55,hf)):k==7?.45:k==0?.34:k==1?.32:.30;p*=(.45+.7*bk)*mix(.16,1.5,h1(sd*4.7))*(.55+.9*n2(vec2(ec.x*.05+sd*1.7,ec.y*.06)));
  vec3 lc=k==2||k==3||k==6?mix(vec3(.86,.94,1.),vec3(1.,.86,.62),step(.62,hf+hu*.3)):hu<.64?vec3(1.,.74,.42):hu<.90?vec3(.95,.95,.92):vec3(.62,.76,1.);
  float nr=smoothstep(.055,.016,fw),br=(k==2?.62:.92)*(.30+1.5*pow(h1(h*91.+cell.y),2.)),on=mix(step(1.-p,h),p,smoothstep(.55,1.5,fw)),fy=fract(uv.y*4.),in_=mix(.72+.5*fy,1.,smoothstep(.2,.7,fw));
  if(nr>0.){vec2 cf=fract(vec2(uv.x*bays,uv.y*4.));float hb=h1(h*57.+1.),bl=smoothstep(hb*.75+.30,hb*.75+.26,1.-cf.y)*step(.45,hb),fr=smoothstep(.0,.02,min(cf.x,1.-cf.x)-.030)*smoothstep(.0,.02,min(cf.y,1.-cf.y)-.045)*smoothstep(.0,.016,abs(cf.x-.5)-.012);vec2 lp=vec2(fract(cf.x*2.)-.5,cf.y-.86);float r2=.42+.42*cf.y+1.5*exp(-dot(lp*vec2(1.,3.4),lp*vec2(1.,3.4))*26.)-.34*smoothstep(.10,.0,cf.y-.16-.22*h1(floor(cf.x*5.)+h*31.));br*=mix(1.,fr*mix(r2,.62+.12*sin(cf.y*150.),bl),nr);}float gz=pow(1.-abs(dot(normalize(w-C),nn)),3.);em=tx.a*(lc*br*on*in_*(.65+1.4*dot(tx.rgb,vec3(.4)))+mix(vec3(.016,.022,.044),vec3(.42,.25,.27),gz*.55)*(.5+.6*smoothstep(0.,60.,y)));
  float cr=h1(sd*9.31),tp=sz.z-hh;if(sz.z>46.&&cr<.46){vec3 cc=cr<.16?vec3(1.,.76,.42):cr<.28?vec3(.70,.86,1.):cr<.36?vec3(.42,.72,1.):cr<.42?vec3(1.,.56,.30):vec3(.66,.52,1.);em+=cc*(smoothstep(2.6,1.6,tp)*smoothstep(.3,.8,tp)*1.7+exp(-tp/7.)*.30*tx.a+exp(-tp/5.)*.16)*(.6+.8*h1(sd*2.9));}
  if(sz.z>95.&&cr>.80){float e=min(uv.x,ceil(uv.x)-uv.x);em+=mix(vec3(.55,.80,1.),vec3(1.,.80,.50),step(.9,cr))*smoothstep(.10,.03,e)*.55*(.6+.4*sin(y*.07-t*1.3));}al=mix(al,al*.25,tx.a);
  if((k==4||k==3||k==2||k==5)&&w.y<9.5&&sz.z>11.&&id.y==0){float s=step(3.4,w.y),n=floor(uv.x*bays*1.5),g=h1(n*3.7+floor(w.y/3.2)*11.+sd);vec3 sc=g<.35?vec3(1.,.93,.78):g<.55?vec3(1.,.34,.22):g<.72?vec3(.38,.85,.62):g<.86?vec3(.45,.62,1.):vec3(1.,.72,.25);float bn=smoothstep(.12,.2,fract(w.y/3.2))*smoothstep(.52,.44,fract(w.y/3.2)),a=mix(bn*step(.42,h1(g*77.)),.2,smoothstep(.4,1.3,fw));em+=sc*mix(1.05,a*1.7,s)*(.4+.9*bk);}}
 vec2 wv=wave(w.xz);float on_=mix(1.,wv.x,dm),pop=1.+wv.y*1.3;em*=mix(.58,1.,on_)*pop;st*=mix(.74,1.,on_)*pop;
 float glow=exp(-y/13.)*.040;vec3 c=al*(sky*mix(.62,1.15,md)+st*1.05)+em+vec3(1.,.52,.22)*glow*(.3+1.3*bk);
 if(wv.y>.01){vec2 m2=min(ec,el-ec);float ew=max(max(fwidth(ec.x),fwidth(ec.y)),.01),ln=smoothstep(ew*1.6+.16,ew*.5+.05,min(m2.x,m2.y))*min(1.,.9/(ew+.35)),fl=id.y<2?smoothstep(ew*1.3+.10,ew*.4,abs(fract(hh/6.4)-.5)*6.4)*smoothstep(1.6,.3,ew):0.;c+=GOLD*(ln*2.3+fl*.5)*wv.y+GOLD*pow(wv.y,5.)*.30;}
 c=1.-exp(-c*1.55);c=cool(air2(c,dst,y));if(mir>0.)c=dusk(c,pxl());o=vec4(mix(c,pl.rgb,pl.a),1.);}`;
  // 3. 땅과 길: 가로등 불빛, 오가는 자동차
  const GV_ = `${H3}out vec3 w;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);w=vec3(mix(-9000.,9000.,c.x),0.,mix(-176.,14000.,c.y*c.y));w.y=w.z>1000.?-3.:0.;gl_Position=pj(w);}`;
  const GF_ = `${H3}in vec3 w;uniform float AU[19],AV[14],WP[5];uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}${WV_}${PLT}float lw(float q,float p,float m){return mod(q-p+m*.5,m)-m*.5;}
float pool(float al,float ac,float h){float r=al*al+ac*ac;return pow(1.+r/(h*h),-1.5);}
float lit(float a,float s,float hw,vec4 ph){float fs=smoothstep(.35,1.3,fwidth(s)/12.),l=pool(lw(s,ph.x,ph.z),a-(hw-1.),6.6)+pool(lw(s,ph.y,ph.z),a+(hw-1.),6.6),m=(1./(1.+pow((a-hw+1.)/6.6,2.))+1./(1.+pow((a+hw-1.)/6.6,2.)))*13.2/ph.z;return mix(l,m,fs);}
vec3 road(float a,float s,float sd,float hw,float ns,vec4 ph){float A=abs(a),d=s,dir=a>0.?1.:-1.,fa=fwidth(a);float L=lit(a,s,hw,ph),gr=.80+.40*n2(vec2(s*.35,a*1.4))*smoothstep(700.,200.,distance(w,C))+.16*n2(vec2(s*.06,a*.3+sd));
 vec3 alb=vec3(.074,.070,.074)*gr,c=alb*(vec3(.16,.17,.26)+vec3(1.,.60,.27)*L*17.)+vec3(1.,.64,.32)*pow(L,2.5)*.34;float ln=smoothstep(.22+fa,.05,abs(A-hw+1.8))+smoothstep(.22+fa,.05,A)+.5*smoothstep(.16+fa,.04,abs(fract((A-1.)/3.6)-.5)*3.6-1.62)*step(.55,fract(s/9.));c+=(vec3(.05)+vec3(.62,.44,.24)*L)*min(ln,1.)*smoothstep(1.5,.2,fa);
 for(int i=0;i<3;i++){float L=2.6+float(i)*3.6,k=smoothstep(1.25+fa*.7,.2,abs(A-L));if(k<=0.)continue;float v=(13.+float(i)*2.5)*dir,q=(s-v*t)/26.+h1(float(i)*3.3+sd+dir)*50.,id=floor(q),f=fract(q),h=h1(id*1.31+float(i)*7.+sd);f=dir>0.?f:1.-f;float body=mix(step(.42,h)*(exp(-pow((f-.82)/.045,2.))*3.0+.6*smoothstep(.15,.8,f)*step(f,.84)),.46,smoothstep(.35,1.1,fwidth(q)));vec3 lc=ns>.5?(dir>0.?vec3(1.,.20,.09):vec3(1.,.90,.72)):mix(vec3(1.,.30,.12),vec3(1.,.88,.66),step(0.,dir));c+=lc*(body*.80+.06)*k;}
 return c*smoothstep(hw+.6,hw-.4,A);}
uniform float cut;void main(){if(cut>.5&&w.z>4250.)discard;float u=w.x-WP[0]*sin(w.z*WP[1]+.8),v=w.z-WP[2]*sin(w.x*WP[3]+2.1),hw=WP[4]*.5,du=1e5,dv=1e5,iu=0.,iv=0.;if(u>2455.)u-=2590.;for(int i=0;i<19;i++){float d=u-AU[i];if(abs(d)<abs(du)){du=d;iu=float(i);}}for(int i=0;i<14;i++){float d=v-AV[i];if(abs(d)<abs(dv)){dv=d;iv=float(i);}}
 float dst=distance(w,C),bk=n2(w.xz*.0065+3.),fi=smoothstep(900.,250.,dst);vec3 c=mix(vec3(.030,.034,.040),vec3(.018,.028,.020),smoothstep(.45,.62,n2(w.xz*.02+9.)))*(.7+.6*mix(.5,fb(w.xz*.35),fi))+vec3(1.,.55,.23)*(.012+.045*bk*bk);{vec2 g=w.xz/31.,g0=floor(g);float far=smoothstep(.25,1.,fwidth(g.x));vec3 gl=vec3(0.);if(far<1.)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 q=g0+vec2(i,j),r=vec2(h2(q+3.),h2(q+11.)),d=g-q-.5-(vec2(h2(q),h2(q+7.))-.5)*.5;float e=dot(d,d),z=max(0.,1.-e/1.4);gl+=step(.30,r.x)*(.45+.9*r.y)*z*z*pow(1.+e*mix(26.,70.,r.x),-1.5)*mix(vec3(.55,.36,.17),vec3(.52,.50,.46),step(.86,r.y));}
  float gn_=.62+.5*n2(w.xz*.16)+.35*(n2(w.xz*.9)-.5)*fi;c+=mix(gl*gn_,vec3(.55,.36,.17)*.085,far)*.115*mix(7.,15.,md);}
 if(w.z>-92.){float a=abs(du),b=abs(dv);if(a<hw||b<hw){vec3 r=a<hw?road(du,v,iu*7.,hw,1.,vec4(30.,14.,34.,0.)):vec3(0.),r2=b<hw?road(dv,u,iv*13.+90.,hw,0.,vec4(8.,26.,34.,0.)):vec3(0.);c=a<hw&&b<hw?max(r,r2)*.9+.02:r+r2;}else{float L=lit(du,v,hw,vec4(30.,14.,34.,0.))+lit(dv,u,hw,vec4(8.,26.,34.,0.));c+=vec3(.105,.090,.080)*(.8+.5*n2(w.xz*.7))*vec3(1.,.60,.28)*L*15.;}}
 else if(w.z>-142.)c=road(w.z+117.5,w.x,55.,23.,0.,vec4(0.,15.,30.,0.));
 else{float p=smoothstep(2.6,2.,abs(w.z+160.));c=mix(vec3(.014,.026,.014)*(.6+.9*mix(.5,fb(w.xz*.5),fi)),vec3(.055,.05,.045),p)*(1.+vec3(1.,.66,.36)*16.*mix(pool(lw(w.x,40.,44.),w.z+160.,5.6),.17,smoothstep(8.,40.,fwidth(w.x))));c=mix(c,vec3(.10,.095,.10)*(.5+vec3(1.,.66,.36)*2.2*mix(pool(lw(w.x,40.,44.),w.z+160.,7.),.2,smoothstep(8.,40.,fwidth(w.x)))),smoothstep(-172.,-174.,w.z));}
 vec2 wv=wave(w.xz);c*=mix(.78,1.,mix(1.,wv.x,dm))*(1.+wv.y*.9);c+=GOLD*(pow(wv.y,8.)*1.5+wv.y*.06);
 c=1.-exp(-c*1.5);c*=1.-.55*smoothstep(2600.,4600.,dst);if(pf>0.){vec4 pl=plate(w,30.);pl.a*=pf;vec3 mv=max(c-.52,0.)*vec3(1.,.86,.72);c=mix(air2(c,dst,95.),1.-(1.-pl.rgb)*(1.-min(mv*.9,.8)),pl.a);}else c=air2(c,dst,95.);if(mir>0.)c=dusk(c,pxl());o=vec4(c,1.);}`;
  /* 3-1. 한강 다리. 도심의 세로 길이 강을 건너 건너편 같은 길로 이어진다: 사장교 하나(가운데) · 아치교 하나(위쪽) · 먼 다리 하나.
     상판의 길은 도심 길과 같은 식으로 그려 가로등과 자동차 불빛이 끊기지 않고 넘어간다. 줄과 아치는 불이 켜진 가는 띠 */
  const DV = `${H3}layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec3 w;out vec4 m;${PJ}void main(){w=a.xyz;m=vec4(b.xyz,a.w);gl_Position=pj(w);}`;
  const DF = `${H3}in vec3 w;in vec4 m;uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}${WV_}float lw(float q,float p,float m){return mod(q-p+m*.5,m)-m*.5;}
float pool(float al,float ac,float h){float r=al*al+ac*ac;return pow(1.+r/(h*h),-1.5);}
float lit(float a,float s,float hw,vec4 ph){float fs=smoothstep(.35,1.3,fwidth(s)/12.),l=pool(lw(s,ph.x,ph.z),a-(hw-1.),6.6)+pool(lw(s,ph.y,ph.z),a+(hw-1.),6.6),m=(1./(1.+pow((a-hw+1.)/6.6,2.))+1./(1.+pow((a+hw-1.)/6.6,2.)))*13.2/ph.z;return mix(l,m,fs);}
vec3 road(float a,float s,float sd,float hw,float ns,vec4 ph){float A=abs(a),d=s,dir=a>0.?1.:-1.,fa=fwidth(a);float L=lit(a,s,hw,ph),gr=.80+.40*n2(vec2(s*.35,a*1.4))*smoothstep(700.,200.,distance(w,C))+.16*n2(vec2(s*.06,a*.3+sd));
 vec3 alb=vec3(.074,.070,.074)*gr,c=alb*(vec3(.16,.17,.26)+vec3(1.,.60,.27)*L*17.)+vec3(1.,.64,.32)*pow(L,2.5)*.34;float ln=smoothstep(.22+fa,.05,abs(A-hw+1.8))+smoothstep(.22+fa,.05,A)+.5*smoothstep(.16+fa,.04,abs(fract((A-1.)/3.6)-.5)*3.6-1.62)*step(.55,fract(s/9.));c+=(vec3(.05)+vec3(.62,.44,.24)*L)*min(ln,1.)*smoothstep(1.5,.2,fa);
 for(int i=0;i<3;i++){float L=2.6+float(i)*3.6,k=smoothstep(1.25+fa*.7,.2,abs(A-L));if(k<=0.)continue;float v=(13.+float(i)*2.5)*dir,q=(s-v*t)/26.+h1(float(i)*3.3+sd+dir)*50.,id=floor(q),f=fract(q),h=h1(id*1.31+float(i)*7.+sd);f=dir>0.?f:1.-f;float body=mix(step(.42,h)*(exp(-pow((f-.82)/.045,2.))*3.0+.6*smoothstep(.15,.8,f)*step(f,.84)),.46,smoothstep(.35,1.1,fwidth(q)));vec3 lc=ns>.5?(dir>0.?vec3(1.,.20,.09):vec3(1.,.90,.72)):mix(vec3(1.,.30,.12),vec3(1.,.88,.66),step(0.,dir));c+=lc*(body*.80+.06)*k;}
 return c*smoothstep(hw+.6,hw-.4,A);}
void main(){float dst=distance(w,C),a=m.x,s=w.z;vec3 c;int k=int(m.w+.5);
 if(k==0 && C.y*mir<w.y){
   vec2 rib=abs(fract(vec2(a*.2,w.z*.108))-.5);
   float joint=max(1.-smoothstep(.028,.06,rib.x),1.-smoothstep(.014,.022,rib.y));
   float lamp=exp(-abs(abs(a)-15.)*1.8)*exp(-abs(fract(w.z/19.)-.5)*32.);
   c=vec3(.045,.057,.082)*(.5+.28*n2(w.xz*.88)+joint*.83)+vec3(.95,.55,.26)*lamp*1.6;
 }else if(k==0){c=road(a,s,m.z*7.,15.,1.,vec4(30.,14.,34.,0.));float e=abs(a);if(e>15.){float L=lit(a,s,15.,vec4(30.,14.,34.,0.));c=vec3(.13,.12,.115)*(.7+.4*n2(w.xz*.8))*(vec3(.16,.17,.26)+vec3(1.,.62,.30)*L*13.);}}
 else if(k==1){float v=m.y,u=s/9.,jn=smoothstep(.04,.0,abs(fract(u)-.5)-.47)*smoothstep(.9,.3,fwidth(u));vec3 LC=m.z<1.5?vec3(1.,.80,.52):m.z<2.5?vec3(.55,.78,1.):vec3(1.,.72,.42);c=vec3(.115,.112,.125)*(.55+.45*v)*(1.-.4*jn)+LC*(exp(-pow((v-.90)/.05,2.))*1.25+exp(-(1.-v)*3.4)*.30);}   // 옆면: 난간 아래로 흐르는 간접 조명 한 줄
 else {
    // Poured lifts, anchor holes, rain stains and wet footing in metre coordinates.
    vec2 f=vec2(m.z,w.y);float fw=max(.002,max(fwidth(f.x),fwidth(f.y)));
    vec2 grid=vec2(1.42,2.12);
    vec2 edge=abs(fract(f/grid+.5)-.5)*grid;
    float seam=(1.-smoothstep(.007,.021+fw,min(edge.x,edge.y)))*min(1.,.048/fw);
    float tie=length((fract((f+.05)/(grid*.5))-.5)*grid*.5);
    float hole=(1.-smoothstep(.022,.049+fw*.52,tie))*min(1.,.09/fw);
    float streak=fb(f*vec2(3.2,.18)+vec2(8.,0.));
    float coarse=fb(f*.84), sand=n2(f*15.8);
    float stone=(.98+.42*(coarse-.5)+.12*(h2(floor(f/grid))-.5)+.18*(sand-.5)*(1.-smoothstep(.04,.2,fw)));
    stone*=1.-.31*seam-.52*hole-.48*smoothstep(.5,.84,streak);
    float damp=1.-smoothstep(.5,1.76,w.y+coarse*.53-.3*streak);
    float h=clamp(w.y/max(m.y,.1),0.,1.);
    float rim=exp(-abs(abs(f.x)-2.69)*5.);
    float beam=exp(-.26*abs(w.y-2.05))*1.65*exp(-.8*abs(f.x))+.62*exp(-abs(w.y-12.)*.17);
    float lamp=beam+.47*exp(-abs(w.y-85.)*.09)+.19*rim;
    vec3 key=vec3(1.,.665,.34)*lamp*pow(max(a,.0),1.75);
    vec3 fill=vec3(.135,.175,.247)*(.31+.76*a)*(.71+.41*h);
    c=(fill+key)*stone*mix(vec3(1.),vec3(.35,.39,.43),damp);
    c+=damp*(vec3(.060,.082,.130)+key*.40)*(.30+.70*smoothstep(.34,.66,streak))*(.65+.5*sand);
    if(k==2)c*=.77-.43*smoothstep(.60,.94,h);
    if(k==4)c*=.54;
    if(k==5)c*=.39;
    if(a<.08)c*=.27;
    c+=vec3(.13,.115,.093)*exp(-abs(w.y-.48+.09*coarse)*19.);
  }
 c=1.-exp(-c*1.5);c=air2(c,dst,w.y*2.);if(mir>0.)c=dusk(c,pxl());o=vec4(c,1.);}`;
  // 줄 · 아치 · 난간의 불: 두 점을 잇는 띠. 화면에서 한 픽셀보다 가늘어지면 굵기 대신 밝기를 줄인다
  const CBV = `${H3}layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec3 c;uniform float gn;out vec3 k;out float v;${PJ}void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2);vec4 A=pj(a.xyz),B=pj(b.xyz);if(A.w<2.||B.w<2.){gl_Position=vec4(9.);return;}vec2 d=(B.xy/B.w-A.xy/A.w)*S;d/=max(length(d),1e-4);vec4 g=mix(A,B,e.y);float r=K.x*a.w/g.w,p=max(r,1.25*gn);k=c*min(1.,r/p)*mix(1.,b.w,e.y)*exp(-g.w*.00022);v=e.x*2.-1.;g.xy+=vec2(-d.y,d.x)*v*p/S*2.*g.w;g.z=g.w-1.2*g.w/max(g.w-2.5,1.3);gl_Position=g;}`;
  const CBF = `${H3}in vec3 k;in float v;out vec4 o;void main(){float a=1.-v*v;vec3 c=k*a;o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  // 4. 불빛과 나무(도심). 자리는 2바이트 정수로 줄여 담았다
  const PV2 = `${H3}layout(location=0)in ivec4 a;uniform float t,gn,pf;out vec2 q;out vec3 k;${PJ}${WV_}void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;q=e;int ty=a.w/1000;float r=float(a.w-ty*1000)/100.;vec3 w=vec3(float(a.x)/8.,float(a.y)/32.,float(a.z)/7.);vec4 g=pj(w);float m=ty==2?2.4*pow(.5+.5*sin(t*2.1+float(a.x)),4.)+.15:1.,R=K.x*(ty==2?4.:4.6*sqrt(r))/max(g.w,.1),px=max(R,1.7*gn);
 vec3 c=ty==0?vec3(1.,.60,.26):ty==1?vec3(1.,.80,.55):vec3(1.,.12,.07);vec2 wv=wave(w.xz);k=c*m*mix(.66,1.,mix(1.,wv.x,dm))*(1.+2.6*wv.y)*(w.z>1215.&&abs(w.x)<.5776*w.z-70.?max(smoothstep(.07,.14,-C.z/w.z),md):1.)*smoothstep(4.,30.,g.w)*min(1.,.30+R/6.)*exp(-g.w*.00030)*(1.-.86*pf);g.xy+=e*px/S*2.*g.w;g.z=g.w-1.2*g.w/max(g.w-6.,1.3);gl_Position=g;}`;
  const RV2 = `${H3}layout(location=0)in ivec3 a;out vec2 q;out float dz;${PJ}void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2);float h=float(a.z)/100.;int r=(a.x*7+a.y*13)&7;q=vec2((float(r&3)+(r>3?1.-e.x:e.x))/4.,1.-e.y);vec4 g=pj(vec3(float(a.x)/8.+(e.x-.5)*h*.95,(e.y*1.06-.03)*h,float(a.y)/7.));dz=g.w;gl_Position=g;}`;
  const RFC = `${H3}in vec2 q;in float dz;uniform float pf;uniform sampler2D TR;uniform vec2 S;uniform float mir;out vec4 o;${PX}void main(){vec4 c=texture(TR,q);if(c.a<.02)discard;vec3 k=c.rgb/max(c.a,.01);k=k*vec3(.95,.62,.38)+vec3(.010,.016,.026);k=air(k,dz);if(mir>0.)k=dusk(k,pxl());o=vec4(k*c.a,c.a)*(1.-pf);}`;
  // 5. 언덕 동네(블렌더에서 빛까지 구운 상자 집들). 산마루에서 강 쪽으로 돌려 세운다
  const TV = `${H3}layout(location=0)in vec3 a;layout(location=1)in uvec4 m;layout(location=2)in vec2 u;layout(location=3)in vec2 l;uniform vec2 O;out vec3 w;out vec2 uv,li;flat out ivec3 id;out vec3 pw;${PJ}
void main(){w=vec3(a.x/200.*O.y+O.x,a.y/200.,a.z/200.+90.);uv=u/180.;li=l*l;id=ivec3(int(m.x),int(m.y)+(O.x==0.?0:O.x>0.?61:117),int(m.z));pw=vec3(-w.x,w.y+${UP}.,${OFF}.-w.z);gl_Position=pj(pw);}`;
  const TF = `${H3}in vec3 w;in vec2 uv,li;in vec3 pw;flat in ivec3 id;uniform sampler2D FA,WN,RO;uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}

void main(){int m=id.x;float sd=float(id.y);vec3 al=vec3(.2),em=vec3(0.);vec2 dx=dFdx(uv),dy=dFdy(uv);float dst=distance(pw,C);
 if(m<5){float fl=floor(uv.y),fv=uv.y-fl,cl=floor(uv.x),fu=uv.x-cl;bool gr=fl<.5,pa=fl>8.5;float bk=mod(fl+floor(h1(sd)*3.),3.);vec2 r=pa?vec2(.004,.0889):gr?vec2(.767,.992):bk<.5?vec2(.5398,.767):bk<1.5?vec2(.3134,.5398):vec2(.0889,.3134);
  if(h1(sd*1.7+cl)>.5){fu=1.-fu;dx.x=-dx.x;dy.x=-dy.x;}vec2 g=vec2(.195,r.y-r.x),q=vec2((float(m)+mix(.012,.988,fu))/5.,mix(r.y,r.x,fv));vec2 gx=dx*g,gy=dy*g;
  vec3 c=textureGrad(FA,q,gx,gy).rgb;vec2 wn=textureGrad(WN,q,gx,gy).rg;float a=h1(sd*.73);al=c*mix(vec3(.80,.88,1.06),vec3(1.10,1.,.88),a)*(.62+.62*h1(sd*2.3));
  if(!pa&&!gr||wn.r>.01){float k=floor(uv.x)*2.+step(.5,fract(uv.x))+fl*7.+sd*13.,h=h1(k),hu=h1(k+31.),on=step(gr?.8:.46,h);
   vec3 lc=hu<.70?vec3(1.,.70,.36):hu<.93?vec3(.86,.94,1.):vec3(.45,.62,1.);float br=(.42+1.35*wn.g*wn.g)*(.55+.75*h1(k+7.));if(hu>.93)br*=.8+.2*sin(t*3.+k)*n2(vec2(t*2.,k));
   vec3 off=vec3(.050,.066,.105)*(.35+.9*wn.g);al=mix(al,vec3(0.),wn.r);em=wn.r*mix(off,lc*br,on);}}
 else if(m==6){vec2 q=clamp(uv,.006,.994);al=textureGrad(RO,(vec2(float(id.z%4),float(id.z/4))+q)*vec2(.25,.5),dx*vec2(.25,.5),dy*vec2(.25,.5)).rgb*1.05;}
 else if(m==7){float f=fwidth(uv.x*2.6),s=mix(abs(fract(uv.x*2.6)-.5)*2.,.5,smoothstep(.3,.9,f)),r=fract(uv.y*10.);al=vec3(.15,.165,.20)*(.38+.95*s*s)*mix(1.,.72+.4*r,1.-smoothstep(.3,.9,fwidth(uv.y*10.)));al*=.8+.4*h1(sd);}
 else if(m==8||m==9){al=m==8?vec3(.075,.17,.33):vec3(.50,.36,.12);float f=fract(uv.y*4.);al*=.72+.38*smoothstep(0.,.16,f)*smoothstep(1.,.84,f);al*=.75+.35*sin(uv.x*6.2832+1.);}
 else if(m==10)al=vec3(.17,.17,.185)*(.6+.75*fb(w.xz*.9));
 else if(m==11)al=vec3(.075,.095,.050)*(.45+1.1*fb(w.xz*1.7));
 else if(m==12){vec2 b=vec2(w.x*.55+.5*floor(w.y*1.6),w.y*1.6),e=abs(fract(b)-.5);al=vec3(.24,.235,.24)*(.55+.7*fb(w.xy*1.3))*(1.-.45*smoothstep(.44,.5,max(e.x,e.y))*(1.-smoothstep(.2,.8,fwidth(b.y))));al*=mix(.35,1.,smoothstep(-.2,1.4,w.y));}
 else if(m==13){float z=w.z-20.5,e=smoothstep(.16,.08,abs(abs(z)-.16))*.8+smoothstep(.14,.07,abs(abs(z)-4.1))*.6+smoothstep(.14,.07,abs(abs(z)-2.1))*step(.55,fract(w.x*.12))*.6;al=vec3(.13,.13,.145)*(.8+.3*fb(w.xz*2.))+vec3(.40,.36,.24)*e;}
 else if(m==14){float s=fract(uv.y*2.6),f=1.-smoothstep(.3,.9,fwidth(uv.y*2.6));al=vec3(.235,.265,.33)*(.45+.8*fb(w.xz*2.3))*mix(.80,.62+.62*smoothstep(.74,.90,s)*smoothstep(1.,.96,s),f);}
 else if(m==15)al=vec3(.27,.27,.28)*(.7+.4*n2(vec2(w.y*3.,sd)));
 else if(m==16)al=vec3(.33,.33,.35)*(.7+.5*fb(w.xz*1.1));
 else al=vec3(.36,.35,.34)*(.55+.55*fb(vec2(w.x+w.z*.6,w.y)*5.)*smoothstep(40.,8.,dst)+.85*fb(vec2((w.x+w.z)*.7,w.y*.35)))*(.75+.4*n2(vec2((w.x+w.z)*3.,1.)));
 vec3 E=vec3(.40,.47,.86)*li.x*.92+vec3(1.,.57,.26)*li.y*6.*.40;vec3 c=al*E+em;c=1.-exp(-c*1.42);
 c=air(c,dst);if(mir>0.)c=dusk(c,pxl());o=vec4(c,1.);}`;
  const LV = `${H3}layout(location=0)in vec4 a;layout(location=1)in vec4 c;uniform vec2 O;uniform float t,gn;out vec2 q;out vec3 k;${PJ}
void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;q=e;vec3 w=vec3(-(a.x*O.y+O.x),a.y+${UP}.,${OFF}.-a.z);vec4 g=pj(w);float r=max(K.x*a.w/max(g.w,.1),2.2*gn);k=c.rgb*smoothstep(1.5,7.,g.w)*min(1.,.45+K.x*a.w/max(g.w,.1)/9.);g.xy+=e*r/S*2.*g.w;g.z=g.w>6.?g.w-1.2*g.w/(g.w-3.):g.z;gl_Position=g;}`;
  const AA = 'void add(vec3 c){o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}';
  const LF = `${H3}in vec2 q;in vec3 k;uniform float hd;out vec4 o;${AA}void main(){float r=length(q);if(r>1.)discard;float f=(1.-r)*(1.-r),an=abs(q.x)/max(-q.y+.05,.02),cn=step(q.y,.05)*smoothstep(1.05,.15,an)*exp(q.y*2.3)*.10*f;add(k*(exp(-r*r*70.)*hd*1.25+exp(-r*8.)*.42*f+exp(-r*2.6)*.10*f+cn)+vec3(.55,.42,.3)*exp(-r*r*240.)*hd*max(k.r,k.b));}`;
  const WV = `${H3}layout(location=0)in vec3 a;uniform vec2 O;${PJ}void main(){gl_Position=pj(vec3(-(a.x*O.y+O.x),a.y+${UP}.,${OFF}.-a.z));}`;
  const WF = `${H3}out vec4 o;void main(){o=vec4(.012,.013,.02,.62);}`;
  // 6. 한강: 파도 마흔 갈래를 더한 결 위에 건너편을 실제로 비춘다
  const AV2 = `${H3}out vec3 w0;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);w0=vec3(mix(-9000.,9000.,c.x),0.,mix(-1000.,-175.,c.y));gl_Position=pj(w0);}`;
  const AF2 = `${H3}in vec3 w0;uniform sampler2D RT,RS;uniform vec3 C,K;uniform mat3 Rm;uniform vec2 S;uniform float t,shore,son,tn;uniform vec4 SB;uniform vec4 GL[6],IM[6];uniform sampler2D SIM;out vec4 o;${PX}${NO}
// 비친 불빛은 밝은 곳만 남고 사이는 가라앉는다
vec3 deep_(vec3 c){return mix(c,c*c*1.85,.52);}
vec4 sm(vec2 p){if(son<.5)return vec4(0.);vec2 u=(p-SB.xy)*SB.zw,e=min(u,1.-u);return texture(SIM,u)*smoothstep(0.,.04,e.x)*smoothstep(-.001,.004,e.y);}
float lace(vec2 p){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 c=vec2(i,j),q=c+vec2(h2(g+c),h2(g+c+17.))*.9+.05-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return 1.-smoothstep(.0,.34,sqrt(b)-sqrt(a));}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+1.);return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
vec2 wv(vec2 p,float d,float ft){vec2 s=vec2(0.);float a=1.;p+=9.*vec2(fb(p*.011+3.),fb(p*.013+8.));const mat2 m=mat2(.788,.616,-.616,.788);mat2 r=mat2(1.,0.,0.,1.);float f=.027;a=.62;for(int i=0;i<8;i++){float k=smoothstep(1.7,.35,f*d*.0021)*mix(.07,1.,smoothstep(1.0,.18,f*ft));if(k<=0.)break;vec2 q=r*p*f;q.x*=.52;q+=vec2(.21,.52)*t*(.34+f*2.6)+float(i)*17.3;vec3 n=nd(q);s+=(n.yz*vec2(.52,1.))*r*a*k;a*=i<2?1.22:.74;f*=2.08;r=m*r;}return s;}
void main(){vec2 px=pxl();vec3 v=w0-C;float d=length(v);vec3 rd=v/d;vec3 w=w0;vec4 si=vec4(0.);vec2 gr=vec2(0.);
 if(son>.5){vec2 k=rd.xz/max(-rd.y,.16);for(int i=0;i<5;i++)w.xz=mix(w.xz,w0.xz-k*sm(w.xz).x,.75);si=sm(w.xz);vec2 e=vec2(1./(SB.z*384.),0.);gr=vec2(sm(w.xz+e.xy).x-sm(w.xz-e.xy).x,sm(w.xz+e.yx).x-sm(w.xz-e.yx).x)/(2.*e.x);w.y=si.x;}
 float bnk=min(shore-w.z,w.z+1001.);vec2 p=w.xz;
 // 바람이 스친 자리와 잔잔한 자리: 크고 느린 얼룩
 float ws1=fb(p*vec2(.0045,.0105)+vec2(t*.019,-t*.030)),calm=smoothstep(.36,.68,ws1+.12*(n2(p*vec2(.03,.055))-.5));vec2 gust=vec2(mix(.46,1.,calm));
 float ft=.35*d*d/(max(C.y,4.)*K.x),fa=smoothstep(2.2,9.,ft);vec2 n=wv(p-si.yz*2.,d,ft)*.036*(gust.x+.8*min(length(gr)*3.,1.))+gr*.85;
 float ro=mix(.017,.065,smoothstep(60.,900.,d))*(.55+.45*gust.x)*(1.+.55*fa);vec3 N=normalize(vec3(-n.x,1.,-n.y));float ct=max(dot(N,-rd),0.),F=min(.02+.98*pow(1.-ct,5.),.92);
 vec3 skp=vec3(.105,.095,.185),rc=vec3(0.);float ws=0.;vec3 R0=reflect(rd,N);
 // 81차: 이 물결에서 되튄 시선이 글자에 먼저 닿으면 그 거리(tl)를 쓴다. 밑동 가까이는 윤곽이 또렷하고, 멀어질수록 물결 방향으로 늘어진다. foo: 물에 잠긴 밑동과 맞닿은 자리
 float foo=0.,lap=0.,HT=max(GL[3].z,1.);vec3 Rg=vec3(rd.x,-rd.y,rd.z);float rz_=max(abs(Rg.z),.05),tl=(Rg.z>0.?shore-w.z:w.z+1001.)/rz_+260.;if(son>.5)for(int i=0;i<6;i++){float on=smoothstep(.55,.84,GL[i].w);if(on<=0.)continue;vec2 q=abs(w.xz-IM[i].xy)-IM[i].zw;float e=length(max(q,0.));float in_=step(max(q.x,q.y),0.);foo=max(foo,on*mix(exp(-e/(.030*HT)),.45,in_));lap=max(lap,on*smoothstep(.013*HT,.002*HT,e)*(1.-in_));
  float tt=(IM[i].y-sign(Rg.z)*IM[i].w-w.z)/(abs(Rg.z)<1e-3?1e-3:Rg.z);if(tt>0.){float dx=abs(w.x+Rg.x*tt-IM[i].x),k=on*smoothstep(IM[i].z+.42*HT,IM[i].z+.10*HT,dx)*smoothstep(1.5,.95,Rg.y*tt/HT)*mix(smoothstep(0.,.6*HT,tt),1.,smoothstep(IM[i].z+.12*HT,IM[i].z,dx));tl=min(tl,exp(mix(log(max(tl,1.)),log(max(tt,1.)),k)));}}
 float kb=clamp(tl/(1.25*HT),.05,1.);
 // 다리 기둥이 물에 닿는 자리
 if(tn>.5){vec2 q=abs(w.xz-vec2(2078.5,-214.-149.*clamp(floor((-214.-w.z)/149.+.5),0.,5.)))-vec2(13.,4.);foo=max(foo,exp(-length(max(q,0.))/5.));for(int i=0;i<6;i++){float z=i==0?-196.:i==1?-276.:i==2?-401.:i==3?-774.:i==4?-900.:-980.;q=abs(vec2(abs(w.x-784.5)-(i==2||i==3?20.6:0.),w.z-z))-vec2(i==2||i==3?2.5:13.,i==2||i==3?3.6:2.8);foo=max(foo,exp(-length(max(q,0.))/5.));}}
 for(int i=0;i<9;i++){float e=(float(i)-4.)/4.,j=h2(px+float(i)*7.1)-.5;vec2 nn=n+vec2(j*.0015,(e+j*.05)*ro*1.5);vec3 R=reflect(rd,normalize(vec3(-nn.x,1.,-nn.y)));float up=mix(smoothstep(-.03,.05,R.y),1.,fa);R.y=max(mix(R.y,abs(R.y),fa),.004);
  vec3 h=w+R*tl*rz_/max(abs(R.z),.05);vec3 hd=Rm*vec3(h.x-C.x,-h.y-C.y,h.z-C.z);vec2 pr=vec2(K.y+K.x*hd.x/max(hd.z,1.),K.z-K.x*hd.y/max(hd.z,1.));if(Rm[2][2]>.99995)pr.y=max(pr.y,K.z+1.);float g=exp(-e*e*1.4),ed=smoothstep(S.y*1.3,S.y*.8,pr.y);vec2 uv=vec2(pr.x/S.x,1.-min(pr.y,S.y*.995)/S.y);uv.x=1.-abs(1.-abs(uv.x));
  rc+=mix(vec3(.030,.035,.070),mix(skp,mix(textureLod(RT,uv,(.4+1.1*abs(e)+.46*tn)*mix(.25,1.,kb)).rgb,texture(RS,uv+vec2((h2(px*1.7+float(i)*3.1)-.5)*.007*tn*kb,0.)).rgb,smoothstep(4.,70.,bnk)*.55*smoothstep(.10,.75,kb)),ed),up)*g;ws+=g;}rc/=ws;if(tn>.5)rc=deep_(rc);
 float crest=clamp(n.y*9.+.2,0.,1.);vec3 c=mix(tn>.5?vec3(.016,.030,.058)*(1.+.9*crest):vec3(.010,.016,.034)*(1.+.8*crest),rc*mix(1.19,1.02,calm)*(tn>.5?1.18:1.),clamp(F*2.0+(tn>.5?.27:.12),0.,1.));
 if(SA.z>.002){vec3 sd=normalize(vec3((SA.x-K.y)/K.x,(K.z-SA.y+K.x*.12)/K.x,1.));float mm=max(dot(R0,sd),0.);c+=(vec3(1.,.80,.50)*pow(mm,900.)*2.0+vec3(1.,.62,.34)*pow(mm,120.)*.34)*SA.z;}
 c+=vec3(1.,.60,.30)*.035*exp(-bnk/20.);
 if(tn>.5){for(int i=0;i<2;i++){float X=i==0?784.5:2078.5,dx=X-w.x;c+=vec3(1.,.62,.30)*(.020+.05*F)*exp(-abs(dx)/34.);float tt=dx/(abs(R0.x)<1e-3?1e-3:R0.x);if(tt<=0.||tt>2600.)continue;float y=R0.y*tt,zz=w.z+R0.z*tt,sp=3.+tt*ro*.85,in_=smoothstep(-1010.,-985.,zz)*smoothstep(-165.,-190.,zz);
  vec3 g=vec3(1.,.62,.30)*exp(-pow((y-17.)/sp,2.))*min(1.,9./sp)*(.55+.45*sin(zz*.185))*.85;if(i==0){float pd=min(abs(zz+401.),abs(zz+774.));g+=vec3(.86,.66,.46)*exp(-pow(pd/(5.+tt*ro*.10),2.))*smoothstep(-6.,8.,y)*smoothstep(98.,80.,y)*.46;}else g+=vec3(.34,.52,.92)*smoothstep(14.,22.,y)*smoothstep(56.,34.,y)*.42;
  c+=g*in_*clamp(F*1.9+.05,0.,.8)*exp(-tt*.0006);}}
 if(son>.5){vec3 lg=vec3(0.);for(int i=0;i<6;i++){vec2 q=w.xz-GL[i].xy;lg+=vec3(1.,.80,.58)*GL[i].w*exp(-length(q*vec2(1.,.8))/(GL[i].z*.85));}lg=min(lg,vec3(1.6));
  c+=vec3(.012,.060,.075)*smoothstep(1.,9.,si.x)*(.6+lg);                                                                              // 솟은 물마루에 비치는 속빛
  float fo=clamp(si.w,0.,1.5);if(fo>.01){vec2 a=w.xz-si.yz*3.;vec2 a2=a+5.*vec2(fb(a*.05)-.5,fb(a*.05+9.)-.5)*4.;float l1=lace(a2*.11),l2=lace(a2*.31+vec2(t*.05,0.)),br=fb(a*.060+vec2(0.,t*.03)),fi=fb(a2*.42),cv=smoothstep(1.06-fo*.90,1.62-fo*.60,.36*l1*fi*1.6+.34*l2*fi*1.4+.95*br*(.55+.9*fi));cv=max(cv*.86,smoothstep(1.0,1.5,fo+.5*(fi-.5)))*smoothstep(.06,.50,fo);
   float li=clamp(.62+dot(gr,vec2(.5,.9))*1.3,.25,1.25);c=mix(c,(vec3(.27,.27,.38)+lg*.42)*li*(.70+.5*fi),cv*.88);}}
 float skim=(1.-smoothstep(7.,115.,C.y))*(1.-smoothstep(55.,285.,d));
 if(skim>.0){
   // Perturb the actual reflected plate at the footprint of each wave. 
   vec2 q=vec2(dot(p,vec2(.39,.67)),dot(p,vec2(1.71,-.58)))+vec2(t*.49,-t*.68)+n*1.33;
   vec2 slope=nd(q).yz*.5+nd(q*2.55+vec2(t*.37,0.)).yz*.21;
   vec2 wave=slope*(1.-smoothstep(28.,130.,d))+clamp(n*9.,-.66,.66);
   vec2 bend=vec2(dot(wave,vec2(.011,.005)),dot(wave,vec2(-.013,.052)));
   vec2 st=vec2(px.x/S.x,1.-px.y/S.y)+bend*mix(.10,1.,kb);
   st=clamp(st,vec2(.002),vec2(.998));
   vec3 refl=deep_(textureLod(RT,st,(.38+.65*length(wave))*mix(.15,1.,kb)).rgb);
   vec3 soft=deep_(texture(RS,st).rgb);
   float fl=clamp(.15+.89*F+.09*slope.x,.16,.94);
   float local=exp(-abs(w.x-784.55)/48.);
   float bank=exp(-abs(w.x-784.55)/16.);
   float ridge=pow(clamp(.43+wave.y*.58-.2*wave.x,0.,1.),6.);
   vec3 lit=mix(vec3(.5,.78,1.),vec3(1.,.58,.26),local);
   vec3 deep=vec3(.01,.036,.056)*(.87+.36*wave.y);
   vec3 cleft=mix(refl,soft,mix(.04,.40,kb)+.10*calm*kb);
   vec3 nearWater=deep+mix(c*.64,cleft*vec3(.86,.965,1.08),.38+.53*fl)*(.64+.5*fl);
   nearWater+=lit*(.032+.16*local)*ridge;
   nearWater+=max(vec3(0.),refl-.38)*(.45+ridge)*fl;
   nearWater*=(1.-.32*bank)*clamp(.98+.24*slope.x+.12*wave.y,.61,1.36);
   nearWater+=vec3(.068,.092,.122)*smoothstep(.24,.73,slope.y)*(.81-.48*local);
   c=mix(c,nearWater,skim);
 }
 {float nz=n2(w.xz*.9+vec2(t*.35,-t*.2));c*=1.-.58*foo*(.75+.5*nz);c+=vec3(.20,.22,.27)*lap*smoothstep(.38,.72,nz)*.55;} // 맞닿은 그늘과, 밑동을 핥는 얇은 물거품
 c=air(c,d);c+=vec3(.50,.23,.13)*SA.w*F*exp(-pow((px.x-SA.x)/(S.x*.42),2.))*.7;c+=(h2(px+fract(t))-.5)*.010;o=vec4(c,1.);}`;
  const SMH = `${H3}in vec2 u;uniform sampler2D X;uniform vec4 SB,BX[7];uniform vec2 px;uniform float dt,ON[7];layout(location=0)out vec4 o;
float bx(vec2 p,vec4 b){vec2 q=abs(p-b.xy)-b.zw;return length(max(q,0.))+min(max(q.x,q.y),0.);}float wall(vec2 p){float d=99.;for(int i=0;i<7;i++)if(ON[i]>.5)d=min(d,bx(p,BX[i]));return d;}`;
  const SMA = SMH + `
void main(){vec2 p=SB.xy+u/SB.zw;vec4 s=texture(X,u);float dx=px.x/SB.z;vec2 b=u-(s.yz*6.+vec2(3.2,.4))*dt*SB.zw;vec4 a=mix(texture(X,u-s.yz*dt*SB.zw),s,.0);
 float l=texture(X,u-vec2(px.x,0.)).x,r=texture(X,u+vec2(px.x,0.)).x,d=texture(X,u-vec2(0.,px.y)).x,q=texture(X,u+vec2(0.,px.y)).x;vec2 g=vec2(r-l,q-d)/(2.*dx),v=a.yz-dt*9.8*g;
 float w=wall(p);if(w<0.)v=vec2(0.);if(u.y<px.y*1.5||u.y>1.-px.y*1.5)v.y=0.;v*=exp(-dt*.22);
 float f=texture(X,b).w*exp(-dt*(.50+.16*step(1.,s.w)))+dt*(2.4*smoothstep(.20,.66,length(g))+.50*smoothstep(7.,0.,w)*step(0.,w)*smoothstep(2.2,7.,length(v)));o=vec4(s.x,clamp(v,-40.,40.),min(f,1.8));}`;
  const SMB = SMH + `uniform vec4 IM[6];uniform vec2 IH[6];
void main(){vec2 p=SB.xy+u/SB.zw;vec4 s=texture(X,u);float dx=px.x/SB.z;vec4 l=texture(X,u-vec2(px.x,0.)),r=texture(X,u+vec2(px.x,0.)),d=texture(X,u-vec2(0.,px.y)),q=texture(X,u+vec2(0.,px.y));
 float h=s.x-dt*392.*((r.y-l.y)+(q.z-d.z))/(2.*dx);h=mix(h,(l.x+r.x+d.x+q.x)*.25,.035);
 // 글자가 잠기며 밀어낸 물: 발밑은 꺼지고 둘레로 솟는다. IM: 자리와 반폭, IH: 이번 걸음에 들어가는 양 · 흔들림
 for(int i=0;i<6;i++){float e=bx(p,vec4(IM[i].xy,IM[i].zw));h+=IH[i].x*(exp(-pow((e-IM[i].z*.30-4.)/(IM[i].z*.16+4.),2.))*17.-smoothstep(2.,-6.,e)*22.)+IH[i].y*exp(-max(e,0.)/9.);s.w+=IH[i].x*1.5*exp(-pow((e-6.)/16.,2.));}
 h*=exp(-dt*.30);o=vec4(clamp(h,-30.,34.),s.yz,min(s.w,1.8));}`;
  // 물기둥: 부딪힌 둘레에서 솟는 물줄기 · 낮게 퍼지는 물안개 · 물방울. 높이는 글자의 무게가 정하고, 떨어지는 빠르기는 실제 중력
  const SPV = `${H3}layout(location=0)in vec4 s;uniform vec4 IM[6],GL[6];uniform float AG[6],PWR[6];uniform float kind;out vec2 u;out vec3 wp;flat out vec4 k;flat out vec2 sd;${PJ}
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){int id=int(s.x);float a0=AG[id],pw=PWR[id];vec2 c=vec2(gl_VertexID%2,(gl_VertexID/2)%2)*2.-1.;gl_Position=vec4(9.);u=c;k=vec4(0.);sd=vec2(s.y*37.+s.w*11.,s.z);wp=vec3(0.);if(a0<0.||a0>8.)return;
 float r1=s.y,r2=s.z,r3=s.w,r4=h(s.y*17.+s.z*5.),an=r1*6.2832;vec4 b=IM[id];vec2 e=vec2(cos(an),sin(an)),m=vec2(b.z+3.,b.w+3.),q=e*m/max(abs(e.x)*.72+.28,abs(e.y)*.72+.28);q=clamp(q,-m,m);vec2 dir=normalize(q/m+e*.4);
 float g=91.;vec3 p,v;float sz,al,a;a0*=1.78;
 if(kind<.5){a=a0-r4*.16;if(a<0.)return;float H=(.16+.98*pow(r2,2.1))*pw*(r4>.36?42.:64.),vy=sqrt(2.*g*H),vr=(5.+17.*r3)*(.45+.7*pw);p=vec3(b.x+q.x,0.,b.y+q.y);v=vec3(dir.x*vr,vy,dir.y*vr);float T=2.*vy/g;if(a>T*1.02)return;vec3 w=p+v*a-vec3(0.,.5*g*a*a,0.);v.y-=g*a;sz=(r4>.84?11.5:r4>.36?2.8+6.5*r3:2.2+4.6*r3)*(.51+.48*pw)*(1.+a*.41);al=smoothstep(0.,.10,a)*(1.-smoothstep(T*.4,T*.92,a));p=w;}
 else if(kind<1.5){a=a0-.05-r4*.5;if(a<0.||a>7.)return;float e_=1.-exp(-a*.9);p=vec3(b.x+q.x+dir.x*(16.+70.*r2)*pw*e_,(3.+22.*r3*pw)*(1.-exp(-a*1.3))+a*.8,b.y+q.y+dir.y*(14.+60.*r2)*pw*e_);v=vec3(0.);sz=(13.+24.*r3)*(.5+.6*pw)*(.55+e_);al=smoothstep(0.,.22,a)*(1.-smoothstep(.36+.7*r2,1.12+1.5*r2,a))*.38;}
 else{a=a0-r4*.22;if(a<0.)return;float H=(.15+1.05*r2*r2)*pw*58.,vy=sqrt(2.*g*H),vr=(8.+34.*r3)*(.4+.7*pw);p=vec3(b.x+q.x,0.,b.y+q.y);v=vec3(dir.x*vr,vy,dir.y*vr);p+=v*a-vec3(0.,.5*g*a*a,0.);v.y-=g*a;if(p.y<0.)return;sz=.20+.42*r4*r4;al=smoothstep(0.,.08,a)*(1.-smoothstep(1.2+2.2*r2,2.2+3.*r2,a));}
 vec4 G_=pj(p);if(G_.w<8.)return;float px=sz*K.x/G_.w;vec2 x=vec2(px,0.),y=vec2(0.,px);
 bool puf=kind<.5&&r4>.36;sd.y=puf?1.:0.;if(kind!=1.&&!puf){vec4 G2=pj(p-v*(kind<.5?.10:.045));vec2 mv=(G_.xy/G_.w-G2.xy/G2.w)*S*.5;float l=length(mv);vec2 dr=l>.01?mv/l:vec2(0.,1.);float st=kind<.5?px*(1.12+min(length(v)*.013,.75)):max(l*.5,px);y=dr*st;x=vec2(-dr.y,dr.x)*max(px,kind<.5?0.:.42*S.y/900.);}
 else{float ro=r3*31.+a*(r2-.5)*1.4;x=vec2(cos(ro),sin(ro))*px;y=vec2(-x.y,x.x)*(puf?1.:.72);if(puf){x*=1.35;y*=1.35;}}
 G_.xy+=(x*c.x+y*c.y)/S*2.*G_.w;gl_Position=G_;wp=p;float lg=0.;for(int i=0;i<6;i++)lg+=GL[i].w*exp(-length((p.xz-GL[i].xy)*vec2(1.,.8))/(GL[i].z*.8));k=vec4(al,a,lg/(1.+lg)*1.15,clamp(p.y/(pw*80.+1.),0.,1.));}`;
  const SPF = `${H3}in vec2 u;in vec3 wp;flat in vec4 k;flat in vec2 sd;uniform float kind,t;out vec4 o;${NO}
float bil(vec2 p){float v=0.,a=.58;for(int i=0;i<4;i++){v+=a*(1.-abs(2.*n2(p)-1.));p=mat2(1.62,1.18,-1.18,1.62)*p+5.3;a*=.5;}return v;}
void main(){float r=length(u);if(r>1.)discard;float a;vec3 c;vec3 amb=vec3(.31,.34,.50),warm=vec3(1.,.86,.68);
 if(kind<.5&&sd.y>.5){vec2 p=u*1.25+sd.x+vec2(0.,-k.y*.22);float b=bil(p),b2=bil(p+vec2(-.13,.17)),fine=n2(p*8.5)*.55+n2(p*19.)*.45,th=.84+.20*k.y;a=smoothstep(th-.30,th+.24,b*.74+.62*(1.-r*r)+.62*(fine-.5))*smoothstep(1.,.50,r)*k.x*.40;
  float li=clamp(.46+(b-b2)*2.4+.55*(fine-.5)+.25*k.w,0.,1.);c=amb*vec3(.86,.95,1.02)*(.22+.74*li)+warm*(k.z*(.05+.58*li*li)+.12*li*li*li);}
 else if(kind<.5){vec2 p=vec2(u.x*2.6,u.y*1.05-k.y*.65)+sd.x;float b=bil(p*1.15),fine=n2(p*vec2(9.,4.5)+3.)*.6+n2(p*vec2(19.,9.))*.4,th=.90+.22*k.y;a=smoothstep(th-.34,th+.16,b*.86+.40*(1.-r*r)+.46*(fine-.5));a*=smoothstep(1.,.35,r)*k.x*.50;float li=clamp(smoothstep(.42,1.05,b+.34*(fine-.5))+.22*k.w,0.,1.);c=amb*vec3(.86,.95,1.02)*(.22+.66*li)+warm*(k.z*(.03+.62*li*li)+.10*li*li*li);}
 else if(kind<1.5){float b=bil(u*1.05+sd.x+vec2(k.y*.05,-k.y*.03));a=smoothstep(.22,.95,(1.-r*r)*1.02-(1.-b)*.62)*k.x*.30;c=amb*(.46+.40*b)+warm*k.z*(.10+.26*b*b);}
 else{a=(1.-smoothstep(.25,1.,r))*k.x*.92;c=amb*1.05+warm*k.z*.75;}
 if(a<.004)discard;o=vec4(min(c,vec3(1.))*a,a);}`;
  // A의 세모 안: 그 너머는 집이 있는 동네. 멀리서는 강 건너와 섞이고 다가갈수록 또렷해진다
  const VWP = `vec2 vuv(vec2 p){vec3 d=transpose(Rm)*vec3((p.x-K.y)/K.x,(K.z-p.y)/K.x,1.);d.y*=mir;float z=max(-d.z,.02);return vec2(1168.-d.x/z*fv,823.-d.y/z*fv)/vec2(2336.,1752.);}vec3 view(vec2 u){vec2 q=vec2(1.-abs(1.-abs(mod(u.x,2.))),clamp(u.y<0.?.34*(1.-abs(1.-mod(-u.y/.34,2.))):u.y,.001,.999));return textureGrad(HL,q,dFdx(u),dFdy(u)).rgb;}`;
  const BKF = `${H3}uniform sampler2D PL;uniform float pf,pb;uniform vec3 K;uniform mat3 Rm;uniform vec2 S;uniform float dp,sy,so,fv,mir;uniform sampler2D HL;out vec4 o;${VWP}void main(){vec2 u=vuv(vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp);vec3 c=view(u);if(u.x<0.||u.x>1.){vec2 m=vec2(1.-abs(1.-abs(mod(u.x,2.))),u.y);float tw=smoothstep(.055,.03,abs(m.x-.634))*smoothstep(.27,.30,m.y)*smoothstep(.47,.43,m.y);if(tw>0.)c=mix(c,textureLod(HL,vec2(m.x<.634?.56:.71,m.y),3.).rgb,tw);}   // 되풀이된 하늘에 탑이 하나 더 서지 않게
 c=mix(c,vec3(.140,.126,.180),smoothstep(.47,.62,u.y)*.75);
 vec2 pos=vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp;
 vec3 skyDir=normalize(transpose(Rm)*vec3((pos.x-K.y)/K.x,(K.z-pos.y)/K.x,1.));
 skyDir.y*=mir;
 float coverage=smoothstep(.29,.77,-skyDir.z);
 vec2 hemi=vec2(.252-.207*skyDir.z,clamp(abs(.37-.63*skyDir.y),.002,.371));
 vec3 across=textureLod(HL,hemi,1.).rgb;
 across=mix(across,vec3(.09,.105,.179),.32);
 across+=vec3(.103,.054,.032)*exp(-abs(skyDir.y)*12.);
 c=mix(across,c,coverage);
 float k=pf*pb;if(k>0.){vec2 q=vec2(2607.+3000.*(u.x*2336.-1168.)/2021.3,496.647+3000.*(u.y*1752.-823.)/2021.3)/vec2(5214.,1090.);float e=smoothstep(0.,.03,min(q.x,1.-q.x))*step(0.,q.y)*smoothstep(1.,.9,q.y)*k;if(e>0.){vec4 p=texture(PL,q);p.rgb/=max(p.a,.01);c=mix(c,p.rgb,p.a*e);}}o=vec4(c*so,so);}`;
  const POV = `${H3}uniform vec4 L;uniform vec3 R;uniform float up,full;${PJ}void main(){if(full>.5){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(c*2.-1.,0.,1.);return;}vec2 e=gl_VertexID==0?vec2(-.092,.309):gl_VertexID==1?vec2(.001,.592):vec2(.093,.309);vec3 q=vec3(e*L.w,L.w*.118);float c=cos(R.y),s=sin(R.y);q.xy=mat2(c,s,-s,c)*q.xy;c=cos(R.x);s=sin(R.x);q.xz=mat2(c,s,-s,c)*q.xz;q.xz=-q.xz;gl_Position=pj(L.xyz+q+vec3(0.,up,0.));}`;
  const POF = `${H3}uniform vec3 K;uniform mat3 Rm;uniform vec2 S;uniform float dp,sy,fv,mir,pa;uniform sampler2D HL;out vec4 o;${VWP}void main(){o=vec4(view(vuv(vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp)),1.)*pa;}`;
  // 7. 별똥별
  const SV = `${H3}layout(location=0)in vec4 a;uniform vec2 S;uniform vec4 SA;uniform vec4 tr[24];uniform float t,dp,len;out vec4 k;void main(){float g=fract(a.x+t*(.10+.16*a.w)),u=g*g*.92+g*.08,f=u*23.;int i=int(min(f,22.));vec2 p=mix(tr[i].xy,tr[i+1].xy,clamp(f-float(i),0.,1.)),d=normalize(tr[i].xy-tr[i+1].xy+1e-4),n=vec2(-d.y,d.x);float s=a.y*2.-1.,sp=(.0016+.030*pow(u,.85)*a.z)*S.y;
 p+=n*(s*abs(s)*sp+sin(t*1.7+a.w*40.+u*9.)*S.y*.0035*u)+vec2(sin(a.z*50.+t*.8),.6+cos(a.w*61.+t*.6))*S.y*.012*u*u;float tw=.55+.45*sin(t*(3.+9.*a.z)+a.w*90.),br=pow(1.-g,1.35)*smoothstep(0.,.03,g)*tw;
 k=vec4(mix(mix(vec3(1.,.95,.84),vec3(1.,.74,.40),smoothstep(0.,.28,u)),mix(vec3(1.,.52,.34),vec3(.62,.72,1.),step(.78,a.z)),smoothstep(.25,.9,u)),br*SA.z*len);gl_Position=vec4(p/S*vec2(2.,-2.)+vec2(-1.,1.),.99997,1.);gl_PointSize=max(1.4,(1.1+3.2*a.w*a.w*a.w+1.4*(1.-u)))*dp*max(1.,S.y/900.);}`;
  const SF = `${H3}in vec4 k;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(k.rgb*k.a*(exp(-r*4.)*1.15),0.);o.a=min(1.,max(o.r,max(o.g,o.b)));}`;
  const SHF = `${H3}uniform vec2 S;uniform vec4 SA;uniform float dp,sy,t;out vec4 o;void main(){vec2 px=vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp,p=(px-SA.xy)/S.y;float r=length(p),b=.94+.06*sin(t*2.1);vec2 a=abs(p);if(r>.6){o=vec4(0.);return;}
 vec3 c=vec3(1.,.96,.88)*(exp(-r*r*26000.)*1.5+exp(-r*130.)*.60)+vec3(1.,.76,.44)*(exp(-r*30.)*.26+exp(-r*8.)*.075)+vec3(1.,.88,.66)*(exp(-a.y*900.-a.x*34.)+exp(-a.x*900.-a.y*42.))*.20;c*=SA.z*b*smoothstep(.6,.3,r);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  // 8. 떨어지는 글자
  // 액션캠 렌즈(77차): 넓게 그려 둔 화면을 둥글게 되감는다. 가운데는 또렷하게, 둘레는 색이 갈라지고 조금 어두워진다
  const LENS = `${H3}in vec2 u;uniform sampler2D X;uniform vec2 S;uniform float fs,ff,k,ca;out vec4 o;
vec2 wrap(vec2 p,float m){float r=length(p)/ff,th=mix(atan(r),2.*atan(r*.5),k)*m;return p/max(length(p),1e-4)*tan(min(th,1.45))*fs/S+.5;}
void main(){vec2 p=(u-.5)*S;vec4 c=texture(X,wrap(p,1.));float r=length(p)/length(S)*2.;vec2 d=(wrap(p+vec2(1.,0.),1.)-wrap(p-vec2(1.,0.),1.))*.5,e=(wrap(p+vec2(0.,1.),1.)-wrap(p-vec2(0.,1.),1.))*.5,q=wrap(p,1.);
 vec3 b=(texture(X,q+d).rgb+texture(X,q-d).rgb+texture(X,q+e).rgb+texture(X,q-e).rgb)*.25;c.rgb+=clamp((c.rgb-b)*.62*(1.-smoothstep(.35,.8,r)),-.10,.10);
 float z=ca*r*r;if(z>.0002){c.r=mix(c.r,texture(X,wrap(p,1.+z)).r,.9);c.b=mix(c.b,texture(X,wrap(p,1.-z)).b,.9);}c.rgb=clamp(c.rgb,0.,1.);c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.25*k)*(1.+.22*k);c.rgb*=1.-k*.34*smoothstep(.62,1.08,r);o=vec4(max(c.rgb,0.),c.a);}`;
  const BQ = `${H3}out vec2 u;void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);u=c;gl_Position=vec4(c*2.-1.,0.,1.);}`;
  const BD = `${H3}in vec2 u;uniform sampler2D X;uniform vec2 d;uniform float th;out vec4 o;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 e=(vec2(i%2,i/2)*2.-1.)*d;vec3 k=texture(X,u+e).rgb;float l=max(k.r,max(k.g,k.b)),g=th>0.?smoothstep(th,1.05,l)*2.2:1.,q=th>0.?1./(1.+l*l*1.5):1.;c+=k*g*q;w+=q;}o=vec4(c/w,1.);}`;
  const BB = `${H3}in vec2 u;uniform sampler2D X;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(X,u).rgb*.227;for(int i=1;i<5;i++){float k=i==1?.194:i==2?.122:i==3?.054:.016;c+=(texture(X,u+d*float(i)).rgb+texture(X,u-d*float(i)).rgb)*k;}o=vec4(c,1.);}`;
  const BC = `${H3}in vec2 u;uniform sampler2D X,Y,Z;uniform float g;out vec4 o;void main(){vec3 c=(texture(X,u).rgb*.42+texture(Y,u).rgb*.34+texture(Z,u).rgb*vec3(.44,.33,.31))*g;c=c/(1.+c*.35);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  const PROJ = `uniform vec3 V,C,K;uniform mat3 Rm;uniform float fr;vec4 pi_(vec3 w){if(fr>.5){vec3 d=Rm*(w-C);if(d.z<4.)return vec4(9.,9.,9.,1.);return vec4((K.y*d.z+K.x*d.x)/S.x*2.-d.z,d.z-(K.z*d.z-K.x*d.y)/S.y*2.,d.z-1.2,d.z);}vec2 i=vec2(1168.+${F}.*w.x/w.z,${YH}.+${F}.*(${CAM}.-w.y)/w.z),s=V.xy+i*V.z;return vec4(s.x/S.x*2.-1.,1.-s.y/S.y*2.,0.,1.);}`;
  const MASK = `uniform sampler2D D;uniform float dp;uniform vec2 S;uniform vec3 V;
  vec2 im(){return (vec2(gl_FragCoord.x,S.y*dp-gl_FragCoord.y)/dp-V.xy)/V.z;}
  uniform float fr;float near(vec2 q){if(fr>.5)return -1.;float v=(q.y-${DY}.)/${IH - DY}.;return v<0.||v>1.||q.x<0.||q.x>${IW}.?0.:texture(D,vec2(q.x/${IW}.,v)).r;}`;
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float fb(vec2 p){return n1(p)*.52+n1(p*2.07+7.)*.27+n1(p*4.3+19.)*.14+n1(p*9.1+3.)*.07;}`;
  const GV = `${H3}layout(location=0)in vec4 p;layout(location=1)in vec4 n;uniform vec4 L;uniform vec3 R;uniform float up,lift,tn;out vec3 N,O;out vec2 E;${PJ}
  void main(){vec3 q=vec3(p.xy/8000.*L.w,(p.z-.5)*L.w*.24);E=p.xy/8000.;vec3 m=n.xyz;m.z=-m.z;float c=cos(R.y),s=sin(R.y);q.xy=mat2(c,s,-s,c)*q.xy;m.xy=mat2(c,s,-s,c)*m.xy;c=cos(R.z);s=sin(R.z);q.yz=mat2(c,s,-s,c)*q.yz;m.yz=mat2(c,s,-s,c)*m.yz;c=cos(R.x);s=sin(R.x);q.xz=mat2(c,s,-s,c)*q.xz;m.xz=mat2(c,s,-s,c)*m.xz;N=m;O=q;if(tn>.5)q.xz=-q.xz;gl_Position=pj(vec3(L.x,L.y,L.z)+q+vec3(0.,up+lift,0.));}`;
    const GF = `${H3}in vec3 N,O;in vec2 E;uniform float haze,ga,hit,t,ht,gi,wl;uniform vec4 Q;uniform vec3 K;uniform mat3 Rm;uniform float tn;uniform sampler2D G,SF;out vec4 o;uniform float mir;uniform vec2 S;uniform vec3 V;${PX}${NO}
  vec3 env(vec3 r,float ld){float w=max(abs(r.z),.12),az=r.x/w,el=r.y/w;vec2 a=vec2(.5+az*.30,clamp(.445-el*.75,.30,.445)),b=vec2(.5+az*.42,clamp(.665-el*1.1,.62,.80));a.x=1.-abs(1.-abs(fract(a.x*.5)*2.));b.x=1.-abs(1.-abs(fract(b.x*.5)*2.));
   vec4 A=textureLod(G,a,ld+1.5),B=textureLod(G,b,ld);vec3 sk=mix(A.rgb/max(A.a,.4)*1.5,vec3(.46,.36,.52),smoothstep(.10,.55,el));return mix(B.rgb/max(B.a,.4)*1.25,sk,smoothstep(-.03,.04,el));}
  /* 유리 외벽: g 칸 좌표, sd 거리, li 켜진 비율 */
  vec3 wall(vec2 g,vec3 rf,float li,vec3 am,float wash){vec2 c=floor(g),f=fract(g),w=max(fwidth(g),vec2(.001));vec2 e0=smoothstep(vec2(.09,.20)-w*.6,vec2(.09,.20)+w*.6,f)*(1.-smoothstep(vec2(.91,.88)-w*.6,vec2(.91,.88)+w*.6,f));float far=smoothstep(.42,.95,max(w.x,w.y)),win=mix(e0.x*e0.y,.56,far);
   float h=h2(c+gi*31.),fl=h2(vec2(floor(g.y),gi*7.+3.)),bl=n2((c+.5)*vec2(.11,.16)+gi*9.),on=step(h,li*(.45+.75*fl)*(.55+.9*bl)),m=h2(c.yx+gi*13.+5.);
   vec3 tone=m<.62?mix(vec3(1.,.74,.44),vec3(1.,.86,.64),m*1.6):m<.90?vec3(1.,.95,.86):vec3(.78,.90,1.);vec3 lamp=tone*(.42+.95*h2(c+gi*17.+2.))*(.72+.38*f.y);vec3 avg=vec3(1.,.83,.60)*.80;float mean=li*.72*(.55+.9*bl)*(.6+.6*fl);
   float nr=smoothstep(.075,.018,max(w.x,w.y));if(nr>0.){vec2 q=(f-vec2(.09,.20))/vec2(.82,.68);float hb=h2(c+gi*41.+9.),bl=step(.52,hb)*smoothstep(hb*.7+.26,hb*.7+.22,1.-q.y),mu=smoothstep(0.,.012,min(abs(q.x-.34),abs(q.x-.67))-.010)*smoothstep(0.,.02,abs(q.y-.24)-.012);vec2 lp=vec2(fract(q.x*2.)-.5,q.y-.88);float in_=.40+.46*q.y+1.7*exp(-dot(lp*vec2(1.2,3.6),lp*vec2(1.2,3.6))*24.)-.30*smoothstep(.07,0.,q.y-.10-.20*h2(vec2(floor(q.x*6.),h*97.)));lamp*=mix(1.,mu*mix(in_,.66+.10*sin(q.y*170.),bl),nr);rf*=mix(1.,.55+.45*mu,nr);}vec3 L=mix(lamp*on,avg*mean,far);vec3 frame=vec3(.60,.57,.58)*am;return mix(frame,rf*(1.-.35*on)+L*1.05,win)+wash*vec3(1.,.90,.74)*(.30+.55*win);}
  void main(){vec2 q=(pxl()-V.xy)/V.z;float a=ga;vec3 n=normalize(N);float y=clamp(O.y/ht,0.,1.),front=smoothstep(.30,.55,-n.z);
   vec3 vd=normalize(transpose(Rm)*vec3((pxl().x-K.y)/K.x,(K.z-pxl().y)/K.x,1.));if(tn>.5)vd.xz=-vd.xz;float d=texture(SF,vec2((gi+clamp((E.x+.6)/1.2,.004,.996))/6.,(E.y+.1)/1.2)).r*.16;
   // 하늘빛과 발밑 도심이 되비친 빛(GI), 골과 밑동의 그늘(AO)
   float ao=mix(.38,1.,smoothstep(-.02,.20,y))*mix(.80,1.,smoothstep(0.,.05,d));vec3 bounce=vec3(1.,.60,.33)*(.62*exp(-y*4.6)+.07),am=(vec3(.40,.36,.50)*(.55+.45*clamp(n.y*.5+.5,0.,1.))+vec3(.95,.72,.66)*.34*clamp(dot(n,normalize(vec3(-.45,.18,-.85))),0.,1.))*ao+bounce;vec3 c;
   if(front>.5){vec2 pn=floor(E*vec2(16.,11.5)),jt=(vec2(h2(pn+gi*3.),h2(pn+gi*5.+7.))-.5)*vec2(.030,.022);vec3 nn=normalize(n+vec3(jt+(vec2(n2(E*9.),n2(E*9.+4.))-.5)*.05,0.)),r=reflect(vd,nn);float fr=.30+.70*pow(1.-clamp(-dot(vd,nn),0.,1.),5.);
     vec3 rf=env(r,2.0)*(.30+fr*.75)*vec3(.82,.95,1.10)+am*.05;float wash=exp(-max(d-.014,0.)/.016)*.42;
     c=wall(E*vec2(38.,58.),rf,.80,am*.72,wash);
     // 스물네 층마다 두꺼운 기계층, 세로로 선 기둥
     vec2 mg=E*vec2(9.5,7.25);vec2 mw=max(fwidth(mg),vec2(.001)),me=abs(fract(mg)-.5);float rib=max(smoothstep(.5-.030-mw.x,.5-.030+mw.x,me.x)*.55,smoothstep(.5-.045-mw.y,.5-.045+mw.y,me.y));c=mix(c,vec3(.44,.44,.50)*am*.9,rib*.80);
     // 가장자리 금속 틀과 간접 조명 한 줄
     float px=max(fwidth(d),.0008),fm=1.-smoothstep(.0085,.0150+px,d),br=.90+.10*fb(vec2(E.x*60.,E.y*6.));vec2 gd=vec2(dFdx(d),dFdy(d));gd/=max(length(gd),1e-6);float rd=1.-clamp(d/.0125,0.,1.),up_=dot(-gd,vec2(-.34,.94));
     c=mix(c,vec3(.74,.73,.78)*(am*1.30+vec3(1.,.90,.80)*.12)*br*mix(1.,.62+.62*smoothstep(-1.,1.,up_)+.35*pow(max(up_,0.),6.),rd*rd*(3.-2.*rd)),fm);c+=vec3(1.,.90,.74)*exp(-pow((d-.0150)/max(.0060,px*1.8),2.))*.40;
     a*=smoothstep(-.35,1.,d/(px*1.7));
     for(int i=0;i<2;i++){vec2 k=(i==0?Q.xy:Q.zw)-q;c+=vec3(1.,.95,.84)*exp(-dot(k,k)/5200.)*.16;}
     c*=mix(.62,1.,smoothstep(-.01,.14,y));}
   else if(n.y>.62){vec2 fl=vec2(O.x,O.z)/ht*vec2(46.,22.),fe=abs(fract(fl)-.5),fw=max(fwidth(fl),vec2(.002));float jn=max(smoothstep(.5-.035-fw.x,.5-.035+fw.x,fe.x),smoothstep(.5-.05-fw.y,.5-.05+fw.y,fe.y));c=vec3(.42,.40,.45)*am*.9*(.80+.35*fb(fl*1.7))*(1.-.45*jn)+vec3(1.,.74,.46)*.16*smoothstep(.10,.12,abs(O.z/ht))*tn;}
   else{vec3 r=reflect(vd,n);float fr=.22+.78*pow(1.-clamp(abs(dot(vd,n)),0.,1.),4.);vec3 rf=env(vec3(r.xy,-abs(r.z)-.1),2.5)*(.30+fr*.55);c=wall(vec2(O.z/ht*44.+O.x/ht*8.,E.y*48.),rf,.46,am*.62,0.)*mix(.55,.80,y);}
   c+=vec3(1.,.72,.42)*hit*exp(-y*5.)*.8;c+=bounce*.20*front*exp(-y*6.);
   c=mix(c,vec3(.44,.39,.50),haze*.55*(1.-.25*y));if(wl<=0.)c=mix(c,vec3(.24,.17,.14),.55*smoothstep(.06,.0,y));
   else{float wy=O.y/ht-wl,e_=smoothstep(.034,.012,wy+.022*(n2(vec2((O.x+O.z)/ht*26.,t*.12))-.5)+.012*(n2(vec2((O.x-O.z)/ht*80.,3.))-.5));c*=1.-.50*e_;c+=env(vec3(reflect(vd,n).xy,-abs(reflect(vd,n).z)-.1),1.2)*e_*.16;c*=1.-.62*exp(-max(wy,0.)/.0055);} // 물에 젖은 밑동: 색이 짙어지고 반들거린다
   if(mir>0.)c=dusk(min(c,vec3(1.)),pxl());o=vec4(min(c,vec3(1.))*a,a);}`;
  const SF_ = `${H3}uniform vec4 I[6];uniform vec4 B[4];uniform float t,go;out vec4 o;${MASK}${NOISE}
  void main(){vec2 q=im();vec3 c=vec3(0.);
   for(int i=0;i<6;i++){float a=I[i].z;if(a<0.||a>1.6)continue;vec2 d=(q-I[i].xy)*vec2(1.,2.7);float r=length(d),R=a*1500.;
     float w=exp(-pow((r-R*.55)/110.,2.))*exp(-a*3.0);c+=vec3(1.,.62,.34)*w*.12*I[i].w;}
   for(int i=0;i<4;i+=3){vec4 b=B[i];vec2 v=q-b.xy;float l=length(v),an=atan(v.x,-v.y)-b.z,w=.020+.010*sin(t*.31+float(i));float k=exp(-an*an/(w*w))*smoothstep(1500.,120.,l)*smoothstep(0.,40.,l)*step(v.y,0.);
     k*=1.-smoothstep(b.w+.010,b.w+.03,near(q));k*=.72+.42*fb(q*.0042+vec2(t*.05,-t*.02));c+=vec3(.80,.88,1.)*k*.10*go;}
   o=vec4(c,0.);}`;
    const PV = `${H3}layout(location=0)in vec4 s;uniform vec4 I6[6];uniform vec4 L6[6];uniform float side;uniform highp sampler2D RW;out vec2 u;flat out vec4 k;flat out vec2 sd;uniform vec2 S;${PROJ}
  float h(float n){return fract(sin(n*91.345)*47453.5453);}
  void main(){int id=int(s.x);vec4 I=I6[id],L=L6[id];float a=I.z;vec2 c=vec2(gl_VertexID%2,(gl_VertexID/2)%2)*2.-1.;gl_Position=vec4(9.);u=c;sd=vec2(0.);k=vec4(0.);if(a<0.||a>5.2)return;
   float r3=h(s.y*17.+s.z*5.),plume=step(.66,r3),ang=s.y*6.2832,sp=.30+.70*s.z,e=1.-exp(-a*(2.1+.9*s.w)),R=L.w*(.16+1.02*sp*e);
   vec3 w=plume<.5?vec3(L.x+cos(ang)*R*1.18,L.w*(.012+.075*s.w*e+.030*a*s.z),L.z+sin(ang)*R*1.25)
                  :vec3(L.x+(s.y-.5)*L.w*1.02,L.w*(.02+.30*s.z*e+.022*a),L.z+(s.w-.62)*L.w*.34);
   if((w.z>L.z)!=(side>.5))return;
   float sz=L.w*(plume<.5?.045+.165*e+.042*a:.040+.130*e+.050*a)*(.55+.95*s.w);vec4 g=pi_(w);float px=fr>.5?sz*K.x/max(g.w,1.):sz*${F}./w.z*V.z;gl_Position=g+vec4(c.x*px/S.x*2.,c.y*px*.78/S.y*2.,0.,0.)*g.w;
   float row=${YH}.+${F}.*${CAM}./w.z,n=float(textureSize(RW,0).x);sd=vec2(s.y*37.+s.w*11.,ang);
   k=vec4(smoothstep(0.,.07,a)*(1.-smoothstep(1.0+1.6*s.w,3.2+2.*s.w,a))*mix(1.,.80,plume),texelFetch(RW,ivec2(int(clamp(row-${DY}.,0.,n-1.)),0),0).r,a,I.w);}`;
  const PF2 = `${H3}in vec2 u;flat in vec4 k;flat in vec2 sd;uniform float t;out vec4 o;${MASK}${NOISE}
  float bil(vec2 p){float v=0.,a=.60;for(int i=0;i<4;i++){v+=a*(1.-abs(2.*n1(p)-1.));p=mat2(1.62,1.18,-1.18,1.62)*p+5.3;a*=.5;}return v;}
  void main(){float r=length(u);if(r>1.)discard;float c_=cos(sd.y),s_=sin(sd.y);vec2 p=mat2(c_,s_,-s_,c_)*u*1.18+sd.x+vec2(-k.z*.10,k.z*.06);
   float b=bil(p),b2=bil(p+mat2(c_,s_,-s_,c_)*vec2(-.10,.24)),d=smoothstep(.10,.62,(1.-r*r)*1.05-(1.02-b)*(.95+.16*k.z));
   vec2 q=im();float a=d*k.x*.62*k.w*(1.-smoothstep(k.y+.008,k.y+.040,near(q)));if(a<.004)discard;
   // 빛: 위 왼쪽 하늘(차고 옅게)과 발밑 거리(따뜻하게). 뭉친 골은 어둡되 검지 않다
   float li=clamp(.50+(b-b2)*3.2,0.,1.),un=smoothstep(.35,-.95,u.y);vec3 c=mix(vec3(.23,.195,.225),vec3(.66,.60,.60),li)*(.72+.40*b)+vec3(1.,.60,.31)*(.06+.24*un)*(.45+.75*li);
   c=mix(c,vec3(.36,.33,.42),.16+.10*k.z*.5);o=vec4(c*a,a);}`;
  // 튀는 조각: 밑동에서 튀어 올라 포물선으로 떨어진다. 움직이는 쪽으로 길게 흐른다
  const TV2 = `${H3}layout(location=0)in vec4 s;uniform vec4 I6[6];uniform vec4 L6[6];uniform highp sampler2D RW;out vec2 u;flat out vec4 k;uniform vec2 S;${PROJ}
  void main(){int id=int(s.x);vec4 I=I6[id],L=L6[id];float a=I.z;vec2 c=vec2(gl_VertexID%2,(gl_VertexID/2)%2)*2.-1.;gl_Position=vec4(9.);u=c;k=vec4(0.);if(a<0.||a>2.2)return;
   vec3 v0=vec3((s.y-.5)*1.7,.55+1.25*s.z*s.z,(s.w-.70)*1.1)*L.w*.62,p0=vec3(L.x+(s.y-.5)*L.w*.95,L.w*.01,L.z+(s.w-.6)*L.w*.2),G=vec3(0.,-1.55*L.w,0.);
   vec3 w=p0+v0*a+.5*G*a*a,w1=p0+v0*(a-.035)+.5*G*(a-.035)*(a-.035);if(w.y<0.)return;vec4 g=pi_(w),g1=pi_(w1);vec2 m=(g.xy/g.w-g1.xy/g1.w)*S*.5;float l=length(m),z=(.9+1.7*fract(s.z*7.))*S.y/1000.;vec2 x=l>.01?m/l:vec2(1.,0.),y=vec2(-x.y,x.x),q=x*c.x*(z+l*.55)+y*c.y*z*.72;gl_Position=g+vec4(q/S*2.,0.,0.)*g.w;
   float row=${YH}.+${F}.*${CAM}./w.z,n=float(textureSize(RW,0).x);k=vec4((1.-smoothstep(1.1,2.1,a))*I.w,texelFetch(RW,ivec2(int(clamp(row-${DY}.,0.,n-1.)),0),0).r,fract(s.w*13.),0.);}`;
  const TF2 = `${H3}in vec2 u;flat in vec4 k;out vec4 o;${MASK}void main(){float a=(1.-smoothstep(.35,1.,length(u)))*k.x*(1.-smoothstep(k.y+.008,k.y+.04,near(im())));if(a<.01)discard;vec3 c=mix(vec3(.16,.13,.14),vec3(1.,.72,.44),step(.62,k.z));o=vec4(c*a,a);}`;
  const BV2 = `${H3}uniform vec3 W;uniform float z;out vec2 u;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;u=c;vec4 g=pj(W);gl_Position=vec4(g.xy+c*z/S*2.*g.w,g.w-1.2*g.w/max(g.w-30.,2.),g.w);}`;
  const BF2 = `${H3}in vec2 u;uniform float k;out vec4 o;void main(){float r=length(u);float a=exp(-r*r*26.)*1.2+exp(-r*4.2)*.34*(1.-r);if(r>1.)discard;vec3 c=vec3(1.,.13,.08)*a*k+vec3(.5)*exp(-r*r*120.)*k;o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  // 카메라가 지나는 길: [진행, z, 높이, x]. 도심 위에서 뒤로 → 강 위 → 동네 지붕 위 → 창문 앞
  const KEY = [[0, 0, 448, 0], [.10, -62, 436, 0], [.24, -196, 392, -5], [.42, -420, 304, -10], [.60, -640, 216, -7], [.76, -826, 154, -2], [.88, -944, 119, 1.5], [.95, -1014, 105.5, 2.3], [1, -1049, 101.2, 2.1]];
  const spline = c => { const n = KEY.length, d = []; for (let i = 0; i < n - 1; i++) d.push((KEY[i + 1][c] - KEY[i][c]) / (KEY[i + 1][0] - KEY[i][0])); const m = KEY.map((_, i) => i === 0 ? 0 : i === n - 1 ? d[n - 2] * .6 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return p => { let i = 0; while (i < n - 2 && p > KEY[i + 1][0]) i++; const h = KEY[i + 1][0] - KEY[i][0], u = clamp((p - KEY[i][0]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * KEY[i][c] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * KEY[i + 1][c] + (u3 - u2) * h * m[i + 1]; }; };
  const PZ = spline(1), PY = spline(2), PXX = spline(3), D2R = Math.PI / 180, ave = z => 10 + 46 * Math.sin(z * .0041887902 + .8);
    /* 먼저 고개만 숙이고(0~.09), 고르게 돌고(.09~.42), 물에 닿는 글자 앞에서 멎는다. 47차: 더 짧게, 고개를 덜 숙여 건너편 불빛이 늘 보이게. 화면은 기울이지 않는다 */
  const TURN = [[0, 0, 448, 0, 0, 0, 0, .883], [.045, 0, 445, -2, 0, -10, 0, .872], [.09, 4, 434, -7, 8, -25, 0, .83], [.15, 12, 408, -16, 36, -29, 0, .78], [.215, 19, 364, -30, 78, -27, 0, .74], [.28, 19, 314, -44, 118, -24, 0, .72], [.345, 14, 268, -57, 150, -20.5, 0, .70], [.41, 6, 232, -69, 172, -17.5, 0, .70], [.475, 0, 208, -78, 180, -15.5, 0, .70]];
  const pchip = (T, c) => { const n = T.length, d = []; for (let i = 0; i < n - 1; i++) d.push((T[i + 1][c] - T[i][c]) / (T[i + 1][0] - T[i][0])); const m = T.map((_, i) => i === 0 ? 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return p => { let i = 0; while (i < n - 2 && p > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], u = clamp((p - T[i][0]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * T[i][c] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * T[i + 1][c] + (u3 - u2) * h * m[i + 1]; }; };
  /* 강 위의 글자: [글자, 가운데(높이의 배수가 아니라 m), z, 높이(m), 돌아선 각도, 떨어질 때 기울기, 선 뒤 기울기, 문턱]. x는 카메라가 볼 때 오른쪽이 + */
  const RW_ = [['H', -248, -566, 134, 7, -7, -1.0, .02], ['J', -124, -590, 134, -5, 6, .7, .14], [',', -45, -560, 134, -9, 18, -3, .26], ['A', 48, -574, 158, 0, 6, 0, .36], ['I', 138, -588, 158, -4, -9, -1.0, .50], ['R', 231, -572, 152, -8, 7, .7, .64]];
  const RT_ = [['H', -100, -920, 166, 7, -7, -1.0, .02], ['J', 69, -930, 166, -5, 6, .7, .16], [',', 174, -916, 166, -9, 18, -3, .28], ['A', -58, -530, 88, 0, 6, 0, .40], ['I', -.8, -538, 88, -4, -9, -1.0, .55], ['R', 56.6, -526, 85, -8, 7, .7, .70]];
  // 물에 잠긴 밑동(글자 높이의 배): 글자마다 [왼쪽, 오른쪽]
  const FEET = { H: [[-.356, .356]], J: [[.173, .351]], ',': [[-.117, .027]], A: [[-.399, -.172], [.175, .40]], I: [[-.104, .105]], R: [[-.463, .464]] }, DEEP = .055;
  // 고개: [좌우, 위아래, 기울임](라디안). 열이 세계의 x · y · z
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], rot = ([y, p, r]) => { const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), F_ = [sy * cp, sp, cy * cp], A = [cy, 0, -sy], B = [F_[1] * A[2] - F_[2] * A[1], F_[2] * A[0] - F_[0] * A[2], F_[0] * A[1] - F_[1] * A[0]], X = A.map((a, i) => a * cr + B[i] * sr), Y = A.map((a, i) => B[i] * cr - a * sr); return [X[0], Y[0], F_[0], X[1], Y[1], F_[1], X[2], Y[2], F_[2]]; };
  /* 글자가 땅에 부딪히는 소리: 낮게 울리는 쿵. 효과음을 끄면(about-sfx=off) 나지 않는다 */
  let ac = null, boom = null, bus = null; addEventListener('sfx:mute', e => { if (bus) bus.gain.setTargetAtTime(e.detail ? 0 : .70, ac.currentTime, .035); });
  function thud(v, rate) {
    if (!window.SpaceSfx?.on || !navigator.userActivation?.hasBeenActive) return; try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      if (!boom) { const r = ac.sampleRate, n = Math.round(r * 3.6); boom = ac.createBuffer(2, n, r); for (let c = 0; c < 2; c++) { const o = boom.getChannelData(c); let l = 0, m = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / r, w = Math.random() * 2 - 1; l += (w - l) * .020; m += (w - m) * .11; h += (w - h) * .006; const f = 52 * t - 9 * t * t; o[i] = (Math.sin(6.2832 * f) * Math.exp(-t * 3.4) * .62 + Math.sin(6.2832 * (131 * t - 30 * t * t)) * Math.exp(-t * 11) * .26 + m * Math.exp(-t * 16) * 1.0 + l * Math.exp(-t * 2.6) * 1.5 + h * Math.exp(-t * 1.4) * 2.0 + (w - m) * .16 * Math.min(1, t / .22) * Math.exp(-Math.max(0, t - .5) * 1.7) * (.75 + .25 * Math.sin(t * 23)) + (m - l) * .9 * Math.min(1, t / .10) * Math.exp(-t * 1.5)) * Math.min(1, t / .002) * Math.min(1, (n - i) / (r * .5)); } } }
      if (!bus) { bus = ac.createGain(); bus.gain.value = .70; const q = ac.createDynamicsCompressor(); q.threshold.value = -14; q.knee.value = 8; q.ratio.value = 8; q.attack.value = .004; q.release.value = .22; bus.connect(q).connect(ac.destination); } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = boom; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(bus); s.start(); } catch {}
  }
  function create(box, before, small, calm, done) {
    const cv = document.createElement('canvas'); cv.className = 'ds-pull'; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.PULL_KEEP }); if (!gl) return null;
    const hf = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), an = gl.getExtension('EXT_texture_filter_anisotropic'), AN = an ? gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;
    const isTex = new Set([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY]);
    const prog = (v, f) => { const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, x.replaceAll('HFO', hf ? '1.' : '.12').replaceAll('HFB', hf ? '0.' : '.5')); gl.compileShader(s); gl.attachShader(p, s); s.src = x; } gl.linkProgram(p);
      let U = null; const init = () => { if (U) return; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error((gl.getProgramInfoLog(p) || '') + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s) || '').join('\n')); U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; } };
      return { p, init, use(o) { gl.useProgram(p); this.set(o); }, set(o) { init(); for (const k in o) { const u = U[k]; if (!u) continue; const x = o[k]; if (isTex.has(u[1])) gl.uniform1i(u[0], x); else if (typeof x === 'number') gl.uniform1f(u[0], x); else if (u[1] === gl.FLOAT_MAT3) gl.uniformMatrix3fv(u[0], false, x); else gl[`uniform${u[1] === gl.FLOAT_VEC2 ? 2 : u[1] === gl.FLOAT_VEC3 ? 3 : u[1] === gl.FLOAT_VEC4 ? 4 : 1}fv`](u[0], x); } } }; };
    const me = { cv, jolt: [0, 0], ready: false, dead: false, W: 1, H: 1, q: 1, dp: 1, shake: [0, 0], moving: false, size, paint }, T = {}, M = {}, empty = gl.createVertexArray(); let G = null, unit = 0;
    const survey = RiverScan.create(gl, prog, H3, PJ, small);
    const fail = () => { if (me.dead) return; me.dead = true; me.ready = false; cv.remove(); done(false); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
    const local = location.protocol === 'file:', src = k => window.PF_BANDS?.[k] || `assets/ds/${k}${small ? '-m' : ''}.webp`, add = u => new Promise((r, x) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = x; document.head.append(s); }), rest = () => new Promise(r => setTimeout(r, 0));
    const par = (min, wrap, tg = gl.TEXTURE_2D, aniso = 0) => { for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(tg, a, b); if (aniso && AN) gl.texParameterf(tg, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, AN)); };
    const pic = async u => { const m = new Image(); m.src = u; await m.decode(); await rest(); return m; };
    const tex = async (name, u, o = {}) => { let m = await pic(u); if (me.dead) return;
      // 직접 열기용으로 묶은 긴 강변 그림은 작은 그래픽칩의 한도 안에 맞춘다.
      if (name === 'PL' && (small || m.naturalWidth > gl.getParameter(gl.MAX_TEXTURE_SIZE))) {
        const c = document.createElement('canvas');
        c.width = Math.min(Math.round(m.naturalWidth * .5), gl.getParameter(gl.MAX_TEXTURE_SIZE));
        c.height = Math.round(m.naturalHeight * c.width / m.naturalWidth);
        c.getContext('2d').drawImage(m, 0, 0, c.width, c.height);
        m = c;
      }
      T[name] = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (o.r) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, m); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); await o.patch?.(m.naturalWidth / IW); gl.activeTexture(gl.TEXTURE0 + T[name]); gl.generateMipmap(gl.TEXTURE_2D); } par(o.r ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, gl.TEXTURE_2D, o.an); };
    // 한 장에 모아 둔 그림을 칸마다 따로 나눠, 칸끼리 색이 번지지 않고 끝없이 이어 붙는 재질로 만든다
    const sheet = async (name, u, nx, ny) => { const m = await pic(u); if (me.dead) return; const n = m.naturalWidth / nx, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); T[name] = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(n)) + 1, gl.RGBA8, n, n, nx * ny); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      const f = gl.createFramebuffer(), t2 = gl.createTexture(); void f; for (let i = 0; i < nx * ny; i++) { let b; try { b = await createImageBitmap(m, (i % nx) * n, Math.floor(i / nx) * n, n, n, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { g.clearRect(0, 0, n, n); g.drawImage(m, -(i % nx) * n, -Math.floor(i / nx) * n); b = c; } gl.activeTexture(gl.TEXTURE0 + T[name]); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close?.(); } gl.deleteTexture(t2); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); par(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT, gl.TEXTURE_2D_ARRAY, 8); };
    const buf = (vao, d, list, st) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); for (const [i, n, ty, nm, off, int, div] of list) { gl.enableVertexAttribArray(i); int ? gl.vertexAttribIPointer(i, n, ty, st, off) : gl.vertexAttribPointer(i, n, ty, nm, st, off); if (div) gl.vertexAttribDivisor(i, div); } };
    const index = d => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); };
    let rs, rt, rfb, rw = 0, rh = 0, dustBuf, rows = null; const mesh = {}, NP = small ? 64 : 116, NB = small ? 22 : 44;
    function spread(raw, two) {
      if (calm) return raw; const nar = innerWidth < 900; const n = raw.length / 16, A = new Int16Array(raw.buffer), E = {}, row = z => Math.floor(z / 110), pick = [], K = 0.003306939635357677; let on = false;
      for (let i = 0; i < n; i++) { const x = A[i * 8] / 7, e = E[row(A[i * 8 + 1] / 7)] ||= [0, 0]; e[0] = Math.min(e[0], x); e[1] = Math.max(e[1], x); }
      for (const [d, lo, hi, far] of two ? [[2590, -215, nar ? 700 : 2300, nar ? 1100 : 2700]] : [[1280, 10, 1032, nar ? 1500 : 2700], [-1264, -1012, 10, nar ? 0 : 950]]) for (let i = 0; i < n; i++) {
        const x = A[i * 8] / 7, z = A[i * 8 + 1] / 7, X = x + d; if (!A[i * 8 + 3]) { const e = E[row(z)]; on = z > 30 && z < far && x >= lo && x <= hi && (d > 2e3 ? X > 2316 : d > 0 ? X > e[1] + 34 : X < e[0] - 34); } // 옥상 물건은 제 건물을 따라간다
        if (on) pick.push(i, X, z + 30 * (Math.sin(X * K + 2.1) - Math.sin(x * K + 2.1)));
      }
      const out = new Uint8Array(raw.length + pick.length / 3 * 16), O = new Int16Array(out.buffer); out.set(raw); for (let j = 0, o = n; j < pick.length; j += 3, o++) { out.set(raw.subarray(pick[j] * 16, pick[j] * 16 + 16), o * 16); O[o * 8] = Math.round(pick[j + 1] * 7); O[o * 8 + 1] = Math.round(pick[j + 2] * 7); }
      return two ? out : spread(out, 1);
    }
    function bridges() {
      const V = [], X = [], P = [], WR = [], nar = innerWidth < 900, top = z => { const d = Math.abs(z + 587.5), e = 648 - d; return .3 + 8.4 * ss(0, 150, e) + 8.5 * ss(150, 470, e); }; let n = 0;
      // A chamfer catches the narrow glancing lights. Keep the footing in the mirror pass.
      const quad = (p, m, k) => { for (let i = 0; i < 4; i++) V.push(...p[i], k, ...m[i], 0); X.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; };
      function box(x,y0,y1,z,dx,dz,k,h,cap=false) {
        const f=Math.min(.23,dx*.18,dz*.2),c=[[-dx+f,-dz],[dx-f,-dz],[dx,-dz+f],[dx,dz-f],[dx-f,dz],[-dx+f,dz],[-dx,dz-f],[-dx,-dz+f]];
        const at=(a,y)=>[x+a[0],y,z+a[1]];
        for(let j=0;j<8;j++){
          let a=c[j],b=c[(j+1)%8],s=[.24,1.03,.98,.7,.41,.33,.76,1.15][j],len=Math.hypot(a[0]-b[0],a[1]-b[1])/2;
          quad([at(a,y0),at(b,y0),at(b,y1),at(a,y1)],[[s,h,-len],[s,h,len],[s,h,len],[s,h,-len]],k);
        }
        for(let j=1;j<7;j++) for(const y of [y1,y0])quad([at(c[0],y),at(c[j],y),at(c[j+1],y),at(c[0],y)],Array(4).fill([y===y1?1.2:.04,h,0]),k);
        if(!cap&&y0<0){
          box(x,-1.1,.83,z,dx+.56,dz+.59,4,h,true);
          box(x,.83,1.09,z,dx+.37,dz+.4,4,h,true);
          if(k===2)box(x,y1-1.5,y1,z,dx+2.1,dz+.48,4,h,true);
          if(k===3){
            for (const r of [-1,1]) {
              const b=x+r*(dx-.24);
              box(b,1.08,91.7,z,.13,dz+.09,5,h,true);
              wire([b,1.38,z-dz-.11],[b,17.8,z-dz-.11],.062,[.88,.54,.245],.02);
            }
            lamp(x,1.45,z-dz-.2,0,.77);
          }
        }
      }
      const wire = (a, b, r, c, f = 1) => WR.push(...a, r, ...b, f, ...c), lamp = (x, y, z, ty, r) => P.push(Math.round(x * 8), Math.round(y * 32), Math.round(z * 7), ty * 1000 + Math.round(r * 100));
      for (const [au, kind] of nar ? [[766, 1], [2060, 2]] : [[766, 1], [2060, 2], [3356, 3]]) {
        const X0 = z => { const q = z < -587.5 ? -1175 - z : z; return au + 46 * Math.sin(Math.max(q, -92) * .0041887902 + .8); }, HW = 17.4, st = 18; let z = 60;
        while (z > -1235) { const z1 = Math.max(-1235, z - st), a = [X0(z), top(z)], b = [X0(z1), top(z1)], w = HW; quad([[a[0] - w, a[1], z], [a[0] + w, a[1], z], [b[0] + w, b[1], z1], [b[0] - w, b[1], z1]], [[-w, 0, kind], [w, 0, kind], [w, 0, kind], [-w, 0, kind]], 0);
          for (const s of [-1, 1]) { const T = y => Math.min(3.1, y + .6); quad([[a[0] + s * w, a[1] - T(a[1]), z], [b[0] + s * w, b[1] - T(b[1]), z1], [b[0] + s * w, b[1] + 1.05, z1], [a[0] + s * w, a[1] + 1.05, z]], [[0, 0, kind], [0, 0, kind], [0, 1, kind], [0, 1, kind]], 1); }
          z = z1; }
        for (let q = 52, i = 0; q > -1228; q -= 34, i++) for (const s of [-1, 1]) { const zz = q + (s > 0 ? 0 : 16); if (Math.abs(zz + 587.5) > 640) continue; lamp(X0(zz) + s * 15.4, top(zz) + 8.2, zz, 0, 1.5); }
        const pier = kind === 1 ? [-196, -276, -900, -980] : kind === 2 ? [-214, -363, -512, -661, -810, -959] : [-200, -278, -356, -434, -512, -590, -668, -746, -824, -902, -980]; for (const q of pier) box(X0(q), -2, top(q) - 2.6, q, 12.5, kind === 2 ? 3.4 : 2.2, 2, top(q) - 2.6);
        if (kind === 1) for (const q of [-401, -774]) { const x = X0(q), H = 92, y = top(q); // 주탑 둘과 부챗살 줄
          for (const s of [-1, 1]) { box(x + s * 20.6, -2, H, q, 1.9, 3.0, 3, H); lamp(x + s * 20.6, H + 1.6, q, 2, 2.4); for (let j = 1; j < 12; j++) for (const d of [-1, 1]) { const zz = q + d * j * 15.6, hh = H - 5 - (11 - j) * 2.6; wire([x + s * 17.6, top(zz) + 1, zz], [x + s * 20.6, hh, q], .24, [.80, .66, .46], .42); } }
          box(x, 66, 70, q, 20, 1.7, 3, H); box(x, y - 5.4, y - 2.4, q, 20.6, 2.4, 3, H); }
        if (kind === 2) for (let i = 0; i < 5; i++) { const z0 = -214 - i * 149, z1 = z0 - 149, H = 31; for (const s of [-1, 1]) { let p = null; for (let j = 0; j <= 22; j++) { const u = j / 22, zz = z0 + (z1 - z0) * u, y = top(zz) + 1 + H * 4 * u * (1 - u), v = [X0(zz) + s * 17.6, y, zz]; if (p) wire(p, v, 1.05, i % 2 ? [.42, .62, 1.05] : [.42, .62, 1.05]); if (j % 2 === 0 && j && j < 22) wire([v[0], top(zz) + 1, zz], v, .20, [.40, .50, .70], .6); p = v; } } }
        for (const s of [-1, 1]) { let p = null; for (let q = -150; q >= -1025; q -= 35) { const v = [X0(q) + s * 17.5, top(q) + 1.2, q]; if (p) wire(p, v, .30, kind === 2 ? [.34, .50, .82] : [.86, .60, .32]); p = v; } }
      }
      survey.bank(V,WR);
      M.span = gl.createVertexArray(); buf(M.span, new Float32Array(V), [[0, 4, gl.FLOAT, false, 0], [1, 4, gl.FLOAT, false, 16]], 32); index(new Uint32Array(X)); M.spanN = X.length; M.wire = gl.createVertexArray(); buf(M.wire, new Float32Array(WR), [[0, 4, gl.FLOAT, false, 0, false, 1], [1, 4, gl.FLOAT, false, 16, false, 1], [2, 3, gl.FLOAT, false, 32, false, 1]], 44); M.wireN = WR.length / 11; M.bl = gl.createVertexArray(); buf(M.bl, new Int16Array(P), [[0, 4, gl.SHORT, false, 0, true, 1]], 8); M.blN = P.length / 4; gl.bindVertexArray(null);
    }
    async function build(D) {
      // 서울 그림의 입체: 그림에서 다섯 픽셀마다 한 점. 맨 위 하늘은 멀리 있는 막
      { const m = await pic(D.rel), c = document.createElement('canvas'); c.width = D.rw; c.height = D.rh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); const z = g.getImageData(0, 0, D.rw, D.rh).data, sk = [0, 140, 280, 420], nx = D.rw, ny = D.rh + sk.length, ex = Math.round(nx * .30), cx = nx + ex * 2, v = new Float32Array(cx * ny * 4), id = new Uint32Array((cx - 1) * (ny - 1) * 6), i2 = new Uint32Array(id.length); let o = 0;
        const fold = i => { i = Math.abs(i); return i > nx - 1 ? 2 * (nx - 1) - i : i; }, yj = j => j < sk.length ? sk[j] : Math.min(IH, D.y0 + (j - sk.length) * D.st);
        for (let j = 0; j < ny; j++) for (let i = 0; i < cx; i++) { const k = Math.max(0, j - sk.length) * nx + fold(i - ex); v[o++] = i - ex === nx - 1 ? 1 : (i - ex) * D.st / IW; v[o++] = yj(j) / IH; v[o] = 1000 * Math.pow(16, (z[k * 4] * 256 + z[k * 4 + 1]) / 65535); o += 2; }
        for (let j = 0; j < ny; j++) for (let i = 0; i < cx; i++) { let m = 0; for (let d = -10; d <= 10; d++) m = Math.max(m, v[(j * cx + clamp(i + d, 0, cx - 1)) * 4 + 2]); v[(j * cx + i) * 4 + 3] = m; } // 앞 건물이 비켜난 자리에 보일 뒤쪽 거리
        o = 0; let o2 = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < cx - 1; i++) { if ((i < ex || i >= ex + nx - 1) && yj(j + 1) > 1360) continue; const a = j * cx + i, zs = [v[a * 4 + 2], v[a * 4 + 6], v[(a + cx) * 4 + 2], v[(a + cx) * 4 + 6]], jump = Math.max(...zs) > Math.min(...zs) * 1.13, six = [a, a + 1, a + cx, a + 1, a + cx + 1, a + cx]; if (yj(j) > 880 && six.some(k => v[k * 4 + 3] > v[k * 4 + 2] * 1.05)) { i2.set(six, o2); o2 += 6; } if (jump) continue; id[o++] = a; id[o++] = a + 1; id[o++] = a + cx; id[o++] = a + 1; id[o++] = a + cx + 1; id[o++] = a + cx; }
        M.rel = gl.createVertexArray(); buf(M.rel, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(id.subarray(0, o)); M.relN = o; M.rel2 = gl.createVertexArray(); buf(M.rel2, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(i2.subarray(0, o2)); M.rel2N = o2; { const all = new Uint32Array(id.length); let n = 0; for (let j = 0; j < ny - 1; j++) for (let i = ex; i < ex + nx - 1; i++) { const a = j * cx + i; all.set([a, a + 1, a + cx, a + 1, a + cx + 1, a + cx], n); n += 6; } M.rel0 = gl.createVertexArray(); buf(M.rel0, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(all.subarray(0, n)); M.rel0N = n; } await rest(); if (me.dead) return; }
      const b0 = spread(b64(D.box)), n0 = b0.length / 16, s0 = new Int16Array(b0.buffer), u0 = new Uint16Array(b0.buffer), off = (() => { const o = new Uint8Array(n0); let d = 0; for (let i = 0; i < n0; i++) { if (!s0[i * 8 + 3]) { const x = s0[i * 8] / 7, z = s0[i * 8 + 1] / 7, r = Math.max(u0[i * 8 + 4], u0[i * 8 + 5]) / 200; d = z - r < 66 && [766, 2060, 3356].some(a => Math.abs(x - a - 46 * Math.sin(Math.max(z, -92) * .0041887902 + .8)) < 38 + r) ? 1 : 0; } o[i] = d; } return o; })(), od = Uint32Array.from({ length: n0 }, (_, i) => i).filter(i => !off[i]).sort((a, b) => s0[a * 8 + 1] - s0[b * 8 + 1]), bn = od.length, bx = new Uint8Array(bn * 16), na = new Float32Array(bn * 2), near_ = (L, x) => L.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);
      M.zs = new Float32Array(bn); od.forEach((o, i) => { bx.set(b0.subarray(o * 16, o * 16 + 16), i * 16); const x = s0[o * 8] / 7, z = s0[o * 8 + 1] / 7; M.zs[i] = z; na[i * 2] = near_(D.AU, x - D.W[0] * Math.sin(z * D.W[1] + .8)); na[i * 2 + 1] = near_(D.AV, z - D.W[2] * Math.sin(x * D.W[3] + 2.1)); });
      survey.town(bx);
      M.box = gl.createVertexArray(); buf(M.box, bx, [[0, 4, gl.SHORT, false, 0, true, 1], [1, 4, gl.UNSIGNED_SHORT, false, 8, true, 1]], 16); buf(M.box, na, [[2, 2, gl.FLOAT, false, 0, false, 1]], 8); M.boxN = D.bn = bn;
      bridges(); M.lp = gl.createVertexArray(); buf(M.lp, b64(D.lp), [[0, 4, gl.SHORT, false, 0, true, 1]], 8); M.lpN = D.ln; M.tr = gl.createVertexArray(); buf(M.tr, b64(D.tr), [[0, 3, gl.SHORT, false, 0, true, 1]], 6); M.trN = D.tn; M.AU = new Float32Array(D.AU); M.AV = new Float32Array(D.AV); M.WP = new Float32Array(D.W); await rest();
      let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = small ? 700 : 1300, q = new Float32Array(N * 4); for (let i = 0; i < q.length; i++) q[i] = rnd(); M.dust = gl.createVertexArray(); buf(M.dust, q, [[0, 4, gl.FLOAT, false, 0]], 16); M.dustN = N;
      const W = []; for (let i = 0; i < 40; i++) { const l = 1.6 * Math.pow(1.092, i) + 1, a = 1.36 + (rnd() + rnd() + rnd() - 1.5) * .92; let x = Math.round(Math.cos(a) * l), y = Math.round(Math.sin(a) * l); if (!x && !y) y = 1; const k = Math.hypot(x, y); W.push(x, y, .42 * Math.pow(k / 6, -.18) * (.7 + .6 * rnd()), Math.sqrt(k) * 1.28); } M.wave = new Float32Array(W);
      T.RT = unit++; T.RS = unit++; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      for (const k in D.g) { const d = D.g[k], a = gl.createVertexArray(); buf(a, b64(d.p), [[0, 4, gl.SHORT, false, 0]], 8); buf(a, b64(d.q), [[1, 4, gl.BYTE, true, 0]], 4); mesh[k] = { a, n: d.n, w: d.w, h: d.h }; }
      { const n = small ? 256 : 512, KS = ['H', 'J', ',', 'A', 'I', 'R'], c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), out = new Uint8Array(n * n * 6), INF = 1e9, F_ = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
        const line = (d, o, st) => { let k = 0; for (let i = 0; i < n; i++) F_[i] = d[o + i * st]; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (F_[q] + q * q - F_[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[o + q * st] = (q - r) * (q - r) + F_[r]; } };
        for (const [gi, k] of KS.entries()) { mesh[k].gi = gi; const p = new Int16Array(b64(D.g[k].p).buffer); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = .4; const X = x => (x / 8000 + .6) / 1.2 * n, Y = y => (y / 8000 + .1) / 1.2 * n; g.beginPath(); for (let i = 0; i + 11 < p.length; i += 12) { g.moveTo(X(p[i]), Y(p[i + 1])); g.lineTo(X(p[i + 4]), Y(p[i + 5])); g.lineTo(X(p[i + 8]), Y(p[i + 9])); g.closePath(); } g.fill('nonzero'); g.stroke();
          const m = g.getImageData(0, 0, n, n).data, d = new Float64Array(n * n); for (let i = 0; i < d.length; i++) d[i] = m[i * 4] > 127 ? INF : 0; for (let x = 0; x < n; x++) line(d, x, n); for (let y = 0; y < n; y++) line(d, y * n, 1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * n * 6 + gi * n + x] = Math.min(255, Math.max(0, Math.sqrt(d[y * n + x]) - .5) * 1.2 / n / .16 * 255); await rest(); }
        T.SF = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n * 6, n, 0, gl.RED, gl.UNSIGNED_BYTE, out); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.generateMipmap(gl.TEXTURE_2D); par(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, gl.TEXTURE_2D, 8); }
      { const f = new Float32Array(6 * NP * 4); let s = 3, j = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) for (let k = 0; k < NP; k++) { f.set([i, r(), r(), r()], j); j += 4; } M.puff = gl.createVertexArray(); buf(M.puff, f, [[0, 4, gl.FLOAT, false, 0, false, 1]], 16); gl.bindVertexArray(M.puff); dustBuf = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); }
      rows = D.r; { T.RW = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, rows.length, 1, 0, gl.RED, gl.FLOAT, new Float32Array(rows)); par(gl.NEAREST, gl.CLAMP_TO_EDGE); }
      gl.bindVertexArray(null);
    }
    function depthPlate() { // 투영하는 자리에서 본 깊이. 그림에 보이는 면과 가려진 면을 가른다
      const w = 2607, h = 545, k = .5, f = gl.createFramebuffer(), t = gl.createTexture(); T.PZ = unit++; gl.activeTexture(gl.TEXTURE0 + T.PZ); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(M.box); G.boxz.use({ C: CP, K: [PLW[4] * k, PLW[2] * k, PLW[3] * k], S: [w, h], Rm: [-1, 0, 0, 0, 1, 0, 0, 0, 1], mir: 1, md: 1 }); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, M.boxN); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.bindVertexArray(null);
    }
    function mirror(w, h) { if (w === rw && h === rh) return; rw = w; rh = h; gl.activeTexture(gl.TEXTURE0 + T.RT); if (rt) { gl.deleteTexture(rt.t); gl.deleteRenderbuffer(rt.d); gl.deleteFramebuffer(rfb); } rt = { t: gl.createTexture(), d: gl.createRenderbuffer() }; gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.texStorage2D(gl.TEXTURE_2D, 5, hf ? gl.RGBA16F : gl.RGBA8, w, h); par(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.bindRenderbuffer(gl.RENDERBUFFER, rt.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); if (rs) rs.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); rs = [0, 1].map(() => { const q = { t: gl.createTexture(), f: gl.createFramebuffer() }; gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, hf ? gl.RGBA16F : gl.RGBA8, w, h); par(gl.LINEAR, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); return q; });
      rfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rt.d); }
    (async () => {
      if (local && !window.PF_BANDS?.seoul) await add('assets/ds/local.js'); if (!window.PULL_DATA) await add('pull-back-data.js?v=1227j'); const D = window.PULL_DATA; await rest();
      G = { boxz: prog(BV, `${H3}out vec4 o;void main(){o=vec4(1.);}`), rel: prog(EV, RiverScan.shade(EF, 'far')), card: prog(CV_, RiverScan.shade(CF_, 'far')), box: prog(BV, RiverScan.surface(BF, 'city')), land: prog(GV_, RiverScan.surface(GF_, 'land')), pt: prog(PV2, RiverScan.shade(LF, 'light')), span: prog(DV, RiverScan.surface(DF, 'bridge')), wire: prog(CBV, RiverScan.shade(CBF, 'wire')), tr: prog(RV2, RiverScan.shade(RFC, 'far')), water: prog(AV2, RiverScan.surface(AF2, 'water')), dust: prog(SV, SF), head: prog(FULL, SHF), glyph: prog(GV, GF), sweep: prog(FULL, SF_), sky: prog(FULL, RiverScan.shade(SKF, 'sky')), back: prog(FULL, RiverScan.shade(BKF, 'sky')), port: prog(POV, POF), sma: prog(BQ, SMA), smb: prog(BQ, SMB), spl: prog(SPV, SPF), puff: prog(PV, PF2), bit: prog(TV2, TF2), red: prog(BV2, BF2), bd: prog(BQ, BD), bb: prog(BQ, BB), bc: prog(BQ, BC), trail: prog(BQ, WaterRun.frag), lens: prog(BQ, LENS) };
      const pt = await pic(D.pt), PW = pt.naturalWidth, PH = pt.naturalHeight; await tex('G', src('seoul'), { pre: 1, an: 4, patch: k => { for (const [ox, x, y, a, b] of D.tc) { const X = Math.round(x * k), Y = Math.round(y * k), c = document.createElement('canvas'); c.width = Math.round((x + a) * k) - X; c.height = Math.round((y + b) * k) - Y; c.getContext('2d').drawImage(pt, ox, 0, a, b, 0, 0, c.width, c.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, c); } } }); await tex('TW', D.tw, { pre: 1 }); M.tc = D.tc.map(q => ({ R: [q[1], q[2], q[3], q[4]], U: [q[0] / PW, 0, q[3] / PW, q[4] / PH], z: q[5] })); await sheet('FC', D.fac, 4, 2); await sheet('RF', D.roof, 4, 2); await tex('TR', D.tree, { pre: 1 }); await tex('D', D.near, { r: 1 }); await tex('SKY', src('sky')); if (!calm) { await tex('HL', src('hill')); const big = !small && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 5400; await tex('PL', window.PF_BANDS?.bank2 || `assets/ds/bank2${big ? '' : '-m'}.webp?v=1228b`, { pre: 1, an: 4 }); }
      if (me.dead) return; await build(D); if (me.dead) return; window.PULL_DATA = null; for (const k in G) { G[k].init(); await rest(); } if (!calm) depthPlate(); T.PZ ??= T.D; size(me.W, me.H); me.ready = true; done(true);
    })().catch(e => { console.warn(e); fail(); });
    box.insertBefore(cv, before);
    let set = null, tall = null, prev = 0; const FALL = 1.12;
    function size(W, H) { me.W = W; me.H = H; const d = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt((small ? 2.5e6 : 3.3e6) / (W * H))) * me.q, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } me.dp = w / W; if (!rows) return; const t = W < H * .8; if (t === tall) return; tall = t; const old = set; if (!calm) { set = (t ? RT_ : RW_).map((q, i) => ({ k: q[0], X: WaterRun.anchor-q[1], Z: q[2], ht: q[3], yaw: q[4] * .01745, tl: q[5] * .01745, rest: q[6] * .01745, at: q[7], bx: i * 200, by: 0, u: old?.[i].u || 0, age: old?.[i].age ?? -1, on: old?.[i].on || false, pw: clamp(q[3] * Math.max(.42, mesh[q[0]].w) / 150, .28, 1.1) })); river(); return; }
      set = (t ? TALL : WIDE).map((q, i) => { const row = 500 + q[2] * KM, Z = F * CAM / (row - YH), ht = q[3] * KM * Z / F, r = Math.round(row); return { k: q[0], Z, ht, X: (q[1] * KM - 1168) * Z / F, yaw: q[4] * .01745, tl: q[5] * .01745, rest: q[6] * .01745, at: q[7], th: rows[r - DY], bx: q[1] * KM, by: r, u: old?.[i].u || 0, age: old?.[i].age ?? -1, on: old?.[i].on || false, pw: Math.min(1, ht * mesh[q[0]].h / 420) * (q[0] === ',' ? .5 : 1) }; }); }
    let FP = null, SX = null; const NXY = small ? [256, 172] : [384, 256];
    function river() { // 글자의 자리에서 카메라 길의 끝과 물 계산 판을 만든다
      const A=set[3],hy=A.ht*(.402-DEEP),zb=A.Z-A.ht*.118;
      FP=WaterRun.setup(pchip,tall,A,hy,zb);FP.zb=zb;
      if (!SX && hf) { SX = { q: [0, 1].map(() => { const q = { t: gl.createTexture(), f: gl.createFramebuffer() }; T.SIM ??= unit++; gl.activeTexture(gl.TEXTURE0 + T.SIM); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, ...NXY); par(gl.LINEAR, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) SX = null; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return q; }), i: 0, acc: 0, SB: [WaterRun.anchor-620, -1000, 1 / 1240, 1 / 825] }; gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      if (!M.spl) { const n = small ? 700 : 1500, f = new Float32Array(6 * n * 4); let s = 11, j = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) for (let k = 0; k < n; k++) { f.set([i, r(), r(), r()], j); j += 4; } M.spl = gl.createVertexArray(); buf(M.spl, f, [[0, 4, gl.FLOAT, false, 0, false, 1]], 16); gl.bindVertexArray(M.spl); M.splB = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); M.splN = n; gl.bindVertexArray(null); }
    }
    const foot = L => { const f = FEET[L.k], a = Math.min(...f.map(q => q[0])), b = Math.max(...f.map(q => q[1])); return [L.X - (a + b) / 2 * L.ht, L.Z, (b - a) / 2 * L.ht, L.ht * .12]; };
    function flow(dt) { // 물을 dt 초만큼 흘린다
      if (!SX) return; const h = 1 / 90, bx = new Float32Array(28), on = new Float32Array(7), im = new Float32Array(24); let n = 0; for (const L of set) { im.set(foot(L), set.indexOf(L) * 4); for (const [a, b] of FEET[L.k]) { bx.set([L.X - (a + b) / 2 * L.ht, L.Z, (b - a) / 2 * L.ht, L.ht * .12], n * 4); on[n++] = L.age >= .04 ? 1 : 0; } }
      SX.acc = Math.min(SX.acc + dt, .06); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); gl.viewport(0, 0, ...NXY); const c = a => ss(0, .30, a), base = { X: T.SIM, SB: SX.SB, BX: bx, ON: on, px: [1 / NXY[0], 1 / NXY[1]], dt: h }; let back = Math.floor(SX.acc / h);
      while (SX.acc >= h) { SX.acc -= h; back--; const ih = new Float32Array(12); set.forEach((L, i) => { if (L.age < 0) return; const a = Math.max(0, L.age - back * h); ih[i * 2] = (c(a) - c(Math.max(0, a - h))) * L.pw; ih[i * 2 + 1] = a > .3 ? ((a < 7 ? Math.sin(a * 2.7) * Math.exp(-a * .55) * 9 : 0) + .95 * ss(1.2, 5, a) * Math.sin(a * (1.9 + i * .17) + i * 2.1)) * L.pw * h : 0; });
        for (const [g, x] of [[G.sma, {}], [G.smb, { IM: im, IH: ih }]]) { const d = SX.q[1 - SX.i]; gl.activeTexture(gl.TEXTURE0 + T.SIM); gl.bindTexture(gl.TEXTURE_2D, SX.q[SX.i].t); gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); g.use({ ...base, ...x }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); SX.i = 1 - SX.i; } }
      gl.activeTexture(gl.TEXTURE0 + T.SIM); gl.bindTexture(gl.TEXTURE_2D, SX.q[SX.i].t); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    /* 카메라의 무게(80차): 길이 꺾이면 시선이 늦게 따라왔다가 살짝 지나치고, 빨라지면 고개가 숙고 멈추면 든다. 라디안 */
    const SW = { e: [0, 0, 0], v: [0, 0, 0], q: null, r: 0, s: 0 };
    function sway(dt, rot_, sp, low, sec) {
      const wrap = x => x - Math.round(x / (2 * Math.PI)) * 2 * Math.PI, lim = [.050, .036, .070]; if (!SW.q || dt <= 0 || dt > .25 || Math.abs(sec - SW.s) > .6) { SW.q = [...rot_]; SW.s = sec; SW.r = me.rate || 0; if (dt > .25) SW.e = [0, 0, 0], SW.v = [0, 0, 0]; return SW.e.map(x => x * low); }
      const d = rot_.map((x, i) => wrap(x - SW.q[i])), acc = clamp(((me.rate || 0) - SW.r) / dt, -5, 5), cz = WaterRun.city && window.CityFlight ? CityFlight.at(clamp(sec, 0, CityFlight.END))[2] : 0; SW.q = [...rot_]; SW.r = me.rate || 0; SW.s = sec;
      const gust = [[566, 1], [372, -1], [318, .7], [168, 1]].reduce((a, [z, g]) => a + g * Math.exp(-(((cz - z) / 15) ** 2)), 0) * sp * (me.rate < 0 ? -1 : 1), want = [gust * .010, -acc * .0045, gust * .026], n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
      for (let i = 0; i < 3; i++) { SW.e[i] = lim[i] * Math.tanh((SW.e[i] - d[i] * [.34, .30, .42][i]) / lim[i]); for (let k = 0; k < n; k++) { SW.v[i] += ((want[i] - SW.e[i]) * 58 - SW.v[i] * 8.2) * h; SW.e[i] += SW.v[i] * h; } }
      return SW.e.map(x => x * low);
    }
    /* 한강 장면 한 장. v.fl 진행(0 서울, 1 A를 막 지난 자리) · v.p 글자가 떨어지는 진행 */
    function voyage(now, v, dt) {
      const { W, H } = me, t = now / 1000 % 4000, cm = v.cam || window.PULL_CAM, u_ = cm ? clamp(v.fl) : WaterRun.flight(WaterRun.time(clamp(v.fl))), w = cv.width, h = cv.height, wide = Math.max(W, H * 1.02), f0 = F * v.s; let C, K, ang;
      const k0 = ss(0, .16, u_), end = ss(.70, .985, u_), hs = v.hr[2] / IW, j = v.look || [0, 0], jw = ss(.02, .2, u_) * (1 - ss(.80, .96, u_));
      let kk=0,ff=0;const sec=cm?me.sec||0:WaterRun.time(clamp(v.fl)),rate=me.sec===undefined||dt<=0?0:clamp((sec-me.sec)/dt,-2.6,2.6);me.sec=sec;me.rate=mix(me.rate||0,Math.abs(rate)<2.6?rate:0,1-Math.exp(-dt*14)); // 멈추면 번짐도 가라앉고, 거꾸로 올리면 방향이 뒤집힌다
      if(cm){C=cm.C;K=[cm.f*wide,W/2,H/2];ang=cm.a;}else{
      WaterRun.city=!!me.city&&!me.city.lost;const cam=FP(sec,wide);
      kk=WaterRun.fish(sec);
      // 바람: 멈춰 있으면 가라앉고, 빠를수록 커진다. 사거리와 구름다리를 지날 때 옆에서 한 번씩 민다
      const sp=Math.min(1,Math.abs(me.rate||0)),low=1-ss(3.9,5.1,sec),wb=.0062*sp*low,W_=(a,b,c)=>Math.sin(t*a+c)*.62+Math.sin(t*b+c*2.3)*.38,sw=sway(dt,cam.rot,sp,low,sec);
      C=cam.pos;const dj=[j[0]*.040*jw+W_(1.7,5.3,.4)*wb*.6+sw[0],-j[1]*.026*jw+W_(2.1,6.7,1.9)*wb*.9+sw[1],W_(1.3,4.1,3.1)*wb*1.1+sw[2]+(WaterRun.city?j[0]*.030*ss(.6,1.4,sec)*(1-ss(4,5,sec)):0)];me.dj=dj;ang=[cam.rot[0]+dj[0],cam.rot[1]+dj[1],cam.rot[2]+dj[2]];
      ff=cam.f;me.pose={pos:C,ang,f:ff,k:kk,sec};
      K=[mix(f0,cam.f,k0),mix(mix(v.x+1168*v.s,W/2,k0),v.hr[0]+v.hr[2]/2,end),mix(mix(v.y+YH*v.s,H/2,k0),v.hr[1]+HY1*hs,end)];}
      // 글자
      let mv = false, sx = 0, sy = 0; for (const L of set) {
        const i_ = set.indexOf(L), on = v.p > L.at - (L.on ? .03 : 0) && (i_ === 0 || set[i_ - 1].u > .24); L.on = on; const was = L.u; L.u = clamp(L.u + (on ? dt * (v.hurry || 1) : -dt * 1.8) / 1.0); if (L.u !== was) mv = true;
        if (on && was < 1 && L.u >= 1) { L.age = 0; if (!v.still) thud(.55 * L.pw + .10, 1.12 - L.pw * .30); } if (!on && L.u < 1 && L.age >= 0) L.age = -1; if (L.age >= 0) { L.age += dt; if (L.age < 9) mv = true; if (L.age < .9) { const a = L.pw * Math.exp(-L.age * 5.2) * 8; sx += a * .5 * Math.sin(L.age * 66 + L.bx); sy += a * Math.sin(L.age * 78); } }
        L.up = (L.ht * 2.1 + 210) * (1 - L.u * L.u); const s = L.age >= 0 ? Math.exp(-L.age * .75) * Math.cos(L.age * 2.7) : 0; L.roll = L.u < 1 ? L.tl * (1 - L.u) + L.rest * L.u * .4 : L.rest * (1 - s * .9); L.sink = (L.age >= 0 ? -L.ht * (DEEP + .045 * s * Math.min(1, L.age * 9)) : 0); L.vel = L.u < 1 && L.u > 0 ? L.u : 0; }
      if (kk > .002) { const hd = Math.hypot(W, H) / 2, r_ = hd / ff, th = Math.min(1.20, mix(Math.atan(r_), 2 * Math.atan(r_ / 2), kk)); K = [hd / Math.tan(th), W / 2, H / 2]; }
      me.moving = mv; me.shake[0] = me.shake[1] = 0; const Rm = rot([ang[0] + sx * .00040, ang[1] + sy * .00048, ang[2]]), yaw = ang[0], north = !(WaterRun.city && !cm) && (Math.cos(yaw) > -.30 || (ang[1] < -.30 || C[2] > 40)), south = Math.cos(yaw) < .92 && u_ > .06, A = set[3];
      me.cam = { f: K[0], hz: K[2] + K[0] * Math.tan(ang[1]), px: K[1], k: K[0] / f0, hz0: v.y + YH * v.s, px0: v.x + 1168 * v.s };
      const town_ = !cm && WaterRun.city && me.city; if (town_) { const on = sec < 5.34; if (on) { const r2d = 180 / Math.PI; me.city.draw({ sec, rate: me.rate || 0, now, tall: W < H * .8, wide: W < H * .8 ? .664 : .590, add: me.dj.map(x => x * r2d), lift: v.lift || 0, pit: v.pit || 0, fade: 1 - ss(5.18, 5.33, sec), veil: 1 - ss(2.5, 4.95, sec), far: v.far ?? 1, shake: [sx, sy] }); } me.city.show(on); cv.style.opacity = ss(1.7, 2.15, sec).toFixed(3); if (sec < 1.7) { me.last = 0; return; } } else if (cv.style.opacity) cv.style.opacity = '';
      if (set.some(L => L.age >= 0) || SX?.live) { flow(dt); if (SX) SX.live = set.some(L => L.u > 0); }
      const back = C[2] - FP.zb, fv = K[0] / hs / (1 + Math.max(0, back) / 1500) * mix(1, 1, end), GLO = new Float32Array(24), AG = new Float32Array(6), PWR = new Float32Array(6), IM = new Float32Array(24); set.forEach((L, i) => { GLO.set([L.X, L.Z, L.ht, L.u >= 1 ? .85 : L.u * L.u * .5], i * 4); AG[i] = L.age; PWR[i] = L.pw; IM.set(foot(L), i * 4); });
      const com = { C, K, Rm, S: [W, H], t, SA: [-9e3, -9e3, 0, 0], q: 0, V: [K[1] - 1168 * K[0] / F, K[2] - YH * K[0] / F, K[0] / F], free: 1, fr: 1, riv: 1, tn: 1, ...T, AU: M.AU, AV: M.AV, WP: M.WP, dm: 0, md: ss(.05, .13, u_), WA: new Float32Array(24), SKP: v.sky || [F * v.s, 520], fv, SB: SX?.SB || [0, 0, 1, 1], son: SX?.live ? 1 : 0, GL: GLO, AG, PWR, IM };
      com.scan = cm ? 0 : WaterRun.scan(sec); com.touch = small ? [0, 0, 0] : [(j[0] + 1) * W / 2, (j[1] + 1) * H / 2, .8];
      if (cm) com.md = 1; me.so = com.so = cm ? 1 : ss(.05, .085, u_); com.pf = 0; const pfw = window.PULL_PF ?? (cm ? 1 : ss(4.15, 4.95, sec)); com.pb = 1 - ss(.86, .965, u_); const flip = u => ({ ...u, pf: pfw, md: 1, cut: 1, C: [u.C[0], u.C[1], -1175 - u.C[2]], Rm: u.Rm.map((x, i) => i > 5 ? -x : x) }), spot = [-9e3, 0, -9e3, 0], full = back < 3 && !cm;
      const tp = ang[1] + Math.atan(K[2] / K[0]) + Math.abs(ang[2]) + .02, far_ = tp < -.03 ? C[1] / Math.tan(-tp) * 1.6 + 60 : 1e9, upto = z => { let a = 0, b = M.boxN; while (a < b) { const m = a + b >> 1; if (M.zs[m] <= z) a = m + 1; else b = m; } return a; }, many = (u, refl) => upto(Math.min(u.C[2] + far_, refl ? 1000 : 1e9)); /* 화면 맨 위가 땅에 닿는 거리까지만 */
      const span = u_ > .09 && Math.sin(yaw) > -.2 && C[2] > -620, lines = u => { if (!span) return; gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(M.bl); G.pt.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.blN); gl.bindVertexArray(M.wire); G.wire.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.wireN); };
      const world = (u, refl) => { gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); for (const e of [north && u, south && flip(u)]) { if (!e) continue; gl.bindVertexArray(M.box); G.box.use(e); gl.drawArraysInstanced(gl.TRIANGLES, 0, refl ? 12 : 18, many(e, refl)); if (!refl) { gl.bindVertexArray(empty); G.land.use(e); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
        if (span) { gl.bindVertexArray(M.span); G.span.use(u); gl.drawElements(gl.TRIANGLES, M.spanN, gl.UNSIGNED_INT, 0); }
        if (Math.cos(yaw) > .42) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (u_ > .02) { gl.bindVertexArray(M.rel2); G.rel.use({ ...u, bk: 1 }); gl.drawElements(gl.TRIANGLES, M.rel2N, gl.UNSIGNED_INT, 0); } gl.bindVertexArray(u_ > .02 ? M.rel : M.rel0); G.rel.use({ ...u, bk: 0 }); gl.drawElements(gl.TRIANGLES, u_ > .02 ? M.relN : M.rel0N, gl.UNSIGNED_INT, 0); gl.bindVertexArray(empty); G.card.use(u); for (const c of M.tc) { G.card.set(c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND); } };
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
      me.odd = (me.odd || 0) + 1; if (!full && u_ > .08 && C[1] < 1100 && (v.still || cm || me.odd % me.tier[4] === 0 || !rt || me.last !== 1)) { me.last = 1; const k = me.tier[3], a = Math.round(w * k), b = Math.round(h * k); mirror(a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.viewport(0, 0, a, b); gl.clearColor(.085, .100, .200, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: -1, dp: a / W, sy: b, gn: 1.3, hd: hf ? 9 : 2.2 }; if (Math.cos(yaw) < .55) { gl.depthMask(false); gl.bindVertexArray(empty); G.back.use({ ...u, so: 1, pf: pfw }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); } world(u, true); glyphs(u, spot, true); if (north) lights(u, true); if (south) lights(flip(u), true); lines(u); gl.activeTexture(gl.TEXTURE0 + T.RT); gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.generateMipmap(gl.TEXTURE_2D);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); for (const [i, d] of [[0, 2.4], [1, 4], [0, 2], [1, 6]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, rs[i].f); gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1 - i].t); G.bb.use({ X: d === 2.4 ? T.RT : T.RS, d: [0, d / b] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1].t); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: 1, dp: me.dp, sy: h, gn: 1, hd: 1.2 };
      if (full) { gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); G.port.use({ ...u, full: 1, pa: 1 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); bloom(w, h, .9 * (1 - end)); gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true); me.last = 0; return; }
      world(u, false); gl.disable(gl.BLEND);
      if (u_ > .08) { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.bindVertexArray(empty); G.water.use({ ...u, shore: -174 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (u_ > .02) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); if (u_ < .12) { gl.bindVertexArray(M.rel0); G.rel.use({ ...u, bk: 0, md: 0 }); gl.drawElements(gl.TRIANGLES, M.rel0N, gl.UNSIGNED_INT, 0); } if (com.so > 0) { gl.bindVertexArray(empty); const s = Math.cos(yaw) > 0 ? G.sky : G.back; s.use({ ...u, pf: pfw }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      gl.enable(gl.DEPTH_TEST); gl.depthMask(false); if (north) { soft(u); lights(u, false); } if (south) { const e = flip(u); if (pfw < .99) soft(e); lights(e, false); } lines(u);
      if (com.scan > .001 && !cm) survey.draw(north && u, south && flip(u), u);
      if (set.some(L => L.u > 0)) { glyphs(u, spot, false);
        if (A.u >= 1) { const pa = ss(430, 170, back); if (pa > 0) { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(empty); G.port.use({ ...u, full: 0, pa, L: [A.X, 0, A.Z, A.ht], R: [A.yaw, A.roll, 0], up: A.sink }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(false); } }
        gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(M.spl); gl.bindBuffer(gl.ARRAY_BUFFER, M.splB); const ord = set.map((L, i) => i).filter(i => set[i].age >= 0 && set[i].age < 8).sort((a, b) => set[a].Z - set[b].Z);
        for (const kind of [1, 0, 2]) { G.spl.use({ ...u, kind }); const n = M.splN * [.44, .12, 1][kind] | 0; for (const i of ord) { if (kind !== 1 && set[i].age > 5.4) continue; gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, i * M.splN * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } } }
      bloom(w, h, Math.max(.9 * ss(.04, .2, u_) * (1 - end), .002));
      if(!cm&&!v.still&&!(WaterRun.city&&sec<5.4)){
        const drop=ss(.05,.7,sec)*(1-ss(3.9,4.9,sec));
        const strength=.40*drop,go=Math.min(1,Math.abs(me.rate||0));
        if(strength*go>.02){
          const prevCam=FP(clamp(sec-.017*(me.rate||0),0,WaterRun.length),wide);
          gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
          gl.activeTexture(gl.TEXTURE0+T.BL);gl.bindTexture(gl.TEXTURE_2D,bl.l[0].t);
          gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
          gl.bindVertexArray(empty);
          G.trail.use({X:T.BL,nowR:Rm,oldR:rot(prevCam.rot),eye:C,dEye:C.map((f,k)=>f-prevCam.pos[k]),viewport:[W,H],focal:K[0],prevF:prevCam.f,strength:strength*go,drop});
          gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        }
      }
      if (kk > .002) { gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.activeTexture(gl.TEXTURE0 + T.BL); gl.bindTexture(gl.TEXTURE_2D, bl.l[0].t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); gl.bindVertexArray(empty); G.lens.use({ X: T.BL, S: [W, H], fs: K[0], ff, k: kk, ca: .0065 * kk * (.45 + .55 * Math.min(1, Math.abs(me.rate || 0))) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    /* v: { x, y, s 서울 그림이 놓인 자리와 배율 · p 글자가 떨어지는 진행 · q 뒤로 물러나는 진행(0 서울 위, 1 창문 앞) · hr 창밖 그림이 놓일 자리 · mx 마우스
           sa [별 밝기, 노을기] · path(q) 별의 화면 자리(높이는 수평선에서) · tail, tl 꼬리 길이와 진하기 } */
    /* 화질 조절(81차). 전에는 한 번 느려지면 해상도를 반까지 내리고 되돌리지 않았다.
       지금은 1 길바닥 반사 · 강 반사의 갱신 → 2 번짐 표본 → 3~ 해상도 순서로 줄이고, 넉넉해지면 한 단계씩 되돌린다. 되돌렸다가 곧 다시 느려지면 다음에는 더 오래 기다린다.
       한두 장 끊긴 것(0.25초 넘는 것)은 세지 않는다. 낮춰도 빨라지지 않으면 기기가 초당 30장으로 묶인 것으로 보고 화질을 되돌린다
       [해상도, 길바닥에 비칠 것 2 전부 · 1 차와 불빛 · 0 없음, 번짐 표본, 강 반사 크기, 강 반사를 몇 장마다] */
    const TIER = small ? [[1, 2, 11, .36, 2], [1, 1, 7, .32, 3], [1, 0, 5, .28, 3], [.86, 0, 5, .26, 3], [.74, 0, 5, .26, 3], [.62, 0, 5, .24, 4]] : [[1, 2, 11, .48, 2], [1, 1, 8, .42, 2], [1, 0, 6, .36, 3], [.88, 0, 5, .34, 3], [.76, 0, 5, .32, 3], [.64, 0, 5, .30, 3]];
    const AIM = small ? 34.5 : 20.5, pc = { lv: 0, g: [], rest: 0, ok: 0, wait: 2500, up: -1e9, was: 0, same: 0, cap: 0 }; me.pace = pc; me.tier = TIER[0];
    me.level = n => { pc.lv = clamp(n, 0, TIER.length - 1); const T_ = me.tier = TIER[pc.lv]; if (me.q !== T_[0]) { me.q = T_[0]; size(me.W, me.H); if (me.city) { me.city.q = me.q; me.city.size(me.W, me.H, me.dp0 || 1); } } if (me.city) me.city.tune = T_; pc.g = []; pc.rest = 8; };
    function pace(gap, now) {
      if (me.city && me.city.tune !== me.tier) me.city.tune = me.tier; if (me.idle || gap < 4 || document.hidden) { pc.hit = 0; return; } if (gap > 250) { pc.rest = 4; pc.hit = (pc.hit || 0) + 1; if (pc.hit > 7 && pc.lv < TIER.length - 1) { pc.hit = 0; if (now - pc.up < 12000) pc.wait = Math.min(40000, pc.wait * 2.4); me.level(TIER.length - 1); } return; } pc.hit = 0; /* 한 번 끊긴 것은 세지 않고, 여덟 장이 내리 0.25초를 넘으면 바로 맨 아래 단계로 */ if (pc.rest > 0) { pc.rest--; return; }
      pc.g.push(gap); if (pc.g.length < 20) return; const a = pc.g.sort((x, y) => x - y), m = a[10], sum = a.reduce((x, y) => x + y, 0), lim = Math.max(AIM, pc.cap * 1.06), tight = a[17] - a[2] < 3; pc.g = []; pc.ms = m;
      if (m > lim * 1.04) { pc.ok = 0;
        if (pc.was && m > pc.was * .93) { pc.same++; if (pc.lv >= 4 && pc.same >= 3 && Math.abs(m - 33.4) < 2.5) { pc.cap = m; pc.same = 0; pc.was = 0; me.level(0); return; } } else pc.same = 0;
        if (pc.lv < TIER.length - 1) { if (now - pc.up < 4500) pc.wait = Math.min(40000, pc.wait * 2.4); pc.was = m; me.level(pc.lv + (m > lim * 1.9 ? 2 : 1)); } }
      else if (pc.lv && (m < lim * .82 || tight)) { pc.ok += sum; if (pc.ok > pc.wait) { pc.ok = 0; pc.was = 0; pc.up = now; me.level(pc.lv - 1); } } else pc.ok = 0;
    }
    function paint(now, v) {
      if (!me.ready || me.dead || !set) return; const gap = prev ? now - prev : 16, dt = clamp(gap / 1000, 0, .05); prev = now; if (!window.PULL_FIX) pace(gap, now);
      if (!calm) return voyage(now, v, dt);
      const { W, H } = me, t = now / 1000 % 4000, q = v.q, f0 = F * v.s, f1 = F1 * v.hr[2] / IW, e = ss(.02, 1, q), f = f0 * Math.pow(f1 / f0, e), hz = mix(v.y + YH * v.s, v.hr[1] + HY1 / IH * v.hr[3], ss(.04, .96, q)), px = mix(v.x + 1168 * v.s, v.hr[0] + v.hr[2] * .5, ss(.10, .98, q));
      const u_ = v.fl || 0, cm = v.cam || window.PULL_CAM, air_ = !!cm || u_ > 0, wide = Math.max(W, H * 1.02); let C, K, ang = [0, 0, 0];
      if (cm) { C = cm.C; K = [cm.f * wide, W / 2, H / 2]; ang = cm.a; }
      else { C = [PXX(q), PY(q), PZ(q)]; K = [f, px, hz]; }
      const FR = air_ && (u_ > .02 || !!cm), Rm = air_ ? rot([ang[0] + me.jolt[0], ang[1] + me.jolt[1], ang[2]]) : I3, sp = v.path(q), SA = [sp[0], hz + sp[1], v.sa[0], v.sa[1]], w = cv.width, h = cv.height, com = { C, K, Rm, S: [W, H], t, SA, q, V: [px - 1168 * f / F, hz - YH * f / F, f / F], free: air_ ? 1 : 0, fr: FR ? 1 : 0, ...T, AU: M.AU, AV: M.AV, WP: M.WP };
      me.cam = { f: K[0], hz: K[2] + K[0] * Math.tan(ang[1]), px: K[1], k: K[0] / f0, hz0: v.y + YH * v.s, px0: v.x + 1168 * v.s };
      // 글자: 스크롤이 문턱을 넘을 때마다 하나씩 떨어지고, 올리면 다시 하늘로 올라간다
      let mv = false, sx = 0, sy = 0; const top = -com.V[1] / com.V[2];
      // 카메라가 낮아질수록 앞 건물이 글자 밑동을 가린다. 끝까지 읽히도록 그만큼 올려 세운다. 세로 화면은 두 줄이라 윗줄을 더 올린다
      const fr = set[3], up1 = ss(.22, .92, q), lift = fr.ht * (.18 + .18 * up1), rise = L => !tall ? L.ht * (L.k === 'H' ? .20 + .22 * up1 : L.k === 'J' ? .06 + .26 * up1 : .27 * up1) : set.indexOf(L) > 2 ? lift : Math.max(L.k === 'H' ? L.ht * .14 : 0, C[1] - (L.Z - C[2]) / (fr.Z - C[2]) * (C[1] - lift - fr.ht * mesh.A.h * 1.10));
      for (const L of set) {
        const on = v.p > L.at - (L.on ? .02 : 0); if (on !== L.on) L.on = on; const was = L.u; L.u = calm ? (on ? 1 : 0) : clamp(L.u + (on ? dt * (1 + q * 7) : -dt * 1.5) / FALL); if (L.u !== was) mv = true;
        if (on && was < 1 && L.u >= 1) { L.age = 0; if (!v.still) thud(.55 * L.pw + .12, 1.18 - L.ht / 1900); } if (!on && L.u < 1 && L.age >= 0) L.age = -1; if (L.age >= 0) { L.age += dt; if (L.age < 5.4) mv = true; if (L.age < .9 && q < .1) { const a = L.pw * Math.exp(-L.age * 5.2) * Math.min(15, H * .013); sx += a * .55 * Math.sin(L.age * 71 + L.bx); sy += a * Math.sin(L.age * 83); } }
        const sky = CAM - (top - YH) * L.Z / F + L.ht * .15; L.up = sky * (1 - L.u * L.u); const s = L.age >= 0 ? Math.exp(-L.age * 7) * Math.cos(L.age * 26) : 0; L.roll = L.u < 1 ? L.tl * (1 - L.u) + L.rest * L.u * .4 : L.rest - s * L.rest * 1.8; L.sink = (L.age >= 0 ? -L.ht * .012 * (1 - Math.exp(-L.age * 9)) : 0) + rise(L) * L.u; L.vel = L.u < 1 && L.u > 0 ? L.u : 0;
      }
      if (FR) { me.jolt[0] = sx * .00042; me.jolt[1] = sy * .00050; sx = sy = 0; } else me.jolt[0] = me.jolt[1] = 0;
      me.shake[0] = sx; me.shake[1] = sy; me.moving = mv;
      const ages = set.map(L => L.age), last = Math.min(...ages), aim = air_ && !calm ? (cm ? (cm.dm ?? 0) : ss(.30, .66, u_)) * (last < 0 ? 1 : 1 - ss(2.2, 4.4, last)) : 0; me.dm = v.still || cm ? aim : mix(me.dm || 0, aim, 1 - Math.exp(-dt * 6)); if (Math.abs(me.dm - aim) > .004) mv = me.moving = true;
      com.dm = me.dm; com.md = cm ? (cm.md ?? 1) : ss(.30, .42, u_); com.WA = new Float32Array(24); set.forEach((L, i) => { const a = L.age, r = a < 0 || a > 6 ? 0 : 60 + 640 * a + 60 * a * a; com.WA.set([L.X, L.Z, r, r ? Math.min(1, L.pw * 1.5) * Math.exp(-a * .62) * (1 - ss(4, 6, a)) : 0], i * 4); });
      com.SKP = v.sky || [F * v.s, 520]; me.so = com.so = cm ? 1 : u_ > 0 ? ss(.22, .27, u_) * (1 - ss(.30, .56, q)) : 0;
      const dn = Math.atan2(H - K[2], K[0]) - ang[1] + Math.abs(ang[2]) * .3, low = dn > .02 ? C[2] + C[1] / Math.tan(Math.min(dn, 1.5)) * (dn > 1.5 ? 0 : 1) : 1e5, wet = low < -170, spot = [1168 + 620 * Math.sin(t * .29), 1010 + 150 * Math.sin(t * .41 + 1), 1168 + 520 * Math.sin(t * .24 + 2.6), 1130 + 190 * Math.sin(t * .33 + 4)];
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
      if (wet) {
        
        const k = small ? .42 : .5, a = Math.round(w * k), b = Math.round(h * k); mirror(a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.viewport(0, 0, a, b); gl.clearColor(.105, .095, .185, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: -1, dp: a / W, sy: b, gn: 1.3, hd: hf ? 9 : 2.2 }; solid(u, true); glyphs(u, spot, true); lights(u, true); gl.activeTexture(gl.TEXTURE0 + T.RT); gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.generateMipmap(gl.TEXTURE_2D);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); for (const [i, d] of [[0, 2.4], [1, 8], [0, 3], [1, 11]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, rs[i].f); gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1 - i].t); G.bb.use({ X: d === 2.4 ? T.RT : T.RS, d: [0, d / b] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1].t);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: 1, dp: me.dp, sy: h, gn: 1, hd: 1.2 }; const under = () => { if (!FR) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); if (q < .6) { gl.bindVertexArray(M.rel0); G.rel.use({ ...u, bk: 0, md: 0 }); gl.drawElements(gl.TRIANGLES, M.rel0N, gl.UNSIGNED_INT, 0); } if (com.so > 0) { gl.bindVertexArray(empty); G.sky.use(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
      solid(u, false);
      if (wet) { gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(empty); G.water.use({ ...u, shore: -174 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      // 부딪힌 자리에서 퍼지는 정전과 하늘을 훑는 탐조등(카메라가 아직 서 있을 때만)
      under(); const still = FR ? 1 - ss(.30, .55, q) : 1 - ss(0, .10, q), go = calm ? 0 : ss(-.10, .04, v.p) * still, seen = set.some(L => L.u > 0); let imp, pos;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      if (still > 0 && (seen || go > .01)) { imp = new Float32Array(24); pos = new Float32Array(24); set.forEach((L, i) => { imp.set([L.bx, L.by, L.age < 0 ? -1 : L.age, L.pw * still], i * 4); pos.set([L.X, 0, L.Z, L.ht * Math.max(.42, mesh[L.k].w) * .92], i * 4); });
        const bm = new Float32Array(16); [[330, 1330, .30 * Math.sin(t * .23) + .10], [1010, 1210, .34 * Math.sin(t * .19 + 1.7)], [1560, 1330, .32 * Math.sin(t * .21 + 3.9) - .08], [2100, 1260, .28 * Math.sin(t * .26 + 5.1) - .16]].forEach((b, i) => bm.set([b[0], b[1], b[2], rows[Math.round(b[1]) - DY]], i * 4));
        gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); if (!FR) { G.sweep.use({ ...u, go, I: imp, B: bm }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
      const fog = (side) => { if (!(seen && still > 0)) return; for (const [i, L] of set.entries()) if (L.age >= 0 && L.age < 5.2) { FR ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(M.puff); gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, i * NP * 16);
        G.puff.use({ ...u, I6: imp, L6: pos, side }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NP); if (!side && L.age < 2.2) { G.bit.use({ ...u, I6: imp, L6: pos }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NB); } } };
      fog(1); if (seen) glyphs(u, spot, false); fog(0);
      gl.enable(gl.DEPTH_TEST); soft(u); lights(u, false);
      if (SA[2] > .003) { gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const tr = new Float32Array(96); for (let i = 0; i < 24; i++) { const a = v.path(q - i / 23 * v.tail); tr[i * 4] = a[0]; tr[i * 4 + 1] = hz + a[1]; } gl.bindVertexArray(M.dust); G.dust.use({ ...u, tr, len: v.tl }); gl.drawArrays(gl.POINTS, 0, M.dustN); gl.bindVertexArray(empty); G.head.use(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      { const g = Math.max(ss(.02, .22, q), .9 * ss(.10, .4, u_), cm ? .9 : 0, seen ? .42 * clamp(set.reduce((m, L) => Math.max(m, L.u), 0) * 1.5) : 0); if (g > .01) bloom(w, h, g); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    let bl = null; function bloom(w, h, g) {
      if (!bl || bl.w !== w || bl.h !== h) { if (bl) bl.l.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); else { T.BL = unit++; T.B1 = unit++; T.B2 = unit++; } bl = { w, h, l: [] }; const mk = (a, b, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + T.BL); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); par(gl.LINEAR, gl.CLAMP_TO_EDGE); const q = { t, w: a, h: b, f: null }; if (f) { q.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } bl.l.push(q); return q; }; mk(w, h); for (const k of [4, 12, 34]) { const a = Math.max(2, Math.round(w / k)), b = Math.max(2, Math.round(h / k)); mk(a, b, 1); mk(a, b, 1); } }
      const L = bl.l, at = (u, q) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, q.t); return u; }; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); gl.bindFramebuffer(gl.FRAMEBUFFER, null); at(T.BL, L[0]); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      let src = L[0]; for (let i = 0; i < 3; i++) { const A = L[1 + i * 2], B = L[2 + i * 2]; gl.viewport(0, 0, A.w, A.h); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); G.bd.use({ X: at(T.BL, src), d: [.5 / A.w, .5 / A.h], th: i ? 0 : .58 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); for (const [a, b, x, y] of [[A, B, 1.25 / A.w, 0], [B, A, 0, 1.25 / A.h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); G.bb.use({ X: at(T.BL, a), d: [x, y] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } src = A; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); G.bc.use({ X: at(T.BL, L[1]), Y: at(T.B1, L[3]), Z: at(T.B2, L[5]), g }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const tiles = u => [[0, 1], [300, -1], [-300, -1]].filter(o => !o[0] || u.C[2] < -930);
    function solid(u, refl) { // 불투명한 것: 도심 상자 → 동네 → 땅 → 서울 그림
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); const low = u.free ? 0 : u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]);
      if (low < 1240 || refl || u.C[2] < -36) { gl.bindVertexArray(M.box); G.box.use({ ...u, AU: M.AU, AV: M.AV, WP: M.WP }); gl.drawArraysInstanced(gl.TRIANGLES, 0, refl ? 12 : 18, M.boxN); }
      if (!refl) { gl.bindVertexArray(empty); G.land.use(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const st = u.q < .02 && !u.fr; if (!st) { gl.bindVertexArray(M.rel2); G.rel.use({ ...u, bk: 1 }); gl.drawElements(gl.TRIANGLES, M.rel2N, gl.UNSIGNED_INT, 0); } gl.bindVertexArray(st ? M.rel0 : M.rel); G.rel.use({ ...u, bk: 0 }); gl.drawElements(gl.TRIANGLES, st ? M.rel0N : M.relN, gl.UNSIGNED_INT, 0); gl.bindVertexArray(empty); G.card.use(u); for (const c of M.tc) { G.card.set(c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND);
    }
    function soft(u) { gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const low = u.free ? 0 : u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]); if (low < 1240) { gl.bindVertexArray(M.tr); G.tr.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.trN); } }
    function lights(u, refl) { gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const low = u.free ? 0 : u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]); if (low < 1240 || refl || u.C[2] < -36) { gl.bindVertexArray(M.lp); G.pt.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.lpN); } if (!refl && u.C[2] < -896 && !u.riv) { gl.bindVertexArray(M.lamp); G.lamp.use(u); for (const O of tiles(u)) { G.lamp.set({ O }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.lampN); } } }
    function glyphs(u, spot, refl) {
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.glyph.use({ ...u, Q: spot });
      for (const L of set) { const m = mesh[L.k]; if (L.u <= 0) continue; gl.bindVertexArray(m.a); const haze = u.tn ? .05 : clamp((L.Z - u.C[2] - 900) / 13000, .04, .30), base = { gi: m.gi, L: [L.X, 0, L.Z, L.ht], R: [L.yaw * (1 + .5 * (1 - L.u)), L.roll, (1 - L.u) * -.10], ht: L.ht * m.h, wl: u.tn ? DEEP / m.h : 0, haze, hit: L.age >= 0 ? Math.exp(-L.age * 3.2) : 0, up: L.up + L.sink };
        if (L.vel > .12 && !refl) { gl.depthMask(false); for (let k = 5; k > 0; k--) { G.glyph.set({ ...base, lift: L.ht * .075 * k * L.vel, ga: .085 * L.vel }); gl.drawArrays(gl.TRIANGLES, 0, m.n); } } gl.depthMask(true); G.glyph.set({ ...base, lift: 0, ga: 1 }); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
      gl.depthMask(false); if (refl) return; // 높은 것에 다는 붉은 표시등
      gl.bindVertexArray(empty); gl.blendFunc(gl.ONE, gl.ONE); set.forEach((L, i) => { const m = mesh[L.k]; if (L.u <= 0 || L.k === ',') return; const beat = Math.pow(.5 + .5 * Math.sin(u.t * 2.5 + i * 1.3), 5) * .9 + .12; for (const e of [-1, 1]) { const px = e * m.w * .5 * L.ht * (L.k === 'A' ? .16 : L.k === 'H' ? .10 : .93), x = px * Math.cos(L.yaw) - Math.sin(L.roll) * L.ht * m.h, y = L.ht * m.h * 1.004 + L.up + L.sink + Math.sin(L.roll) * px; G.red.use({ ...u, W: u.tn ? [L.X - x, y, L.Z + L.ht * .1] : [L.X + x, y, L.Z - L.ht * .1], z: u.tn ? Math.max(5, 4.5 * u.K[0] / Math.max(60, u.C[2] - L.Z)) : Math.max(7, 17 * u.V[2] * L.Z / (L.Z - u.C[2])), k: beat }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    me.step = d => { for (const L of set) if (L.age >= 0) L.age += d; flow(d); if (SX) SX.live = 1; }; me.jump = (u, age) => { for (const L of set) { L.u = u; L.age = age; L.on = u > 0; } }; me.set = () => set; return me;
  }
  return { create, KEY };
})();
