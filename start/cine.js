/* 스크롤이 카메라다. 다락방 문틈의 빛에서 시작해 네 작품을 지나, 비상구의 문 안 상영관까지 한 번에 이어진다. */
(()=>{'use strict';
const $=id=>document.getElementById(id),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const WORKS=[
 {k:'reel',t:'CG Demo Reel',r:'스튜디오더블유바바 · 3D 애니메이션 라이팅·렌더링·합성',m:'1분 48초',v:'reel',img:'moto'},
 {k:'memory',t:'반찬통의 왕복',r:'개인 작업 · 락앤락 비공식 브랜드 필름 기획·연출·편집',m:'1분 23초',v:'memory',img:'real'},
 {k:'tumgo',t:'틈GO',r:'개인 작업 · 가상 서비스 광고 기획·연출·편집',m:'1분 6초',v:'tumgo',img:'tg'},
 {k:'team',t:'비상구',r:'3인 팀 · 총괄 감독, 제품·엔딩·쿠키 기획',m:'1분 34초',v:'team',img:'exg'}];
/* 장면: c 쉬는 구도의 가운데, z 배율, i 들어오는 자리, o 나가는 자리, tx 뒤에 선 큰 글자 [글자,x,y,크기(세로 비율)]; 세로 화면은 p
   door 그림 속 출구의 자리. '비상구'는 이 문이 '구'의 ㅜ 기둥이 되도록 그림에 붙여 쓴다. t 는 세로 화면용 그림이 따로 있다는 뜻 */
const WD=3061/1312,TD=1530/2720,DR=[.6926,.3948,.7360,.5869],DT=[.4529,.6757,.5327,.7614];
const SC=[
 {s:'attic',a:2720/1530,c:[.5,.5],z:1.02,o:[.3360,.3497],hero:1,pc:[.47,.5],w:-1,d:.84},
 {s:'phx',a:2720/1530,c:[.5,.5],z:1.02,i:[.262,.315],o:[.198,.150],tx:[['CG',.800,.225,.385],['REEL',.800,.490,.252]],sx:[['CG',.800,.265,.330],['REEL',.800,.498,.216]],px:[['CG',.705,.165,.215],['REEL',.705,.272,.142]],pc:[.468,.5],w:0,d:1},
 {s:'pix',a:WD,c:[.5,.56],z:1.02,i:[.5,.86],o:[.5,.88],tx:[['19',.19,.33,.48],['99',.81,.33,.48]],px:[],y:1999,pc:[.5,.5],w:1},
 {s:'d3',a:WD,c:[.52,.56],z:1.02,i:[.485,.86],o:[.485,.86],tx:[['20',.18,.33,.45],['07',.822,.33,.45]],px:[],y:2007,pc:[.54,.5],w:1},
 {s:'real',a:WD,c:[.48,.5],z:1.02,i:[.39,.86],o:[.587,.27],tx:[['20',.176,.33,.44],['26',.568,.33,.44]],px:[],y:2026,pc:[.35,.5],w:1},
 {s:'tg',a:WD,c:[.47,.5],z:1.02,i:[.474,.125],o:[.37,.4],tx:[['틈GO',.42,.30,.48]],sx:[['틈GO',.42,.335,.43]],px:[['틈GO',.5,.22,.36]],pc:[.35,.5],w:2},
 {s:'exg',a:WD,ta:TD,t:1,sh:[.53479,.70274,.77197,1],st:[.16144,.81287,.6,.94743],c:[.53,.5],z:1.02,door:DR,dt:DT,hy:.60,ht:.77,pc:[.5,.5],w:3},
 {s:'exr',a:WD,ta:TD,t:1,c:[.53,.5],z:1.02,door:DR,dt:DT,holo:1,pc:[.5,.5],w:3}];
SC.forEach(q=>{if(q.door){const m=d=>[(d[0]+d[2])/2,(d[1]+d[3])/2];q.im=m(q.door);q.it=m(q.dt);}});
const dr=q=>tall&&q.t?q.dt:q.door,Lo=q=>q.door?(tall?q.it:q.im):q.o,Li=q=>q.door?(tall?q.it:q.im):q.i;
const N=SC.length,WHITE=[[.75,.91],[1.16,1.31],[5.47,5.57],[7.68,8.0]];
const HL=window.CineHall.L,TOP=N+HL,STOP=[0,1,2,5,6,N+.12],LABEL=['Intro','CG Demo Reel','반찬통의 왕복','틈GO','비상구','Selected Films'];
/* 장면마다 다른 전환. 0번은 다락방 문틈에서 터진 빛이 방을 덮고, 걷히면 아이는 피닉스맨이 되어 있다. 나머지는 cine-fx.js, 문 안은 cine-hall.js */
const FXK=[null,'fly','turn','lid','dust','phone','lift','door'];
/* 문틈: 그림에서 줄마다 가장 밝은 자리를 재어 이은 선(2720×1530). 다섯 번째가 빛이 터지는 자리 */
const CRK=[[1178,0],[1121,120],[1061,240],[1003,360],[958,455],[914,535],[889,590],[867,655],[858,695],[838,740],[806,768],[764,840],[723,920],[685,1000],[645,1080],[600,1172]].map(p=>[p[0]/2720,p[1]/1530]),CC=5,PH={c:[1969.3/3061,780/1312],h:.274,e:[1973.3/3061,792.7/1312]}; // 문틈이 뻗은 방향 · 골목 그림 속 휴대폰 화면(가운데, 그림 높이 대비, 어깨선 위의 한 점)

/* ---------- 화면 글자 ---------- */
const cap=$('cap'),caps=[],nb=t=>t.replace(/[가-힣]+(?:·[가-힣]+){2,}/g,'<span class="nb">$&</span>');
const add=(h,p,w)=>{const d=document.createElement('div');d.className='c';d.innerHTML=`<div><h2><i>(0${w+1})</i>${h}${w===1?' <output class="yr" aria-hidden="true"></output>':''}</h2><p>${nb(p)}</p></div>`+(w>=0?`<div class="act"><button type="button" class="b f" data-v="${w}">영상 보기 · ${WORKS[w].m}</button><a class="b l" href="${detail(w)}">제작 이야기</a></div>`:'');cap.append(d);caps.push(d);};
function detail(w){return '../index.html#'+encodeURIComponent(WORKS[w].t);}
WORKS.forEach((w,i)=>add(w.t,w.r,i));
const hall=window.CineHall.html($('hall'),WORKS,{detail,nb});
const line=$('line'),btn=[];
LABEL.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span></span>';b.firstChild.textContent=t;b.onclick=()=>go(STOP[i]);line.append(b);btn.push(b);});
{const b=document.createElement('button');b.type='button';b.innerHTML='<span>연락</span>';b.style.left='100%';b.onclick=()=>go(TOP);line.append(b);btn.push(b);}
/* 장면마다 스크롤 길이가 다르다. 2026 → 틈GO 의 가루는 예전보다 1.5배 천천히 흐른다 */
const LEN=[1.75,4.1,1,1,1.35,1.55,1.95,1.35],REST=[.22,.34,.22,.22,.22,.22,1.10,.22],HU=.66,CU=LEN.reduce((a,x)=>[...a,a[a.length-1]+x],[0]);
function V(x){if(x>=N)return CU[N]+(x-N)*HU;const i=Math.floor(x);return CU[i]+(x-i)*LEN[i];}
function IV(v){if(v>=CU[N])return N+(v-CU[N])/HU;let i=0;while(v>=CU[i+1])i++;return i+(v-CU[i])/LEN[i];}
function pos(u){return V(u)/V(TOP);}
/* 장면 안의 시각을 예전 눈금으로: 0–.22 머무름, .22–.92 전환 */
const tick=(i,t)=>{const a=REST[i]/LEN[i],b=1-.08/LEN[i];return t<a?t/a*.22:t<b?.22+(t-a)/(b-a)*.70:.92+(t-b)/(1-b)*.08;};
const SEG=1.45; // 눈금 1에 드는 스크롤(화면 높이)
const film=$('film');
const size0=()=>{film.style.height=(V(TOP)*SEG+1)*innerHeight+'px';};
const range=()=>V(TOP)*SEG*innerHeight;
function go(u){scrollTo({top:V(Math.min(TOP,u+(u?.02:0)))*SEG*innerHeight,behavior:calm?'auto':'smooth'});}
hall.go=h=>go(N+h-.02);
$('again').onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});

/* ---------- 영상 ---------- */
const dlg=document.querySelector('dialog'),VB=$('v');
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const w=WORKS[+b.dataset.v],f=(window.PORTFOLIO_VIDEO_URLS||{})[w.v];VB.innerHTML='';
 if(typeof f==='string'){const v=document.createElement('video');v.src='../'+f;v.controls=v.autoplay=true;v.playsInline=true;VB.append(v);}
 else if(f?.youtube){if(location.protocol==='file:'){open('https://www.youtube.com/watch?v='+f.youtube,'_blank','noopener');return;}
  const n=document.createElement('iframe');n.src=`https://www.youtube-nocookie.com/embed/${f.youtube}?autoplay=1&rel=0`;n.allow='autoplay; fullscreen; encrypted-media';n.allowFullscreen=true;n.title=w.t;VB.append(n);}
 dlg.setAttribute('aria-label',w.t+' 영상');dlg.showModal();});
$('x').onclick=()=>dlg.close();dlg.onclose=()=>{VB.innerHTML='';};dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});

/* ---------- 그림 ---------- */
function src(k,e){return window.CINE?.[k+e]||`assets/cine/${k}${e}.webp`;}
const cv=$('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,depth:true,powerPreference:'high-performance'});
if(!gl){
 // Keep the direct file usable here. The legacy #classic URL points back to this document.
 const film=$('film'),again=$('again'),mail=$('foot').querySelector('a[href^="mailto:"]').cloneNode(true);
 $('bar').classList.remove('dark');$('contact').href='#contact-end';
 film.className='cine-stills';
 const opening=document.createElement('div');opening.className='still-title';
 opening.innerHTML='<img src="assets/cine/attic.webp" alt="다락방 문틈의 빛과 소년"><h2>CG Lighting<br>&amp; AI Filmmaking</h2><a href="#still-reel">작품 보기 ↓</a>';
 film.replaceChildren(opening);
 const posters=['../assets/v109/film-reel.webp','assets/cine/real.webp','assets/cine/tg.webp','../assets/v109/film-team.webp'];
 caps.forEach((card,i)=>{
   const part=document.createElement('section'),img=new Image();
   part.id='still-'+WORKS[i].k;img.src=posters[i];img.alt='';img.loading='lazy';
   part.append(img,card);film.append(part);
 });
 const end=document.createElement('footer');end.id='contact-end';
 end.append('정재환',mail,again);film.append(end);
 if(location.hash==='#contact')end.scrollIntoView();
 return;
}
const VS=`#version 300 es
in vec2 p;out vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 o;
// The attic mask is the foreground depth layer. The sloped roof, wall and floor
// meet at the original vanishing lines; the projection is idle outside the first cue.
uniform vec4 atticNear,atticFar;
uniform sampler2D aC,aM,aT,bC,bM,bT,sH,aF,bF;
struct S{vec2 c,e,L,l;float Z,lock,dim;vec3 ink;float ta;vec3 ts;};   // 가운데, 보이는 폭, 기준점(그림), 기준점(화면), 확대
uniform S a,b;uniform vec2 res,m;uniform vec3 circ;uniform vec2 crk[16];uniform vec4 slt;uniform float tint,asp,time,hol;uniform vec3 sun;uniform vec4 shr;uniform float shn;uniform float bOn;uniform vec4 fr;uniform vec3 pz;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* 홀로그램: 빛줄기만 뽑은 그림을 주사선·끊김·점 부스러기로 흔들어 배경 위에 더한다 */
vec3 holo(vec2 u){
  float row=floor(u.y*84.),tk=floor(time*7.),g=step(.972,h1(vec2(row,tk)))*(h1(vec2(tk,row))-.5)*.05;
  vec2 v=u+vec2(g,0.);float h=texture(sH,v,-.6).r,r=texture(sH,v+vec2(.0007,0.)).r,b_=texture(sH,v-vec2(.0007,0.)).r;
  float ln=.86+.14*sin(u.y*1980.-time*6.),sw=exp(-pow((fract(u.y*.9-time*.16)-.5)*9.,2.));
  float n=h1(floor(u*vec2(620.,270.))),on=smoothstep(n-.10,n+.10,hol*1.25-.10);
  float fl=.93+.07*sin(time*31.)*sin(time*7.3);
  vec3 c=vec3(r*.34,h*.80,b_*.78)*ln*(.82+.75*sw)*fl*on;
  c+=vec3(.05,.55,.52)*textureLod(sH,u,5.5).r*.5*hol;                                   // 번지는 빛
  float fy=.665;if(u.y>fy)c+=vec3(.04,.50,.47)*textureLod(sH,vec2(u.x,2.*fy-u.y),4.6).r*.42*smoothstep(.98,fy,u.y)*hol; // 바닥에 비친 빛
  return c;}
float vn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
/* 여자의 그림자: 처음엔 제 그림자(sH에 따로 든 그림), shn 이 커지면 발밑에서부터 먹물처럼 번지며 괴물의 그림자가 된다 */
vec3 shade(vec2 u,vec3 pic){vec2 e=(u-shr.xy)/(shr.zw-shr.xy);if(e.x<=0.||e.y<=0.||e.x>=1.||e.y>=1.||shn>=1.)return pic;float n=vn_(e*vec2(7.,4.)+time*.35)*.6+vn_(e*vec2(19.,11.)-time*.5)*.4,k=sin(3.14159*shn);
  vec2 w=(vec2(vn_(e*9.+time*.9),vn_(e*9.+vec2(5.,-time*.8)))-.5)*.030*k;vec3 a=texture(sH,clamp(e+w,.004,.996)).rgb,b=texture(aC,u+w*(shr.zw-shr.xy)*1.4,-.65).rgb;float th=e.y*.55+n*.45,m=smoothstep(th-.10,th+.10,shn*1.35-.15);
  vec3 c=mix(a,b,m);c=mix(c,min(a,b),k*.55*smoothstep(.0,.5,m*(1.-m)*4.));return mix(pic,c,smoothstep(0.,.02,e.x)*smoothstep(0.,.10,1.-e.x)*smoothstep(0.,.03,e.y));}
vec3 look(S k,sampler2D C,sampler2D M,sampler2D X,sampler2D F,vec2 q,float paper,float H){
  vec2 r=k.c+(q-.5)*k.e,g=m*k.e*.0055,u=k.L+(r-k.L)/k.Z+g;                              // 그림은 통째로만 움직인다: 늘리거나 뭉개지 않는다
  if(atticNear.z>0.){
    vec2 f=u*atticNear.zw+atticNear.xy;
    float floorD=smoothstep(.70,.975,u.y);
    float roofD=1.-smoothstep(.04,.45,u.x+.29*u.y);
    float d=max(floorD,roofD*.83);
    vec2 wall=u*atticFar.zw+atticFar.xy;
    vec2 back=mix(wall,f,d);
    float person=textureLod(M,f,0.).r;
    vec3 room=texture(C,back,-.55).rgb;
    // Fill only the narrow strip uncovered at the moving silhouette.
    if(person<.98&&textureLod(M,back,0.).r>.025){
      vec2 b=back;vec2 delta=(f-back)*.5;
      for(int i=0;i<5;i++){b+=delta;if(textureLod(M,b,0.).r<.035)break;}
      room=texture(C,b,-.35).rgb;
    }
    vec2 tx=paper>.5?.5+(s-.5)/pz.y:q;
    float textAlpha=texture(X,tx).r*k.ta;
    vec3 figure=mix(texture(F,f).rgb,texture(C,f,-.55).rgb,smoothstep(.82,1.,person));
    return mix(mix(room*k.dim,k.ink,textAlpha),figure*mix(k.dim,1.,.6),person);
  }
  vec3 pic=texture(C,u,-.65).rgb;if(shr.z>0.)pic=shade(u,pic);vec3 bg=pic*k.dim;if(H>0.)bg=bg*mix(1.,.80,H)+holo(u);
  vec2 q2=k.l+(q-k.l)/k.Z,tq=k.lock>.5?q2+g/k.e:paper>.5?.5+(s-.5)/pz.y+m*.003:(k.l+(q-k.l)/pow(k.Z,1.08)-m*.0045-.5-k.ts.xy)/k.ts.z+.5;
  float t=texture(X,tq).r*k.ta;if(any(lessThan(tq,vec2(0.)))||any(greaterThan(tq,vec2(1.))))t=0.;
  if(k.lock>.5){ // 글자와 사람이 닿을 듯한 좁은 틈: 뒤 배경이 실처럼 남지 않게 흰 면을 사람 뒤까지 이어 붙인다
    vec2 d=vec2(2.6)/res;float tb=0.,mb=0.;for(int i=0;i<4;i++){vec2 j=(vec2(float(i&1),float(i>>1))*2.-1.);tb+=textureLod(X,tq+j*d,3.4).r;mb+=textureLod(M,u+j*d*k.e,2.6).r;}tb*=.25*k.ta;mb*=.25;
    t=max(t,smoothstep(.74,.92,tb+mb)*smoothstep(.10,.30,mb)*smoothstep(.14,.34,tb));}
  // 글자는 사람 뒤에 선다. 가장자리는 뒤 배경이 섞이지 않은 앞사람 색(F)으로 채워 테두리가 뜨지 않는다
  float A=texture(M,u).r,v=mix(k.dim,1.,.6);vec3 fg=mix(texture(F,u).rgb,pic,smoothstep(.86,1.,A))*v;
  return mix(mix(bg,pic*v,A),mix(k.ink,fg,A),t);
}
void main(){
  // 빛은 문틈의 진짜 윤곽(crk)에서만 새어 나온다. 가장 밝은 자리에서 위아래로 번지고(slt.xy), 틈이 벌어지듯 부푼다
  float r=9.;if(circ.z>-.5){vec2 p=s*vec2(asp,1.);for(int i=0;i<15;i++){float f=float(i),lo=clamp(slt.x-f,0.,1.),hi=clamp(slt.y-f,0.,1.);if(hi<=lo)continue;vec2 A=crk[i],E=crk[i+1]-A;float k=clamp(dot(p-A,E)/max(dot(E,E),1e-7),lo,hi);
    float th=abs(f+k-5.)/10.;r=min(r,length(p-A-E*k)+circ.z*slt.z*smoothstep(.0,1.,th)*.9);}}
  float w=1.2/res.y,k=1.-smoothstep(circ.z-w,circ.z+w+.004,r),R0=length((s-circ.xy)*vec2(asp,1.));vec3 c;
  if(k<1.){
    if(pz.x<.5)c=look(a,aC,aM,aT,aF,s,0.,hol);
    else{vec2 q=(s-fr.xy)/fr.zw,e=vec2(1.)/(res*fr.zw);vec2 n=smoothstep(-e,e,q)*smoothstep(-e,e,1.-q);float in_=n.x*n.y;
      vec2 tq=.5+(s-.5)/pz.y+m*.003;float t=texture(aT,tq).r*a.ta;
      float gr=fract(sin(dot(floor(s*res),vec2(12.9898,78.233)))*43758.5453)-.5;
      vec3 pap=mix(sun+gr*.022,vec3(.165,.129,.110),t);
      if(in_>0.){vec3 w=look(a,aC,aM,aT,aF,clamp(q,0.,1.),1.,0.);float y=dot(w,vec3(.35,.5,.15));w=mix(w,(vec3(1.02,.86,.62)*y*.9+vec3(.07,.05,.03)),pz.z*(1.-smoothstep(.93,.99,y)));c=mix(pap,w,in_);}else c=pap;}
  }
  if(slt.w>0.){ // 데모릴의 그 장면처럼, 바람 같은 흰 결이 틈에서 방 쪽으로 쓸고 나간다
    vec2 q=(s-circ.xy)*vec2(asp,1.);float R=length(q),an=atan(q.y,q.x),st=0.;for(int i=0;i<4;i++){float f=float(i),n=17.+f*13.,a=an*n/6.2832+R*(.9-.5*f)*1.3+f*3.7,c0=floor(a),x=fract(a)-.5,h=h1(vec2(c0,f)),v=fract(R*(.55+.4*h)-time*(1.1+1.5*h)+h*7.);st+=exp(-x*x*(70.+90.*h))*smoothstep(0.,.35,v)*smoothstep(1.,.55,v)*(.35+.65*h);}
    c+=vec3(.97,.99,1.)*st*slt.w*(.55+.45*smoothstep(-.9,.35,dot(normalize(q+1e-4),vec2(.86,.5))))*smoothstep(.02,.16,R)*exp(-R*.55);}
  if(circ.z>0.){float o_=max(r-circ.z,0.),g=.012+.30*circ.z;c+=vec3(1.,.985,.95)*(exp(-o_/g)*.95+exp(-o_/(g*3.2))*.35)*smoothstep(0.,.012,circ.z);}
  if(k>0.){vec3 n=vec3(1.);if(tint>0.){float q=clamp((tint-R0)*1.15,0.,1.);q=q*q*(3.-2.*q);if(q>0.){vec3 v=look(b,bC,bM,bT,bF,s,0.,0.);float x=1.-q;n=1.-(1.-v)*(1.-vec3(1.,.992,.975)*x*x);n+=v*x*1.2;n=mix(vec3(1.),n,smoothstep(0.,.30,q));}}c=k<1.?mix(c,n,k):n;}
  o=vec4(c,1.);
}`;
const sh=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));return h;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
const U={},un=n=>U[n]??=gl.getUniformLocation(pr,n);['aC','aM','aT','bC','bM','bT','sH','aF','','bF'].forEach((n,i)=>n&&gl.uniform1i(un(n),i));
const SUN=[.937,.925,.886];gl.uniform3f(un('sun'),...SUN);
const AN=gl.getExtension('EXT_texture_filter_anisotropic');
function tex(im,t=gl.createTexture()){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(AN)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=no;i.src=u;});
const one=document.createElement('canvas');one.width=one.height=1;const blank=tex(one);
const BOX={}; // 같은 그림은 한 번만 올린다
async function load(q){const v=q.t&&tall?'t':'',k=q.s+v;if(q.p&&q.v===v)return q.p;q.v=v;const o=e=>BOX[k+e]??=pic(src(k,e)).then(tex);
 return q.p=Promise.all([o(''),o('-m'),o('-f'),q.s==='attic'||q.s==='phx'?null:o('-a'),q.holo?(BOX['h'+v]??=pic(src('x-holo'+v,'')).then(tex)):q.sh?(BOX['s'+v]??=pic(src('x-shn'+v,'')).then(tex)):null]).then(t=>{if(q.v!==v)return;q.C=t[0];q.M=t[1];q.F=t[2];q.A=t[3]||blank;if(t[4])q.H=t[4];q.ok=true;});}
let W=0,H=0,D=1,cap0=2,tall=false;const pen=document.createElement('canvas');
function letter(q){const g=pen.getContext('2d');pen.width=Math.round(W*D);pen.height=Math.round(H*D);g.fillStyle='#000';g.fillRect(0,0,pen.width,pen.height);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
 if(q.hero){const w=pen.width,h=pen.height,z=tall?.154*w:Math.min(.1065*w,.178*h),pd=(tall?.05:.026)*w,F=e=>{g.font=`800 ${e}px Frame,sans-serif`;g.letterSpacing=(-.018*e)+'px';};g.textBaseline='alphabetic';F(z);
  const put=(t,x,top,al)=>{g.textAlign=al;g.fillText(t,x,top+.825*z);};g.textAlign='left';
  const y0=(tall?.15:.13)*h,yb=h-(tall?.17:.14)*h-1.9*z;put('CG',pd-.05*z,y0,'left');put('Lighting',pd-.05*z,y0+.95*z,'left');put('AI',w-pd-.06*z,yb,'right');put('Filmmaking',w-pd-.06*z,yb+.95*z,'right');
  F(z*.9);g.textAlign='left';g.fillText('&',(tall?.12:.215)*w,tall?h*.58:h*.86-.12*z);}
 else if(q.door){ // 그림 속 문을 '구'의 ㅜ 기둥으로 삼아 글자 크기와 자리를 맞춘다 (글꼴 단위 2048, 기둥 712 높이, 가운데 874)
  const R=rest(q),d=dr(q),p=R.at([d[0],d[1]]),e=R.at([d[2],d[3]]),X=pen.width,Y=pen.height,u=(e[1]-p[1])*Y/712,cx=(p[0]+e[0])/2*X,b=e[1]*Y-200*u;g.textAlign='left';g.textBaseline='alphabetic';g.font=`900 ${2048*u}px PT`;g.letterSpacing='0px';
  const x0=cx-874*u;g.fillText('구',x0,b);g.fillText('상',tall?x0:x0-1690*u,tall?b-1960*u:b);g.fillText('비',tall?x0:x0-3380*u,tall?b-3920*u:b);
  g.fillRect(p[0]*X-1,p[1]*Y-6*u,(e[0]-p[0])*X+2,(e[1]-p[1])*Y+6*u);}
 else{let py=0,pe=0;for(let [t,x,y,h] of tall?q.px:H<=560&&q.sx||q.tx){if(!tall&&H<350){y*=.88;h*=.84;}let em=(tall?Math.min(h*W*1.5,h*H*.80):h*Math.min(H,W/1.6))*D;if(!y)y=py+(pe*.40+em*.40)/pen.height;py=y;pe=em;g.font=`900 ${em}px PT`;g.letterSpacing=(-.045*em)+'px';const w=g.measureText(t).width,mx=pen.width*(tall?.9:.95);if(w>mx){em*=mx/w;g.font=`900 ${em}px PT`;g.letterSpacing=(-.045*em)+'px';}
  g.fillText(t,x*pen.width-.022*em,y*pen.height+em*.05);}}
 q.T=tex(pen,q.T);q.tv=ver;}
let ver=0,FX0=null;
const phone58=matchMedia('(max-width: 700px) and (pointer: coarse) and (orientation: portrait)'),fixed58=()=>phone58.matches&&CSS.supports('-webkit-nbsp-mode','space');
function size(){const nw=innerWidth,nh=$('pin').clientHeight||innerHeight,fix=fixed58(),keep=fix&&W===nw&&tall&&nw/nh<.9;D=Math.min(devicePixelRatio||1,nw<760||matchMedia("(pointer:coarse)").matches?1.25:1.5,fix?1.75:cap0,Math.sqrt(6e6/(nw*nh)));W=nw;H=nh;tall=W/H<.9;if(!keep){cv.width=Math.round(W*D);cv.height=Math.round(H*D);}gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pr);if(window.CineFX&&FX0)FX0.resize(nw/nh);gl.uniform2f(un('res'),cv.width,cv.height);gl.uniform1f(un('asp'),W/H);ver++;size0();}
/* 쉬는 구도: 그림이 화면을 덮고 바깥이 보이지 않게 */
let AF=0;
function rest(q){const A=q.hero&&AF?AF:W/H,qa=tall&&q.t?q.ta:q.a,e=[Math.min(1,A/qa)/q.z,Math.min(1,qa/A)/q.z],c0=tall&&q.hero?[.509-.039*ss(.45,.60,u),.5]:tall?q.pc:q.c,c=[clamp(c0[0],e[0]/2+.008,1-e[0]/2-.008),clamp(c0[1],e[1]/2+.008,1-e[1]/2-.008)];return {c,e,at:L=>[(L[0]-c[0])/e[0]+.5,(L[1]-c[1])/e[1]+.5]};}
function set(n,q,L,Z,ta=1,ts){const R=rest(q),l=R.at(L);gl.uniform2f(un(n+'.c'),...R.c);gl.uniform2f(un(n+'.e'),...R.e);gl.uniform2f(un(n+'.L'),...L);gl.uniform2f(un(n+'.l'),...l);gl.uniform1f(un(n+'.Z'),Z);gl.uniform1f(un(n+'.lock'),q.door?1:0);gl.uniform1f(un(n+'.dim'),dimOf(q));gl.uniform3f(un(n+'.ink'),...(q.s==='attic'||q.s==='phx'?[1,.973,.91]:[1,1,1]));gl.uniform1f(un(n+'.ta'),ta);gl.uniform3f(un(n+'.ts'),...(ts||[0,0,1]));
 if(q.tv!==ver)letter(q);const o=n==='a'?0:3;[q.C,q.M,q.T].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+o+i);gl.bindTexture(gl.TEXTURE_2D,t);});gl.activeTexture(gl.TEXTURE0+(o?9:7));gl.bindTexture(gl.TEXTURE_2D,q.F);gl.activeTexture(gl.TEXTURE0+8);return l;}
/* 그림 속 한 점이 지금 화면의 어디에 있나 */
function scr(q,p,L,Z){const R=rest(q);return [0,1].map(i=>{const g=[mx,my][i]*R.e[i]*.0055;return (L[i]+(p[i]-g-L[i])*Z-R.c[i])/R.e[i]+.5;});}
const FX=window.CineFX(gl,{pic:n=>pic(src(n,'')),tex}),HALL=window.CineHall(gl,{pic:n=>pic(n.startsWith('s-')?window.CINE?.[n]||`assets/intro/${n}.webp`:src(n,'')),tex,video:n=>window.CINE?.[n+'.mp4']||`assets/cine/${n}.mp4`,calm});
FX0=FX;
/* 전환용 두 장 */
let RT=[];function buffers(){RT.forEach(r=>{gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f);});RT=[0,1].map(()=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,cv.width,cv.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f};});gl.bindFramebuffer(gl.FRAMEBUFFER,null);RT.v=ver;}
const DIM={pix:.86,d3:.84,real:.90,tg:.92,exg:1,exr:.66},dimOf=q=>q.d??DIM[q.s];
let u=0,ut=0,mx=0,my=0,tx=0,ty=0,last=0,shown=-9,slow=0,cnt=0;
/* 큰 글자는 스크롤을 따라 옆으로 흐르고, 서 있을 때도 아주 천천히 떠 있다 */
const glide=(q,t,z=1)=>q.door||q.hero||calm?null:[(.11-Math.min(t,.5))*(q.s==='tg'?.34:.12)+Math.sin(clock*.42)*.0032,Math.sin(clock*.31+1.3)*.0034,z];
function shot(q,L,Z,ta,fb,ho=1,ts=null){ // 한 장면을 한 장으로
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.useProgram(pr);gl.uniform2f(un('m'),mx,my);gl.uniform1f(un('time'),clock);gl.uniform3f(un('pz'),0,1,0);const l=set('a',q,L,Z,ta,ts);{const i6=q.sh&&q.H,k6=i6?(tall?q.st:q.sh):[0,0,0,0];gl.uniform4f(un('shr'),...k6);gl.uniform1f(un('shn'),i6?clamp((Math.floor(u)===6?tick(6,u-6)-.045:0)/.150):1);}if(q.holo||q.sh&&q.H){gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,q.H);gl.activeTexture(gl.TEXTURE0+8);}gl.uniform1f(un('hol'),q.holo?ho:0);gl.uniform1f(un('bOn'),0);gl.uniform3f(un('circ'),0,0,-1);gl.uniform4f(un('slt'),0,0,0,0);gl.drawArrays(gl.TRIANGLES,0,3);return l;}
let clock=0;
function draw(time){clock=time;
 if(u>=N){if(!HALL.ok)return false;HALL.draw(u-N,time,W/H,tall,[mx,my],null);return true;}
 const i=Math.floor(u),t=tick(i,u-i),q=SC[i],n=SC[i+1];if(!q.ok)return false;
 if(i===0)return first0(u,q,n);
 const g=clamp((t-.22)/.70),k=FXK[i],drift=calm?1:1+.03*Math.min(t,.22)/.22; // 머무는 동안 카메라는 아주 천천히 다가간다
 const nr=n?n.ok:HALL.ok;
 if(g<=0||!nr||!FX.ready(k)){shot(q,Lo(q),drift,1,null,1,glide(q,t));return true;}
 if(calm){if(!n&&g>=.5)HALL.draw(0,time,W/H,tall,[0,0],null);else shot(g<.5?q:n,g<.5?Lo(q):Li(n),1,1,null);return true;}
 if(RT.v!==ver)buffers();const ZB=1,fly=k==='fly',ph=k==='phone';
 // 틈GO: 어두워지기 시작하면 글자부터 물러난다. 캄캄해질 때는 거의 보이지 않는다
 shot(q,Lo(q),drift,fly?1-ss(.0,.05,g):ph?Math.pow(1-ss(.0,.17,g),1.6)*.97+.03*(1-ss(.17,.30,g)):1,RT[0].f,1-ss(.10,.50,g),glide(q,t,ph?1+.22*ss(0,.30,g):1));
 if(n)shot(n,Li(n),ZB,k==='lift'?ss(.80,.95,g):ph?0:fly?ss(.90,1,g):1,RT[1].f,k==='lift'?ss(.30,.72,g):1,glide(n,0));else HALL.draw(0,time,W/H,tall,[mx,my],RT[1].f);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
 const dq=ph?n:k==='door'?q:null,dZ=k==='door'?drift:1,box=dq&&(([a,b],[c,d])=>[a,b,c,d])(scr(dq,dr(dq).slice(0,2),Lo(dq),dZ),scr(dq,dr(dq).slice(2),Lo(dq),dZ));if(ph&&n.tv!==ver)letter(n);
 FX.draw(k,g,{A_:W/H,tall,box,TX:n?.T,off:[mx*.0055,my*.0055],hy:n?.door?scr(n,[.5,tall?n.ht:n.hy],Li(n),1)[1]:0,A:RT[0].t,B:RT[1].t,qa:q,qb:n,Ra:rest(q),Rb:n&&rest(n),La:Lo(q),dA:q.A,dB:n?.A,ZA:drift,ZB,m:[mx,my],time,L0:rest(q).at(Lo(q)),paper:SUN,dimA:dimOf(q),dimB:n?dimOf(n):1,lite:cap0<1.5||tall,
  ph:ph&&(()=>{const c=scr(q,PH.c,Lo(q),drift),e=scr(q,PH.e,Lo(q),drift),h=PH.h*drift/rest(q).e[1];return{c,h,e:[(e[0]-c[0])*W/H/h,(e[1]-c[1])/h]};})()});
 return true;}
// Three.js projects two planes into the existing compositor, using the same WebGL context.
const atticRig=window.THREE&&!calm?new THREE.PerspectiveCamera(46,16/9,.1,100):null;
const corner=atticRig?new THREE.Vector3():null;
function atticView(t){
 if(!atticRig||t<=0||t>=.71){gl.uniform4f(un('atticNear'),0,0,0,0);return}
 const push=ss(0,.46,t)*(1-ss(.54,.71,t));
 atticRig.position.set((tall?.032:.083)*push,.023*push,-.167*push);
 atticRig.updateMatrixWorld();
 function plane(name,z){
   const half=z*Math.tan(23*Math.PI/180);
   corner.set(-half*16/9,half,-z).project(atticRig);
   const x=.5+.5*corner.x,y=.5-.5*corner.y;
   corner.set(half*16/9,-half,-z).project(atticRig);
   const sx=1/(.5+.5*corner.x-x),sy=1/(.5-.5*corner.y-y);
   gl.uniform4f(un(name),-x*sx,-y*sy,sx,sy);
 }
 plane('atticNear',2.85);plane('atticFar',8.6);
}
function first0(t,q,n){ // 종이 위 액자 → 화면 → 문틈에서 새어 나온 빛이 방을 훑고 지나간다
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);const L=q.o;gl.uniform1f(un('hol'),0);gl.uniform4f(un('shr'),0,0,0,0);
 atticView(t);gl.uniform2f(un('m'),0,0);gl.uniform1f(un('time'),clock);
 const f=calm?ss(.45,.55,t):ss(.02,.50,t),x0=tall?.11:.2,y0=tall?.21:.11,x1=tall?.89:.8,y1=tall?.78:.87,F=[lerp(x0,0,f),lerp(y0,0,f),lerp(x1,1,f),lerp(y1,1,f)];
 F[2]-=F[0];F[3]-=F[1];AF=F[2]*W/(F[3]*H);gl.uniform4f(un('fr'),...F);gl.uniform3f(un('pz'),f<1?1:0,1+f*.8+f*f*3.4,1-ss(.08,.42,t));
 const g=clamp((t-.52)/.45),za=calm?1:Math.exp(.80*Math.pow(ss(0,.75,g),1.2)),la=set('a',q,L,za,(1-ss(.22,.34,t))*(calm?1:ss(0,1,intro)));
 const A=W/H,far=Math.hypot(Math.max(la[0],1-la[0])*A,Math.max(la[1],1-la[1]))*1.05;let r=-1,ti=0,lo=CC,hi=CC,tp=1,sw=0;
 gl.uniform2fv(un('crk'),new Float32Array(CRK.flatMap(p=>{const c=scr(q,p,L,za);return[c[0]*A,c[1]];})));
 if(n.ok&&g>0){const o=ss(.0,.30,g);lo=CC-CC*o;hi=CC+(15-CC)*o;tp=1-ss(.34,.62,g);sw=calm?0:ss(.20,.50,g)*(1-ss(.80,.97,g));
  r=calm?0:.0012*ss(0,.06,g)+.0040*ss(.10,.30,g)+.020*ss(.28,.46,g)+.15*ss(.38,.62,g)+Math.pow(clamp((g-.50)/.29),2.3)*far;
  const b=clamp((g-.64)/.36);ti=calm?(t>.75?9:0):b*(far+.95);if(calm&&t>.75)r=9;set('b',n,Li(n),calm?1:1+.42*Math.pow(1-b,2.4),ss(.45,.95,b),glide(n,0));}
 gl.uniform4f(un('slt'),lo,hi,tp,sw);gl.uniform1f(un('tint'),ti);gl.uniform3f(un('circ'),la[0],la[1],r);gl.drawArrays(gl.TRIANGLES,0,3);gl.uniform4f(un('atticNear'),0,0,0,0);AF=0;return true;}
let intro=calm?1:0,t0=0;
let yrs=0;
/* 마지막: 상영관 화면이 그대로 줄어들어 종이 위 액자가 된다 */
let fz=-1;function frame(u){const k=calm?+(u>TOP-.3):ss(TOP-.66,TOP-.10,u);if(k===fz)return;fz=k;const s=lerp(1,tall?.47:.455,k),y=lerp(0,tall?-.185:-.195,k),g=$('gl');g.style.transform=k?`translate3d(0,${(y*100).toFixed(3)}%,0) scale(${s.toFixed(4)})`:'';$('pin').classList.toggle('paper',k>0);$('bar').dataset.end=k>.5?1:'';}
const NAR=matchMedia('(max-width:760px)'),PS=[...STOP.map(pos),1];
function even(p){if(!NAR.matches)return p;let j=0;while(j<PS.length-2&&p>PS[j+1])j++;return (j+clamp((p-PS[j])/(PS[j+1]-PS[j])))/(PS.length-1);}
function lay(){btn.forEach((b,i)=>{b.style.left=even(PS[i])*100+'%';});}
function labels(){
 const i=Math.min(N,Math.floor(u)),t=i<N?(i?tick(i,u-i):u-i):0,uu=i+t;hall.set(u-N,innerWidth,innerHeight,HALL);
 // 글자는 장면이 바뀌는 동안 비켜 준다
 const cur=t<.52?i:i+1,w=c=>c>=N?-2:SC[c].w,A=w(Math.min(i,N)),B=w(i+1);
 caps.forEach((c,j)=>{const id=j;let a=0;if(id===A)a=B===A?1-ss(.20,.30,t)+ss(.86,.97,t):1-ss(.20,.32,t);else if(id===B)a=i?ss(.86,.97,t):ss(.93,.995,t);c.style.opacity=a;c.style.visibility=a>.01?'visible':'hidden';c.style.transform=`translateY(${(1-a)*14}px)`;});
 const end=ss(N-.80,N-.66,uu);const go0=ss(.90,.99,u),sc=Math.min(go0,1-end),ls=Math.min(go0,1-ss(TOP-.80,TOP-.55,u));$('pin').style.setProperty('--scrim',sc*lerp(1,.42,ss(5.55,5.95,uu))*(1-ss(5.24,5.36,uu)*(1-ss(5.80,5.97,uu)))*(1-ss(1.22,1.27,uu)*(1-ss(1.86,1.92,uu))));line.style.opacity=ls;line.style.visibility=ls<.02?'hidden':'visible';const ho=1-ss(.01,.16,u);$('hero').style.opacity=ho;$('hero').style.visibility=ho<.02?'hidden':'visible';
 $('bar').classList.toggle('dark',u<.30||u>TOP-.50||WHITE.some(q=>u>q[0]&&u<q[1])); // 화면이 하얗게 트이는 순간에는 위 글자를 먹색으로 바꾼다
 const yq=SC[cur];if(yq?.y&&yq.y!==yrs){yrs=yq.y;document.querySelector('.yr').textContent=yrs;}
 frame(u);
 const p=even(pos(u));$('dot').style.left=p*100+'%';line.firstElementChild.firstElementChild.style.transform=`scaleX(${p})`;
 let s=0;STOP.forEach((x,j)=>{if(u>=x-.35)s=j;});if(s!==shown){shown=s;btn.forEach((b,j)=>j===s?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));}
}
function want(){const v=Math.floor(u);if(v>=N-2)HALL.need();for(const j of [v,v+1,v+2,v-1])if(SC[j])load(SC[j]).catch(()=>{});for(const j of [v,v+1])if(FXK[j])FX.need(FXK[j]).catch(()=>{});}
let first=false,atticStill=-1,stillVersion=-1;
function step(now){requestAnimationFrame(step);const dt=Math.min(.05,(now-last)/1000||.016);
 if(last&&first&&!document.hidden&&now-last<200){cnt++;if(now-last>24)slow++;if(cnt>=120){if(slow>70&&D>1&&!fixed58()){cap0=Math.max(1,D-.25);size();}cnt=slow=0;}}
 last=now;if(document.hidden){HALL.rest();return;}
 ut=clamp(IV(scrollY/(SEG*innerHeight)),0,TOP);
 if(calm)u=ut;else{const f=ut-u,i=Math.min(N,Math.floor(u)),vm=(i===4?.40:i===1?.30:i===5?.62:i>=N?1.15:.95)*(1+Math.max(0,Math.abs(f)-.8)*4);let d=f*(1-Math.exp(-dt*6.5));d=Math.sign(d)*Math.min(Math.abs(d),vm*dt);u+=d;}
 if(Math.abs(u-ut)<.0004)u=ut;if(u<N-1)HALL.rest();
 mx=lerp(mx,tx+Math.sin(now*.00031)*.25,1-Math.exp(-dt*3.5));my=lerp(my,ty+Math.cos(now*.00023)*.2,1-Math.exp(-dt*3.5));
 if(first&&intro<1)intro=Math.min(1,intro+dt/.9);
 if(u<=.52){
   mx=my=0;
   if(first&&intro===1&&atticStill===u&&stillVersion===ver)return;
 } 
 want();if(draw(now/1000)){first=true;atticStill=u<=.52&&intro===1?u:-1;stillVersion=ver;}labels();}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||calm)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;});
addEventListener('resize',()=>{if(innerWidth===W&&Math.abs(innerHeight-H)<120&&tall)return;const keep=u;size();if(keep>0&&keep<=TOP)scrollTo(0,V(keep)*SEG*innerHeight);});
addEventListener('keydown',e=>{if(dlg.open||e.ctrlKey||e.metaKey||e.altKey)return;const f=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!f)return;e.preventDefault();const K=[...Array(N).keys(),...window.CineHall.AT.map(x=>N+x)],j=f>0?K.find(x=>x>ut+.06):K.filter(x=>x<ut-.06).pop();if(j!==undefined)go(j);});
NAR.addEventListener('change',lay);lay();size();Promise.all([document.fonts.load('900 80px PT','CG비상'),document.fonts.load('800 80px Frame','CG Lighting')]).then(()=>{ver++;HALL.type(u=>u);});
/* 제작 이야기에서 닫거나 뒤로 가면 보던 작품으로 */
const kept=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);}catch{return null;}};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&/index\.html#./.test(a.getAttribute('href')||'')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.button){kept('pf-from','cine');kept('pf-cine',String(ut));}});
{const at=kept('pf-cine'),nav=(performance.getEntriesByType('navigation')[0]||{}).type;kept('pf-cine',null);if(at&&nav==='back_forward'&&!location.hash){history.scrollRestoration='manual';const y=()=>scrollTo(0,V(clamp(+at,0,TOP))*SEG*innerHeight);y();u=ut=clamp(+at,0,TOP);intro=1;requestAnimationFrame(()=>{y();history.scrollRestoration='auto';});}}
addEventListener('pageshow',e=>{if(e.persisted){kept('pf-cine',null);kept('pf-from',null);}});
$('next').onclick=()=>go(1);$('contact').onclick=e=>{e.preventDefault();go(TOP);};
$('home').onclick=e=>{try{sessionStorage.removeItem('pf-front');}catch{}if(history.length>1&&/\/start\/|\/$|\/index\.html|\/intro_mix\.html/.test(document.referrer.replace(/[?#].*/,''))&&document.referrer.startsWith(location.origin)){e.preventDefault();history.back();}};
if(location.hash==='#contact')requestAnimationFrame(()=>{scrollTo(0,range());u=ut=TOP;});
window.__cine={set:(x,m2)=>{cancelAnimationFrame(0);u=ut=x;intro=1;if(m2){mx=m2[0];my=m2[1];}},draw,labels,SC,ready:()=>SC.every(q=>q.ok),HALL,LEN,V,TOP,N,go,all:()=>Promise.all([...SC.map(load),...FXK.filter(Boolean).map(FX.need),HALL.need()]),get u(){return u;}};
if(!/[?&]sim/.test(location.search))requestAnimationFrame(step);
})();
