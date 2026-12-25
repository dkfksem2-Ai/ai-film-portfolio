/* 장면 전환. 앞 장면과 뒤 장면을 각각 한 장으로 그려 둔 뒤(텍스처 A·B), 작품 내용에 맞는 입체 동작으로 바꾼다.
   tile  릴 → 1999    화면이 도트 크기 조각으로 갈라져 한 장씩 180도 뒤집힌다
   turn  1999 → 2007  평면이던 도트가 깊이만큼 솟아 입체가 되고, 통째로 반 바퀴 돌면 뒷면이 2007년이다
   lid   2007 → 2026  반찬통 뚜껑이 닫히고, 통이 뒤집히고, 다시 열리면 2026년이다 (왕복)
   scan  2026 → 틈GO  로봇의 초록 스캔이 장면을 깊이대로 훑어 점으로 바꾸고, 점들이 날아가 골목으로 다시 맺힌다
   dusk  틈GO → 비상구 골목이 어두운 곳부터 잠기고, 캄캄한 화면에 '구'의 ㅜ 기둥이 문처럼 열린다. 그 문빛이 통로를 밝히고 나머지 글자를 켠다
   lift  게임 → 현실   물러나 보니 헤드셋 안이다. 헤드셋이 위로 벗겨지면 전시장이 초점을 찾고, 방금 있던 놀이학교가 홀로그램으로 남는다
   door  비상구 → 끝   ㅜ 기둥의 문짝이 안으로 열리고, 그 문으로 걸어 들어가면 문 안쪽의 종이가 다음 화면이 된다 */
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
const pTile=P(PJ+CUBE+`uniform vec2 uN;uniform float uP;out vec2 s,cs;out vec3 nn;flat out int sd;out float lf;
void main(){vec3 n,c=cube(n);vec2 id=vec2(gl_InstanceID%int(uN.x),gl_InstanceID/int(uN.x));vec2 cell=vec2(uA/uN.x,1./uN.y);
 float wv=(id.x/uN.x+(1.-id.y/uN.y)*.35)/1.35,dl=wv*.62+h1(id)*.10,k=clamp((uP-dl)/.28,0.,1.);k=k*k*(3.-2.*k);float a=3.14159265*k;
 vec3 l=vec3((c.xy-.5)*cell,(c.z-.5)*cell.x*.34);sd=n.z>.5?0:n.z<-.5?1:2;
 vec2 ctr=vec2((id.x+.5)*cell.x-uA*.5,.5-(id.y+.5)*cell.y);cs=vec2((id.x+.5)/uN.x,(id.y+.5)/uN.y);
 s=cs+vec2(sd==1?-l.x:l.x,0.)/vec2(uA,1.)+vec2(0.,-l.y);
 float ca=cos(a),sa=sin(a);vec3 r=vec3(l.x*ca+l.z*sa,l.y,-l.x*sa+l.z*ca);nn=vec3(n.x*ca+n.z*sa,n.y,-n.x*sa+n.z*ca);
 float up=sin(a);r.xy*=1.-.06*up;r+=vec3(ctr,up*cell.x*1.5-cell.x*.17*(abs(ca)));lf=up;gl_Position=pj(r);}`,
`in vec2 s,cs;in vec3 nn;flat in int sd;in float lf;uniform sampler2D sTA,sTB;uniform vec2 uN;uniform float uP;out vec4 o;`+TX+`
vec3 mo(sampler2D t,vec2 u,float k){vec2 q=(floor(u*uN*4.)+.5)/(uN*4.);return mix(tx(t,u),tx(t,q),k);}
void main(){vec3 c;float L=.42+.58*max(nn.z,0.)+.25*max(nn.x,0.)*lf;
 if(sd==0)c=mo(sTA,s,smoothstep(0.,.10,uP));else if(sd==1)c=mo(sTB,s,1.-smoothstep(.86,.98,uP));else{c=mix(tx(sTA,cs),tx(sTB,cs),.5)*.45;L=.5+.5*lf;}
 o=vec4(c*mix(1.,L,step(.001,lf)),1.);}`);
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
/* 스캔: 사진 층(훑기 전·뒤)과 점 층(그 사이) */
const SQ=`float qf(float d,vec2 s){return d*.80+(1.-s.y)*.14+.03*sin(s.x*9.)+.03;}`;
const DP=`float dp(sampler2D t,vec2 c,vec2 e,vec2 s){vec2 u=clamp(c+(s-.5)*e,.003,.997);return textureLod(t,u,1.).r;}`;
const pScanP=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sDA,sDB;uniform vec2 cA,eA,cB,eB,uPx;uniform float uA,f1,f2,uT;out vec4 o;`+TX+DP+SQ+`
float grid(vec2 p,float n){vec2 g=abs(fract(p*n)-.5);return smoothstep(.44,.5,max(g.x,g.y));}
void main(){float a=qf(dp(sDA,cA,eA,s),s),b=qf(dp(sDB,cB,eB,s),s);vec3 c=vec3(.010,.022,.022)*(1.2-length(s-.5));vec3 G=vec3(.10,1.,.62);
 // 첫 훑기: 가까운 곳 → 먼 곳. 지나간 자리는 비고(점 층이 채운다) 아직인 자리는 사진이다
 float x=a-f1;if(x<0.){vec3 p=tx(sTA,s);float l=exp(x*26.);float h=smoothstep(-.10,0.,x);c=mix(p,vec3(dot(p,vec3(.3,.55,.15)))*G*1.2,h*.55)+G*l*.75;c+=G*grid(s*vec2(uA,1.),30.)*h*.22;}
 else c+=G*exp(-x*60.)*.9;
 // 둘째 훑기: 먼 곳 → 가까운 곳. 지나간 자리에 골목 사진이 맺힌다
 float y=f2-b;if(y>0.){vec3 p=tx(sTB,s);float h=(1.-smoothstep(0.,.12,y));c=mix(p,vec3(dot(p,vec3(.3,.55,.15)))*G*1.3,h*.5)+G*exp(-y*30.)*.75+G*grid(s*vec2(uA,1.),30.)*h*.18;}
 else if(y>-.05&&f2>0.)c+=G*exp(y*70.)*.6;
 o=vec4(c,1.);}`);
const pScan=P(PJ+`uniform vec2 uN,cA,eA,cB,eB;uniform float f1,f2,mk,yaw,tilt,dz,uH,uT;uniform sampler2D sTA,sTB,sDA,sDB;out vec3 c;out float al;`+TX+DP+SQ+`
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 at(vec2 u,float d){float z=(d-.55)*.62;return vec3(vec2((u.x-.5)*uA,.5-u.y)*(${D}-z)/${D},z);}
void main(){vec2 id=vec2(gl_VertexID%int(uN.x),gl_VertexID/int(uN.x)),u=(id+.5)/uN;float da=dp(sDA,cA,eA,u),db=dp(sDB,cB,eB,u),r=h1(id),r2=h1(id+7.);
 float k=clamp((mk*1.42-(1.-da)*.26-r*.16)/1.,0.,1.);k=k*k*k*(k*(6.*k-15.)+10.);
 vec3 a=at(u,da),b=at(u,db),p=mix(a,b,k);float mid=sin(3.14159*k);
 p+=mid*vec3(.15*sin(a.y*5.+r*.9+uT*.4),.09*sin(a.x*4.+r2*1.2),.20*(r-.5)); // 옮겨 가는 동안 한 줄기로 흐른다
 float cy=cos(yaw),sy=sin(yaw),cx=cos(tilt),sx=sin(tilt);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);p.z-=dz;
 vec4 q=pj(p);gl_Position=q;float qa=qf(da,u),qb=qf(db,u);float on=smoothstep(f1,f1+.006,qa)*smoothstep(f2-.004,f2+.004,qb);
 float cell=uH/uN.y;gl_PointSize=cell*mix(1.45,1.22,smoothstep(.0,.16,abs(yaw)+dz))*clamp(1./q.w,.6,2.4)*mix(.85,1.25,r2);
 vec3 ca=tx(sTA,u),cb=tx(sTB,u);c=mix(ca,cb,k);float L=dot(c,vec3(.3,.55,.15));c=mix(c*(1.25+.55*mid),vec3(.12,1.,.66)*(L*1.25+.16),.26*mid+.08);
 c+=vec3(.10,1.,.62)*(.9*exp(-abs(qa-f1)*34.)*step(f1,qa)+.55*exp(-pow((k-.5)*7.,2.))*step(.86,r));al=on;}`,
`in vec3 c;in float al;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(al<.02||d>1.)discard;o=vec4(c*(1.-.35*d),1.);}`);
/* 골목이 잠기고, ㅜ 기둥이 문으로 열린다 */
const pDusk=P(FV,`in vec2 s;uniform sampler2D sTA,sTB,sTX;uniform vec4 bx;uniform vec2 off;uniform float uA,uP,hy;out vec4 o;`+TX+`
void main(){vec3 a=tx(sTA,s),b=tx(sTB,s);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54);vec2 O=(bx.xy+bx.zw)*.5;
 // 노출이 내려간다: 어두운 곳이 먼저 잠기고 등불과 로봇의 초록 불이 끝까지 남는다
 float l=max(a.r,max(a.g,a.b)),x=smoothstep(0.,.36,uP);a*=mix(1.,smoothstep(x*1.12-.30,x*1.12+.06,l),smoothstep(0.,.08,uP));a*=1.-smoothstep(.22,.36,uP);
 // 문: 실금 같은 빛이 서고, 경첩 쪽에서부터 열린다
 float up=smoothstep(.20,.30,uP),op=smoothstep(.29,.50,uP);op=mix(.045,1.,op);vec2 e=vec2(.9)/vec2(1600.,900.);
 float yb=mix(bx.w,bx.y,up),dx=smoothstep(bx.x-e.x,bx.x+e.x,s.x)*(1.-smoothstep(bx.x+(bx.z-bx.x)*op-e.x,bx.x+(bx.z-bx.x)*op+e.x,s.x)),dy=smoothstep(yb-e.y,yb+e.y,s.y)*(1.-smoothstep(bx.w-e.y,bx.w+e.y,s.y)),door=dx*dy*step(.001,up);
 // 문빛이 통로로 번진다. 바닥에서는 이쪽으로 밀려온다
 float g=clamp((uP-.32)/.56,0.,1.);g=g*g*(3.-2.*g);vec2 d=(s-O)*vec2(uA,1.);float r=length(d*vec2(.72,1.)),fl=max(s.y-hy,0.)/(1.-hy);
 float t=mix(r*.92,max(r*.62,pow(fl,.6)*.95),smoothstep(hy-.03,hy+.10,s.y)),F=g*1.75-.12,lit=smoothstep(F+.02,F-.42,t);
 vec3 ray=vec3(0.);float w=1.;vec2 q=s,st=(O-s)/26.;q+=st*j;for(int i=0;i<26;i++){vec3 c=tx(sTB,clamp(q,0.,1.));float rr=length((q-O)*vec2(uA,1.));ray+=max(c-.42,0.)*w*smoothstep(F+.05,F-.30,rr*.92);w*=.955;q+=st;}
 ray/=26.;float amt=sin(3.14159*clamp((uP-.28)/.70,0.,1.));
 vec3 c=b*lit*mix(.75,1.,g)+ray*amt*1.6*vec3(.86,1.,1.02);vec2 nd=max(max(bx.xy-s,s-bx.zw),0.)*vec2(uA,1.);c+=vec3(.80,.96,1.)*mix(1.,.10,step(dot(nd,nd),1e-9))*(exp(-dot(nd,nd)*mix(2600.,90.,g))*.55+exp(-length(nd)*26.)*.35)*up*(1.-smoothstep(.72,1.,uP))*mix(.35,1.,op);
 c=1.-(1.-clamp(a,0.,1.))*(1.-clamp(c,0.,1.));
 // 글자: 문에서 시작한 빛이 획을 타고 번진다
 float T=texture(sTX,s+off).r,rt=length(d*vec2(.8,1.)),R=smoothstep(.44,.90,uP)*1.75,on=smoothstep(R,R-.10,rt),hd=exp(-pow((rt-R+.05)*22.,2.));
 c=mix(c,vec3(1.),T*on);c+=vec3(.75,.95,1.)*T*hd*.6;c=mix(c,vec3(1.),door);
 o=vec4(mix(c,mix(b,vec3(1.),T),smoothstep(.93,1.,uP)),1.);}`);
/* ㅜ 기둥의 문으로 걸어 들어간다. 문 안쪽은 다음 화면의 종이 */
const pDoor=P(FV,`in vec2 s;uniform sampler2D sTA;uniform vec4 bx;uniform vec3 pp;uniform float uA,uP;out vec4 o;`+TX+`
void main(){vec2 O=(bx.xy+bx.zw)*.5,hf=(bx.zw-bx.xy)*.5;float e=clamp((uP-.16)/.74,0.,1.),Zm=max(1./hf.x,1./hf.y)*.62;e=e*e*(1.6-.6*e);float Z=exp(log(Zm)*e);
 vec2 C=mix(O,vec2(.5),smoothstep(0.,.75,e)),q=O+(s-C)/Z;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.54);
 float sp=.10*sin(3.14159*clamp(e*1.05,0.,1.));vec3 c=vec3(0.);for(int i=0;i<14;i++){float k=(float(i)+j)/14.;c+=tx(sTA,clamp(O+(q-O)*(1.-sp*k),0.,1.));}c/=14.;
 float op=smoothstep(.02,.30,uP);
 // 문 밖으로 쏟아지는 빛: 문 둘레와 바닥, 가까워질수록 넓어진다
 vec2 nd=max(max(bx.xy-q,q-bx.zw),0.)*vec2(uA,1.)*Z;float dn=length(nd);vec3 G=vec3(1.,.93,.80);
 c+=G*op*(exp(-dn*9.)*.55+exp(-dn*2.4)*.22*e*2.);
 float fy=(q.y-bx.w)*Z,wd=hf.x*Z+max(fy,0.)*.55,bm=step(0.,fy)*smoothstep(wd*1.15,wd*.55,abs((q.x-O.x)*Z))*exp(-fy*2.2);c+=G*op*bm*.42;
 // 문짝: 왼쪽 경첩으로 안쪽을 향해 접힌다
 vec2 p=(q-bx.xy)/(bx.zw-bx.xy),px=vec2(1.)/((bx.zw-bx.xy)*Z*vec2(1600.,900.));vec2 in2=smoothstep(-px,px,p)*smoothstep(-px,px,1.-p);float in_=in2.x*in2.y;
 float lw=mix(1.,.14,op),sk=.10*op*clamp(p.x/lw,0.,1.),leaf=(1.-smoothstep(lw-px.x,lw+px.x,p.x))*smoothstep(sk-px.y,sk+px.y,p.y)*smoothstep(sk-px.y,sk+px.y,1.-p.y);
 vec3 lf=mix(vec3(1.),vec3(.72,.66,.56)*(1.-.35*p.x/lw),op);vec3 inn=mix(vec3(1.),pp,smoothstep(.10,.40,uP));
 c=mix(c,mix(inn,lf,leaf*(1.-smoothstep(.55,.80,e))),in_);
 o=vec4(mix(c,pp,smoothstep(.86,.97,uP)),1.);}`);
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
const NEED={lid:['x-lid'],lift:['x-lens']},T={};
const need=k=>Promise.all((NEED[k]||[]).map(n=>T[n]?.p||(T[n]={p:H.pic(n).then(i=>{T[n].t=H.tex(i);})}).p));
const F={
 tile(p,c){const ny=c.tall?22:18,nx=Math.round(ny*A);gl.clearColor(.02,.02,.03,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);set(pTile,{uA:A,uN:[nx,ny],uP:p});gl.uniform1i(pTile.u('sTA'),0);gl.uniform1i(pTile.u('sTB'),1);gl.drawArraysInstanced(gl.TRIANGLES,0,36,nx*ny);},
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
 scan(p,c){const ny=c.tall?330:300,nx=Math.round(ny*A),e=sm(.29,.52,p)*(1-sm(.50,.71,p))*1.25,u={uA:A,cA:c.Ra.c,eA:c.Ra.e,cB:c.Rb.c,eB:c.Rb.e,f1:mix(1.12,-.10,io(p/.36)),f2:mix(-.10,1.14,io((p-.64)/.36)),uT:c.time};
  gl.disable(gl.DEPTH_TEST);[c.A,c.B,c.dA,c.dB].forEach((x,i)=>bind(i,x));const T4=q=>['sTA','sTB','sDA','sDB'].forEach((n,i)=>gl.uniform1i(q.u(n),i));
  set(pScanP,u);T4(pScanP);full();gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  set(pScan,{...u,uN:[nx,ny],mk:cl((p-.26)/.48),yaw:-.46*e*Math.cos(PI*sm(.2,.8,p)*.9)*1.0+.0,tilt:.16*e,dz:.26*e,uH:gl.drawingBufferHeight});T4(pScan);gl.drawArrays(gl.POINTS,0,nx*ny);gl.disable(gl.DEPTH_TEST);},
 dusk(p,c){bind(0,c.A);bind(1,c.B);bind(2,c.TX);set(pDusk,{uA:A,uP:p,bx:c.box,off:c.off,hy:c.hy});['sTA','sTB','sTX'].forEach((n,i)=>gl.uniform1i(pDusk.u(n),i));full();},
 lift(p,c){const a=io(p/.50),op=Math.pow(1-a,1.6),gl_1=mix(1,9,op),b=cl((p-.54)/.34),l=b*b*(3-2*b),v=sm(0,.5,b)*(1-sm(.5,1,b)),S1=c.tall?Math.max(.62,A*1.18/1.7778*1.5):Math.max(.98,A/1.7778*.98),sc=mix(S1*3.1,S1,a)*(1+.10*l);
  bind(0,c.A);bind(1,c.B);bind(2,T['x-lens'].t);set(pLift,{uA:A,uP:p,fit:Math.max(.62*S1,2*Math.min(.5,(mix(.1353,0,op)+.0842*gl_1)*sc*1.7778/A),2*Math.min(.5,(.1444*gl_1+.053)*sc)),sc,off:[0,mix(0,-(.62*S1+.62),l)-.0*a],per:.55*l,open:op,see:1-sm(.46,.60,p),blur:mix(.030,0,sm(.60,.95,p)),ex:mix(1.55,1,sm(.58,.92,p))*sm(.10,.34,p),dark:sm(.55,.75,p),sw:.10*v,lensL:[.3647,.5529,.0842,.1444],lensR:[.6353,.5529,.0842,.1444]});
  gl.uniform1i(pLift.u('sTA'),0);gl.uniform1i(pLift.u('sTB'),1);gl.uniform1i(pLift.u('sH'),2);full();},
 door(p,c){bind(0,c.A);set(pDoor,{uA:A,uP:p,bx:c.box,pp:c.paper});gl.uniform1i(pDoor.u('sTA'),0);full();}
};
return {need,ready:k=>(NEED[k]||[]).every(n=>T[n]?.t),resize(a){A=a;},
 draw(k,p,c){A=c.A_;gl.bindVertexArray(VAO);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);bind(0,c.A);bind(1,c.B);F[k](cl(p),c);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};
};
