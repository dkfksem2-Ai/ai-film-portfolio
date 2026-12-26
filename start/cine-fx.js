/* 장면 전환. 앞 장면과 뒤 장면을 각각 한 장으로 그려 둔 뒤(텍스처 A·B), 작품 내용에 맞는 입체 동작으로 바꾼다.
   fly   피닉스맨 → 1999  등 뒤의 빛 속으로 들어가면 데모릴의 빛나는 나무. 뿌리 아래 알에서 DNA가 솟고, 그 속을 지나면 분홍빛이 벚꽃이 되어 1999년이다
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
const pFly=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sTr,sEg,sDs,sDn;uniform vec2 L0;uniform float uA,uP,uT,uH;out vec4 o;`+TX+`
float ease(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*x*(x*(6.*x-15.)+10.);}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
/* 화면 → 그림. IA 그림 비율, c 화면 한가운데에 올 자리, z 배율 */
vec2 uvo(vec2 q,float IA,vec2 c,float z){vec2 e=(uA>IA?vec2(1.,IA/uA):vec2(uA/IA,1.))/z;vec2 m=clamp(c,e*.5+.002,1.-e*.5-.002);return m+(q-.5)*e;}
vec3 tree(vec2 q,float k,float ex){ // k 0 나무 심장의 빛 → 1 나무 전체 → 2 알
 float z=k<1.?exp(mix(log(5.2),log(1.04),k)):exp(mix(log(1.04),log(3.52),k-1.));vec2 c=k<1.?mix(vec2(.514,.272),vec2(.505,.50),k):mix(vec2(.505,.50),vec2(.511,.688),smoothstep(0.,.55,k-1.));
 vec2 u=uvo(q,1.7778,c,z);vec3 x=texture(sTr,u).rgb;float L=max(x.r,max(x.g,x.b)),S=L-min(x.r,min(x.g,x.b));
 vec3 lo=textureLod(sTr,u,4.6).rgb;float pt=smoothstep(.10,.34,L-max(lo.r,max(lo.g,lo.b))*1.12),g=vn(u*vec2(34.,19.));x*=1.+pt*.75*sin(uT*(1.3+1.2*g)+g*15.);
 vec2 d=(u-vec2(.514,.272))*vec2(1.7778,1.);x+=vec3(.86,.95,1.)*ex*(exp(-dot(d,d)*34.)*1.3+exp(-length(d)*3.2)*.55);return x;}
vec3 cell(float i,vec2 u){return textureLod(sDs,(vec2(mod(i,4.),floor(i/4.))+clamp(u,.004,.996))/vec2(4.,6.),0.).rgb;}
vec3 egg(vec2 q,float f,float z,vec2 c){vec2 u=uvo(q,1.8623,c,z);vec3 x;
 if(f<=0.){x=texture(sEg,u).rgb;}else{float i=floor(f),w=smoothstep(0.,1.,f-i);x=mix(cell(i,u),cell(min(i+1.,17.),u),w);x=mix(texture(sEg,u).rgb,x,smoothstep(0.,1.2,f));x=mix(x,texture(sDn,u).rgb,smoothstep(16.2,17.,f));}
 return x;}
/* DNA 한 가닥. p 축이 가로인 좌표, 두 줄과 그 사이 다리. 불꽃처럼 결이 흔들린다 */
vec3 helix(vec2 p,float ph,float w,float hot){p+=vec2(vn(p*3.1+vec2(uT*.35,-uT*.9)),vn(p*3.1+vec2(7.,-uT*1.1)))*.09-.045;float K=3.3,R=.30,a=p.x*K+ph,y1=R*sin(a),z1=cos(a),s1=1./sqrt(1.+R*R*K*K*z1*z1);
 float d1=abs(p.y-y1)*s1,d2=abs(p.y+y1)*s1,f1=.62+.38*z1,f2=.62-.38*z1;vec3 c=vec3(0.);float W1=w*(.7+.6*f1),W2=w*(.7+.6*f2);
 c+=(vec3(1.,.80,.96)*W1*W1/(d1*d1+W1*W1)+vec3(.98,.30,.86)*exp(-d1*7.)*.42)*f1+(vec3(1.,.84,.92)*W2*W2/(d2*d2+W2*W2)+vec3(.55,.34,1.)*exp(-d2*7.)*.42)*f2;
 float n=K/3.14159*5.,q=p.x*n+ph*5./3.14159,i=floor(q),xi=(i+.5-ph*5./3.14159)/n,ye=R*sin(xi*K+ph),dx=abs(q-i-.5)/n,in_=smoothstep(abs(ye)+.02,abs(ye)-.02,abs(p.y));vec3 rc=mix(vec3(1.,.62,.46),vec3(.62,.58,1.),smoothstep(-ye,ye,p.y+1e-4));
 c+=rc*in_*(w*w*.5/(dx*dx+w*w*.5)*.85+exp(-dx*26.)*.18)*(.55+.45*abs(cos(xi*K+ph)));float fl=vn(vec2(p.x*5.,p.y*2.4-uT*1.7)),up=smoothstep(.7,.05,abs(p.y-.12));c+=mix(vec3(.95,.24,.80),vec3(1.,.55,.38),fl)*pow(fl,3.)*up*.30*hot;return c;}
mat2 rt(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 dive(vec2 q,float k){ // k 0..1 DNA 속으로
 vec2 p=(q-.5)*vec2(uA,1.);p.y=-p.y;vec3 c=mix(vec3(.10,.03,.16),vec3(.26,.05,.24),vn(p*1.3+uT*.05))*(.6+.6*exp(-dot(p,p)*1.4));
 for(int i=0;i<3;i++){float f=float(i),z=exp(mix(log(.42),log(6.5),clamp(k*1.05-f*.20,0.,1.)))*(1.-.16*f);if(k*1.05<f*.20)continue;float a=.16-.52*f+k*(.5-.35*f),fo=smoothstep(3.2,6.5,z);vec2 r=rt(a)*(p-vec2(.10*f,-.13*f+.05))/z*1.9;c+=helix(r,uT*.55+f*2.1+k*5.,(.013+.05*fo)*(1.+.5*f),1.-fo)*(1.-smoothstep(4.6,6.4,z))*(1.-.22*f)*smoothstep(0.,.10,k*1.05-f*.20);}
 for(int i=0;i<22;i++){float f=float(i),h=h1(vec2(f,3.)),v=fract(h+k*1.5+uT*.03),z=.25+v*v*3.2;vec2 b=(vec2(h1(vec2(f,1.)),h1(vec2(f,2.)))-.5)*vec2(uA*1.1,1.1)*z;float d=length(p-b),R=.0035+.012*v*v*(1.+h);c+=mix(vec3(1.,.52,.86),h>.6?vec3(.45,.82,1.):vec3(1.,.72,.42),step(.35,h))*(R*R/(d*d+R*R))*sin(3.1416*v)*.75;}
 return c;}
vec3 view(vec2 q,float p){vec3 c=vec3(0.);
 if(p<.18){float k=ease(0.,.17,p),z=exp(k*1.45);vec2 a=L0+(q-L0)/z;c=tx(sTA,clamp(a,.001,.999));}
 if(p>=.14&&p<.60){float k=p<.36?ease(.12,.335,p):1.+ease(.355,.575,p);vec3 t=tree(q,k,1.-ease(.15,.33,p));c=p<.18?mix(c,t,smoothstep(.150,.178,p)):t;}
 float m=smoothstep(.505,.565,p);if(m>0.&&p<.90){float f=clamp((p-.585)/.155,0.,1.)*17.,y=smoothstep(.735,.86,p),zt=exp(mix(log(1.04),log(3.52),ease(.355,.575,p)))/3.52,z=mix(1.03*mix(zt,1.,.0),1.03,1.)*exp(1.75*y*y)*(1.+.05*smoothstep(.56,.74,p));vec2 cc=mix(vec2(.500,.545),vec2(.478,.42),smoothstep(.62,.80,p));
  vec3 e=egg(.5+(q-.5)/mix(zt,1.,smoothstep(.50,.575,p)),f,z,cc);c=mix(c,e,m);}
 float d=smoothstep(.775,.845,p);if(d>0.){vec3 v=dive(q,clamp((p-.765)/.215,0.,1.));c=mix(c*(1.-.15*d),v,d);c+=v*.5*d*(1.-d);}
 return c;}
void main(){float j=h1(gl_FragCoord.xy);vec2 q=s;
 // 끝: 빛 알갱이가 네모 점이 되고, 점마다 벚꽃 핀 1999년으로 바뀐다
 float e=smoothstep(.905,.955,uP),nb=mix(300.,104.,smoothstep(.90,.95,uP));vec2 N=vec2(floor(nb*uA+.5),nb),ce=(floor(s*N)+.5)/N;if(uP>.90)q=mix(s,ce,step(.0,uP-.905));
 vec3 c=vec3(0.);
 if(uP<.20){float k=smoothstep(.0,.15,uP);int n=k>0.&&uP<.175?14:1;for(int i=0;i<n;i++){float f=(float(i)+j)/float(n);vec2 a=n>1?L0+(q-L0)*(1.-f*.42*k):q;c+=view(a,uP)*(n>1?1.+k*f*.8:1.);}c/=float(n);
  vec2 d=(s-L0)*vec2(uA,1.);float r=length(d),an=atan(d.y,d.x),ry=pow(vn(vec2(an*9.,uT*.25)),2.)*.8+pow(vn(vec2(an*31.,3.+uT*.4)),3.);float a=smoothstep(.01,.155,uP);
  c+=vec3(1.,.985,.95)*(exp(-r*r/(.004+.55*a*a))*a*1.5+ry*a*1.25*exp(-r*mix(3.2,.6,a)));}
 else{float bl=smoothstep(.40,.47,uP)*(1.-smoothstep(.53,.60,uP))*.028+smoothstep(.78,.83,uP)*(1.-smoothstep(.86,.90,uP))*.10;int n=bl>.004?8:1;for(int i=0;i<n;i++){float f=n>1?(float(i)+j)/float(n)-.5:0.;c+=view(.5+(q-.5)*(1.+f*bl*2.),uP);}c/=float(n);}
 // 알이 깨어나는 순간의 번쩍임
 c+=vec3(1.,.45,.90)*exp(-pow((uP-.632)/.016,2.))*.35*exp(-length((s-vec2(.5,.42))*vec2(uA,1.))*2.2);
 c=mix(min(c,.82),.82+.18*(1.-exp(-(c-.82)*3.6)),step(.82,c));
if(uP<.25)c=mix(c,vec3(1.,.998,.992),smoothstep(.105,.150,uP)*(1.-smoothstep(.172,.245,uP)));
 if(uP>.90){float h=h1(floor(s*N)*1.7+3.),pk=max(c.r,max(c.g,c.b)),th=.915+.060*h-.018*smoothstep(.3,1.,pk),a=smoothstep(th,th+.022,uP);vec3 b=mix(tx(sTB,ce),tx(sTB,s),smoothstep(.955,.992,uP));c=mix(c,b,a);c+=vec3(1.,.70,.86)*exp(-pow((uP-th-.012)/.012,2.))*.55*(1.-smoothstep(.96,.99,uP));}
 c+=(j-.5)/255.;o=vec4(c,1.);}`);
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
const pPhone=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sTX,sPh,sPm,sMB;uniform vec4 rc,rb;uniform vec3 rl;uniform vec4 mo;uniform vec4 bx,p0;uniform vec2 off;uniform float uA,uP,hy,h0;out vec4 o;`+TX+`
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
 if(xf<.85){vec2 qa=p0.xy+(s-C)/zA,r_=rc.xy+(qa-.5)*rc.zw,u=(rl.xy+(r_-rl.xy)/rl.z+mo.xy)*vec2(3061.,1312.);u=(u-vec2(1700.,560.))/vec2(560.,500.);float M=all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))?texture(sPm,u).r:0.;in_=mix(M,in_,smoothstep(.15,.8,xf));}
 float sl=0.;{vec2 g=(s-C)*a1/Hd;sl=dot(g-p0.zw,vec2(.595,.8035))*Hd*(1.-smoothstep(.15,.8,xf));} // 어깨에 가린 아래쪽
 float on=ez(.02,.17,uP),k2=ez(.40,.76,uP);vec2 wc=mix(C,bc,k2),wh=exp(mix(log(hd),log(bh),k2));float Sb=max(1.,wh.y/bh.y);vec2 qb=bc+(s-wc)/Sb;
 vec3 scn=vec3(0.);
 if(k2>0.||in_>0.){vec3 b=tx(sTB,clamp(qb,0.,1.));vec2 O=bc,d=(qb-O)*a1;float r=length(d*vec2(.72,1.)),fl=max(qb.y-hy,0.)/(1.-hy);
  float g=clamp((uP-.46)/.46,0.,1.);g=g*g*(3.-2.*g);float t=mix(r*.92,max(r*.62,pow(fl,.6)*.95),smoothstep(hy-.03,hy+.10,qb.y)),F=g*1.75-.10,lit=smoothstep(F+.02,F-.42,t);
  vec3 ray=vec3(0.);float w=1.;vec2 st=(O-qb)/22.,q=qb+st*j;for(int i=0;i<22;i++){vec3 x=tx(sTB,clamp(q,0.,1.));float r2=length((q-O)*a1);ray+=max(x-.42,0.)*w*smoothstep(F+.05,F-.30,r2*.92);w*=.95;q+=st;}ray/=22.;
  scn=b*lit*mix(.75,1.,g)+ray*sin(3.14159*clamp((uP-.44)/.54,0.,1.))*1.7*vec3(.88,1.,1.02);
  vec2 nd=max(abs(s-wc)-wh,0.)*a1;float n=length(nd);scn+=vec3(.86,.96,1.)*(exp(-n*n*mix(60.,700.,k2))*.5+exp(-n*mix(7.,26.,k2))*.5)*(1.-smoothstep(.80,1.,uP));
  scn=1.-(1.-clamp(scn,0.,1.))*(1.-.0);
  float T=texture(sTX,qb+off).r,rt=length(d*vec2(.8,1.)),R=smoothstep(.62,.93,uP)*1.75,ln=smoothstep(R,R-.10,rt)*step(.001,R),hd_=exp(-pow((rt-R+.05)*22.,2.));
  
  // ㅜ의 테두리: 뒤의 빛이 아무리 세도 획 둘레에는 그늘이 남아 글자가 묻히지 않는다
  float kp=smoothstep(.62,.74,uP),hT=0.;for(int i=0;i<12;i++){float a_=float(i)*.5236+j;hT+=texture(sTX,qb+off+vec2(cos(a_)/uA,sin(a_))*.0085*(.45+.55*fract(float(i)*.618))).r;}hT=hT/12.*ln;float hD=exp(-n*105.)*(1.-smoothstep(-.02,.02,bx.y-qb.y));scn*=1.-.50*kp*max(smoothstep(0.,.75,hT),hD)*(1.-T);
  scn=mix(scn,mix(b,vec3(1.),T),ln*T);scn+=vec3(.80,.96,1.)*T*hd_*.5;
  vec2 e=vec2(1.2)/vec2(1600.,900.),z=smoothstep(wh+e,wh-e,abs(s-wc));float dw=z.x*z.y;float rc=1.-smoothstep(-px,px,rr((s-wc)*a1,wh*a1,wh.x*uA*.24*(1.-k2)));dw=mix(rc,dw,k2);
  scn=mix(scn,vec3(1.),dw);
  // 두 사람: 손끝과 소매까지 윤곽이 살아 있게 빛보다 앞에 세우고, 빛 쪽 가장자리에만 가는 테두리 빛을 준다
  {vec2 ub=rb.xy+(qb-.5)*rb.zw+mo.zw,dl=normalize((O-qb)*a1+1e-5)/a1*rb.zw;float Mp=texture(sMB,ub).r,e1=clamp(Mp-textureLod(sMB,ub+dl*.0075,1.5).r,0.,1.);
   vec3 ps=b*mix(.55,1.,smoothstep(.55,.95,uP))+vec3(.84,.97,1.)*e1*(1.-smoothstep(.90,1.,uP))*1.1;scn=mix(scn,ps,smoothstep(.35,.75,Mp)*kp);}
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
const NEED={fly:['x-tree','x-egg','x-dnas','x-dna'],phone:['x-ph','x-phm'],lid:['x-lid'],lift:['x-lens']},T={};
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
 fly(p,c){bind(0,c.A);bind(1,c.B);['x-tree','x-egg','x-dnas','x-dna'].forEach((n,i)=>bind(2+i,T[n].t));set(pFly,{uA:A,uP:p,uT:c.time,uH:gl.drawingBufferHeight,L0:c.L0});['sTA','sTB','sTr','sEg','sDs','sDn'].forEach((n,i)=>gl.uniform1i(pFly.u(n),i));full();},
 dust(p,c){const H_=gl.drawingBufferHeight,ny=Math.round(cl(H_/2,300,c.lite?380:620)),nx=Math.round(ny*A),sx=Math.floor(.34*nx),u={uA:A,uN:[nx,ny],uP:p,cA:c.Ra.c,eA:c.Ra.e,cB:c.Rb.c,eB:c.Rb.e,uT:c.time,uH:H_,nx:nx+sx,big:1.6};
  gl.disable(gl.DEPTH_TEST);[c.A,c.B,c.qa.C,c.qb.C].forEach((x,i)=>bind(i,x));set(pDustP,u);['sTA','sTB','sCA','sCB'].forEach((n,i)=>gl.uniform1i(pDustP.u(n),i));full();
  gl.enable(gl.BLEND);set(pDust,u);['sTA','sTB'].forEach((n,i)=>gl.uniform1i(pDust.u(n),i));gl.drawArrays(gl.POINTS,0,(nx+sx)*ny);gl.disable(gl.BLEND);},
 phone(p,c){bind(0,c.A);bind(1,c.B);bind(2,c.TX);bind(3,T['x-ph'].t);bind(4,T['x-phm'].t);bind(5,c.qb.M);set(pPhone,{uA:A,uP:p,rc:[...c.Ra.c,...c.Ra.e],rl:[...c.La,c.ZA],rb:[...c.Rb.c,...c.Rb.e],mo:[c.m[0]*c.Ra.e[0]*.0055,c.m[1]*c.Ra.e[1]*.0055,c.m[0]*c.Rb.e[0]*.0055,c.m[1]*c.Rb.e[1]*.0055],bx:c.box,p0:[...c.ph.c,...c.ph.e],h0:c.ph.h,off:c.off,hy:c.hy});['sTA','sTB','sTX','sPh','sPm','sMB'].forEach((n,i)=>gl.uniform1i(pPhone.u(n),i));full();},
 door(p,c){bind(0,c.A);bind(1,c.B);bind(2,c.qa.M);set(pDoor,{uA:A,uP:p,bx:c.box,rc:[...c.Ra.c,...c.Ra.e],rl:[...c.La,c.ZA],off:[c.m[0]*c.Ra.e[0]*.0055,c.m[1]*c.Ra.e[1]*.0055]});['sTA','sTB','sM'].forEach((n,i)=>gl.uniform1i(pDoor.u(n),i));full();}
};
return {need,ready:k=>(NEED[k]||[]).every(n=>T[n]?.t),resize(a){A=a;},
 draw(k,p,c){A=c.A_;gl.bindVertexArray(VAO);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(0,c.A);bind(1,c.B);F[k](cl(p),c);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};
};
