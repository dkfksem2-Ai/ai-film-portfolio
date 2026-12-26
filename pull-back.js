window.PullBack = (() => {
  'use strict';
  const IW = 2336, IH = 1752, YH = 987, F = 2022, CAM = 448, DY = 760, F1 = 2108, HY1 = 823, OFF = -880, UP = 60, KM = 1.2295, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // [글자, 가운데 x, 바닥 y, 기준 높이, 돌아선 각도, 떨어질 때 기울기, 착지 뒤 기울기, 문턱] · 자리는 서울 그림의 폭을 1900으로 본 값. 넓은 화면에서는 창 두 짝에 '혼자,'와 'AI로'가 하나씩 들어오는 자리
  const WIDE = [['H', 412, 772, 326, 9, -7, -1.1, .06], ['J', 706, 768, 326, -8, 6, .8, .17], [',', 878, 796, 400, -9, 18, -3, .25], ['A', 1172, 794, 348, 10, 6, 1.0, .36], ['I', 1366, 797, 348, -6, -9, -1.4, .46], ['R', 1570, 800, 348, -11, 7, .7, .55]];
  const TALL = [['H', 820, 604, 196, 9, -7, -1.1, .06], ['J', 1010, 602, 196, -8, 6, .8, .17], [',', 1124, 614, 200, 14, 18, -3, .25], ['A', 822, 800, 214, 12, 6, 1.0, .36], ['I', 942, 804, 214, -7, -9, -1.4, .46], ['R', 1068, 808, 214, -11, 7, .7, .55]];
  const SUN = [.5012, .3010];
  const H3 = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;';
  const PJ = `uniform vec3 C,K;uniform vec2 S;uniform float mir;vec4 pj(vec3 w){w.y*=mir;vec3 d=w-C;return vec4((K.y*d.z+K.x*d.x)/S.x*2.-d.z,d.z-(K.z*d.z-K.x*d.y)/S.y*2.,d.z-1.2,d.z);}`;
  const NO = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h1(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.4+3.)*.15+n2(p*9.3+5.)*.08;}`;
  // 화면 자리, 먼 공기, 노을기(SA.w). 수평선 가까이부터 물든다
  const PX = `uniform vec4 SA;uniform float dp,sy;vec2 pxl(){return vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp;}
vec3 dusk(vec3 c,vec2 px){float hy=(px.y-SA.y)/S.y,hx=(px.x-SA.x)/S.x,k=smoothstep(.10,-.02,hy);vec3 w=vec3(1.,.58,.30)*exp(-hy*hy*34.)*exp(-hx*hx*7.)*.40+vec3(.90,.42,.34)*exp(-hy*hy*7.)*exp(-hx*hx*3.)*.16;return 1.-(1.-c)*(1.-w*SA.w*mix(.62,.14,SA.w)*(.35+.65*k));}
vec3 air(vec3 c,float d){return mix(c,vec3(.150,.128,.178),1.-exp(-max(d-350.,0.)*.00017));}
vec3 air2(vec3 c,float d,float y){return mix(c,mix(vec3(.235,.150,.105),vec3(.140,.126,.180),smoothstep(0.,130.,y)),1.-exp(-max(d-250.,0.)*.00021));}`;
  const FULL = `${H3}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(c*2.-1.,.99998,1.);}`;
  // 1. 서울 그림을 거리대로 세운 입체. 색은 처음 찍은 자리에서 본 그대로 붙어 있다
  const EV = `${H3}layout(location=0)in vec4 a;uniform float bk;out vec2 u;out float zz;${PJ}void main(){u=a.xy;float z=mix(a.z,a.w,bk);zz=a.z;gl_Position=pj(vec3((a.x*${IW}.-1168.)/${F}.*z,${CAM}.-(a.y*${IH}.-${YH}.)/${F}.*z,z));}`;
  const EF = `${H3}in vec2 u;in float zz;uniform vec3 C;uniform sampler2D G;uniform vec2 S;uniform float q,mir,bk;out vec4 o;${PX}${NO}
void main(){vec2 gu=vec2(1.-abs(1.-abs(u.x)),u.y);vec4 c=bk>0.?textureLod(G,gu,4.5):texture(G,gu);if(bk>0.)c.rgb*=.86;float e=min(smoothstep(1.,.955,u.y),mix(1.,smoothstep(0.,.028,u.x)*smoothstep(1.,.972,u.x),smoothstep(.735,.775,u.y)*smoothstep(0.,.05,q)));float nr=smoothstep(1168.,1214.,u.y*1752.),go=smoothstep(.055,.15,-C.z/zz)*nr,dz=n2(u*vec2(60.,80.))*.45+n2(u*vec2(23.,31.))*.55;e*=1.-smoothstep(dz*.62,dz*.62+.38,go);if(e<.004)discard;
 c.rgb/=max(c.a,.001);if(mir>0.)c.rgb=dusk(c.rgb,pxl());o=vec4(c.rgb*c.a,c.a)*e;}`;
  const CV_ = `${H3}uniform vec4 R,U;uniform float z;out vec2 u;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2),i=R.xy+c*R.zw;u=U.xy+c*U.zw;gl_Position=pj(vec3((i.x-1168.)/${F}.*z,${CAM}.-(i.y-${YH}.)/${F}.*z,z));gl_Position.z=gl_Position.w-1.2*1.004;}`;
  const CF_ = `${H3}in vec2 u;uniform sampler2D TW;uniform vec2 S;uniform float mir;out vec4 o;${PX}void main(){vec4 c=texture(TW,u);if(c.a<.01)discard;c.rgb/=c.a;if(mir>0.)c.rgb=dusk(c.rgb,pxl());o=vec4(c.rgb*c.a,c.a);}`;
  // 2. 도심 상자: 카메라가 늘 북쪽을 보므로 남쪽 벽과 보이는 옆벽, 옥상 세 면만 그린다
  const BV = `${H3}layout(location=0)in ivec4 a;layout(location=1)in uvec4 b;out vec3 w;out vec2 uv;out float hh;flat out ivec4 id;flat out vec3 sz;flat out vec3 nn;${PJ}
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));const float CW[8]=float[8](13.,14.,16.,14.,16.,12.,14.,12.5),CH[8]=float[8](11.2,11.6,15.,14.4,12.8,12.8,14.4,11.2),RS[8]=float[8](1.,1.,4.,4.,2.,4.,4.,1.);
void main(){int fc=gl_VertexID/6;vec2 c=Q[gl_VertexID%6];vec3 p0=vec3(float(a.x)/7.,float(a.w)/32.,float(a.y)/7.);bool mid=p0.z>1215.&&abs(p0.x)<.5776*p0.z-70.;float up=mid?smoothstep(.028,.092,-C.z/p0.z-.02*fract(float(a.x)*.37)):1.;if(up<.02){gl_Position=vec4(0.,0.,-2.,1.);return;}p0.y-=(1.-up)*(float(b.z)/100.+p0.y+1.);float yw=float(a.z)/10000.,cs=cos(yw),sn=sin(yw);vec3 d=vec3(b.xyz)/100.;int k=int(b.w),f=k&7,s=(k>>3)&7,r=(k>>6)&15;
 vec2 lc=C.xz-p0.xz;float side=lc.x*cs+lc.y*sn>0.?1.:-1.;vec3 q;float len;int st=f;
 if(fc==0){q=vec3((c.x-.5)*d.x,c.y*d.z,-d.y*.5);len=d.x;}else if(fc==1){q=vec3(side*d.x*.5,c.y*d.z,(c.x-.5)*d.y*side);len=d.y;st=s;}else{q=vec3((c.x-.5)*d.x,d.z,(c.y-.5)*d.y);len=0.;}
 w=p0+vec3(cs*q.x-sn*q.z,q.y,sn*q.x+cs*q.z);nn=fc==0?vec3(sn,0.,-cs):fc==1?vec3(cs,0.,sn)*side:vec3(0.,1.,0.);hh=q.y;sz=d;id=ivec4(st,fc,r,(k>>10)+a.x*7+a.y*3);if(fc<2){float n=max(1.,floor(d.z/CH[st]*4.+.5));uv=vec2(c.x*max(1.,floor(len/CW[st]*RS[st]+.5))/RS[st],c.y*n*.25);}else uv=c;gl_Position=pj(w);}`;
  const BF = `${H3}in vec3 w;in vec2 uv;in float hh;flat in ivec4 id;flat in vec3 sz,nn;uniform sampler2DArray FC,RF;uniform float AU[19],AV[14],WP[5];uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}float lw(float q,float p,float m){return mod(q-p+m*.5,m)-m*.5;}
float pool(float al,float ac,float h){float r=al*al+ac*ac;return pow(1.+r/(h*h),-1.5);}

void main(){float sd=float(id.w&2047);vec3 al,em=vec3(0.);float dst=distance(w,C),bk=n2(w.xz*.0065+3.),y=w.y;
 vec3 kd=normalize(vec3(-.80,.34,-.30));float key=max(dot(nn,kd),0.);
 vec3 sky=vec3(.40,.46,.70)*(.16+.60*smoothstep(-2.,46.,y))+vec3(1.,.50,.44)*key*.62*smoothstep(4.,60.,y),st=vec3(1.,.55,.24)*(.95*exp(-y/7.)+.42*exp(-y/30.))*(.30+1.5*bk);
 if(y<26.&&dst<1700.&&id.y<2){float U=w.x-WP[0]*sin(w.z*WP[1]+.8),V=w.z-WP[2]*sin(w.x*WP[3]+2.1),L=0.;for(int i=0;i<19;i++){float d=U-AU[i],a=abs(d);if(a<52.){float al=lw(V,d>0.?30.:14.,34.);L+=pool(al,length(vec2(a-14.,y-9.)),8.)*(1.+.8*exp(-pow((y-7.)/4.,2.)));}}for(int i=0;i<14;i++){float d=V-AV[i],a=abs(d);if(a<52.){float al=lw(U,d>0.?8.:26.,34.);L+=pool(al,length(vec2(a-14.,y-9.)),8.)*(1.+.8*exp(-pow((y-7.)/4.,2.)));}}if(w.z<24.&&nn.z<-.3)L+=.55*pool(lw(w.x,0.,30.),length(vec2((w.z+101.)*.16,y-9.)),10.);st+=vec3(1.,.60,.28)*L*7.5*smoothstep(1700.,1000.,dst);}
 if(id.y==2){vec2 e=min(uv,1.-uv)*sz.xy;float m=min(e.x,e.y);al=texture(RF,vec3(uv.x,1.-uv.y,float(id.z))).rgb;al*=al*1.25;float pa=smoothstep(.55,.35,m);al=mix(al*mix(.45,1.,smoothstep(.4,2.2,m)),vec3(.30),pa*.8);sky*=1.15;st*=.12;}
 else{vec4 tx=texture(FC,vec3(uv.x,-uv.y,float(id.x)));al=tx.rgb*tx.rgb;al*=mix(vec3(.80,.88,1.08),vec3(1.14,1.,.82),h1(sd*.73))*(.62+.75*h1(sd*2.3));if(id.y==1)al*=.62;
  int k=id.x;float bays=k==0?2.:k==4?2.:4.;vec2 cell=vec2(floor(uv.x*bays),floor(uv.y*4.));float fw=max(fwidth(uv.x*bays),fwidth(uv.y*4.)),h=h1(cell.x*1.7+cell.y*17.3+sd*3.1),hf=h1(cell.y*7.7+sd*5.3),hu=h1(cell.x*9.1+cell.y*3.3+sd);
  float p=k==2||k==6?mix(.08,.78,step(.62,hf)):k==3?mix(.14,.60,step(.55,hf)):k==7?.45:k==0?.34:k==1?.32:.30;p*=(.45+.7*bk)*(.45+1.05*h1(sd*4.7));
  vec3 lc=k==2||k==3||k==6?mix(vec3(.86,.94,1.),vec3(1.,.86,.62),step(.62,hf+hu*.3)):hu<.64?vec3(1.,.74,.42):hu<.90?vec3(.95,.95,.92):vec3(.62,.76,1.);
  float br=(k==2?.62:.92)*(.30+1.5*pow(h1(h*91.+cell.y),2.)),on=mix(step(1.-p,h),p,smoothstep(.55,1.5,fw)),fy=fract(uv.y*4.),in_=mix(.72+.5*fy,1.,smoothstep(.2,.7,fw));
  float gz=pow(1.-abs(dot(normalize(w-C),nn)),3.);em=tx.a*(lc*br*on*in_*(.65+1.4*dot(tx.rgb,vec3(.4)))+mix(vec3(.016,.022,.044),vec3(.42,.25,.27),gz*.55)*(.5+.6*smoothstep(0.,60.,y)));
  float cr=h1(sd*9.31),tp=sz.z-hh;if(sz.z>46.&&cr<.46){vec3 cc=cr<.16?vec3(1.,.76,.42):cr<.28?vec3(.70,.86,1.):cr<.36?vec3(.42,.72,1.):cr<.42?vec3(1.,.56,.30):vec3(.66,.52,1.);em+=cc*(smoothstep(2.6,1.6,tp)*smoothstep(.3,.8,tp)*1.7+exp(-tp/7.)*.30*tx.a+exp(-tp/5.)*.16)*(.6+.8*h1(sd*2.9));}
  if(sz.z>95.&&cr>.80){float e=min(uv.x,ceil(uv.x)-uv.x);em+=mix(vec3(.55,.80,1.),vec3(1.,.80,.50),step(.9,cr))*smoothstep(.10,.03,e)*.55*(.6+.4*sin(y*.07-t*1.3));}al=mix(al,al*.25,tx.a);
  if((k==4||k==3||k==2||k==5)&&w.y<9.5&&sz.z>11.&&id.y==0){float s=step(3.4,w.y),n=floor(uv.x*bays*1.5),g=h1(n*3.7+floor(w.y/3.2)*11.+sd);vec3 sc=g<.35?vec3(1.,.93,.78):g<.55?vec3(1.,.34,.22):g<.72?vec3(.38,.85,.62):g<.86?vec3(.45,.62,1.):vec3(1.,.72,.25);float bn=smoothstep(.12,.2,fract(w.y/3.2))*smoothstep(.52,.44,fract(w.y/3.2)),a=mix(bn*step(.42,h1(g*77.)),.2,smoothstep(.4,1.3,fw));em+=sc*mix(1.05,a*1.7,s)*(.4+.9*bk);}}
 float glow=exp(-y/13.)*.040;vec3 c=al*(sky*.62+st*1.05)+em+vec3(1.,.52,.22)*glow*(.3+1.3*bk);c=1.-exp(-c*1.55);c=air2(c,dst,y);if(mir>0.)c=dusk(c,pxl());o=vec4(c,1.);}`;
  // 3. 땅과 길: 가로등 불빛, 오가는 자동차
  const GV_ = `${H3}out vec3 w;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);w=vec3(mix(-9000.,9000.,c.x),0.,mix(-176.,14000.,c.y*c.y));w.y=w.z>1000.?-3.:0.;gl_Position=pj(w);}`;
  const GF_ = `${H3}in vec3 w;uniform float AU[19],AV[14],WP[5];uniform vec3 C;uniform vec2 S;uniform float t,mir;out vec4 o;${PX}${NO}float lw(float q,float p,float m){return mod(q-p+m*.5,m)-m*.5;}
float pool(float al,float ac,float h){float r=al*al+ac*ac;return pow(1.+r/(h*h),-1.5);}
float lit(float a,float s,float hw,vec4 ph){float fs=smoothstep(.35,1.3,fwidth(s)/12.),l=pool(lw(s,ph.x,ph.z),a-(hw-1.),6.6)+pool(lw(s,ph.y,ph.z),a+(hw-1.),6.6),m=(1./(1.+pow((a-hw+1.)/6.6,2.))+1./(1.+pow((a+hw-1.)/6.6,2.)))*13.2/ph.z;return mix(l,m,fs);}
vec3 road(float a,float s,float sd,float hw,float ns,vec4 ph){float A=abs(a),d=s,dir=a>0.?1.:-1.,fa=fwidth(a);float L=lit(a,s,hw,ph),gr=.80+.40*n2(vec2(s*.35,a*1.4))*smoothstep(700.,200.,distance(w,C))+.16*n2(vec2(s*.06,a*.3+sd));
 vec3 alb=vec3(.074,.070,.074)*gr,c=alb*(vec3(.16,.17,.26)+vec3(1.,.60,.27)*L*17.)+vec3(1.,.64,.32)*pow(L,2.5)*.34;float ln=smoothstep(.22+fa,.05,abs(A-hw+1.8))+smoothstep(.22+fa,.05,A)+.5*smoothstep(.16+fa,.04,abs(fract((A-1.)/3.6)-.5)*3.6-1.62)*step(.55,fract(s/9.));c+=(vec3(.05)+vec3(.62,.44,.24)*L)*min(ln,1.)*smoothstep(1.5,.2,fa);
 for(int i=0;i<3;i++){float L=2.6+float(i)*3.6,k=smoothstep(1.25+fa*.7,.2,abs(A-L));if(k<=0.)continue;float v=(13.+float(i)*2.5)*dir,q=(s-v*t)/26.+h1(float(i)*3.3+sd+dir)*50.,id=floor(q),f=fract(q),h=h1(id*1.31+float(i)*7.+sd);f=dir>0.?f:1.-f;float body=mix(step(.42,h)*(exp(-pow((f-.82)/.045,2.))*3.0+.6*smoothstep(.15,.8,f)*step(f,.84)),.46,smoothstep(.35,1.1,fwidth(q)));vec3 lc=ns>.5?(dir>0.?vec3(1.,.20,.09):vec3(1.,.90,.72)):mix(vec3(1.,.30,.12),vec3(1.,.88,.66),step(0.,dir));c+=lc*(body*.80+.06)*k;}
 return c*smoothstep(hw+.6,hw-.4,A);}
void main(){float u=w.x-WP[0]*sin(w.z*WP[1]+.8),v=w.z-WP[2]*sin(w.x*WP[3]+2.1),hw=WP[4]*.5,du=1e5,dv=1e5,iu=0.,iv=0.;for(int i=0;i<19;i++){float d=u-AU[i];if(abs(d)<abs(du)){du=d;iu=float(i);}}for(int i=0;i<14;i++){float d=v-AV[i];if(abs(d)<abs(dv)){dv=d;iv=float(i);}}
 float dst=distance(w,C),bk=n2(w.xz*.0065+3.),fi=smoothstep(900.,250.,dst);vec3 c=mix(vec3(.030,.034,.040),vec3(.018,.028,.020),smoothstep(.45,.62,n2(w.xz*.02+9.)))*(.7+.6*mix(.5,fb(w.xz*.35),fi))+vec3(1.,.55,.23)*(.012+.045*bk*bk);
 if(w.z>-92.){float a=abs(du),b=abs(dv);if(a<hw||b<hw){vec3 r=a<hw?road(du,v,iu*7.,hw,1.,vec4(30.,14.,34.,0.)):vec3(0.),r2=b<hw?road(dv,u,iv*13.+90.,hw,0.,vec4(8.,26.,34.,0.)):vec3(0.);c=a<hw&&b<hw?max(r,r2)*.9+.02:r+r2;}else{float L=(a<b?lit(du,v,hw,vec4(30.,14.,34.,0.)):lit(dv,u,hw,vec4(8.,26.,34.,0.)));c+=vec3(.105,.090,.080)*(.8+.5*n2(w.xz*.7))*vec3(1.,.60,.28)*L*15.;}}
 else if(w.z>-142.)c=road(w.z+117.5,w.x,55.,23.,0.,vec4(0.,15.,30.,0.));
 else{float p=smoothstep(2.6,2.,abs(w.z+160.));c=mix(vec3(.014,.026,.014)*(.6+.9*mix(.5,fb(w.xz*.5),fi)),vec3(.055,.05,.045),p)*(1.+vec3(1.,.66,.36)*16.*mix(pool(lw(w.x,40.,44.),w.z+160.,5.6),.17,smoothstep(8.,40.,fwidth(w.x))));c=mix(c,vec3(.10,.095,.10)*(.5+vec3(1.,.66,.36)*2.2*mix(pool(lw(w.x,40.,44.),w.z+160.,7.),.2,smoothstep(8.,40.,fwidth(w.x)))),smoothstep(-172.,-174.,w.z));}
 c=1.-exp(-c*1.5);c*=1.-.55*smoothstep(2600.,4600.,dst);c=air2(c,dst,95.);if(mir>0.)c=dusk(c,pxl());o=vec4(c,1.);}`;
  // 4. 불빛과 나무(도심). 자리는 2바이트 정수로 줄여 담았다
  const PV2 = `${H3}layout(location=0)in ivec4 a;uniform float t,gn;out vec2 q;out vec3 k;${PJ}void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;q=e;int ty=a.w/1000;float r=float(a.w-ty*1000)/100.;vec3 w=vec3(float(a.x)/8.,float(a.y)/32.,float(a.z)/7.);vec4 g=pj(w);float m=ty==2?2.4*pow(.5+.5*sin(t*2.1+float(a.x)),4.)+.15:1.,R=K.x*(ty==2?4.:4.6*sqrt(r))/max(g.w,.1),px=max(R,1.7*gn);
 vec3 c=ty==0?vec3(1.,.60,.26):ty==1?vec3(1.,.80,.55):vec3(1.,.12,.07);k=c*m*(w.z>1215.&&abs(w.x)<.5776*w.z-70.?smoothstep(.07,.14,-C.z/w.z):1.)*smoothstep(4.,30.,g.w)*min(1.,.30+R/6.)*exp(-g.w*.00030);g.xy+=e*px/S*2.*g.w;g.z=g.w-1.2*g.w/max(g.w-6.,1.3);gl_Position=g;}`;
  const RV2 = `${H3}layout(location=0)in ivec3 a;out vec2 q;out float dz;${PJ}void main(){vec2 e=vec2(gl_VertexID%2,gl_VertexID/2);float h=float(a.z)/100.;int r=(a.x*7+a.y*13)&7;q=vec2((float(r&3)+(r>3?1.-e.x:e.x))/4.,1.-e.y);vec4 g=pj(vec3(float(a.x)/8.+(e.x-.5)*h*.95,(e.y*1.06-.03)*h,float(a.y)/7.));dz=g.w;gl_Position=g;}`;
  const RFC = `${H3}in vec2 q;in float dz;uniform sampler2D TR;uniform vec2 S;uniform float mir;out vec4 o;${PX}void main(){vec4 c=texture(TR,q);if(c.a<.02)discard;vec3 k=c.rgb/max(c.a,.01);k=k*vec3(.95,.62,.38)+vec3(.010,.016,.026);k=air(k,dz);if(mir>0.)k=dusk(k,pxl());o=vec4(k*c.a,c.a);}`;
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
  const AV2 = `${H3}out vec3 w;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);w=vec3(mix(-9000.,9000.,c.x),0.,mix(-1000.,-175.,c.y));gl_Position=pj(w);}`;
  const AF2 = `${H3}in vec3 w;uniform sampler2D RT,RS;uniform vec3 C,K;uniform vec2 S;uniform float t,shore;out vec4 o;${PX}${NO}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+1.);return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
vec2 wv(vec2 p,float d){vec2 s=vec2(0.);float a=1.;p+=9.*vec2(fb(p*.011+3.),fb(p*.013+8.));const mat2 m=mat2(.788,.616,-.616,.788);mat2 r=mat2(1.,0.,0.,1.);float f=.115;for(int i=0;i<6;i++){float k=smoothstep(1.7,.35,f*d*.0021);if(k<=0.)break;vec2 q=r*p*vec2(1.,1.)*f;q.x*=.52;q+=vec2(.13,.41)*t*(.30+f*1.7)+float(i)*17.3;vec3 n=nd(q);s+=(n.yz*vec2(.52,1.))*r*a*k;a*=.72;f*=2.13;r=m*r;}return s;}
void main(){vec2 px=pxl();vec3 v=w-C;float d=length(v);vec3 rd=v/d;vec2 p=w.xz;
 // 바람이 스친 자리와 잔잔한 자리: 크고 느린 얼룩
 float ws1=fb(p*vec2(.0045,.0105)+vec2(t*.006,-t*.010)),calm=smoothstep(.36,.68,ws1+.12*(n2(p*vec2(.03,.055))-.5));vec2 gust=vec2(mix(.22,1.,calm));
 vec2 n=wv(p,d)*.030*gust.x;
 float ro=mix(.034,.105,smoothstep(60.,900.,d))*(.55+.45*gust.x);vec3 N=normalize(vec3(-n.x,1.,-n.y));float ct=max(dot(N,-rd),0.),F=min(.02+.98*pow(1.-ct,5.),.92);
 vec3 skp=vec3(.105,.095,.185),rc=vec3(0.);float ws=0.;vec3 R0=reflect(rd,N);
 for(int i=0;i<9;i++){float e=(float(i)-4.)/4.,j=h2(px+float(i)*7.1)-.5;vec2 nn=n+vec2(j*.0015,(e+j*.05)*ro*1.5);vec3 R=reflect(rd,normalize(vec3(-nn.x,1.,-nn.y)));float up=smoothstep(-.03,.05,R.y);R.y=max(R.y,.004);
  vec3 h=w+R*((shore-w.z)/max(R.z,.05)+260.);vec3 hd=h-vec3(C.x,-C.y,C.z);hd=vec3(h.x-C.x,h.y+0.,h.z-C.z);vec2 pr=K.yz+K.x*vec2(hd.x,hd.y+C.y)/max(hd.z,1.);pr.y=max(pr.y,K.z+1.);float g=exp(-e*e*1.4),ed=smoothstep(S.y*1.3,S.y*.8,pr.y);vec2 uv=vec2(pr.x/S.x,1.-min(pr.y,S.y*.995)/S.y);uv.x=1.-abs(1.-abs(uv.x));
  rc+=mix(vec3(.030,.035,.070),mix(skp,mix(textureLod(RT,uv,1.+1.5*abs(e)).rgb,texture(RS,uv).rgb,smoothstep(4.,70.,shore-w.z)),ed),up)*g;ws+=g;}rc/=ws;
 float crest=clamp(n.y*9.+.2,0.,1.);vec3 c=mix(vec3(.010,.016,.034)*(1.+.8*crest),rc*mix(1.45,1.12,calm),clamp(F*2.0+.12,0.,1.));
 if(SA.z>.002){vec3 sd=normalize(vec3((SA.x-K.y)/K.x,(K.z-SA.y+K.x*.12)/K.x,1.));float mm=max(dot(R0,sd),0.);c+=(vec3(1.,.80,.50)*pow(mm,900.)*2.0+vec3(1.,.62,.34)*pow(mm,120.)*.34)*SA.z;}
 c+=vec3(1.,.60,.30)*.035*exp(-(shore-w.z)/20.);c=air(c,d);c+=vec3(.50,.23,.13)*SA.w*F*exp(-pow((px.x-SA.x)/(S.x*.42),2.))*.7;c+=(h2(px+fract(t))-.5)*.010;o=vec4(c,1.);}`;
  // 7. 별똥별
  const SV = `${H3}layout(location=0)in vec4 a;uniform vec2 S;uniform vec4 SA;uniform vec4 tr[24];uniform float t,dp,len;out vec4 k;void main(){float g=fract(a.x+t*(.10+.16*a.w)),u=g*g*.92+g*.08,f=u*23.;int i=int(min(f,22.));vec2 p=mix(tr[i].xy,tr[i+1].xy,clamp(f-float(i),0.,1.)),d=normalize(tr[i].xy-tr[i+1].xy+1e-4),n=vec2(-d.y,d.x);float s=a.y*2.-1.,sp=(.0016+.030*pow(u,.85)*a.z)*S.y;
 p+=n*(s*abs(s)*sp+sin(t*1.7+a.w*40.+u*9.)*S.y*.0035*u)+vec2(sin(a.z*50.+t*.8),.6+cos(a.w*61.+t*.6))*S.y*.012*u*u;float tw=.55+.45*sin(t*(3.+9.*a.z)+a.w*90.),br=pow(1.-g,1.35)*smoothstep(0.,.03,g)*tw;
 k=vec4(mix(mix(vec3(1.,.95,.84),vec3(1.,.74,.40),smoothstep(0.,.28,u)),mix(vec3(1.,.52,.34),vec3(.62,.72,1.),step(.78,a.z)),smoothstep(.25,.9,u)),br*SA.z*len);gl_Position=vec4(p/S*vec2(2.,-2.)+vec2(-1.,1.),.99997,1.);gl_PointSize=max(1.4,(1.1+3.2*a.w*a.w*a.w+1.4*(1.-u)))*dp*max(1.,S.y/900.);}`;
  const SF = `${H3}in vec4 k;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(k.rgb*k.a*(exp(-r*4.)*1.15),0.);o.a=min(1.,max(o.r,max(o.g,o.b)));}`;
  const SHF = `${H3}uniform vec2 S;uniform vec4 SA;uniform float dp,sy,t;out vec4 o;void main(){vec2 px=vec2(gl_FragCoord.x,sy-gl_FragCoord.y)/dp,p=(px-SA.xy)/S.y;float r=length(p),b=.94+.06*sin(t*2.1);vec2 a=abs(p);if(r>.6){o=vec4(0.);return;}
 vec3 c=vec3(1.,.96,.88)*(exp(-r*r*26000.)*1.5+exp(-r*130.)*.60)+vec3(1.,.76,.44)*(exp(-r*30.)*.26+exp(-r*8.)*.075)+vec3(1.,.88,.66)*(exp(-a.y*900.-a.x*34.)+exp(-a.x*900.-a.y*42.))*.20;c*=SA.z*b*smoothstep(.6,.3,r);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  // 8. 떨어지는 글자
  const BQ = `${H3}out vec2 u;void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2);u=c;gl_Position=vec4(c*2.-1.,0.,1.);}`;
  const BD = `${H3}in vec2 u;uniform sampler2D X;uniform vec2 d;uniform float th;out vec4 o;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 e=(vec2(i%2,i/2)*2.-1.)*d;vec3 k=texture(X,u+e).rgb;float l=max(k.r,max(k.g,k.b)),g=th>0.?smoothstep(th,1.05,l)*2.2:1.,q=th>0.?1./(1.+l*l*1.5):1.;c+=k*g*q;w+=q;}o=vec4(c/w,1.);}`;
  const BB = `${H3}in vec2 u;uniform sampler2D X;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(X,u).rgb*.227;for(int i=1;i<5;i++){float k=i==1?.194:i==2?.122:i==3?.054:.016;c+=(texture(X,u+d*float(i)).rgb+texture(X,u-d*float(i)).rgb)*k;}o=vec4(c,1.);}`;
  const BC = `${H3}in vec2 u;uniform sampler2D X,Y,Z;uniform float g;out vec4 o;void main(){vec3 c=(texture(X,u).rgb*.42+texture(Y,u).rgb*.34+texture(Z,u).rgb*vec3(.44,.33,.31))*g;c=c/(1.+c*.35);o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  const PROJ = `uniform vec3 V;vec4 pi_(vec3 w){vec2 i=vec2(1168.+${F}.*w.x/w.z,${YH}.+${F}.*(${CAM}.-w.y)/w.z),s=V.xy+i*V.z;return vec4(s.x/S.x*2.-1.,1.-s.y/S.y*2.,0.,1.);}`;
  const MASK = `uniform sampler2D D;uniform float dp;uniform vec2 S;uniform vec3 V;
  vec2 im(){return (vec2(gl_FragCoord.x,S.y*dp-gl_FragCoord.y)/dp-V.xy)/V.z;}
  float near(vec2 q){float v=(q.y-${DY}.)/${IH - DY}.;return v<0.||v>1.||q.x<0.||q.x>${IW}.?0.:texture(D,vec2(q.x/${IW}.,v)).r;}`;
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
  float fb(vec2 p){return n1(p)*.52+n1(p*2.07+7.)*.27+n1(p*4.3+19.)*.14+n1(p*9.1+3.)*.07;}`;
  const GV = `${H3}layout(location=0)in vec4 p;layout(location=1)in vec4 n;uniform vec4 L;uniform vec3 R;uniform float up,lift;out vec3 N,O;out vec2 E;${PJ}
  void main(){vec3 q=vec3(p.xy/8000.*L.w,(p.z-.5)*L.w*.24);E=p.xy/8000.;vec3 m=n.xyz;m.z=-m.z;float c=cos(R.y),s=sin(R.y);q.xy=mat2(c,s,-s,c)*q.xy;m.xy=mat2(c,s,-s,c)*m.xy;c=cos(R.z);s=sin(R.z);q.yz=mat2(c,s,-s,c)*q.yz;m.yz=mat2(c,s,-s,c)*m.yz;c=cos(R.x);s=sin(R.x);q.xz=mat2(c,s,-s,c)*q.xz;m.xz=mat2(c,s,-s,c)*m.xz;N=m;O=q;gl_Position=pj(vec3(L.x,L.y,L.z)+q+vec3(0.,up+lift,0.));}`;
    const GF = `${H3}in vec3 N,O;in vec2 E;uniform float haze,ga,hit,t,ht,gi;uniform vec4 Q;uniform vec3 K;uniform sampler2D G,SF;out vec4 o;uniform float mir;uniform vec2 S;uniform vec3 V;${PX}${NO}
  vec3 env(vec3 r,float ld){float w=max(abs(r.z),.12),az=r.x/w,el=r.y/w;vec2 a=vec2(.5+az*.30,clamp(.445-el*.75,.30,.445)),b=vec2(.5+az*.42,clamp(.665-el*1.1,.62,.80));a.x=1.-abs(1.-abs(fract(a.x*.5)*2.));b.x=1.-abs(1.-abs(fract(b.x*.5)*2.));
   vec4 A=textureLod(G,a,ld+1.5),B=textureLod(G,b,ld);vec3 sk=mix(A.rgb/max(A.a,.4)*1.5,vec3(.46,.36,.52),smoothstep(.10,.55,el));return mix(B.rgb/max(B.a,.4)*1.25,sk,smoothstep(-.03,.04,el));}
  /* 유리 외벽: g 칸 좌표, sd 거리, li 켜진 비율 */
  vec3 wall(vec2 g,vec3 rf,float li,vec3 am,float wash){vec2 c=floor(g),f=fract(g),w=max(fwidth(g),vec2(.001));vec2 e0=smoothstep(vec2(.09,.20)-w*.6,vec2(.09,.20)+w*.6,f)*(1.-smoothstep(vec2(.91,.88)-w*.6,vec2(.91,.88)+w*.6,f));float far=smoothstep(.42,.95,max(w.x,w.y)),win=mix(e0.x*e0.y,.56,far);
   float h=h2(c+gi*31.),fl=h2(vec2(floor(g.y),gi*7.+3.)),bl=n2(vec2(g.x*.11,g.y*.16)+gi*9.),on=step(h,li*(.45+.75*fl)*(.55+.9*bl)),m=h2(c.yx+gi*13.+5.);
   vec3 tone=m<.62?mix(vec3(1.,.74,.44),vec3(1.,.86,.64),m*1.6):m<.90?vec3(1.,.95,.86):vec3(.78,.90,1.);vec3 lamp=tone*(.42+.95*h2(c+gi*17.+2.))*(.72+.38*f.y);vec3 avg=vec3(1.,.83,.60)*.80;float mean=li*.72*(.55+.9*bl)*(.6+.6*fl);
   vec3 L=mix(lamp*on,avg*mean,far);vec3 frame=vec3(.60,.57,.58)*am;return mix(frame,rf*(1.-.35*on)+L*1.05,win)+wash*vec3(1.,.90,.74)*(.30+.55*win);}
  void main(){vec2 q=(pxl()-V.xy)/V.z;float a=ga;vec3 n=normalize(N);float y=clamp(O.y/ht,0.,1.),front=smoothstep(.30,.55,-n.z);
   vec3 vd=normalize(vec3((pxl().x-K.y)/K.x,(K.z-pxl().y)/K.x,1.));float d=texture(SF,vec2((gi+clamp((E.x+.6)/1.2,.004,.996))/6.,(E.y+.1)/1.2)).r*.16;
   // 하늘빛과 발밑 도심이 되비친 빛(GI), 골과 밑동의 그늘(AO)
   float ao=mix(.38,1.,smoothstep(-.02,.20,y))*mix(.80,1.,smoothstep(0.,.05,d));vec3 bounce=vec3(1.,.60,.33)*(.62*exp(-y*4.6)+.07),am=(vec3(.40,.36,.50)*(.55+.45*clamp(n.y*.5+.5,0.,1.))+vec3(.95,.72,.66)*.34*clamp(dot(n,normalize(vec3(-.45,.18,-.85))),0.,1.))*ao+bounce;vec3 c;
   if(front>.5){vec2 pn=floor(E*vec2(16.,11.5)),jt=(vec2(h2(pn+gi*3.),h2(pn+gi*5.+7.))-.5)*vec2(.030,.022);vec3 nn=normalize(n+vec3(jt+(vec2(n2(E*9.),n2(E*9.+4.))-.5)*.05,0.)),r=reflect(vd,nn);float fr=.30+.70*pow(1.-clamp(-dot(vd,nn),0.,1.),5.);
     vec3 rf=env(r,2.0)*(.30+fr*.75)*vec3(.82,.95,1.10)+am*.05;float wash=exp(-max(d-.014,0.)/.016)*.42;
     c=wall(E*vec2(38.,58.),rf,.80,am*.72,wash);
     // 스물네 층마다 두꺼운 기계층, 세로로 선 기둥
     vec2 mg=E*vec2(9.5,7.25);vec2 mw=max(fwidth(mg),vec2(.001)),me=abs(fract(mg)-.5);float rib=max(smoothstep(.5-.030-mw.x,.5-.030+mw.x,me.x)*.55,smoothstep(.5-.045-mw.y,.5-.045+mw.y,me.y));c=mix(c,vec3(.44,.44,.50)*am*.9,rib*.80);
     // 가장자리 금속 틀과 간접 조명 한 줄
     float px=max(fwidth(d),.0008),fm=1.-smoothstep(.0105-px,.0105+px,d),br=.90+.10*fb(vec2(E.x*60.,E.y*6.));c=mix(c,vec3(.80,.80,.84)*(am*1.35+vec3(1.,.93,.86)*.14)*br,fm);c+=vec3(1.,.93,.80)*exp(-pow((d-.0125)/max(.0022,px*.75),2.))*.95;
     for(int i=0;i<2;i++){vec2 k=(i==0?Q.xy:Q.zw)-q;c+=vec3(1.,.95,.84)*exp(-dot(k,k)/5200.)*.16;}
     c*=mix(.62,1.,smoothstep(-.01,.14,y));}
   else if(n.y>.62)c=vec3(.42,.40,.45)*am*.9;
   else{vec3 r=reflect(vd,n);float fr=.22+.78*pow(1.-clamp(abs(dot(vd,n)),0.,1.),4.);vec3 rf=env(vec3(r.xy,-abs(r.z)-.1),2.5)*(.30+fr*.55);c=wall(vec2(O.z/ht*44.+O.x/ht*8.,E.y*48.),rf,.46,am*.62,0.)*mix(.55,.80,y);}
   c+=vec3(1.,.72,.42)*hit*exp(-y*5.)*.8;c+=bounce*.20*front*exp(-y*6.);
   c=mix(c,vec3(.44,.39,.50),haze*.55*(1.-.25*y));c=mix(c,vec3(.24,.17,.14),.55*smoothstep(.06,.0,y));
   if(mir>0.)c=dusk(min(c,vec3(1.)),pxl());o=vec4(min(c,vec3(1.))*a,a);}`;
  const SF_ = `${H3}uniform vec4 I[6];uniform vec4 B[4];uniform float t,go;out vec4 o;${MASK}${NOISE}
  void main(){vec2 q=im();float dk=0.;vec3 c=vec3(0.);
   for(int i=0;i<6;i++){float a=I[i].z;if(a<0.||a>2.6)continue;vec2 d=(q-I[i].xy)*vec2(1.,2.7);float r=length(d),R=a*1500.;float in_=smoothstep(R+60.,R-120.,r)*smoothstep(1250.,250.,r);
     float fl=a<.7?step(.38,h1(vec2(floor(a*19.),float(i)+floor(q.x/150.)*.0)))*.9+.1:1.;dk=max(dk,in_*fl*(1.-smoothstep(.85,2.6,a))*.70*I[i].w);
     float w=exp(-pow((r-R*.55)/90.,2.))*exp(-a*3.4);c+=vec3(1.,.62,.34)*w*.16*I[i].w;}
   dk*=smoothstep(${YH - 40}.,${YH + 120}.,q.y);
   for(int i=0;i<4;i++){vec4 b=B[i];vec2 v=q-b.xy;float l=length(v),an=atan(v.x,-v.y)-b.z,w=.020+.010*sin(t*.31+float(i));float k=exp(-an*an/(w*w))*smoothstep(1500.,120.,l)*smoothstep(0.,40.,l)*step(v.y,0.);
     k*=1.-smoothstep(b.w+.010,b.w+.03,near(q));k*=.72+.42*fb(q*.0042+vec2(t*.05,-t*.02));c+=vec3(.80,.88,1.)*k*.17*go;}
   float da=dk;o=vec4(c,da);}`;
  const PV = `${H3}layout(location=0)in vec4 s;uniform vec4 I6[6];uniform vec4 L6[6];out vec2 u;out vec4 k;out float sd;uniform vec2 S;${PROJ}
  void main(){int id=int(s.x);vec4 I=I6[id],L=L6[id];float a=I.z;vec2 c=vec2(gl_VertexID%2,(gl_VertexID/2)%2)*2.-1.;if(a<0.||a>4.6){gl_Position=vec4(9.);return;}
   float ang=s.y*6.2832,sp=.35+.65*s.z,e=1.-exp(-a*(1.5+s.w));float R=L.w*(.20+.95*sp*e);vec3 w=vec3(L.x+cos(ang)*R*1.35+(s.w-.5)*L.w*.5,L.w*(.02+.20*s.w*e+.05*a*s.z),L.z+sin(ang)*R*.55);
   float sz=L.w*(.10+.26*e+.05*a)*(.6+.8*s.w);vec4 g=pi_(w);float px=sz*${F}./w.z*V.z;gl_Position=g+vec4(c.x*px/S.x*2.,c.y*px*.72/S.y*2.,0.,0.);u=c;sd=s.y*37.+s.w*11.;k=vec4(smoothstep(0.,.10,a)*(1.-smoothstep(1.2,4.4,a)),float(id),1.-s.z*.5,I.w);}`;
  const PF2 = `${H3}in vec2 u;in vec4 k;in float sd;uniform float th6[6];uniform float t;out vec4 o;${MASK}${NOISE}
  void main(){float r=length(u);if(r>1.)discard;float n=fb(u*1.5+vec2(sd,sd*.7)+vec2(t*.05,-t*.10));float a=smoothstep(1.,.15,r+(.5-n)*.9)*k.x*.30*k.w;
   float th=th6[int(k.y+.5)];vec2 q=im();a*=1.-smoothstep(th+.012,th+.05,near(q))*.92;if(a<.003)discard;
   vec3 c=mix(vec3(.60,.42,.30),vec3(.42,.37,.42),smoothstep(-.7,.5,u.y))*(.62+.5*n);o=vec4(c*a,a);}`;
  const BV2 = `${H3}uniform vec3 W;uniform float z;out vec2 u;${PJ}void main(){vec2 c=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;u=c;vec4 g=pj(W);gl_Position=vec4(g.xy+c*z/S*2.*g.w,g.w-1.2*g.w/max(g.w-30.,2.),g.w);}`;
  const BF2 = `${H3}in vec2 u;uniform float k;out vec4 o;void main(){float r=length(u);float a=exp(-r*r*26.)*1.2+exp(-r*4.2)*.34*(1.-r);if(r>1.)discard;vec3 c=vec3(1.,.13,.08)*a*k+vec3(.5)*exp(-r*r*120.)*k;o=vec4(c,min(1.,max(c.r,max(c.g,c.b))));}`;
  const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  // 카메라가 지나는 길: [진행, z, 높이, x]. 도심 위에서 뒤로 → 강 위 → 동네 지붕 위 → 창문 앞
  const KEY = [[0, 0, 448, 0], [.10, -62, 436, 0], [.24, -196, 392, -5], [.42, -420, 304, -10], [.60, -640, 216, -7], [.76, -826, 154, -2], [.88, -944, 119, 1.5], [.95, -1014, 105.5, 2.3], [1, -1049, 101.2, 2.1]];
  const spline = c => { const n = KEY.length, d = []; for (let i = 0; i < n - 1; i++) d.push((KEY[i + 1][c] - KEY[i][c]) / (KEY[i + 1][0] - KEY[i][0])); const m = KEY.map((_, i) => i === 0 ? 0 : i === n - 1 ? d[n - 2] * .6 : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return p => { let i = 0; while (i < n - 2 && p > KEY[i + 1][0]) i++; const h = KEY[i + 1][0] - KEY[i][0], u = clamp((p - KEY[i][0]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * KEY[i][c] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * KEY[i + 1][c] + (u3 - u2) * h * m[i + 1]; }; };
  const PZ = spline(1), PY = spline(2), PXX = spline(3);
  /* 글자가 땅에 부딪히는 소리: 낮게 울리는 쿵. 효과음을 끄면(about-sfx=off) 나지 않는다 */
  let ac = null, boom = null;
  function thud(v, rate) {
    if (!window.SpaceSfx?.on || !navigator.userActivation?.hasBeenActive) return; try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      if (!boom) { const r = ac.sampleRate, n = Math.round(r * 2.6); boom = ac.createBuffer(2, n, r); for (let c = 0; c < 2; c++) { const o = boom.getChannelData(c); let l = 0, m = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / r, w = Math.random() * 2 - 1; l += (w - l) * .020; m += (w - m) * .11; h += (w - h) * .006; const f = 52 * t - 9 * t * t; o[i] = (Math.sin(6.2832 * f) * Math.exp(-t * 3.4) * .62 + Math.sin(6.2832 * (131 * t - 30 * t * t)) * Math.exp(-t * 11) * .26 + m * Math.exp(-t * 16) * 1.0 + l * Math.exp(-t * 2.6) * 1.5 + h * Math.exp(-t * 1.4) * 2.0) * Math.min(1, t / .002) * Math.min(1, (n - i) / (r * .5)); } } }
      const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createDynamicsCompressor(); s.buffer = boom; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(q).connect(ac.destination); s.start(); } catch {}
  }
  function create(box, before, small, calm, done) {
    const cv = document.createElement('canvas'); cv.className = 'ds-pull'; const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.PULL_KEEP }); if (!gl) return null;
    const hf = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), an = gl.getExtension('EXT_texture_filter_anisotropic'), AN = an ? gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;
    const isTex = new Set([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY]);
    const prog = (v, f) => { const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(k); gl.shaderSource(s, x.replaceAll('HFO', hf ? '1.' : '.12').replaceAll('HFB', hf ? '0.' : '.5')); gl.compileShader(s); gl.attachShader(p, s); s.src = x; } gl.linkProgram(p);
      let U = null; const init = () => { if (U) return; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error((gl.getProgramInfoLog(p) || '') + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s) || '').join('\n')); U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); U[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type]; } };
      return { p, init, use(o) { gl.useProgram(p); this.set(o); }, set(o) { init(); for (const k in o) { const u = U[k]; if (!u) continue; const x = o[k]; if (isTex.has(u[1])) gl.uniform1i(u[0], x); else if (typeof x === 'number') gl.uniform1f(u[0], x); else gl[`uniform${u[1] === gl.FLOAT_VEC2 ? 2 : u[1] === gl.FLOAT_VEC3 ? 3 : u[1] === gl.FLOAT_VEC4 ? 4 : 1}fv`](u[0], x); } } }; };
    const me = { cv, ready: false, dead: false, W: 1, H: 1, q: 1, dp: 1, shake: [0, 0], moving: false, size, paint }, T = {}, M = {}, empty = gl.createVertexArray(); let G = null, unit = 0;
    const fail = () => { if (me.dead) return; me.dead = true; me.ready = false; cv.remove(); done(false); }; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(); });
    const local = location.protocol === 'file:', src = k => window.PF_BANDS?.[k] || `assets/ds/${k}${small ? '-m' : ''}.webp`, add = u => new Promise((r, x) => { const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = x; document.head.append(s); }), rest = () => new Promise(r => setTimeout(r, 0));
    const par = (min, wrap, tg = gl.TEXTURE_2D, aniso = 0) => { for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(tg, a, b); if (aniso && AN) gl.texParameterf(tg, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, AN)); };
    const pic = async u => { const m = new Image(); m.src = u; await m.decode(); await rest(); return m; };
    const tex = async (name, u, o = {}) => { const m = await pic(u); if (me.dead) return; T[name] = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (o.r) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, m); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); await o.patch?.(m.naturalWidth / IW); gl.activeTexture(gl.TEXTURE0 + T[name]); gl.generateMipmap(gl.TEXTURE_2D); } par(o.r ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, gl.TEXTURE_2D, o.an); };
    // 한 장에 모아 둔 그림을 칸마다 따로 나눠, 칸끼리 색이 번지지 않고 끝없이 이어 붙는 재질로 만든다
    const sheet = async (name, u, nx, ny) => { const m = await pic(u); if (me.dead) return; const n = m.naturalWidth / nx, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); T[name] = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(n)) + 1, gl.RGBA8, n, n, nx * ny); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      const f = gl.createFramebuffer(), t2 = gl.createTexture(); void f; for (let i = 0; i < nx * ny; i++) { let b; try { b = await createImageBitmap(m, (i % nx) * n, Math.floor(i / nx) * n, n, n, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { g.clearRect(0, 0, n, n); g.drawImage(m, -(i % nx) * n, -Math.floor(i / nx) * n); b = c; } gl.activeTexture(gl.TEXTURE0 + T[name]); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close?.(); } gl.deleteTexture(t2); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); par(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT, gl.TEXTURE_2D_ARRAY, 8); };
    const buf = (vao, d, list, st) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); for (const [i, n, ty, nm, off, int, div] of list) { gl.enableVertexAttribArray(i); int ? gl.vertexAttribIPointer(i, n, ty, st, off) : gl.vertexAttribPointer(i, n, ty, nm, st, off); if (div) gl.vertexAttribDivisor(i, div); } };
    const index = d => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); };
    let rs, rt, rfb, rw = 0, rh = 0, dustBuf, rows = null; const mesh = {}, NP = 58;
    async function build(D) {
      // 서울 그림의 입체: 그림에서 다섯 픽셀마다 한 점. 맨 위 하늘은 멀리 있는 막
      { const m = await pic(D.rel), c = document.createElement('canvas'); c.width = D.rw; c.height = D.rh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); const z = g.getImageData(0, 0, D.rw, D.rh).data, sk = [0, 140, 280, 420], nx = D.rw, ny = D.rh + sk.length, ex = Math.round(nx * .16), cx = nx + ex * 2, v = new Float32Array(cx * ny * 4), id = new Uint32Array((cx - 1) * (ny - 1) * 6), i2 = new Uint32Array(id.length); let o = 0;
        const fold = i => { i = Math.abs(i); return i > nx - 1 ? 2 * (nx - 1) - i : i; }, yj = j => j < sk.length ? sk[j] : Math.min(IH, D.y0 + (j - sk.length) * D.st);
        for (let j = 0; j < ny; j++) for (let i = 0; i < cx; i++) { const k = Math.max(0, j - sk.length) * nx + fold(i - ex); v[o++] = i - ex === nx - 1 ? 1 : (i - ex) * D.st / IW; v[o++] = yj(j) / IH; v[o] = 1000 * Math.pow(16, (z[k * 4] * 256 + z[k * 4 + 1]) / 65535); o += 2; }
        for (let j = 0; j < ny; j++) for (let i = 0; i < cx; i++) { let m = 0; for (let d = -10; d <= 10; d++) m = Math.max(m, v[(j * cx + clamp(i + d, 0, cx - 1)) * 4 + 2]); v[(j * cx + i) * 4 + 3] = m; } // 앞 건물이 비켜난 자리에 보일 뒤쪽 거리
        o = 0; let o2 = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < cx - 1; i++) { if ((i < ex || i >= ex + nx - 1) && yj(j + 1) > 1360) continue; const a = j * cx + i, zs = [v[a * 4 + 2], v[a * 4 + 6], v[(a + cx) * 4 + 2], v[(a + cx) * 4 + 6]], jump = Math.max(...zs) > Math.min(...zs) * 1.13, six = [a, a + 1, a + cx, a + 1, a + cx + 1, a + cx]; if (yj(j) > 880 && six.some(k => v[k * 4 + 3] > v[k * 4 + 2] * 1.05)) { i2.set(six, o2); o2 += 6; } if (jump) continue; id[o++] = a; id[o++] = a + 1; id[o++] = a + cx; id[o++] = a + 1; id[o++] = a + cx + 1; id[o++] = a + cx; }
        M.rel = gl.createVertexArray(); buf(M.rel, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(id.subarray(0, o)); M.relN = o; M.rel2 = gl.createVertexArray(); buf(M.rel2, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(i2.subarray(0, o2)); M.rel2N = o2; { const all = new Uint32Array(id.length); let n = 0; for (let j = 0; j < ny - 1; j++) for (let i = ex; i < ex + nx - 1; i++) { const a = j * cx + i; all.set([a, a + 1, a + cx, a + 1, a + cx + 1, a + cx], n); n += 6; } M.rel0 = gl.createVertexArray(); buf(M.rel0, v, [[0, 4, gl.FLOAT, false, 0]], 16); index(all.subarray(0, n)); M.rel0N = n; } await rest(); if (me.dead) return; }
      M.box = gl.createVertexArray(); buf(M.box, b64(D.box), [[0, 4, gl.SHORT, false, 0, true, 1], [1, 4, gl.UNSIGNED_SHORT, false, 8, true, 1]], 16); M.boxN = D.bn;
      M.lp = gl.createVertexArray(); buf(M.lp, b64(D.lp), [[0, 4, gl.SHORT, false, 0, true, 1]], 8); M.lpN = D.ln; M.tr = gl.createVertexArray(); buf(M.tr, b64(D.tr), [[0, 3, gl.SHORT, false, 0, true, 1]], 6); M.trN = D.tn; M.AU = new Float32Array(D.AU); M.AV = new Float32Array(D.AV); M.WP = new Float32Array(D.W); await rest();
      const raw = b64(D.v), ex = new Uint8Array(raw.length / 4); for (let i = 0, j = 0; i < raw.length; i += 16) { ex[j++] = raw[i + 6]; ex[j++] = raw[i + 7]; ex[j++] = raw[i + 14]; ex[j++] = 0; }
      M.town = gl.createVertexArray(); buf(M.town, raw, [[0, 3, gl.SHORT, false, 0], [2, 2, gl.SHORT, false, 8], [3, 2, gl.UNSIGNED_BYTE, true, 12]], 16); buf(M.town, ex, [[1, 4, gl.UNSIGNED_BYTE, false, 0, true]], 4); index(b64(D.i)); M.townN = D.n; M.townT = D.i32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; await rest();
      const L = []; for (let i = 0; i < D.lamp.length; i += 4) L.push(D.lamp[i], D.lamp[i + 1], D.lamp[i + 2], 3.1 * Math.sqrt(D.lamp[i + 3]), 1, .60, .25, 0); M.lamp = gl.createVertexArray(); buf(M.lamp, new Float32Array(L), [[0, 4, gl.FLOAT, false, 0, false, 1], [1, 4, gl.FLOAT, false, 16, false, 1]], 32); M.lampN = L.length / 8;
      const R = {}, w = []; for (let i = 0; i < D.pole.length; i += 4) if (D.pole[i + 3] > 6) (R[D.pole[i + 2]] ||= []).push(D.pole.slice(i, i + 4)); const sag = (a, b, dy, sg) => { let l = null; for (let j = 0; j <= 9; j++) { const u = j / 9, p = [mix(a[0], b[0], u), mix(a[1] + a[3], b[1] + b[3], u) + dy - sg * 4 * u * (1 - u), mix(a[2], b[2], u)]; if (l) w.push(...l, ...p); l = p; } };
      for (const k in R) { const r = R[k].sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < r.length; i++) for (const [dy, sg] of [[0, .7], [-.5, .85], [-1.3, 1.1]]) sag(r[i], r[i + 1], dy, sg); } const ks = Object.keys(R).map(Number).sort((a, b) => a - b); for (let i = 0; i + 1 < ks.length; i++) { const a = R[ks[i]].find(q => Math.abs(q[0] - 2.35) < .2), b = R[ks[i + 1]].find(q => Math.abs(q[0] - 2.35) < .2); if (a && b) for (const dy of [0, -.6]) sag(a, b, dy, .6); }
      M.wire = gl.createVertexArray(); buf(M.wire, new Float32Array(w), [[0, 3, gl.FLOAT, false, 0]], 12); M.wireN = w.length / 3;
      let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, N = small ? 700 : 1300, q = new Float32Array(N * 4); for (let i = 0; i < q.length; i++) q[i] = rnd(); M.dust = gl.createVertexArray(); buf(M.dust, q, [[0, 4, gl.FLOAT, false, 0]], 16); M.dustN = N;
      const W = []; for (let i = 0; i < 40; i++) { const l = 1.6 * Math.pow(1.092, i) + 1, a = 1.36 + (rnd() + rnd() + rnd() - 1.5) * .92; let x = Math.round(Math.cos(a) * l), y = Math.round(Math.sin(a) * l); if (!x && !y) y = 1; const k = Math.hypot(x, y); W.push(x, y, .42 * Math.pow(k / 6, -.18) * (.7 + .6 * rnd()), Math.sqrt(k) * 1.28); } M.wave = new Float32Array(W);
      T.RT = unit++; T.RS = unit++; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      for (const k in D.g) { const d = D.g[k], a = gl.createVertexArray(); buf(a, b64(d.p), [[0, 4, gl.SHORT, false, 0]], 8); buf(a, b64(d.q), [[1, 4, gl.BYTE, true, 0]], 4); mesh[k] = { a, n: d.n, w: d.w, h: d.h }; }
      { const n = 256, KS = ['H', 'J', ',', 'A', 'I', 'R'], c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), out = new Uint8Array(n * n * 6), INF = 1e9, F_ = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
        const line = (d, o, st) => { let k = 0; for (let i = 0; i < n; i++) F_[i] = d[o + i * st]; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (F_[q] + q * q - F_[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[o + q * st] = (q - r) * (q - r) + F_[r]; } };
        for (const [gi, k] of KS.entries()) { mesh[k].gi = gi; const p = new Int16Array(b64(D.g[k].p).buffer); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = .4; const X = x => (x / 8000 + .6) / 1.2 * n, Y = y => (y / 8000 + .1) / 1.2 * n; g.beginPath(); for (let i = 0; i + 11 < p.length; i += 12) { g.moveTo(X(p[i]), Y(p[i + 1])); g.lineTo(X(p[i + 4]), Y(p[i + 5])); g.lineTo(X(p[i + 8]), Y(p[i + 9])); g.closePath(); } g.fill('nonzero'); g.stroke();
          const m = g.getImageData(0, 0, n, n).data, d = new Float64Array(n * n); for (let i = 0; i < d.length; i++) d[i] = m[i * 4] > 127 ? INF : 0; for (let x = 0; x < n; x++) line(d, x, n); for (let y = 0; y < n; y++) line(d, y * n, 1); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * n * 6 + gi * n + x] = Math.min(255, Math.max(0, Math.sqrt(d[y * n + x]) - .5) * 1.2 / n / .16 * 255); await rest(); }
        T.SF = unit; gl.activeTexture(gl.TEXTURE0 + unit++); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n * 6, n, 0, gl.RED, gl.UNSIGNED_BYTE, out); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.generateMipmap(gl.TEXTURE_2D); par(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, gl.TEXTURE_2D, 8); }
      { const f = new Float32Array(6 * NP * 4); let s = 3, j = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) for (let k = 0; k < NP; k++) { f.set([i, r(), r(), r()], j); j += 4; } M.puff = gl.createVertexArray(); buf(M.puff, f, [[0, 4, gl.FLOAT, false, 0, false, 1]], 16); gl.bindVertexArray(M.puff); dustBuf = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING); }
      rows = D.r; gl.bindVertexArray(null);
    }
    function mirror(w, h) { if (w === rw && h === rh) return; rw = w; rh = h; gl.activeTexture(gl.TEXTURE0 + T.RT); if (rt) { gl.deleteTexture(rt.t); gl.deleteRenderbuffer(rt.d); gl.deleteFramebuffer(rfb); } rt = { t: gl.createTexture(), d: gl.createRenderbuffer() }; gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.texStorage2D(gl.TEXTURE_2D, 5, hf ? gl.RGBA16F : gl.RGBA8, w, h); par(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE); gl.bindRenderbuffer(gl.RENDERBUFFER, rt.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); if (rs) rs.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); rs = [0, 1].map(() => { const q = { t: gl.createTexture(), f: gl.createFramebuffer() }; gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, hf ? gl.RGBA16F : gl.RGBA8, w, h); par(gl.LINEAR, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); return q; });
      rfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rt.d); }
    (async () => {
      if (local && !window.PF_BANDS?.seoul) await add('assets/ds/local.js'); if (!window.PULL_DATA) await add('pull-back-data.js?v=1227a'); const D = window.PULL_DATA; await rest();
      G = { rel: prog(EV, EF), card: prog(CV_, CF_), box: prog(BV, BF), land: prog(GV_, GF_), pt: prog(PV2, LF), tr: prog(RV2, RFC), town: prog(TV, TF), lamp: prog(LV, LF), wire: prog(WV, WF), water: prog(AV2, AF2), dust: prog(SV, SF), head: prog(FULL, SHF), glyph: prog(GV, GF), sweep: prog(FULL, SF_), puff: prog(PV, PF2), red: prog(BV2, BF2), bd: prog(BQ, BD), bb: prog(BQ, BB), bc: prog(BQ, BC) };
      const pt = await pic(D.pt), PW = pt.naturalWidth, PH = pt.naturalHeight; await tex('G', src('seoul'), { pre: 1, an: 4, patch: k => { for (const [ox, x, y, a, b] of D.tc) { const X = Math.round(x * k), Y = Math.round(y * k), c = document.createElement('canvas'); c.width = Math.round((x + a) * k) - X; c.height = Math.round((y + b) * k) - Y; c.getContext('2d').drawImage(pt, ox, 0, a, b, 0, 0, c.width, c.height); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, c); } } }); await tex('TW', D.tw, { pre: 1 }); M.tc = D.tc.map(q => ({ R: [q[1], q[2], q[3], q[4]], U: [q[0] / PW, 0, q[3] / PW, q[4] / PH], z: q[5] })); await sheet('FC', D.fac, 4, 2); await sheet('RF', D.roof, 4, 2); await tex('FA', D.tfac, { an: 8 }); await tex('WN', D.twin); await tex('RO', D.troof, { an: 8 }); await tex('TR', D.tree, { pre: 1 }); await tex('D', D.near, { r: 1 });
      if (me.dead) return; await build(D); if (me.dead) return; window.PULL_DATA = null; for (const k in G) { G[k].init(); await rest(); } size(me.W, me.H); me.ready = true; done(true);
    })().catch(e => { console.warn(e); fail(); });
    box.insertBefore(cv, before);
    let set = null, tall = null, prev = 0, slow = 0; const FALL = 1.12;
    function size(W, H) { me.W = W; me.H = H; const d = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3.4e6 / (W * H))) * me.q, w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } me.dp = w / W; if (!rows) return; const t = W < H * .8; if (t === tall) return; tall = t; const old = set;
      set = (t ? TALL : WIDE).map((q, i) => { const row = 500 + q[2] * KM, Z = F * CAM / (row - YH), ht = q[3] * KM * Z / F, r = Math.round(row); return { k: q[0], Z, ht, X: (q[1] * KM - 1168) * Z / F, yaw: q[4] * .01745, tl: q[5] * .01745, rest: q[6] * .01745, at: q[7], th: rows[r - DY], bx: q[1] * KM, by: r, u: old?.[i].u || 0, age: old?.[i].age ?? -1, on: old?.[i].on || false, pw: Math.min(1, ht * mesh[q[0]].h / 420) * (q[0] === ',' ? .5 : 1) }; }); }
    /* v: { x, y, s 서울 그림이 놓인 자리와 배율 · p 글자가 떨어지는 진행 · q 뒤로 물러나는 진행(0 서울 위, 1 창문 앞) · hr 창밖 그림이 놓일 자리 · mx 마우스
           sa [별 밝기, 노을기] · path(q) 별의 화면 자리(높이는 수평선에서) · tail, tl 꼬리 길이와 진하기 } */
    function paint(now, v) {
      if (!me.ready || me.dead || !set) return; const gap = prev ? now - prev : 16, dt = clamp(gap / 1000, 0, .05); prev = now; if (gap > 34 && gap < 120) { if (++slow > 40 && me.q > .5) { slow = 0; me.q *= .82; size(me.W, me.H); } } else slow = Math.max(0, slow - 1);
      const { W, H } = me, t = now / 1000 % 4000, q = v.q, f0 = F * v.s, f1 = F1 * v.hr[2] / IW, e = ss(.02, 1, q), f = f0 * Math.pow(f1 / f0, e), hz = mix(v.y + YH * v.s, v.hr[1] + HY1 / IH * v.hr[3], ss(.04, .96, q)), px = mix(v.x + 1168 * v.s, v.hr[0] + v.hr[2] * .5, ss(.10, .98, q));
      const C = [PXX(q), PY(q), PZ(q)], K = [f, px, hz], sp = v.path(q), SA = [sp[0], hz + sp[1], v.sa[0], v.sa[1]], w = cv.width, h = cv.height, com = { C, K, S: [W, H], t, SA, q, V: [px - 1168 * f / F, hz - YH * f / F, f / F], ...T, AU: M.AU, AV: M.AV, WP: M.WP };
      me.cam = { f, hz, px, k: f / f0, hz0: v.y + YH * v.s, px0: v.x + 1168 * v.s };
      // 글자: 스크롤이 문턱을 넘을 때마다 하나씩 떨어지고, 올리면 다시 하늘로 올라간다
      let mv = false, sx = 0, sy = 0; const top = -com.V[1] / com.V[2];
      // 카메라가 낮아질수록 앞 건물이 글자 밑동을 가린다. 끝까지 읽히도록 그만큼 올려 세운다. 세로 화면은 두 줄이라 윗줄을 더 올린다
      const fr = set[3], up1 = ss(.22, .92, q), lift = fr.ht * (.18 + .18 * up1), rise = L => !tall ? L.ht * (L.k === 'H' ? .20 + .22 * up1 : L.k === 'J' ? .06 + .26 * up1 : .27 * up1) : set.indexOf(L) > 2 ? lift : Math.max(L.k === 'H' ? L.ht * .14 : 0, C[1] - (L.Z - C[2]) / (fr.Z - C[2]) * (C[1] - lift - fr.ht * mesh.A.h * 1.10));
      for (const L of set) {
        const on = v.p > L.at - (L.on ? .02 : 0); if (on !== L.on) L.on = on; const was = L.u; L.u = calm ? (on ? 1 : 0) : clamp(L.u + (on ? dt * (1 + q * 7) : -dt * 1.5) / FALL); if (L.u !== was) mv = true;
        if (on && was < 1 && L.u >= 1) { L.age = 0; if (!v.still) thud(.55 * L.pw + .12, 1.18 - L.ht / 1900); } if (!on && L.u < 1 && L.age >= 0) L.age = -1; if (L.age >= 0) { L.age += dt; if (L.age < 5) mv = true; if (L.age < .9 && q < .1) { const a = L.pw * Math.exp(-L.age * 5.2) * Math.min(15, H * .013); sx += a * .55 * Math.sin(L.age * 71 + L.bx); sy += a * Math.sin(L.age * 83); } }
        const sky = CAM - (top - YH) * L.Z / F + L.ht * .15; L.up = sky * (1 - L.u * L.u); const s = L.age >= 0 ? Math.exp(-L.age * 7) * Math.cos(L.age * 26) : 0; L.roll = L.u < 1 ? L.tl * (1 - L.u) + L.rest * L.u * .4 : L.rest - s * L.rest * 1.8; L.sink = (L.age >= 0 ? -L.ht * .012 * (1 - Math.exp(-L.age * 9)) : 0) + rise(L) * L.u; L.vel = L.u < 1 && L.u > 0 ? L.u : 0;
      }
      me.shake[0] = sx; me.shake[1] = sy; me.moving = mv;
      const low = C[2] + C[1] * f / Math.max(1, H - hz), wet = low < -170, spot = [1168 + 620 * Math.sin(t * .29), 1010 + 150 * Math.sin(t * .41 + 1), 1168 + 520 * Math.sin(t * .24 + 2.6), 1130 + 190 * Math.sin(t * .33 + 4)];
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
      if (wet) {
        
        const k = small ? .42 : .5, a = Math.round(w * k), b = Math.round(h * k); mirror(a, b); gl.bindFramebuffer(gl.FRAMEBUFFER, rfb); gl.viewport(0, 0, a, b); gl.clearColor(.105, .095, .185, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: -1, dp: a / W, sy: b, gn: 1.3, hd: hf ? 9 : 2.2 }; solid(u, true); glyphs(u, spot, true); lights(u, true); gl.activeTexture(gl.TEXTURE0 + T.RT); gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.generateMipmap(gl.TEXTURE_2D);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); for (const [i, d] of [[0, 2.4], [1, 8], [0, 3], [1, 11]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, rs[i].f); gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1 - i].t); G.bb.use({ X: d === 2.4 ? T.RT : T.RS, d: [0, d / b] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.activeTexture(gl.TEXTURE0 + T.RS); gl.bindTexture(gl.TEXTURE_2D, rs[1].t);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = { ...com, mir: 1, dp: me.dp, sy: h, gn: 1, hd: 1.2 };
      solid(u, false);
      if (wet) { gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(empty); G.water.use({ ...u, shore: -174 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      // 부딪힌 자리에서 퍼지는 정전과 하늘을 훑는 탐조등(카메라가 아직 서 있을 때만)
      const still = 1 - ss(0, .10, q), go = calm ? 0 : ss(-.10, .04, v.p) * still, seen = set.some(L => L.u > 0); let imp, pos, ths;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      if (still > 0 && (seen || go > .01)) { imp = new Float32Array(24); pos = new Float32Array(24); ths = new Float32Array(6); set.forEach((L, i) => { imp.set([L.bx, L.by, L.age < 0 ? -1 : L.age, L.pw * still], i * 4); pos.set([L.X, 0, L.Z, L.ht * Math.max(.5, mesh[L.k].w) * .9], i * 4); ths[i] = L.th; });
        const bm = new Float32Array(16); [[330, 1330, .30 * Math.sin(t * .23) + .10], [1010, 1210, .34 * Math.sin(t * .19 + 1.7)], [1560, 1330, .32 * Math.sin(t * .21 + 3.9) - .08], [2100, 1260, .28 * Math.sin(t * .26 + 5.1) - .16]].forEach((b, i) => bm.set([b[0], b[1], b[2], rows[Math.round(b[1]) - DY]], i * 4));
        gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); G.sweep.use({ ...u, go, I: imp, B: bm }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (seen) glyphs(u, spot, false);
      if (seen && still > 0) for (const [i, L] of set.entries()) if (L.age >= 0 && L.age < 4.6) { gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(M.puff); G.puff.use({ ...u, I6: imp, L6: pos, th6: ths }); gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, i * NP * 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, NP); }
      gl.enable(gl.DEPTH_TEST); soft(u); lights(u, false);
      if (SA[2] > .003) { gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const tr = new Float32Array(96); for (let i = 0; i < 24; i++) { const a = v.path(q - i / 23 * v.tail); tr[i * 4] = a[0]; tr[i * 4 + 1] = hz + a[1]; } gl.bindVertexArray(M.dust); G.dust.use({ ...u, tr, len: v.tl }); gl.drawArrays(gl.POINTS, 0, M.dustN); gl.bindVertexArray(empty); G.head.use(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      { const g = ss(.02, .22, q); if (g > .01) bloom(w, h, g); }
      gl.bindVertexArray(null); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    let bl = null; function bloom(w, h, g) {
      if (!bl || bl.w !== w || bl.h !== h) { if (bl) bl.l.forEach(q => { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.f); }); else { T.BL = unit++; T.B1 = unit++; T.B2 = unit++; } bl = { w, h, l: [] }; const mk = (a, b, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + T.BL); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b); par(gl.LINEAR, gl.CLAMP_TO_EDGE); const q = { t, w: a, h: b, f: null }; if (f) { q.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } bl.l.push(q); return q; }; mk(w, h); for (const k of [4, 12, 34]) { const a = Math.max(2, Math.round(w / k)), b = Math.max(2, Math.round(h / k)); mk(a, b, 1); mk(a, b, 1); } }
      const L = bl.l, at = (u, q) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, q.t); return u; }; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); gl.bindFramebuffer(gl.FRAMEBUFFER, null); at(T.BL, L[0]); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      let src = L[0]; for (let i = 0; i < 3; i++) { const A = L[1 + i * 2], B = L[2 + i * 2]; gl.viewport(0, 0, A.w, A.h); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); G.bd.use({ X: at(T.BL, src), d: [.5 / A.w, .5 / A.h], th: i ? 0 : .58 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); for (const [a, b, x, y] of [[A, B, 1.25 / A.w, 0], [B, A, 0, 1.25 / A.h]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); G.bb.use({ X: at(T.BL, a), d: [x, y] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } src = A; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); G.bc.use({ X: at(T.BL, L[1]), Y: at(T.B1, L[3]), Z: at(T.B2, L[5]), g }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const tiles = u => [[0, 1], [300, -1], [-300, -1]].filter(o => !o[0] || u.C[2] < -930);
    function solid(u, refl) { // 불투명한 것: 도심 상자 → 동네 → 땅 → 서울 그림
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); const low = u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]);
      if (low < 1240 || refl || u.C[2] < -36) { gl.bindVertexArray(M.box); G.box.use({ ...u, AU: M.AU, AV: M.AV, WP: M.WP }); gl.drawArraysInstanced(gl.TRIANGLES, 0, refl ? 12 : 18, M.boxN); }
      if (!refl && u.C[2] < -896) { gl.bindVertexArray(M.town); G.town.use(u); for (const O of tiles(u)) { G.town.set({ O }); gl.drawElements(gl.TRIANGLES, M.townN, M.townT, 0); } }
      if (!refl) { gl.bindVertexArray(empty); G.land.use(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const st = u.q < .02; if (!st) { gl.bindVertexArray(M.rel2); G.rel.use({ ...u, bk: 1 }); gl.drawElements(gl.TRIANGLES, M.rel2N, gl.UNSIGNED_INT, 0); } gl.bindVertexArray(st ? M.rel0 : M.rel); G.rel.use({ ...u, bk: 0 }); gl.drawElements(gl.TRIANGLES, st ? M.rel0N : M.relN, gl.UNSIGNED_INT, 0); gl.bindVertexArray(empty); G.card.use(u); for (const c of M.tc) { G.card.set(c); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND);
    }
    function soft(u) { gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const low = u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]); if (low < 1240) { gl.bindVertexArray(M.tr); G.tr.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.trN); } if (u.C[2] < -896) { gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.bindVertexArray(M.wire); G.wire.use(u); for (const O of tiles(u)) { G.wire.set({ O }); gl.drawArrays(gl.LINES, 0, M.wireN); } } }
    function lights(u, refl) { gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const low = u.C[2] + u.C[1] * u.K[0] / Math.max(1, me.H - u.K[2]); if (low < 1240 || refl || u.C[2] < -36) { gl.bindVertexArray(M.lp); G.pt.use(u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.lpN); } if (!refl && u.C[2] < -896) { gl.bindVertexArray(M.lamp); G.lamp.use(u); for (const O of tiles(u)) { G.lamp.set({ O }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, M.lampN); } } }
    function glyphs(u, spot, refl) {
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); G.glyph.use({ ...u, Q: spot });
      for (const L of set) { const m = mesh[L.k]; if (L.u <= 0) continue; gl.bindVertexArray(m.a); const haze = clamp((L.Z - u.C[2] - 900) / 13000, .04, .30), base = { gi: m.gi, L: [L.X, 0, L.Z, L.ht], R: [L.yaw * (1 + .5 * (1 - L.u)), L.roll, (1 - L.u) * -.10], ht: L.ht * m.h, haze, hit: L.age >= 0 ? Math.exp(-L.age * 3.2) : 0, up: L.up + L.sink };
        if (L.vel > .12 && !refl) { gl.depthMask(false); for (let k = 5; k > 0; k--) { G.glyph.set({ ...base, lift: L.ht * .075 * k * L.vel, ga: .085 * L.vel }); gl.drawArrays(gl.TRIANGLES, 0, m.n); } } gl.depthMask(true); G.glyph.set({ ...base, lift: 0, ga: 1 }); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
      gl.depthMask(false); if (refl) return; // 높은 것에 다는 붉은 표시등
      gl.bindVertexArray(empty); gl.blendFunc(gl.ONE, gl.ONE); set.forEach((L, i) => { const m = mesh[L.k]; if (L.u <= 0 || L.k === ',') return; const beat = Math.pow(.5 + .5 * Math.sin(u.t * 2.5 + i * 1.3), 5) * .9 + .12; for (const e of [-1, 1]) { const px = e * m.w * .5 * L.ht * (L.k === 'A' ? .16 : L.k === 'H' ? .10 : .93), x = px * Math.cos(L.yaw) - Math.sin(L.roll) * L.ht * m.h, y = L.ht * m.h * 1.004 + L.up + L.sink + Math.sin(L.roll) * px; G.red.use({ ...u, W: [L.X + x, y, L.Z - L.ht * .1], z: Math.max(7, 17 * u.V[2] * L.Z / (L.Z - u.C[2])), k: beat }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    me.jump = (u, age) => { for (const L of set) { L.u = u; L.age = age; L.on = u > 0; } }; me.set = () => set; return me;
  }
  return { create, KEY };
})();
