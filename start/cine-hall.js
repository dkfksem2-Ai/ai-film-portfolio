/* 비상구의 문 안: 네 작품이 걸린 상영관. 처음엔 F·I·L·M 네 글자와 화면 네 장이 한 줄로 반듯하지만,
   사실은 저마다 다른 깊이에 떠 있어서 카메라가 걸어 들어가면 흩어진다. 한 작품씩 앞에 서서 보고, 끝에서는 상영관의 벽이 걷히고 인트로의 밤하늘로 돌아와, 네 작품이 한 별자리로 이어진다.
   h: 0 문을 막 지난 자리 · AT[1..4] 작품 앞 · L 연락 */
window.CineHall=(gl,H)=>{'use strict';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},se=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)};
const {S,L}=window.CineHall,KEY=['reel','memory','tumgo','team'],F=2.7475,TG=.36397,D0=10,RAT=720/1280;
const sh=(t,x)=>{const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error('hall',gl.getShaderInfoLog(s));return s;};
const P=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};return{p,s(o){gl.useProgram(p);for(const k in o){const l=u[k]===undefined?u[k]=gl.getUniformLocation(p,k):u[k];if(l==null)continue;const v=o[k];Array.isArray(v)?gl['uniform'+v.length+'f'](l,...v):k==='T'?gl.uniform1i(l,v):gl.uniform1f(l,v);}}};};
const NO=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const pQ=P(`uniform vec3 C,cam;uniform vec2 hs,sh;uniform float A,mir,flo,yaw,cy,yf;out vec2 q;out vec3 w;
void main(){q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vec3 p=flo>.5?C+vec3(q.x*hs.x,0.,q.y*hs.y):C+vec3(q.x*hs.x*cos(yaw),q.y*hs.y,q.x*hs.x*sin(yaw));w=p;if(mir>.5)p.y=2.*yf-p.y;
 vec3 v=p-cam;v=vec3(v.x*cos(cy)-v.z*sin(cy),v.y,v.x*sin(cy)+v.z*cos(cy));float d=-v.z;gl_Position=vec4(v.x*${F}/A+sh.x*d,v.y*${F}+sh.y*d,0.,d);}`,
NO+`in vec2 q;in vec3 w;uniform sampler2D T;uniform float k,mir,gain,lod,al,hk,t,yf;uniform vec3 col;out vec4 o;
void main(){vec2 u=vec2(q.x*.5+.5,.5-q.y*.5);float R=1.,B=lod;
 if(mir>.5){float h=max(w.y-yf,0.)/hk;R=.40*exp(-h*.62);B+=1.2+h*1.55;u+=(vec2(vn(vec2(w.x*3.1/hk,w.y*9./hk)),vn(vec2(w.x*2.3/hk+7.,w.y*11./hk)))-.5)*vec2(.012,.02)*(1.+h);}
 vec2 e=fwidth(q)*(1.+B*1.5),z=smoothstep(vec2(0.),e,1.-abs(q));float a=z.x*z.y;
 if(k<.5){vec3 c=textureLod(T,clamp(u,0.,1.),B>.01?B:0.).rgb;if(B<=.01)c=texture(T,u,-.4).rgb;c*=gain;c+=vec3(.05)*(1.-smoothstep(0.,.012,min(1.-abs(q.x),1.-abs(q.y))))*(1.-mir);o=vec4(c*R*al*(mir>.5?1.:1.),a*al*(mir>.5?R*1.4:1.));if(mir>.5)o=vec4(c*R*a*al,0.);else o=vec4(c*a*al,a*al);}
 else if(k<1.5){float g=B>.01?textureLod(T,u,B).r:texture(T,u,-.3).r;g*=al*gain;o=mir>.5?vec4(col*g*R,0.):vec4(col*g,g);}
 else if(k<2.5){vec3 c=textureLod(T,vec2(.5),9.).rgb+textureLod(T,vec2(.5,.35),6.).rgb*.4;float r=length(q);float f=pow(max(1.-r,0.),2.2);o=vec4(c*f*gain*al*(mir>.5?.4:1.),0.);}
 else if(k<3.5){float r=length(vec2(q.x,q.y));float f=pow(max(1.-r,0.),2.);vec3 c=textureLod(T,vec2(.5),9.).rgb;o=vec4((c+col)*f*gain*al*(.75+.5*vn(w.xz*vec2(1.7,.6))),0.);}
 else if(k<4.5){o=vec4(col*gain*al*a*(mir>.5?R:1.),0.);}
 else {float r=length(q*vec2(1.,.9));o=vec4(col*gain*al*(pow(max(1.-r,0.),3.)*.8+pow(max(1.-abs(q.x)*1.6,0.),6.)*pow(max(1.-r,0.),1.4)),0.);}
 o.rgb+=(h2(gl_FragCoord.xy+fract(t)*17.)-.5)/255.*step(k,.5);}`);
const pB=P('out vec2 s;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;s=vec2(p.x,p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',
NO+`in vec2 s;uniform float hz,A,t,fog;uniform vec3 col;out vec4 o;void main(){float y=s.y-hz,x=(s.x-.5)*A;vec3 c=mix(vec3(.020,.022,.028),vec3(.030,.031,.036),smoothstep(-.5,0.,y));
 float n=vn(vec2(x*1.6+t*.02,s.y*3.-t*.015))*.6+vn(vec2(x*3.7-t*.03,s.y*6.))*.4;
 c+=(col*.9+vec3(.012,.014,.018))*exp(-abs(y)*(y<0.?7.:3.6))*(.55+.7*n)*fog;c*=1.-.35*smoothstep(.3,1.,length(vec2(x/A,s.y-.5))*1.6);o=vec4(c+(h2(gl_FragCoord.xy+fract(t)*31.)-.5)/255.,1.);}`);
const pD=P(`uniform vec3 cam;uniform vec2 sh;uniform float A,t,H,fog;out float g;float h1(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){float i=float(gl_VertexID);vec3 p=vec3(h1(i)-.5,h1(i+.31),h1(i+.67));p.x=p.x*26.+cam.x;p.y=p.y*8.+cam.y-1.9;p.z=cam.z-fract(p.z+(-cam.z+t*.05)/30.)*30.;p.xy+=vec2(sin(t*.21+i),cos(t*.17+i*1.7))*.22;
 vec3 v=p-cam;float d=-v.z;gl_Position=vec4(v.x*${F}/A+sh.x*d,v.y*${F}+sh.y*d,0.,d);gl_PointSize=clamp(H*.0032/d*(2.+3.*h1(i+.9)),1.,H*.004);g=fog*(.20+.5*h1(i+.2))*smoothstep(.4,2.5,d)*(1.-smoothstep(16.,30.,d))*(.6+.4*sin(t*(.4+h1(i))+i));}`,
`in float g;uniform vec3 col;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);o=vec4(col*g*(1.-smoothstep(.2,1.,d)),0.);}`);
/* 끝: 상영관의 벽이 걷힌 자리의 밤하늘. 인트로와 같은 성운과 은하가 천천히 흐르고, 바닥은 그 하늘을 비춘다.
   네 별(작품)에서 자란 선이 가운데 별에서 만난다 */
const pE=P('out vec2 s;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;s=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',
NO+`in vec2 s;uniform sampler2D T,Tg;uniform float A,t,en,hz,tall;uniform vec2 m;uniform vec4 w0,w1,w2,w3;uniform vec3 hot;out vec4 o;
vec2 curl(vec2 p){const float e=.07;return vec2(vn(p+vec2(0.,e))-vn(p-vec2(0.,e)),vn(p-vec2(e,0.))-vn(p+vec2(e,0.)))/(2.*e);}
vec3 flow(vec2 u,vec2 v,float sp){float a=fract(t*sp),b=fract(t*sp+.5);vec2 gx=dFdx(u),gy=dFdy(u);return mix(textureGrad(T,u-v*(a-.5),gx,gy).rgb,textureGrad(T,u-v*(b-.5),gx,gy).rgb,abs(2.*a-1.));}
vec3 tint(float h){return h<.55?mix(vec3(.70,.82,1.),vec3(1.),h*1.6):mix(vec3(1.,.95,.86),vec3(1.,.72,.48),(h-.55)*2.2);}
vec3 field(vec2 p,float n,float dn,float sz,float sd){vec2 g=p*n,c=floor(g),f=fract(g)-.5;float h=h2(c+sd);if(h>dn)return vec3(0.);vec2 j=(vec2(h2(c+sd+3.7),h2(c+sd+9.1))-.5)*.72;float k=h2(c+sd+5.3),r=length(f-j)/(n*max(fwidth(p.y),1e-4)),z=sz*(.55+1.1*k*k*k);return tint(h2(c+sd+1.9))*exp(-r*r/(z*z))*(.18+1.5*k*k*k*k)*(.70+.30*sin(t*(.6+1.8*k)+h*900.));}
float seg(vec2 p,vec2 a,vec2 b,float g,out float k){vec2 e=b-a;k=clamp(dot(p-a,e)/dot(e,e),0.,1.);k=min(k,g);return length(p-a-e*k);}
vec3 star(vec2 e,float z,vec3 c,float g){float r=length(e)/z;vec3 v=c*(exp(-r*r*3800.)*3.+exp(-r*46.)*.36+exp(-r*12.)*.07);v+=c*(exp(-abs(e.y)/z*620.)*exp(-abs(e.x)/z*24.)+exp(-abs(e.x)/z*620.)*exp(-abs(e.y)/z*24.))*.75;return v*g;}
vec3 line(vec2 p,vec2 a,vec2 b,vec2 c,float g,vec3 col,float px,float ho){float k1,k2,g1=min(g*2.,1.),g2=max(g*2.-1.,0.),d1=seg(p,a,b,g1,k1),d2=g2>0.?seg(p,b,c,g2,k2):9.,d=min(d1,d2),k=d1<d2?k1*.5:.5+k2*.5;
 float pu=exp(-pow((fract(k-t*.22)-.5)*9.,2.)),w=px*(1.+.6*ho);vec3 v=mix(col,vec3(1.),.55)*exp(-d*d/(w*w))*(.52+.75*pu+.5*ho)+col*(exp(-d/(px*4.))*.13+exp(-d/(px*26.))*.028)*(1.+1.2*pu+1.5*ho);return v*smoothstep(0.,.02,g);}
vec3 sky(vec2 q,vec2 C){vec2 K=vec2(A,1.),p=(q-C)*K;float r=length(p);vec2 mv=m*vec2(A,1.),cv=curl(p*1.7+vec2(t*.018,-t*.012))*.62+curl(p*4.3+vec2(-t*.03,t*.022))*.22;float n1=vn(p*1.9-cv*.35+vec2(-t*.055,t*.034)),n2=vn(p*4.1+cv*.5+vec2(t*.07,t*.05));
 float z=max(1.30,max(A/1.7917*1.16,1.30))*(1.25-.25*en);vec2 u=vec2(.5,.345)+(p-mv*.012)/vec2(1.7917,1.)/z;vec3 N=flow(u,cv*vec2(.056,.10),.072)*(.74+.52*n1)*(.90+.20*n2);N*=mix(1.,.62,smoothstep(.45,1.1,r));float al=smoothstep(.015,.30,dot(N,vec3(.35,.45,.30)));
 vec3 c=mix(vec3(.004,.007,.020),vec3(.012,.018,.044),smoothstep(1.3,.1,r)),F_=field(p-mv*.001,118.,.42,.85,0.)*.62+field(p-mv*.002,61.,.34,.95,17.)+field(p-mv*.004,29.,.30,1.15,31.)*1.35;
 vec2 g=(p-mv*.005-vec2(-min(A,1.9)*.36,.03))/.62;float ga=.26-t*.0042;g=mat2(cos(ga),-sin(ga),sin(ga),cos(ga))*g;vec2 gq=g/vec2(1.7917,1.)+vec2(.51,.48);vec3 G=vec3(0.);if(tall<.5&&gq.x>0.&&gq.x<1.&&gq.y>0.&&gq.y<1.)G=textureLod(Tg,gq,.5).rgb;
 c+=(F_*1.1+G*.95)*(1.-al*.93);c+=N*(.62+.75*exp(-r*2.6))+N*N*(.25+1.5*exp(-r*3.6))+vec3(1.,.80,.52)*exp(-r*5.5)*.10;
 float px=1.5*fwidth(p.y)+.0009,L=smoothstep(.30,.98,en);
 vec2 S[4]=vec2[4](w0.xy,w1.xy,w2.xy,w3.xy),B[4]=vec2[4](w0.zw,w1.zw,w2.zw,w3.zw);
 for(int i=0;i<4;i++){float f=float(i),g_=clamp(L*1.45-.12*abs(f-1.5),0.,1.),ho=abs(hot.x-f)<.5?hot.y:0.;vec2 a=(S[i]-C)*K,b=(B[i]-C)*K;vec3 k=i<2?vec3(.56,.80,1.):vec3(1.,.82,.52);float on=smoothstep(.12+.05*f,.42+.05*f,en);
  c+=line(p,a,b,vec2(0.),g_,k,px,ho);c+=star(p-a,1.05+.35*ho+.08*sin(t*1.4+f*2.),k,on)+star(p-b,.42,k,smoothstep(.45,.55,g_)*.9);}
 c+=star(p,2.1*(1.+.05*sin(t*1.7)),vec3(1.,.97,.92),smoothstep(.70,1.,L))+vec3(1.,.86,.66)*exp(-r*7.)*.22*smoothstep(.6,1.,L);
 return c/(1.+max(max(c.r,max(c.g,c.b))-.75,0.)*.75);}
void main(){vec2 C=vec2(.5,tall>.5?.20:.225),q=s;float R=1.,d=s.y-hz;
 if(d>0.){float w=1./(d*9.+.10);q.y=hz-d*.92;vec2 rp=(vec2(vn(vec2(s.x*A*22.,d*46.*w-t*.35)),vn(vec2(s.x*A*13.+9.,d*70.*w+t*.28)))-.5);q+=rp*vec2(.013,.030)*smoothstep(0.,.10,d)*(1.+d*2.);R=.40*exp(-d*1.9)*(.82+.36*vn(vec2(s.x*A*7.,d*60.*w-t*.2)));}
 vec3 c=sky(q,C)*R;c+=vec3(.20,.16,.24)*exp(-abs(d)*46.)*.35;c*=1.-smoothstep(.80,1.04,s.y)*.55;float a=smoothstep(.02,.40,en);c+=(h2(gl_FragCoord.xy+fract(t)*31.)-.5)/255.;o=vec4(c*a,a);}`);
const VAO=gl.createVertexArray(),X=KEY.map(k=>({k}));let ok=false,job=null,font=false;
/* 글자 한 자를 한 장에 */
const SK={};let hot=[-1,0],hov=-1;const G={};function glyphs(){const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),n=768;c.width=c.height=n;[...'FILM'].forEach((ch,i)=>{g.fillStyle='#000';g.fillRect(0,0,n,n);g.fillStyle='#fff';g.font='800 700px Frame,sans-serif';g.textBaseline='alphabetic';const m=g.measureText(ch),x0=m.actualBoundingBoxLeft,w=m.actualBoundingBoxRight+x0,h=m.actualBoundingBoxAscent;const k=Math.min(690/h,740/w);g.setTransform(k,0,0,k,8+x0*k,n-24);g.fillText(ch,0,0);g.setTransform(1,0,0,1,0,0);G[i]={t:H.tex(c,G[i]?.t),w:w*k/(h*k),u:n/(h*k),ox:8/(h*k),oy:24/(h*k)};});}
const need=()=>job||(job=Promise.all([document.fonts.load('800 80px Frame','FILM').catch(()=>{}),...X.map(x=>H.pic('hall-'+x.k).then(i=>{x.t=H.tex(i);}))]).then(()=>{glyphs();ok=api.ok=true;['s-neb','s-gal'].forEach(n=>H.pic(n).then(i=>{SK[n]=H.tex(i);gl.bindTexture(gl.TEXTURE_2D,SK[n]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);}).catch(()=>{}));}));
/* 영상: 가까이 갔을 때만 받아서 튼다. 막히면 그림 그대로 둔다 */
const vid=(x,on)=>{if(H.calm)return;if(on){if(!x.v){const v=x.v=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,preload:'auto'});v.src=H.video('hall-'+x.k);v.onerror=()=>{x.bad=1;};}if(!x.bad&&x.v.paused&&!x.go){x.go=1;x.v.play().catch(()=>{}).finally(()=>{x.go=0;});}
  if(!x.bad&&x.v.readyState>=2&&x.v.currentTime!==x.at){x.at=x.v.currentTime;try{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,x.v);gl.generateMipmap(gl.TEXTURE_2D);}catch{x.bad=1;}}}
 else if(x.v&&!x.v.paused)x.v.pause();};
/* 자리: 첫 자리에서 보면 모두 같은 크기로 한 줄이 되도록 깊이만큼 키운다 */
const KZ=[1,1.5,2.1,2.8];let lay=null;
function layout(A,tall){const id=A.toFixed(3)+tall;if(lay?.id===id)return lay;const hw=D0*TG*A,o=lay={id,it:[]};
 if(tall){const gx=hw*.10,pw=(hw*2-gx*3)/2;o.sh=-.12;o.yf=-5.2;[0,1,2,3].forEach(i=>{const c=i%2,r=i>>1,ph=pw*RAT,x=-hw+gx+pw/2+c*(pw+gx),bot=r?-1.55:1.55-.35+.05;o.it.push({x,b:bot,pw,ph,lb:bot+ph+.12,lc:.92,k:KZ[i]});});}
 else{const m=hw*.075,gx=hw*.032,pw=Math.min((hw*2-m*2-gx*3)/4,3.6),tw=pw*4+gx*3;o.sh=-.50;o.yf=-.42;[0,1,2,3].forEach(i=>{const ph=pw*RAT;o.it.push({x:-tw/2+pw/2+i*(pw+gx),b:.38,pw,ph,lb:.38+ph+.24,lc:Math.min(2.35,pw*.80),k:KZ[i]});});}
 o.it.forEach((q,i)=>{const k=q.k;q.X=q.x*k;q.Y=(q.b+q.ph/2)*k;q.Z=-D0*k;q.W=q.pw*k;q.Hh=q.ph*k;
  const fw=tall?.90:.55,d=Math.max(q.W/(fw*2*TG*A),q.Hh/((tall?.5:.62)*2*TG)),sd=tall?0:i%2?1:-1,nx=tall?0:.335,ny=tall?.16:.02;q.side=sd;q.cam=[q.X-sd*nx*d*TG*A,q.Y-ny*d*TG,q.Z+d];});
 const M=o.it[3];o.end=[M.X*.55,o.yf+1.62,M.Z-26];o.lx=o.end[0];return o;}
let st=null;
function state(h,A,tall,m,time){const o=layout(A,tall),T=[.16,...S,L],C=[[0,0,0],...o.it.map(q=>q.cam),o.end],SH=[o.sh,0,0,0,0,tall?.10:.06],hold=.17;
 let i=0;while(i<T.length-1&&h>T[i+1])i++;const j=Math.min(i+1,T.length-1),k=i===j?1:se((h-T[i]-hold)/(T[j]-T[i]-hold*2)),c=[0,1,2].map(a=>mix(C[i][a],C[j][a],k));
 const w=(h-T[i])/((T[j]-T[i])||1),ds=i===0?1:o.it[i-1]?.k||3,dr=(i===j?0:(w-.5))*.16*mix(ds,(o.it[j-1]?.k||3),k);c[2]-=dr;
 const arc=Math.sin(Math.PI*k);c[1]+=arc*.30*ds*.5;const yaw=i&&i<5&&j<5?(C[j][0]-C[i][0]>0?1:-1)*.10*arc*(tall?.4:1):0;
 c[0]+=m[0]*.10*ds;c[1]-=m[1]*.06*ds;return{o,c,sh:[0,mix(SH[i],SH[j],k)],yaw:yaw+m[0]*.006,act:S.map(s=>sm(.78,.18,Math.abs(h-s))),ti:sm(.95,.30,h),en:sm(S[3]+.42,L-.10,h),h,A,tall};}
const proj=(s,p)=>{const v=[p[0]-s.c[0],p[1]-s.c[1],p[2]-s.c[2]],c=Math.cos(s.yaw),n=Math.sin(s.yaw),x=v[0]*c-v[2]*n,d=-(v[0]*n+v[2]*c);return[(x*F/s.A/d+s.sh[0])*.5+.5,.5-(v[1]*F/d+s.sh[1])*.5,d];};
/* 별 네 개와 꺾이는 자리(화면 0–1). 인트로의 별자리와 같은 모양 */
const END=tall=>tall?[[.13,.335,.30,.285],[.20,.105,.34,.155],[.80,.105,.66,.155],[.87,.335,.70,.285]]:[[.115,.415,.300,.335],[.235,.165,.375,.265],[.765,.165,.625,.265],[.885,.415,.700,.335]];
const ADD=()=>gl.blendFunc(gl.ONE,gl.ONE),OV=()=>gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
function draw(h,time,A,tall,m,fb){const s=st=state(h,A,tall,H.calm?[0,0]:m,time),o=s.o,HH=gl.drawingBufferHeight;X.forEach((x,i)=>vid(x,h>.02&&(s.act[i]>.05||s.ti>.25&&!tall)));
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindVertexArray(VAO);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
 const amb=X.map((x,i)=>[[.16,.30,.36],[.40,.20,.12],[.34,.20,.10],[.16,.22,.24]][i].map(v=>v*(s.act[i]*.62+s.ti*.12))).reduce((a,b)=>a.map((v,i)=>v+b[i]));
 pB.s({hz:.5+s.sh[1]*.5+0,A,t:time,fog:1,col:amb.map(v=>v*.45+.10*s.en*.3)});gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);
 const Q=(tex,u,add)=>{if(tex)gl.bindTexture(gl.TEXTURE_2D,tex);add?ADD():OV();pQ.s({yf:o.yf,cam:s.c,sh:s.sh,A,cy:s.yaw,t:time,mir:0,flo:0,yaw:0,gain:1,lod:0,al:1,hk:1,col:[1,1,1],T:0,...u});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 const YF=o.yf,items=o.it.map((q,i)=>{const a=s.act[i],on=Math.max(a,s.ti),k=q.k,g=G[i],lc=mix(q.lc,q.ph*1.42,a)*k,side=q.side||-1;
  // 글자: 처음엔 화면 위에 서 있고, 다가가면 화면 옆으로 물러나 글의 바탕이 된다
  const lw=lc*g.w,lx0=(q.x-q.pw/2)*k,lx1=s.tall?lx0:side<0?q.X+q.W/2-lw*.16:q.X-q.W/2-lw*.84,lx=mix(lx0,lx1,se(a)),ly=mix(q.lb,s.tall?q.lb-.1:q.b-.06*q.ph,se(a))*k,U=lc*g.u,ox=lc*g.ox,oy=lc*g.oy;
  return{q,i,a,on,k,g,lc,L:[lx-ox+U/2,ly-oy+U/2,q.Z-.32*k],U,yaw:(s.h>.3?(1-a)*.10*side*(1-s.ti):0)};}).reverse();
 if(s.en>.001&&SK['s-neb']){hot[0]=hov<0?hot[0]:hov;hot[1]+=((hov<0?0:1)-hot[1])*.14;const E=END(tall);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,SK['s-gal']||SK['s-neb']);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SK['s-neb']);OV();
  pE.s({A,t:time,en:s.en,hz:tall?.60:.655,tall:tall?1:0,m:H.calm?[0,0]:m,w0:E[0],w1:E[1],w2:E[2],w3:E[3],hot:[hot[0],hot[1],0]});gl.uniform1i(gl.getUniformLocation(pE.p,'T'),0);gl.uniform1i(gl.getUniformLocation(pE.p,'Tg'),1);gl.drawArrays(gl.TRIANGLES,0,3);}
 for(const mir of[1,0]){
  for(const t of items){const q=t.q,dz=s.c[2]-q.Z;if(dz<.2)continue;const near=sm(1.25,2.7,dz/t.k),lg=(s.ti*.95+t.a*.115+(1-t.on)*.035)*near,x=X[t.i].t;
   if(!mir)Q(x,{k:2,C:[q.X,q.Y,q.Z-.05],hs:[q.W*1.35,q.Hh*2.0],gain:.26*(.25+.75*t.on)*near},1);
   Q(t.g.t,{k:1,C:t.L,hs:[t.U/2,t.U/2],mir,gain:1,al:lg,hk:t.k*1.6,lod:(1-t.on)*3.2,col:[1,.985,.955]});
   Q(x,{k:0,C:[q.X,q.Y,q.Z],hs:[q.W/2,q.Hh/2],yaw:t.yaw,mir,gain:mix(.085,1,t.on),al:near,hk:t.k*1.6,lod:(1-t.on)*3.4});}
  if(mir)for(const t of items){const q=t.q;if(s.c[2]-q.Z<.2)continue;Q(X[t.i].t,{k:3,flo:1,C:[q.X,YF,q.Z+.6*t.k],hs:[q.W*1.1,q.W*.95],gain:.16*(.3+.7*t.on)+.0,col:[0,0,0]},1);}
 }
 ADD();pD.s({cam:s.c,sh:s.sh,A,t:time,H:HH,fog:mix(.55,1,s.en)*(H.calm?0:1),col:[.95,.92,.86]});gl.drawArrays(gl.POINTS,0,tall?260:520);
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE8);}
/* 화면 글자가 쓸 자리: 작품 화면의 네모(0–1) */
const rect=i=>{if(!st)return null;const q=st.o.it[i],a=proj(st,[q.X-q.W/2,q.Y+q.Hh/2,q.Z]),b=proj(st,[q.X+q.W/2,q.Y-q.Hh/2,q.Z]);return a[2]>.1?[a[0],a[1],b[0],b[1]]:null;};
const api={ok:false,need,draw,rect,END,hover(i){hov=i;},rest(){X.forEach(x=>vid(x,false));},type(){font=true;if(ok)glyphs();},get st(){return st;},state,X};
return api;};
window.CineHall.S=[1.30,2.36,3.42,4.48];window.CineHall.L=5.75;window.CineHall.AT=[.14,...window.CineHall.S,window.CineHall.L];
/* 상영관의 글: 이야기 한 줄, 작품 이름과 맡은 일, 영상·제작 이야기, 끝의 연락처 */
window.CineHall.html=(el,WORKS,{detail,nb})=>{const {S,L}=window.CineHall,STORY=[['어릴 적부터','낙서와 상상을','좋아했습니다.'],['대학에선','<em>조소</em>를 전공했어요.'],['<em>11년</em>의 <em>CG</em>','작업을 거쳐','<em>AI</em>로 영상을 만듭니다.'],['마음에 담아 둔 세상을','한 장면씩 꺼냅니다.']],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
 el.innerHTML=`<div class="ht"><h2 id="eh">Selected Films</h2><span>정재환의 이야기</span></div>`+WORKS.map((w,i)=>`<button type="button" class="hl" data-i="${i}"><small>(0${i+1})</small> ${w.t}</button>`).join('')+
 WORKS.map((w,i)=>`<button type="button" class="hp" data-v="${i}" aria-label="${w.t} 영상 보기"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></i></button><section class="hs ${i%2?'l':'r'}" aria-label="${w.t}"><p class="s">${STORY[i].map(x=>`<span><b>${x}</b></span>`).join('')}</p><div class="x"><h3><small>(0${i+1})</small>${w.t}</h3><p>${nb(w.r)}</p><div class="act"><button type="button" class="b f" data-v="${i}">영상 보기 · ${w.m}</button><a class="b l" href="${detail(i)}">제작 이야기</a></div></div></section>`).join('')+
 WORKS.map((w,i)=>`<button type="button" class="es ${i%3?'u':''}" data-i="${i}">${w.t}</button>`).join('')+
 `<footer id="foot"><small>정재환 &nbsp;/&nbsp; 3D 라이팅 · 렌더링 · 합성 &amp; AI 영상</small><a class="m" href="mailto:dkfksem2@gmail.com">dkfksem2<em>@gmail.com</em> ↗</a><div><button type="button" id="again">처음으로 ↑</button><span>CG Demo Reel의 다락방 그림은 AI로 다시 그렸습니다</span><a href="../index.html#hx">콘텐츠 모드로 ↗</a></div></footer>`;
 const T=el.querySelector('.ht'),lb=[...el.querySelectorAll('.hl')],hp=[...el.querySelectorAll('.hp')],hs=[...el.querySelectorAll('.hs')],ft=el.querySelector('#foot'),es=[...el.querySelectorAll('.es')],on=(e,a)=>{e.style.opacity=a;e.style.visibility=a>.02?'visible':'hidden';e.style.pointerEvents=a>.6?'auto':'none';};
 const api={go(){},set(h,W,H_,HALL){const tl=ss(-.10,.05,h)*(1-ss(.42,.62,h));on(T,tl);
  lb.forEach((e,i)=>{on(e,tl);const r=tl>.02&&HALL.rect(i);if(r){e.style.left=r[0]*100+'%';e.style.top=r[3]*100+'%';e.style.width=(r[2]-r[0])*100+'%';}});
  hs.forEach((e,i)=>{const d=h-S[i],a=ss(-.46,-.20,d)*(1-ss(.22,.40,d));on(e,a);const tr=W/H_<.9&&a>.02&&HALL.rect(i);e.style.top=tr?`calc(${(tr[3]*100).toFixed(2)}% + ${Math.round(H_*.022)}px)`:'';e.style.setProperty('--k',ss(-.50,-.14,d)-0);e.style.setProperty('--u',(tr?0:-d*26).toFixed(1)+'px');
   const v=Math.abs(d)<.24,r=v&&HALL.rect(i);on(hp[i],r?1:0);if(r){hp[i].style.left=r[0]*100+'%';hp[i].style.top=r[1]*100+'%';hp[i].style.width=(r[2]-r[0])*100+'%';hp[i].style.height=(r[3]-r[1])*100+'%';}});
  const f=ss(L-.55,L-.10,h);on(ft,f);ft.style.setProperty('--k',f);const g=ss(L-.62,L-.22,h),tl2=W/H_<.9;if(g>.02&&HALL.END){const E=HALL.END(tl2);es.forEach((e,i)=>{e.style.left=E[i][0]*100+'%';e.style.top=E[i][1]*100+'%';});}es.forEach(e=>on(e,g));if(!es.h){es.h=1;es.forEach((e,i)=>{e.onpointerenter=e.onfocus=()=>HALL.hover?.(i);e.onpointerleave=e.onblur=()=>HALL.hover?.(-1);e.onclick=()=>api.go(S[i]);});}}};
 lb.forEach((e,i)=>e.onclick=()=>api.go(S[i]));return api;};
