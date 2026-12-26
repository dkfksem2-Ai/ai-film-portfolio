/* 장면 전환. 앞 장면과 뒤 장면을 각각 한 장으로 그려 둔 뒤(텍스처 A·B), 작품 내용에 맞는 입체 동작으로 바꾼다.
   fly   다락방 → 1999  카메라가 떠올라 바로 위에서 내려다보고, 지붕 창으로 빠져나가 산골짜기 하늘까지 단숨에 솟는다. 구름을 뚫으면 도트로 그린 하늘이고, 그 아래로 내려오면 1999년이다
   turn  1999 → 2007  평면이던 도트가 깊이만큼 솟아 입체가 되고, 통째로 반 바퀴 돌면 뒷면이 2007년이다
   lid   2007 → 2026  반찬통 뚜껑이 닫히고, 통이 뒤집히고, 다시 열리면 2026년이다 (왕복)
   dust  2026 → 틈GO  장면이 고운 가루로 부서져 바람에 쓸려 가고, 그 가루가 내려앉아 골목이 된다
   phone 틈GO → 비상구 골목이 어두워지고 현우의 휴대폰 화면만 빛난다. 카메라가 그 화면 속으로 들어가면 하얀 화면이 줄어들어 비상구의 문이 된다
   lift  게임 → 현실   물러나 보니 헤드셋 안이다. 헤드셋이 위로 벗겨지면 전시장이 초점을 찾고, 방금 있던 놀이학교가 홀로그램으로 남는다
   door  비상구 → 상영관  ㅜ 기둥이 진짜 문이 되어 안쪽으로 열리고, 그 문을 지나면 네 작품이 걸린 상영관이다 */
window.CineFX=(gl,H)=>{'use strict';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3),PI=Math.PI;
const D=1.3737; // 시야각 40도: z=0 평면이 화면을 꼭 채운다
const PJ=`uniform float uA;vec4 pj(vec3 p){float w=(${D}-p.z)/${D};return vec4(p.x*2./uA,p.y*2.,clamp(-p.z*.3,-.999,.999)*w,w);}`;
const sh=(t,x)=>{const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error('fx',gl.getShaderInfoLog(s));return s;};
const P=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};return{p,u:n=>u[n]===undefined?u[n]=gl.getUniformLocation(p,n):u[n]};};
const set=(q,o)=>{gl.useProgram(q.p);for(const k in o){const l=q.u(k),v=o[k];if(l==null)continue;if(k==='M')gl.uniformMatrix4fv(l,false,v);else if(Array.isArray(v))gl['uniform'+v.length+'f'](l,...v);else if(k[0]==='s'&&k[1]==='T')gl.uniform1i(l,v);else gl.uniform1f(l,v);}};
const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);};
/* 상자: 꼭짓점 36개를 번호로 만든다 */
const CUBE=`const int F[36]=int[36](0,1,2,2,1,3, 4,6,5,5,6,7, 0,4,1,1,4,5, 2,3,6,6,3,7, 0,2,4,4,2,6, 1,5,3,3,5,7);
vec3 cube(out vec3 n){int f=gl_VertexID/6,k=F[gl_VertexID];n=f==0?vec3(0,0,-1):f==1?vec3(0,0,1):f==2?vec3(0,-1,0):f==3?vec3(0,1,0):f==4?vec3(-1,0,0):vec3(1,0,0);return vec3(k&1,(k>>1)&1,(k>>2)&1);}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
const TX=`vec3 tx(sampler2D t,vec2 s){return texture(t,vec2(s.x,1.-s.y)).rgb;}`;
const pVox=P(PJ+CUBE+`uniform vec2 uN,cA,eA,cB,eB;uniform float uK,uH,uTh,uTx,uSc;uniform sampler2D sDA,sDB;out vec2 sa,sb,ca,cb;out vec3 nn;flat out int sd;out float zz;
float dp(sampler2D t,vec2 c,vec2 e,vec2 s){vec2 u=clamp(c+(s-.5)*e,.003,.997);return textureLod(t,u,2.).r;}
void main(){vec3 n,c=cube(n);vec2 id=vec2(gl_InstanceID%int(uN.x),gl_InstanceID/int(uN.x));vec2 cell=vec2(uA/uN.x,1./uN.y);
 ca=(id+.5)/uN;cb=vec2(1.-ca.x,ca.y);float hA=.012+dp(sDA,cA,eA,ca)*uH*uK,hB=.012+dp(sDB,cB,eB,cb)*uH*uK;
 vec2 g=(c.xy-.5)*cell*mix(1.,.90,smoothstep(0.,.3,uK));vec3 l=vec3((ca.x-.5)*uA+g.x,.5-ca.y+g.y,mix(-hB,hA,c.z));zz=mix(-1.,1.,c.z);sd=n.z>.5?0:n.z<-.5?1:2;
 sa=ca+vec2(g.x/uA,-g.y);sb=cb+vec2(-g.x/uA,-g.y);l*=uSc;
 float cy=cos(uTh),sy=sin(uTh),cx=cos(uTx),sx=sin(uTx);vec3 r=vec3(l.x*cy+l.z*sy,l.y,-l.x*sy+l.z*cy);r=vec3(r.x,r.y*cx-r.z*sx,r.y*sx+r.z*cx);
 nn=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);nn=vec3(nn.x,nn.y*cx-nn.z*sx,nn.y*sx+nn.z*cx);gl_Position=pj(r-vec3(0.,0.,uK*.10));}`,
`in vec2 sa,sb,ca,cb;in vec3 nn;flat in int sd;in float zz;uniform sampler2D sTA,sTB;uniform float uK;out vec4 o;`+TX+`
void main(){float q=smoothstep(0.,.22,uK);vec3 c;float L;if(sd==0)c=mix(tx(sTA,sa),tx(sTA,ca),q);else if(sd==1)c=mix(tx(sTB,sb),tx(sTB,cb),q);else c=(zz>0.?tx(sTA,ca):tx(sTB,cb))*.72;
 L=.55+.55*max(dot(normalize(nn),normalize(vec3(-.45,.55,.75))),0.);o=vec4(c*mix(1.,L*1.12,q),1.);}`);
/* 판: 문, 뚜껑, 종이. k 0 장면 그림 · 1 투명 그림 · 2 색 · 3 그림자 · 4 배경 */
const pPan=P(PJ+`uniform mat4 M;uniform vec4 uv;uniform vec2 rot;out vec2 q,t;void main(){q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vec2 e=vec2(q.x,1.-q.y);if(rot.x>.5)e=vec2(e.y,1.-e.x);t=mix(uv.xy,uv.zw,e);gl_Position=pj((M*vec4(q-.5,0.,1.)).xyz);}`,
`in vec2 q,t;uniform float k,kb,L,al,edge,glow;uniform vec3 col,cb,tint;uniform vec2 rd;uniform sampler2D sT,sTb;uniform float uA;out vec4 o;`+TX+`
void main(){float K=gl_FrontFacing?k:kb;vec4 c;vec2 b=t;
 if(K<.5)c=vec4(tx(sT,t),1.);else if(K<1.5){c=texture(sT,t);}else if(K<2.5)c=vec4(gl_FrontFacing?col:cb,1.);
 else if(K<3.5){vec2 d=abs(q-.5)*2.;float s=(1.-smoothstep(.35,1.,d.x))*(1.-smoothstep(.35,1.,d.y));o=vec4(0.,0.,0.,s*al);return;}
 else if(K<4.5){vec2 d=(q-.5)*vec2(uA,1.);o=vec4(mix(col,cb,smoothstep(.1,.95,length(d))),1.);return;}
 else c=texture(sTb,vec2(q.x,q.y)); // 뒷면 그림: 위로 접혀 내려오면 바로 읽힌다
 c.rgb*=L*tint;c.rgb+=edge*pow(q.x,7.)*vec3(.55,.72,1.)+glow*c.a*exp(-pow((q.x+q.y*.5-glow*1.9)*4.,2.));o=vec4(c.rgb,c.a*al);}`);
const FV='out vec2 s;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;s=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}';
/* 솟아오르기: 다락방 → 위에서 본 다락방 → 지붕 → 산골짜기 → 구름 → 도트 하늘 → 소풍. 그림마다 앞 그림이 정확히 그 안에 들어 있어 한 번에 물러난다 */
const pFly=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sTo,sRo,sAi,sCl,sSk,sMB;uniform vec2 cB,eB;uniform float uA,uP,uT,uH;out vec4 o;`+TX+`
const float IA=1.7778;const vec4 HR=vec4(.4669,.4346,.5338,.5719);
vec2 cov(vec2 q){return .5+(q-.5)*(uA>IA?vec2(1.,IA/uA):vec2(uA/IA,1.));} // 화면 → 그림(덮기)
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
/* 그림판을 가로축으로 눕힌다. f>0 위쪽이 다가온다 */
vec2 tip(vec2 q,float f,float py,float z,out float ok){vec2 r=vec2((q.x-.5)*uA,.5-q.y)/z;float y0=.5-py,c=cos(f),n=sin(f);
 // 눈 (0,y0,D) → (r.x,r.y+..,0). 판: 점 (X, y0+v*c, v*n)
 float dy=r.y-y0+y0*0.;float v=dy*${D}/(${D}*c+dy*n);float w=(${D}-v*n)/${D};ok=step(.05,w);return vec2(.5+r.x*w/uA,.5-(y0+v));}
vec3 clouds(vec2 q,float z,vec2 off,float a){vec2 e=(q-.5)*vec2(uA,1.)/z*mat2(cos(a),-sin(a),sin(a),cos(a));vec2 u=e/vec2(2.333,1.)*.62+.5+off;return vec3(texture(sCl,u).r);}
float bay(vec2 p){ivec2 i=ivec2(mod(p,4.));int k=i.x+i.y*4;const float B[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return(B[k]+.5)/16.;}
/* 위에서 내려다본 뒤의 한 장면: g 는 물러난 정도(0 다락방이 화면 가득 … 1 골짜기) */
vec3 nest(vec2 q,float g){float T=exp(log(.0203)*g),R=7.28*T,Q=6.757*R;vec2 O=(HR.xy+HR.zw)*.5;
 vec2 c=vec2(.5),d=(cov(q)-.5);
 vec2 ua=O*0.+vec2(.5001,.5010)+d/Q,ur=O+d/R,ut=vec2(.5)+d/T;
 vec3 x=g>.34?textureLod(sAi,ua,0.).rgb:vec3(0.);
 vec2 b=min(ur,1.-ur);float al=smoothstep(.0,.16,b.x)*smoothstep(.0,.16,b.y);if(g<.40)al=1.;vec3 r=textureLod(sRo,clamp(ur,0.,1.),0.).rgb;x=mix(x,r,al);
 vec2 e=smoothstep(HR.xy-.0008/min(R,1.),HR.xy+.0012,ur)*smoothstep(HR.zw+.0008/min(R,1.),HR.zw-.0012,ur);float in_=e.x*e.y;
 // 창 안은 방금 떠나온 다락방이다. 멀어질수록 빛만 남는다
 vec2 hu=O+(ur-O);vec2 tu=(ur-O)/(HR.zw-HR.xy);tu=.5+tu*vec2(.0669*IA/(.1373*IA)*1.0,1.);vec3 t=textureLod(sTo,clamp(.5+d/T,0.,1.),0.).rgb;
 float wh=smoothstep(.10,.42,g);t=mix(t,vec3(1.,.985,.95),wh);x=mix(x,t,g<.002?1.:in_);
 vec2 nd=max(max(HR.xy-ur,ur-HR.zw),0.)*vec2(IA,1.)*R;x+=vec3(1.,.93,.78)*exp(-length(nd)*7.)*.42*(1.-in_)*smoothstep(.0,.12,g)*(1.-smoothstep(.62,.95,g));return x;}
void main(){float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54);vec3 c=vec3(0.);float day=smoothstep(.60,.72,uP);
 if(uP<.235){ // 떠오르며 내려다본다. 바닥이 아래에서 밀려 올라온다
  float w=sin(3.14159*clamp((uP-.02)/.19,0.,1.));for(int i=0;i<14;i++){float h=uP+(float(i)+j-7.)*.0042*w*w;float e=ease(0.,.235,h),k;vec3 a=vec3(0.),b=a;
   float ed=mix(1.40,-.40,ease(.066,.150,h)),tk=smoothstep(ed-.20,ed+.20,s.y);
   if(tk<1.){vec2 u=tip(s+vec2(0.,.34*e),1.32*e,.80,1.+.9*e,k);a=tx(sTA,clamp(u,.001,.999))*k;}
   if(tk>0.){vec2 u=tip(s-vec2(0.,.30*(1.-e)),-1.16*(1.-e),.52,1.+.60*(1.-e),k);b=textureLod(sTo,cov(clamp(u,0.,1.)),0.).rgb*k;}
   c+=mix(a,b,tk);}
  c/=14.;}
 else if(uP<.76){float g=clamp((uP-.27)/.37,0.,1.);g=mix(g,g*g*(3.-2.*g),.55);float ro=.17*sin(3.14159*g)+.05*g;
  float dv=.028*sin(3.14159*clamp((uP-.27)/.37,0.,1.));for(int i=0;i<9;i++){float h=clamp(g+(float(i)+j-4.5)/9.*dv,0.,1.);vec2 q=(s-.5)*vec2(uA,1.);q=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*q/(1.+.12*sin(3.14159*g))/(1.+.06*smoothstep(.27,.23,uP));c+=nest(q/vec2(uA,1.)+.5,h);}c/=9.;}
 // 구름: 머리 위에 있던 것이 발밑으로 내려앉는다
 if(uP>.53&&uP<.90){vec3 cc=mix(vec3(.46,.56,.74),vec3(1.,.995,.985),day);
  for(int i=0;i<5;i++){float f=float(i),q=(uP-.572-f*.026)/.17;if(q<=0.||q>=1.)continue;float z=exp(mix(log(6.),log(.70),q));float k=clouds(s,z,vec2(.13*f-.24,.17*f-.26),f*1.7+.4).r;float a=smoothstep(.03,.40,k)*smoothstep(0.,.25,q);c=mix(c,cc*mix(.50,1.12,smoothstep(.02,.62,k)),a*.96);}
  c=mix(c,vec3(1.),smoothstep(.655,.735,uP));}
 if(uP>.728){ // 도트로 그린 하늘에서 소풍 자리까지 내려온다
  float x=clamp((uP-.745)/.255,0.,1.),dn=mix(x*x*(3.-2.*x),1.-pow(1.-x,3.),.6);float ov=.20,y=s.y-(1.-dn)*(1.-ov*.2);          // 소풍 그림의 자리
  float ys=s.y*.80+.20*0.+dn*.20,pxl=uH/230.;vec2 cell=floor(gl_FragCoord.xy/pxl);float b=bay(cell);
  vec3 sk=textureLod(sSk,cov(vec2(s.x,clamp(ys,0.,1.))),0.).rgb;vec2 v=vec2(s.x,clamp(y,.004,1.));vec3 pc=tx(sTB,v);
  float m=dn>.995?1.:step(b,smoothstep(0.,ov,y))*step(0.,y);m=max(m,step(.5,texture(sMB,cB+(v-.5)*eB).r)*step(0.,y));vec3 n=mix(sk,pc,m);
  float rv=clamp((uP-.728)/.095,0.,1.),kk=clouds((floor(gl_FragCoord.xy/pxl)*pxl)/vec2(uH*uA,uH)*vec2(1.,-1.)+vec2(0.,1.),1.1,vec2(.1,.05),.6).r;c=mix(c,n,rv>=1.?1.:step(b*.75+kk*.45+.02,rv*1.25));}
 o=vec4(c,1.);}`);
/* 가루: 사진 층은 아직 부서지지 않은 자리와 이미 맺힌 자리만 보인다. 점 하나하나가 같은 시계를 쓴다 */
const DU=`uniform vec2 uN;uniform float uP;const float SH=.34;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float leave(vec2 id,vec2 a){float n=vn(a*vec2(3.2,2.6)+4.)*.55+vn(a*vec2(8.,6.4)+9.)*.28+vn(a*vec2(23.,19.))*.17;return ((1.-a.x)*.62+n*.42)*.52+h2(id+3.3)*h2(id+3.3)*.055-.04;}
float stay(vec2 id){return .315*(.80+.40*h2(id+17.7));}`;
const pDustP=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sCA,sCB;uniform vec2 cA,eA,cB,eB;out vec4 o;`+TX+DU+`
void main(){vec2 k=floor(s*uN);vec3 am=mix(textureLod(sCA,cA+(s-.5)*eA,7.5).rgb,textureLod(sCB,cB+(s-.5)*eB,7.5).rgb,smoothstep(.2,.8,uP))*.30*(1.1-.6*length(s-.5));vec3 c=am;
 vec2 i=k+vec2(floor(SH*uN.x),0.);float t=leave(i,(k+.5)/uN);if(uP<=t)c=tx(sTA,s);else{float t2=leave(k,(k+.5)/uN-vec2(floor(SH*uN.x)/uN.x,0.))+stay(k);if(uP>=t2)c=tx(sTB,s);}
 o=vec4(c,1.);}`);
const pDust=P(PJ+`uniform vec2 cA,eA;uniform float uT,uH,nx,big;uniform sampler2D sTA,sTB;out vec3 c;out float al;`+TX+DU+`
void main(){vec2 id=vec2(gl_VertexID%int(nx),gl_VertexID/int(nx)),b=(id+.5)/uN,a=b-vec2(floor(SH*uN.x)/uN.x,0.);float r=h2(id),q=h2(id+7.1),w=h2(id+13.7);
 float t0=leave(id,a),k=(uP-t0)/stay(id);if(k<=0.||k>=1.||(k<.5&&a.x<-.12&&k<.02)){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
 // 처음엔 결을 따라 스르르 떨어지고, 바람을 타고 흘러가 천천히 내려앉는다
 float e=k*k*(3.-2.*k),m=sin(3.14159*k),m2=m*m;vec2 p=mix(a,b,mix(e,k,.35));vec2 W=vec2((p.x-.5)*uA,.5-p.y);
 float far=r*r;W+=m*vec2(.055*sin(W.y*7.+uT*.5+q*2.5)+.10*(q-.5)*far,.070*sin(W.x*5.2+uT*.35+q*1.8)+.075+.16*(w-.42)*(.25+far));W+=m2*.016*vec2(sin(uT*1.7+r*40.),cos(uT*1.3+w*40.));
 float z=m*(.42*(w-.5)*(.4+far));vec4 P=pj(vec3(W*(${D}-z)/${D}*mix(1.,1.,m),z));gl_Position=P;
 float cell=uH/uN.y;gl_PointSize=max(1.,cell*mix(1.30,mix(.70,1.12,q*q)*(1.+z*.8),smoothstep(0.,.16,m)))*(1.+big*step(.9985,r)*m);
 vec3 A=a.x<0.?tx(sTB,clamp(b,0.,1.)):tx(sTA,clamp(a,0.,1.)),B=b.x>1.?A:tx(sTB,b);c=mix(A,B,smoothstep(.30,.80,k));float L=dot(c,vec3(.3,.55,.15));
 c=mix(c,vec3(1.06,.93,.80)*(L*1.05+.035),.30*m);c*=1.+m*(.22+.45*step(.93,q));al=mix(1.,.55+.45*w,smoothstep(0.,.3,m));if(b.x>1.)al*=1.-smoothstep(.45,.95,k);if(a.x<0.)al*=smoothstep(.05,.5,k);}`,
`in vec3 c;in float al;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.6)discard;o=vec4(c,al*(1.-smoothstep(.75,1.6,d)));}`);
/* 현우의 휴대폰 → 비상구. W: 지금 화면에 보이는 휴대폰 화면의 자리(가운데, 반높이) */
const pPhone=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sTX,sPh;uniform vec4 bx,p0;uniform vec2 off;uniform float uA,uP,hy,h0;out vec4 o;`+TX+`
const vec4 PR=vec4(.4375,.2412,.6225,.7647);const float PA=1.3072; // 확대 사진 속 화면의 자리, 사진의 가로세로
float rr(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ez(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
void main(){float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54);vec2 a1=vec2(uA,1.);
 float E=clamp((uP-.10)/.58,0.,1.);E=E*E*(3.-2.*E);E=mix(E,E*E,.35);float He=max(4.4,uA/.462*1.18),Hd=h0*exp(log(He/h0)*E);vec2 bc=(bx.xy+bx.zw)*.5,bh=(bx.zw-bx.xy)*.5;
 vec2 C=mix(p0.xy,vec2(.5),ez(.10,.52,uP));vec2 hd=vec2(.462*Hd/uA,Hd)*.5;                       // 휴대폰 화면의 반크기(화면 단위)
 // 휴대폰 밖: 골목 → 손에 든 휴대폰
 float zA=Hd/h0,dk=ez(.0,.26,uP),xf=max(smoothstep(.46,.62,Hd),uA<.9?smoothstep(.10,.20,uP):0.);vec3 A=vec3(0.),B=A,c;
 if(xf<1.){vec2 q=p0.xy+(s-C)/zA;vec2 bl=(q-p0.xy)*.018*sin(3.14159*clamp(E*2.2,0.,1.));for(int i=0;i<6;i++)A+=tx(sTA,clamp(q-bl*(float(i)+j)/6.,.001,.999));A/=6.;
  float L=max(A.r,max(A.g,A.b));A*=mix(1.,smoothstep(dk*1.02-.34,dk*1.02+.05,L)*.55+.02,smoothstep(0.,.3,dk))*(1.-.86*smoothstep(.45,1.,dk));
  // 화면에서 나온 빛이 손과 옷깃에 닿는다
  vec2 d=(s-C)*a1;float r=length(d*vec2(1.,.8))/Hd;A+=tx(sTA,clamp(q,0.,1.))*vec3(.85,.95,1.15)*exp(-r*1.5)*1.6*dk;}
 vec2 pc=(PR.xy+PR.zw)*.5,ps=vec2(PR.z-PR.x,PR.w-PR.y);vec2 up=pc+(s-C)/(hd*2.)*ps;
 if(xf>0.){float ed=min(min(up.x,1.-up.x)*1.0,min(up.y,1.-up.y));B=texture(sPh,clamp(up,.001,.999)).rgb*smoothstep(0.,.16,ed);}
 c=A*(1.-xf)+B*xf;
 // 화면 안쪽: 하얀 빛 → 문
 vec2 pp=(s-C)*a1,hh=hd*a1;pp.x-=pp.y*.085*(1.-xf);float sd=rr(pp,hh,hh.x*mix(.10,.24,xf)),px=1.3/900.,in_=1.-smoothstep(-px,px,sd);
 float sl=0.;{vec2 g=(s-C)*a1/Hd;sl=dot(g-p0.zw,vec2(.697,.717))*Hd*(1.-smoothstep(.15,.8,xf));in_*=mix(1.-smoothstep(-.006,.006,dot(g-p0.zw,vec2(.697,.717))),1.,smoothstep(.15,.8,xf));} // 어깨에 가린 아래쪽
 float on=ez(.02,.17,uP),k2=ez(.40,.76,uP);vec2 wc=mix(C,bc,k2),wh=exp(mix(log(hd),log(bh),k2));float Sb=max(1.,wh.y/bh.y);vec2 qb=bc+(s-wc)/Sb;
 vec3 scn=vec3(0.);
 if(k2>0.||in_>0.){vec3 b=tx(sTB,clamp(qb,0.,1.));vec2 O=bc,d=(qb-O)*a1;float r=length(d*vec2(.72,1.)),fl=max(qb.y-hy,0.)/(1.-hy);
  float g=clamp((uP-.46)/.46,0.,1.);g=g*g*(3.-2.*g);float t=mix(r*.92,max(r*.62,pow(fl,.6)*.95),smoothstep(hy-.03,hy+.10,qb.y)),F=g*1.75-.10,lit=smoothstep(F+.02,F-.42,t);
  vec3 ray=vec3(0.);float w=1.;vec2 st=(O-qb)/22.,q=qb+st*j;for(int i=0;i<22;i++){vec3 x=tx(sTB,clamp(q,0.,1.));float r2=length((q-O)*a1);ray+=max(x-.42,0.)*w*smoothstep(F+.05,F-.30,r2*.92);w*=.95;q+=st;}ray/=22.;
  scn=b*lit*mix(.75,1.,g)+ray*sin(3.14159*clamp((uP-.44)/.54,0.,1.))*1.7*vec3(.88,1.,1.02);
  vec2 nd=max(abs(s-wc)-wh,0.)*a1;float n=length(nd);scn+=vec3(.86,.96,1.)*(exp(-n*n*mix(60.,700.,k2))*.5+exp(-n*mix(7.,26.,k2))*.5)*(1.-smoothstep(.80,1.,uP));
  scn=1.-(1.-clamp(scn,0.,1.))*(1.-.0);
  float T=texture(sTX,qb+off).r,rt=length(d*vec2(.8,1.)),R=smoothstep(.62,.93,uP)*1.75,ln=smoothstep(R,R-.10,rt)*step(.001,R),hd_=exp(-pow((rt-R+.05)*22.,2.));
  scn=mix(scn,mix(b,vec3(1.),T),ln*T);scn+=vec3(.80,.96,1.)*T*hd_*.5;
  vec2 e=vec2(1.2)/vec2(1600.,900.),z=smoothstep(wh+e,wh-e,abs(s-wc));float dw=z.x*z.y;float rc=1.-smoothstep(-px,px,rr((s-wc)*a1,wh*a1,wh.x*uA*.24*(1.-k2)));dw=mix(rc,dw,k2);
  scn=mix(scn,vec3(1.),dw);
  scn=mix(scn,mix(b,vec3(1.),T),smoothstep(.95,1.,uP));}
 vec3 live=xf<1.?tx(sTA,clamp(p0.xy+(s-C)/zA,0.,1.)):vec3(1.);
 c=mix(c,mix(mix(live,c,.0),scn,on),in_*mix(on,1.,xf));
 float hal=max(max(sd,0.),sl*2.2);c+=vec3(.84,.94,1.)*on*(1.-smoothstep(.55,.85,uP))*(1.-in_)*(exp(-hal/(Hd*.10))*.34+exp(-hal/(Hd*.42))*.20);
 o=vec4(mix(c,scn,smoothstep(.70,.74,uP)),1.);}`);
/* ㅜ 기둥이 진짜 문이 된다. 안쪽으로 열리고, 그 너머가 상영관이다. 앞에 선 사람은 문보다 앞에 있다 */
const pDoor=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sM;uniform vec4 bx,rc;uniform vec3 rl;uniform vec2 off;uniform float uA,uP;out vec4 o;`+TX+`
float ez(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
void main(){vec2 a1=vec2(uA,1.),O=(bx.xy+bx.zw)*.5,hf=(bx.zw-bx.xy)*.5;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54);
 float e=clamp((uP-.24)/.70,0.,1.),Zm=max(1./hf.x,1./hf.y)*.60;e=e*e*(1.65-.65*e);float Z=exp(log(Zm)*e);vec2 C=mix(O,vec2(.5),smoothstep(0.,.8,e)),q=O+(s-C)/Z;
 float sp=.11*sin(3.14159*clamp(e*1.05,0.,1.));vec3 c=vec3(0.);for(int i=0;i<14;i++){float k=(float(i)+j)/14.;c+=tx(sTA,clamp(O+(q-O)*(1.-sp*k),0.,1.));}c/=14.;vec3 c0=c;
 float th=1.44*ez(.07,.46,uP),op=smoothstep(.05,.34,uP),mat=smoothstep(.0,.09,uP);              // 문이 열린 각도
 vec2 px=vec2(1.1)/((bx.zw-bx.xy)*Z*vec2(1600.,900.)),p=(q-bx.xy)/(bx.zw-bx.xy);
 // 문밖으로 쏟아지는 빛
 vec2 nd=max(max(bx.xy-q,q-bx.zw),0.)*a1*Z;float dn=length(nd);vec3 G=vec3(1.,.985,.95);c+=G*op*(exp(-dn*10.)*.45+exp(-dn*2.6)*.20*e*2.)*(1.-smoothstep(.75,.95,e));
 float fy=(q.y-bx.w)*Z,wd=hf.x*Z+max(fy,0.)*.9;float bm=step(0.,fy)*smoothstep(wd*1.15,wd*.5,abs((q.x-O.x-.10*fy/Z)*Z))*exp(-fy*1.7);c+=G*op*bm*.50;
 // 문틀: 벽의 두께
 float jw=.075,in0=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);vec2 sm=smoothstep(-px,px,p)*smoothstep(-px,px,1.-p);float hole=sm.x*sm.y;
 // 문 너머
 vec2 w0=vec2(hf.x*2.*Z,hf.y*2.*Z);float Zc=clamp(max(w0.y*1.05,w0.x*.75),.30,1.);vec2 qb=vec2(.5)+(s-C)/Zc;vec3 hall=tx(sTB,clamp(qb,0.,1.));float wh=1.-smoothstep(.30,.86,uP);vec3 inn=1.-(1.-hall)*(1.-G*(.10+.90*wh*wh*(3.-2.*wh)));
 vec3 jb=mix(vec3(.62,.63,.64),vec3(.98,.98,.96),smoothstep(0.,1.,op))*(.72+.28*p.y);float jr=step(1.-jw*op*(1.-smoothstep(.55,.9,e)),p.x),jt=step(p.y,jw*.34*op*(1.-smoothstep(.55,.9,e))+(p.x-1.+jw*op)*.0);
 inn=mix(inn,jb*.86,max(jr,jt)*op);
 // 문짝: 왼쪽 경첩, 안쪽으로 열린다. 원근대로 먼 쪽이 짧다
 float cs=cos(th),sn=sin(th),K=.62,t=p.x/max(cs-p.x*K*sn,1e-4),hs=1./(1.+K*t*sn),yc=.42,yy=(p.y-yc)/hs+yc;
 float tx_=px.x*(1.+t*2.)/max(cs,.08),lf=step(0.,t)*(1.-smoothstep(1.-tx_,1.+tx_,t))*smoothstep(-px.y,px.y,yy)*smoothstep(-px.y,px.y,1.-yy);
 float sh=mix(1.,.46,sn);vec3 lc=vec3(.80,.815,.83)*sh;
 vec2 g=vec2(t,yy);vec2 r1=abs(g-vec2(.5,.27))-vec2(.33,.18),r2=abs(g-vec2(.5,.735))-vec2(.33,.20);float ln=min(abs(max(r1.x*.42,r1.y)),abs(max(r2.x*.42,r2.y)));lc*=1.-.13*(1.-smoothstep(.0,.012+px.y,ln))*mat;lc*=1.+.06*(1.-smoothstep(.010,.026+px.y,ln));
 vec2 hb=abs(g-vec2(.86,.505))-vec2(.085,.0085);lc=mix(lc,vec3(.13,.135,.15),(1.-smoothstep(0.,.006+px.y,max(hb.x,hb.y)))*mat);vec2 hr=(g-vec2(.905,.505))*vec2(.43,1.);lc=mix(lc,vec3(.13,.135,.15),(1.-smoothstep(.016,.020+px.y,length(hr)))*mat);
 lc+=G*(.55*pow(clamp(t,0.,1.),5.)*sn+.12*sn);lc=mix(vec3(1.),lc,mat);
 float ed=(1.-smoothstep(1.,1.+.055*sn/max(cs,.12)+tx_,t))*step(1.,t)*smoothstep(-px.y,px.y,yy)*smoothstep(-px.y,px.y,1.-yy);
 inn=mix(inn,vec3(.96,.955,.93),ed*mat);inn=mix(inn,lc,lf*(1.-smoothstep(.72,.95,e)));
 vec3 d=mix(c,inn,hole);
 // 앞에 선 사람은 문과 겹치지 않는다: 같은 자리의 오려 낸 면으로 다시 덮는다
 vec2 u=rl.xy+(rc.xy+(q-.5)*rc.zw-rl.xy)/rl.z+off;float M=texture(sM,u).r;d=mix(d,mix(c0,c,.16)*(1.-.10*op),smoothstep(.10,.90,M));
 o=vec4(mix(d,hall,smoothstep(.90,1.,uP)),1.);}`);
/* 헤드셋: 안쪽 그림(렌즈 자리는 뚫림)을 화면 앞에 두고 뒤로 물러났다가 위로 벗는다 */
const pLift=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sH;uniform vec4 lensL,lensR;uniform vec2 off;uniform float uA,uP,fit,sc,per,open,see,blur,ex,dark,sw;out vec4 o;`+TX+`
vec2 hu(vec2 s){vec2 p=(s-.5)*vec2(uA,1.)-off;p*=1.+per*p.y;return p/vec2(1.7778,1.)/sc+.5;} // 화면 → 헤드셋 그림
float ell(vec2 u,vec4 e,float g){vec2 d=(u-e.xy)/(e.zw*g);return length(d);}
vec3 soft(sampler2D t,vec2 s,float r){if(r<.0006)return tx(t,s);vec3 c=vec3(0.);float n=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54)*6.283;for(int i=0;i<22;i++){float f=(float(i)+.5)/22.,a=float(i)*2.39996+j;vec3 x=tx(t,clamp(s+vec2(cos(a),sin(a))*sqrt(f)*r/vec2(uA,1.),.001,.999));float w=1.+2.*smoothstep(.75,1.,max(x.r,max(x.g,x.b)));c+=x*w;n+=w;}return c/n;}
void main(){vec3 w=soft(sTB,s,blur)*ex;
 vec2 u=hu(s);vec4 h=vec4(0.);float N=0.;float jt=fract(sin(dot(gl_FragCoord.xy,vec2(39.3,11.1)))*43758.5)-.5;for(int i=0;i<9;i++){vec2 v=u+vec2(0.,((float(i)+jt)/8.-.5)*sw);vec2 in_=step(vec2(0.),v)*step(v,vec2(1.));vec4 x=texture(sH,v)*in_.x*in_.y;x.rgb*=x.a;h+=x;N+=1.;}h/=N;
 h.rgb*=mix(.62,1.05,(1.-smoothstep(.0,.95,u.y)))*mix(1.,1.5,dark);
 // 렌즈: 처음엔 화면 전체, 물러날수록 두 렌즈만큼만 남는다
 float gL=mix(1.,9.,open),el=ell(u,vec4(mix(lensL.xy,vec2(.5,lensL.y),open),lensL.zw),gL),er=ell(u,vec4(mix(lensR.xy,vec2(.5,lensR.y),open),lensR.zw),gL);
 float e=min(el,er),fw=fwidth(e)*1.2,m=max((1.-smoothstep(1.-fw,1.+fw,e))*step(.001,open),(1.-h.a)*(1.-smoothstep(1.16,1.24,min(ell(u,lensL,1.),ell(u,lensR,1.)))));
 vec2 q=(s-.5-off/vec2(uA,1.))/fit+.5;vec2 k=(q-.5);float rd=smoothstep(.55,1.,e)*(1.-open);q=.5+k*(1.+rd*.16);
 vec3 a;a.r=tx(sTA,clamp(q+k*rd*.022,.001,.999)).r;a.g=tx(sTA,clamp(q,.001,.999)).g;a.b=tx(sTA,clamp(q-k*rd*.022,.001,.999)).b;
 a*=mix(1.,(1.-smoothstep(.70,1.02,e)),1.-open)*see;a+=vec3(.05,.13,.15)*(1.-open)*(1.-see*.6)*(1.-smoothstep(.2,1.,e));
 vec3 c=mix(w,h.rgb/max(h.a,.001),h.a);c=mix(c,a,m);o=vec4(c,1.);}`);
/* 4x4 (열 우선) */
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o;},
 tr=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],sc=(x,y,z=1)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],ry=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},rx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},rz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];},m=(...a)=>a.reduce(mul);
const VAO=gl.createVertexArray();
const DEF={uv:[0,0,1,1],rot:[0,0],k:0,kb:2,L:1,al:1,edge:0,glow:0,col:[0,0,0],cb:[.03,.03,.04],tint:[1,1,1],sT:0,sTb:1};
let A=1;const pan=o=>{set(pPan,{uA:A,...DEF,...o});if(o.tex)bind(0,o.tex);if(o.texb)bind(1,o.texb);gl.uniform1i(pPan.u('sT'),0);gl.uniform1i(pPan.u('sTb'),1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
const full=()=>gl.drawArrays(gl.TRIANGLES,0,3);
const NEED={fly:['x-top','x-roof','x-air','x-cloud','x-psky'],phone:['x-ph'],lid:['x-lid'],lift:['x-lens']},T={};
const need=k=>Promise.all((NEED[k]||[]).map(n=>T[n]?.p||(T[n]={p:H.pic(n).then(i=>{T[n].t=H.tex(i);})}).p));
const F={
 turn(p,c){const ny=c.tall?96:72,nx=Math.round(ny*A),K=sm(0,.26,p)*(1-sm(.74,1,p)),th=PI*io((p-.16)/.68),fit=c.tall?.92:Math.min(1,A/1.35);
  pan({k:4,M:m(sc(A,1)),col:[.10,.13,.22],cb:[.015,.018,.035]});gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);bind(0,c.A);bind(1,c.B);bind(2,c.dA);bind(3,c.dB);
  set(pVox,{uA:A,uN:[nx,ny],cA:c.Ra.c,eA:c.Ra.e,cB:c.Rb.c,eB:c.Rb.e,uK:K,uH:.36,uTh:th,uTx:.24*K,uSc:mix(1,.74*fit,K)});['sTA','sTB','sDA','sDB'].forEach((n,i)=>gl.uniform1i(pVox.u(n),i));gl.drawArraysInstanced(gl.TRIANGLES,0,36,nx*ny);},
 lid(p,c){const R=c.tall?1:0,wx=R?.6575:.7516,wy=R?.7516:.6575,s=mix(1,.60,sm(0,.26,p)*(1-sm(.74,1,p))),pw=A*s,ph=s,lw=pw/wx,lh=ph/wy,t=.15*s*sm(0,.2,p)*(1-sm(.8,1,p))+.004;
  const cA_=-2.15*(1-eo(p/.27)),cB_=-2.15*eo((p-.70)/.30)*1,th=PI*io((p-.36)/.32),lift=Math.sin(PI*cl((p-.34)/.36)),hit=Math.exp(-Math.pow((p-.285)/.016,2));
  pan({k:4,M:m(sc(A,1)),col:[.36,.25,.18],cb:[.07,.045,.035]});
  const G=m(tr(0,-.004*hit,-.10*lift-.02*hit),rx(.30*lift),ry(th),rz(.012*hit));
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  const sd=.55+.45*Math.abs(Math.cos(th));
  pan({k:0,kb:2,cb:[.80,.86,.92],tex:c.A,M:m(G,tr(0,0,t/2),sc(pw,ph)),L:sd});
  pan({k:0,kb:2,cb:[.80,.86,.92],tex:c.B,M:m(G,ry(PI),tr(0,0,t/2),sc(pw,ph)),L:sd});
  if(t>.02){const e=[.74,.84,.95];gl.enable(gl.BLEND);for(const[a,w,o]of[[0,ph,pw],[PI/2,pw,ph],[PI,ph,pw],[-PI/2,pw,ph]])pan({k:2,col:e,cb:e,L:.35+.55*Math.abs(Math.sin(th+a)),al:.50,M:m(G,rz(a),tr(o/2,0,0),ry(PI/2),sc(t,w))});}
  // 뚜껑 두 장: 멀리 있는 쪽부터
  gl.enable(gl.BLEND);gl.depthMask(false);const L=(side,op)=>{const vis=side?sm(.44,.50,p):1-sm(.52,.58,p);if(vis<.01)return;const g=side?m(G,ry(PI)):G;pan({k:1,kb:1,tex:T['x-lid'].t,rot:[R,0],al:vis,glow:side?0:.9*cl((p-.27)/.12)*(1-sm(.36,.42,p)),L:sd,M:m(g,tr(0,lh/2,t/2+.012),rx(op),tr(0,-lh/2,0),sc(lw,lh))});};
  const near=Math.cos(th)>0;near?(L(1,cB_),L(0,cA_)):(L(0,cA_),L(1,cB_));gl.depthMask(true);},
 lift(p,c){const a=io(p/.50),op=Math.pow(1-a,1.6),gl_1=mix(1,9,op),b=cl((p-.54)/.34),l=b*b*(3-2*b),v=sm(0,.5,b)*(1-sm(.5,1,b)),S1=c.tall?Math.max(.62,A*1.18/1.7778*1.5):Math.max(.98,A/1.7778*.98),sc=mix(S1*3.1,S1,a)*(1+.10*l);
  bind(0,c.A);bind(1,c.B);bind(2,T['x-lens'].t);set(pLift,{uA:A,uP:p,fit:Math.max(.62*S1,2*Math.min(.5,(mix(.1353,0,op)+.0842*gl_1)*sc*1.7778/A),2*Math.min(.5,(.1444*gl_1+.053)*sc)),sc,off:[0,mix(0,-(.62*S1+.62),l)-.0*a],per:.55*l,open:op,see:1-sm(.46,.60,p),blur:mix(.030,0,sm(.60,.95,p)),ex:mix(1.55,1,sm(.58,.92,p))*sm(.10,.34,p),dark:sm(.55,.75,p),sw:.10*v,lensL:[.3647,.5529,.0842,.1444],lensR:[.6353,.5529,.0842,.1444]});
  gl.uniform1i(pLift.u('sTA'),0);gl.uniform1i(pLift.u('sTB'),1);gl.uniform1i(pLift.u('sH'),2);full();},
 fly(p,c){bind(0,c.A);bind(1,c.B);['x-top','x-roof','x-air','x-cloud','x-psky'].forEach((n,i)=>bind(2+i,T[n].t));bind(7,c.qb.M);set(pFly,{uA:A,uP:p,uT:c.time,uH:gl.drawingBufferHeight,cB:c.Rb.c,eB:c.Rb.e});['sTA','sTB','sTo','sRo','sAi','sCl','sSk','sMB'].forEach((n,i)=>gl.uniform1i(pFly.u(n),i));full();},
 dust(p,c){const H_=gl.drawingBufferHeight,ny=Math.round(cl(H_/2,300,c.lite?380:620)),nx=Math.round(ny*A),sx=Math.floor(.34*nx),u={uA:A,uN:[nx,ny],uP:p,cA:c.Ra.c,eA:c.Ra.e,cB:c.Rb.c,eB:c.Rb.e,uT:c.time,uH:H_,nx:nx+sx,big:1.6};
  gl.disable(gl.DEPTH_TEST);[c.A,c.B,c.qa.C,c.qb.C].forEach((x,i)=>bind(i,x));set(pDustP,u);['sTA','sTB','sCA','sCB'].forEach((n,i)=>gl.uniform1i(pDustP.u(n),i));full();
  gl.enable(gl.BLEND);set(pDust,u);['sTA','sTB'].forEach((n,i)=>gl.uniform1i(pDust.u(n),i));gl.drawArrays(gl.POINTS,0,(nx+sx)*ny);gl.disable(gl.BLEND);},
 phone(p,c){bind(0,c.A);bind(1,c.B);bind(2,c.TX);bind(3,T['x-ph'].t);set(pPhone,{uA:A,uP:p,bx:c.box,p0:[...c.ph.c,...c.ph.e],h0:c.ph.h,off:c.off,hy:c.hy});['sTA','sTB','sTX','sPh'].forEach((n,i)=>gl.uniform1i(pPhone.u(n),i));full();},
 door(p,c){bind(0,c.A);bind(1,c.B);bind(2,c.qa.M);set(pDoor,{uA:A,uP:p,bx:c.box,rc:[...c.Ra.c,...c.Ra.e],rl:[...c.La,c.ZA],off:[c.m[0]*c.Ra.e[0]*.0055,c.m[1]*c.Ra.e[1]*.0055]});['sTA','sTB','sM'].forEach((n,i)=>gl.uniform1i(pDoor.u(n),i));full();}
};
return {need,ready:k=>(NEED[k]||[]).every(n=>T[n]?.t),resize(a){A=a;},
 draw(k,p,c){A=c.A_;gl.bindVertexArray(VAO);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(0,c.A);bind(1,c.B);F[k](cl(p),c);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};
};
