/* 비상구의 문 안: 네 작품이 걸린 상영관. 처음엔 F·I·L·M 네 글자와 화면 네 장이 한 줄로 반듯하지만,
   사실은 저마다 다른 깊이에 떠 있어서 카메라가 걸어 들어가면 흩어진다. 한 작품씩 앞에 서서 보고, 끝에서는 뒤로 물러나 다시 네 글자로 줄을 맞춘 뒤 첫 장면의 종이 위 액자로 들어간다.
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
 float hh=0.;if(mir>.5){hh=max(w.y-yf,0.)/hk;R=.30*exp(-hh*1.15);B+=2.6+hh*1.3;}
 vec2 e=fwidth(q)*(1.+B*1.5),z=smoothstep(vec2(0.),e,1.-abs(q));float a=z.x*z.y;
 if(k<.5){vec3 c=vec3(0.);if(mir>.5){float gr=vn(vec2(w.x*150./hk,3.))*.6+vn(vec2(w.x*420./hk,9.))*.4,sp=.05+.20*hh;for(int i=0;i<7;i++){float f=(float(i)-3.)/3.;c+=textureLod(T,clamp(u+vec2(0.,f*sp),0.,1.),B).rgb*(1.-.55*abs(f));}c/=4.8;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.38)*vec3(.93,.97,1.03)*(.80+.40*gr);}
  else{c=textureLod(T,clamp(u,0.,1.),B>.01?B:0.).rgb;if(B<=.01)c=texture(T,u,-.4).rgb;}c*=gain;c+=vec3(.05)*(1.-smoothstep(0.,.012,min(1.-abs(q.x),1.-abs(q.y))))*(1.-mir);o=vec4(c*R*al*(mir>.5?1.:1.),a*al*(mir>.5?R*1.4:1.));if(mir>.5)o=vec4(c*R*a*al,0.);else o=vec4(c*a*al,a*al);}
 else if(k<1.5){float g=B>.01?textureLod(T,u,B).r:texture(T,u,-.3).r;g*=al*gain*(mir>.5?.55:1.);o=mir>.5?vec4(col*g*R,0.):vec4(col*g,g);}
 else if(k<2.5){vec3 c=textureLod(T,vec2(.5),9.).rgb+textureLod(T,vec2(.5,.35),6.).rgb*.4;float r=length(q);float f=pow(max(1.-r,0.),2.2);o=vec4(c*f*gain*al*(mir>.5?.4:1.),0.);}
 else if(k<3.5){float r=length(vec2(q.x,q.y));float f=pow(max(1.-r,0.),2.);vec3 c=textureLod(T,vec2(.5),9.).rgb;o=vec4((c+col)*f*gain*al*(.75+.5*vn(w.xz*vec2(1.7,.6))),0.);}
 else if(k<4.5){o=vec4(col*gain*al*a*(mir>.5?R:1.),0.);}
 else {float r=length(q*vec2(1.,.9));o=vec4(col*gain*al*(pow(max(1.-r,0.),3.)*.8+pow(max(1.-abs(q.x)*1.6,0.),6.)*pow(max(1.-r,0.),1.4)),0.);}
 o.rgb+=(h2(gl_FragCoord.xy+fract(t)*17.)-.5)/255.*step(k,.5);}`);
const pB=P('out vec2 s;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;s=vec2(p.x,p.y);gl_Position=vec4(p*2.-1.,0.,1.);}',
NO+`in vec2 s;uniform float hz,A,t,fog;uniform vec3 col;out vec4 o;void main(){float y=s.y-hz,x=(s.x-.5)*A;vec3 c=mix(vec3(.020,.022,.028),vec3(.030,.031,.036),smoothstep(-.5,0.,y));
 float n=vn(vec2(x*1.6+t*.02,s.y*3.-t*.015))*.6+vn(vec2(x*3.7-t*.03,s.y*6.))*.4;
 if(y<0.){ // 바닥 면: 가로 결이 멀어질수록 촘촘하다
  float d=max(-y,.002),z=.42/d,a=clamp(1.-fwidth(z)*2.6,0.,1.),g=mix(.5,vn(vec2(x*z*.35,z*26.))*.55+vn(vec2(x*z*1.1+9.,z*61.))*.45,a);c=vec3(.030,.032,.036)*(.62+.76*g)*(1.+2.2*exp(-d*7.));}
 c+=(col*.9+vec3(.012,.014,.018))*exp(-abs(y)*(y<0.?7.:3.6))*(.75+.35*n)*fog;c*=1.-.35*smoothstep(.3,1.,length(vec2(x/A,s.y-.5))*1.6);o=vec4(c+(h2(gl_FragCoord.xy+fract(t)*31.)-.5)/255.,1.);}`);
const pD=P(`uniform vec3 cam;uniform vec2 sh;uniform float A,t,H,fog;out float g;float h1(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){float i=float(gl_VertexID);vec3 p=vec3(h1(i)-.5,h1(i+.31),h1(i+.67));p.x=p.x*26.+cam.x;p.y=p.y*8.+cam.y-1.9;p.z=cam.z-fract(p.z+(-cam.z+t*.05)/30.)*30.;p.xy+=vec2(sin(t*.21+i),cos(t*.17+i*1.7))*.22;
 vec3 v=p-cam;float d=-v.z;gl_Position=vec4(v.x*${F}/A+sh.x*d,v.y*${F}+sh.y*d,0.,d);gl_PointSize=clamp(H*.0032/d*(2.+3.*h1(i+.9)),1.,H*.004);g=fog*(.20+.5*h1(i+.2))*smoothstep(.4,2.5,d)*(1.-smoothstep(16.,30.,d))*(.6+.4*sin(t*(.4+h1(i))+i));}`,
`in float g;uniform vec3 col;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);o=vec4(col*g*(1.-smoothstep(.2,1.,d)),0.);}`);
const VAO=gl.createVertexArray(),X=KEY.map(k=>({k}));let ok=false,job=null,font=false;
/* 글자 한 자를 한 장에 */
const G={};function glyphs(){const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),n=768;c.width=c.height=n;[...'FILM'].forEach((ch,i)=>{g.fillStyle='#000';g.fillRect(0,0,n,n);g.fillStyle='#fff';g.font='800 700px Frame,sans-serif';g.textBaseline='alphabetic';const m=g.measureText(ch),x0=m.actualBoundingBoxLeft,w=m.actualBoundingBoxRight+x0,h=m.actualBoundingBoxAscent;const k=Math.min(690/h,740/w);g.setTransform(k,0,0,k,8+x0*k,n-24);g.fillText(ch,0,0);g.setTransform(1,0,0,1,0,0);G[i]={t:H.tex(c,G[i]?.t),w:w*k/(h*k),u:n/(h*k),ox:8/(h*k),oy:24/(h*k)};});}
const need=()=>job||(job=Promise.all([document.fonts.load('800 80px Frame','FILM').catch(()=>{}),...X.map(x=>H.pic('hall-'+x.k).then(i=>{x.t=H.tex(i);}))]).then(()=>{glyphs();ok=api.ok=true;}));
/* 영상: 가까이 갔을 때만 받아서 튼다. 막히면 그림 그대로 둔다 */
const vid=(x,on)=>{if(H.calm)return;if(on){if(!x.v){const v=x.v=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,preload:'auto'});v.src=H.video('hall-'+x.k);v.onerror=()=>{x.bad=1;};}if(!x.bad&&x.v.paused&&!x.go){x.go=1;x.v.play().catch(()=>{}).finally(()=>{x.go=0;});}
  if(!x.bad&&x.v.readyState>=2&&x.v.currentTime!==x.at){x.at=x.v.currentTime;try{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,x.v);gl.generateMipmap(gl.TEXTURE_2D);}catch{x.bad=1;}}}
 else if(x.v&&!x.v.paused)x.v.pause();};
/* 자리: 첫 자리에서 보면 모두 같은 크기로 한 줄이 되도록 깊이만큼 키운다 */
const KZ=[1,1.5,2.1,2.8];let lay=null;
function layout(A,tall){const id=A.toFixed(3)+tall;if(lay?.id===id)return lay;const hw=D0*TG*A,o=lay={id,it:[]};
 if(tall){const gx=hw*.10,pw=(hw*2-gx*3)/2;o.sh=-.12;o.yf=-1.70;[0,1,2,3].forEach(i=>{const c=i%2,r=i>>1,ph=pw*RAT,x=-hw+gx+pw/2+c*(pw+gx),bot=r?-1.55:1.55-.35+.05;o.it.push({x,b:bot,pw,ph,lb:bot+ph+.12,lc:.92,k:KZ[i]});});}
 else{const m=hw*.075,gx=hw*.032,pw=Math.min((hw*2-m*2-gx*3)/4,3.6),tw=pw*4+gx*3;o.sh=-.50;o.yf=.27;[0,1,2,3].forEach(i=>{const ph=pw*RAT;o.it.push({x:-tw/2+pw/2+i*(pw+gx),b:.38,pw,ph,lb:.38+ph+.24,lc:Math.min(2.35,pw*.80),k:KZ[i]});});}
 o.it.forEach((q,i)=>{const k=q.k;q.X=q.x*k;q.Y=(q.b+q.ph/2)*k;q.Z=-D0*k;q.W=q.pw*k;q.Hh=q.ph*k;
  const fw=tall?.90:.55,d=Math.max(q.W/(fw*2*TG*A),q.Hh/((tall?.5:.62)*2*TG)),sd=tall?0:i%2?1:-1,nx=tall?0:.335,ny=tall?.28:.02;q.side=sd;q.cam=[q.X-sd*nx*d*TG*A,q.Y-ny*d*TG,q.Z+d];});
 o.end=[0,0,0];return o;}
const EC=5.80; // 카메라가 처음 자리로 돌아오는 때
let st=null;
function state(h,A,tall,m,time){const o=layout(A,tall),T=[.16,...S,EC],C=[[0,0,0],...o.it.map(q=>q.cam),o.end],SH=[o.sh,0,0,0,0,o.sh],hold=.17;
 let i=0;while(i<T.length-1&&h>T[i+1])i++;const j=Math.min(i+1,T.length-1),k=i===j?1:se((h-T[i]-hold)/(T[j]-T[i]-hold*2)),c=[0,1,2].map(a=>mix(C[i][a],C[j][a],k));
 const w=(h-T[i])/((T[j]-T[i])||1),ds=i===0?1:o.it[i-1]?.k||3,dr=(i===j?0:(w-.5))*.16*mix(ds,(o.it[j-1]?.k||3),k);c[2]-=dr;
 const arc=Math.sin(Math.PI*k);c[1]+=arc*.30*ds*.5;const yaw=i&&i<5&&j<5?(C[j][0]-C[i][0]>0?1:-1)*.10*arc*(tall?.4:1):0;
 c[0]+=m[0]*.10*ds;c[1]-=m[1]*.06*ds;return{o,c,sh:[0,mix(SH[i],SH[j],k)],yaw:yaw+m[0]*.006,act:S.map(s=>sm(.78,.18,Math.abs(h-s))),ti:Math.max(sm(.95,.30,h),sm(EC-.95,EC-.35,h)),en:0,h,A,tall};}
const proj=(s,p)=>{const v=[p[0]-s.c[0],p[1]-s.c[1],p[2]-s.c[2]],c=Math.cos(s.yaw),n=Math.sin(s.yaw),x=v[0]*c-v[2]*n,d=-(v[0]*n+v[2]*c);return[(x*F/s.A/d+s.sh[0])*.5+.5,.5-(v[1]*F/d+s.sh[1])*.5,d];};
const ADD=()=>gl.blendFunc(gl.ONE,gl.ONE),OV=()=>gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
function draw(h,time,A,tall,m,fb){const s=st=state(h,A,tall,H.calm?[0,0]:m,time),o=s.o,HH=gl.drawingBufferHeight;X.forEach((x,i)=>vid(x,h>.02&&(s.act[i]>.05||s.ti>.25&&!tall)));
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.bindVertexArray(VAO);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);
 const amb=X.map((x,i)=>[[.16,.30,.36],[.40,.20,.12],[.34,.20,.10],[.16,.22,.24]][i].map(v=>v*(s.act[i]*.62+s.ti*.12))).reduce((a,b)=>a.map((v,i)=>v+b[i]));
 pB.s({hz:.5+s.sh[1]*.5+0,A,t:time,fog:1,col:amb.map(v=>v*.45+.10*s.en*.3)});gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);
 const Q=(tex,u,add)=>{if(tex)gl.bindTexture(gl.TEXTURE_2D,tex);add?ADD():OV();pQ.s({yf:o.yf,cam:s.c,sh:s.sh,A,cy:s.yaw,t:time,mir:0,flo:0,yaw:0,gain:1,lod:0,al:1,hk:1,col:[1,1,1],T:0,...u});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 const fl=q=>s.tall?(q.b-.10)*q.k:o.yf*q.k,items=o.it.map((q,i)=>{const a=s.act[i],on=Math.max(a,s.ti),k=q.k,g=G[i],lc=mix(q.lc,q.ph*1.42,a)*k,side=q.side||-1;
  // 글자: 처음엔 화면 위에 서 있고, 다가가면 화면 옆으로 물러나 글의 바탕이 된다
  const lw=lc*g.w,lx0=(q.x-q.pw/2)*k,lx1=s.tall?lx0:side<0?q.X+q.W/2-lw*.16:q.X-q.W/2-lw*.84,lx=mix(lx0,lx1,se(a)),ly=mix(q.lb,s.tall?q.lb-.1:q.b-.06*q.ph,se(a))*k,U=lc*g.u,ox=lc*g.ox,oy=lc*g.oy;
  return{q,i,a,on,k,g,lc,L:[lx-ox+U/2,ly-oy+U/2,q.Z-.32*k],U,yaw:(s.h>.3?(1-a)*.10*side*(1-s.ti):0)};}).reverse();
 for(const mir of[1,0]){
  for(const t of items){const q=t.q,dz=s.c[2]-q.Z;if(dz<.2||mir&&s.tall&&t.i<2)continue;const yf=fl(q);const near=sm(1.25,2.7,dz/t.k),lg=(s.ti*.95+t.a*.030+(1-t.on)*.030)*near,x=X[t.i].t;
   if(!mir)Q(x,{k:2,C:[q.X,q.Y,q.Z-.05],hs:[q.W*1.35,q.Hh*2.0],gain:.26*(.25+.75*t.on)*near},1);
   Q(t.g.t,{yf,k:1,C:t.L,hs:[t.U/2,t.U/2],mir,gain:1,al:lg,hk:t.k*1.6,lod:(1-t.on)*3.2,col:[1,.985,.955]});
   Q(x,{yf,k:0,C:[q.X,q.Y,q.Z],hs:[q.W/2,q.Hh/2],yaw:t.yaw,mir,gain:mix(.085,1,t.on),al:near,hk:t.k*1.6,lod:(1-t.on)*3.4});}
  if(mir)for(const t of items){const q=t.q;if(s.c[2]-q.Z<.2||s.tall&&t.i<2)continue;Q(X[t.i].t,{k:3,flo:1,C:[q.X,fl(q),q.Z+.6*t.k],hs:[q.W*1.1,q.W*.95],gain:.09*(.3+.7*t.on)+.0,col:[0,0,0]},1);}
 }
 ADD();pD.s({cam:s.c,sh:s.sh,A,t:time,H:HH,fog:mix(.55,1,s.en)*(H.calm?0:1),col:[.95,.92,.86]});gl.drawArrays(gl.POINTS,0,tall?260:520);
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE8);}
/* 화면 글자가 쓸 자리: 작품 화면의 네모(0–1) */
const rect=i=>{if(!st)return null;const q=st.o.it[i],a=proj(st,[q.X-q.W/2,q.Y+q.Hh/2,q.Z]),b=proj(st,[q.X+q.W/2,q.Y-q.Hh/2,q.Z]);return a[2]>.1?[a[0],a[1],b[0],b[1]]:null;};
const api={ok:false,need,draw,rect,rest(){X.forEach(x=>vid(x,false));},type(){font=true;if(ok)glyphs();},get st(){return st;},state,X};
return api;};
window.CineHall.S=[1.30,2.36,3.42,4.48];window.CineHall.L=6.35;window.CineHall.AT=[.14,...window.CineHall.S,window.CineHall.L];
/* 상영관의 글: 이야기 한 줄, 작품 이름과 맡은 일, 영상·제작 이야기, 끝의 연락처 */
window.CineHall.html=(el,WORKS,{detail,nb})=>{const {S,L}=window.CineHall,STORY=[{w:['F','ive'],t:['<em>5살</em> 때부터 낙서와','상상을 좋아했습니다.']},{w:['I',''],t:['<em>아이</em>는 커서 미술과','조소를 전공하게 됩니다.']},{w:['L','ike'],t:['<em>좋아하는</em> 영상과 CG로','11년, 회사를 다녔습니다.']},{m:[['M','마음에 담아 둔 세상을'],['A','AI와 함께'],['U','우직하게 한 컷씩'],['M','만들어 냅니다.']]}],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
 el.innerHTML=`<div class="ht"><h2 id="eh">Selected Films</h2><span>정재환의 이야기</span></div>`+WORKS.map((w,i)=>`<button type="button" class="hl" data-i="${i}"><small>(0${i+1})</small> ${w.t}</button>`).join('')+
 WORKS.map((w,i)=>`<button type="button" class="hp" data-v="${i}" aria-label="${w.t} 영상 보기"><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></i></button><section class="hs ${i%2?'l':'r'}" aria-label="${w.t}">${STORY[i].m?`<p class="s mm">${STORY[i].m.map(([a,x])=>`<span><b><i lang="en">${a}</i>${x}</b></span>`).join('')}</p>`:`<div class="s"><p class="w" lang="en"><b><i>${STORY[i].w[0]}</i>${STORY[i].w[1]}</b></p>${STORY[i].t.map(x=>`<span><b>${x}</b></span>`).join('')}</div>`}<div class="x"><h3><small>(0${i+1})</small>${w.t}</h3><p>${nb(w.r)}</p><div class="act"><button type="button" class="b f" data-v="${i}">영상 보기 · ${w.m}</button><a class="b l" href="${detail(i)}">제작 이야기</a></div></div></section>`).join('')+
 `<footer id="foot"><small>정재환 &nbsp;/&nbsp; 3D 라이팅 · 렌더링 · 합성 &amp; AI 영상</small><a class="m" href="mailto:dkfksem2@gmail.com">dkfksem2<em>@gmail.com</em> ↗</a><div class="mq" lang="en" aria-label="Film, Final, Lighting, Rendering, Compositing, AI"><p aria-hidden="true">${('<span>'+['Film','Final','Lighting','Rendering','Compositing','AI'].map(x=>`<b>${x}</b>`).join('')+'</span>').repeat(4)}</p></div><div class="fr"><button type="button" id="again">처음으로 ↑</button><span>CG Demo Reel의 다락방 그림은 AI로 다시 그렸습니다</span><a target="_blank" rel="noopener" class="cr" href="../credits.html">사용한 AI와 프로그램 ↗</a><a href="../index.html#hx">콘텐츠 모드로 ↗</a></div></footer>`;
 const T=el.querySelector('.ht'),lb=[...el.querySelectorAll('.hl')],hp=[...el.querySelectorAll('.hp')],hs=[...el.querySelectorAll('.hs')],ft=el.querySelector('#foot'),on=(e,a)=>{e.style.opacity=a;e.style.visibility=a>.02?'visible':'hidden';e.style.pointerEvents=a>.6?'auto':'none';};
 const api={go(){},set(h,W,H_,HALL){const tl=ss(-.10,.05,h)*(1-ss(.42,.62,h));on(T,tl);
  lb.forEach((e,i)=>{on(e,tl);const r=tl>.02&&HALL.rect(i);if(r){e.style.left=r[0]*100+'%';e.style.top=r[3]*100+'%';e.style.width=(r[2]-r[0])*100+'%';}});
  hs.forEach((e,i)=>{const d=h-S[i],a=ss(-.46,-.20,d)*(1-ss(.22,.40,d));on(e,a);const tr=W/H_<.9&&a>.02&&HALL.rect(i);e.style.top=tr?`calc(${(tr[3]*100).toFixed(2)}% + ${Math.round(H_*.022)}px)`:'';e.style.setProperty('--k',ss(-.50,-.14,d)-0);e.style.setProperty('--u',(tr?0:-d*26).toFixed(1)+'px');
   const v=Math.abs(d)<.24,r=v&&HALL.rect(i);on(hp[i],r?1:0);if(r){hp[i].style.left=r[0]*100+'%';hp[i].style.top=r[1]*100+'%';hp[i].style.width=(r[2]-r[0])*100+'%';hp[i].style.height=(r[3]-r[1])*100+'%';}});
  const f=ss(L-.32,L-.04,h);on(ft,f);ft.style.setProperty('--k',f);ft.classList.toggle('run',f>.02);}};
 lb.forEach((e,i)=>e.onclick=()=>api.go(S[i]));return api;};
