/* 스크롤이 카메라다. 앞 작품의 불빛으로 들어가면 다음 작품의 불빛에서 나온다. */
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
 {s:'boy',a:2544/1372,c:[.47,.5],z:1.02,o:[.349,.345],hero:1,pc:[.55,.5],w:-1},
 {s:'moto',a:2560/1059,c:[.36,.5],z:1.02,i:[.646,.359],o:[.646,.359],tx:[['CG',.205,.27,.44],['REEL',.215,.55,.30]],px:[],pc:[.64,.5],w:0},
 {s:'pix',a:WD,c:[.5,.56],z:1.02,i:[.5,.86],o:[.5,.88],tx:[['19',.19,.33,.48],['99',.81,.33,.48]],px:[],y:1999,pc:[.5,.5],w:1},
 {s:'d3',a:WD,c:[.52,.56],z:1.02,i:[.485,.86],o:[.485,.86],tx:[['20',.18,.33,.46],['07',.84,.33,.46]],px:[],y:2007,pc:[.54,.5],w:1},
 {s:'real',a:WD,c:[.48,.5],z:1.02,i:[.39,.86],o:[.587,.27],tx:[['20',.158,.33,.45],['26',.56,.33,.45]],px:[],y:2026,pc:[.35,.5],w:1},
 {s:'tg',a:WD,c:[.47,.5],z:1.02,i:[.474,.125],o:[.37,.4],tx:[['틈GO',.42,.30,.48]],px:[['틈GO',.5,.22,.36]],pc:[.35,.5],w:2},
 {s:'exg',a:WD,ta:TD,t:1,c:[.53,.5],z:1.02,door:DR,dt:DT,hy:.60,ht:.77,pc:[.5,.5],w:3},
 {s:'exr',a:WD,ta:TD,t:1,c:[.53,.5],z:1.02,door:DR,dt:DT,holo:1,pc:[.5,.5],w:3}];
SC.forEach(q=>{if(q.door){const m=d=>[(d[0]+d[2])/2,(d[1]+d[3])/2];q.im=m(q.door);q.it=m(q.dt);}});
const dr=q=>tall&&q.t?q.dt:q.door,Lo=q=>q.door?(tall?q.it:q.im):q.o,Li=q=>q.door?(tall?q.it:q.im):q.i;
const N=SC.length,END=N; // 마지막 구간은 노란 원이 화면을 덮는다
const STOP=[0,1,2,5,6],LABEL=['Intro','CG Demo Reel','반찬통의 왕복','틈GO','비상구'];
/* 장면마다 다른 전환. 0번은 다락방 문틈의 빛 속으로 들어간다. 나머지는 cine-fx.js */
const FXK=[null,'tile','turn','lid','scan','dusk','lift','door'],PRINT={tile:1,turn:1,lid:1,scan:1,dusk:1,lift:1,door:1};

/* ---------- 화면 글자 ---------- */
const cap=$('cap'),caps=[],nb=t=>t.replace(/[가-힣]+(?:·[가-힣]+){2,}/g,'<span class="nb">$&</span>');
const add=(h,p,w)=>{const d=document.createElement('div');d.className='c';d.innerHTML=`<div><h2><i>(0${w+1})</i>${h}${w===1?' <output class="yr" aria-hidden="true"></output>':''}</h2><p>${nb(p)}</p></div>`+(w>=0?`<div class="act"><button type="button" class="b f" data-v="${w}">영상 보기 · ${WORKS[w].m}</button><a class="b l" href="${detail(w)}">제작 이야기</a></div>`:'');cap.append(d);caps.push(d);};
function detail(w){return '../index.html#'+encodeURIComponent(WORKS[w].t);}
WORKS.forEach((w,i)=>add(w.t,w.r,i));
const STORY=['초등학교 때부터 그림을 그렸습니다.','대학에선 조소를 전공했어요.','11년의 CG 작업을 거쳐 AI로 영상을 만듭니다.','마음에 담아 둔 세상을 한 장면씩 꺼냅니다.'],COVER=['assets/01F.webp',src('real',''),src('tg',''),src('exg','')];
$('strip').innerHTML=WORKS.map((w,i)=>`<li><p class="st"><span>${STORY[i]}</span><small>(0${i+1})</small></p><b class="lt" aria-hidden="true">${'FILM'[i]}</b><button type="button" class="t" data-v="${i}" aria-label="${w.t} 영상 보기"><img src="${COVER[i]}" alt="" loading="lazy"><span>${w.m}</span></button><h3>${w.t}</h3><p class="ro">${nb(w.r)}</p><a href="${detail(i)}">자세히 ↗</a></li>`).join('');
const line=$('line'),btn=[];
LABEL.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.left=pos(STOP[i])*100+'%';b.onclick=()=>go(STOP[i]);line.append(b);btn.push(b);});
{const b=document.createElement('button');b.type='button';b.textContent='연락';b.style.left='100%';b.onclick=()=>scrollTo({top:$('end').offsetTop,behavior:calm?'auto':'smooth'});line.append(b);btn.push(b);}
function pos(u){return u/END;}
const L0=1.75,V=x=>x<1?x*L0:x+L0-1,IV=v=>v<L0?v/L0:v-L0+1;
const SEG=1.45; // 장면 하나에 드는 스크롤(화면 높이)
const film=$('film');
const size0=()=>{film.style.height=(V(END)*SEG+1)*innerHeight+'px';};
const range=()=>V(END)*SEG*innerHeight;
function go(u){scrollTo({top:V(u+(u?.02:0))*SEG*innerHeight,behavior:calm?'auto':'smooth'});}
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
if(!gl){location.replace('index.html#classic');return;}
const VS=`#version 300 es
in vec2 p;out vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 s;out vec4 o;
uniform sampler2D aC,aM,aT,bC,bM,bT,sH;
struct S{vec2 c,e,L,l;float Z,lock,dim;vec3 ink;float ta;};   // 가운데, 보이는 폭, 기준점(그림), 기준점(화면), 확대
uniform S a,b;uniform vec2 res,m;uniform vec3 circ;uniform float tint,asp,time,hol;uniform vec3 sun;uniform float bOn;uniform vec4 fr;uniform vec3 pz;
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
vec3 look(S k,sampler2D C,sampler2D M,sampler2D X,vec2 q,float paper,float H){
  vec2 r=k.c+(q-.5)*k.e,g=m*k.e*.0055,u=k.L+(r-k.L)/k.Z+g;                              // 그림은 통째로만 움직인다: 늘리거나 뭉개지 않는다
  vec3 pic=texture(C,u,-.65).rgb,bg=pic*k.dim;if(H>0.)bg=bg*mix(1.,.80,H)+holo(u);
  vec2 q2=k.l+(q-k.l)/k.Z,tq=k.lock>.5?q2+g/k.e:paper>.5?.5+(s-.5)/pz.y+m*.003:k.l+(q-k.l)/pow(k.Z,1.08)-m*.0045;
  float t=texture(X,tq).r*k.ta;if(any(lessThan(tq,vec2(0.)))||any(greaterThan(tq,vec2(1.))))t=0.;
  return mix(mix(bg,k.ink,t),pic*mix(k.dim,1.,.6),texture(M,u).r);
}
void main(){
  vec2 d=(s-circ.xy)*vec2(asp,1.);float r=length(d),w=1.2/res.y,k=1.-smoothstep(circ.z-w,circ.z+w,r);vec3 c;
  if(k<1.){
    if(pz.x<.5)c=look(a,aC,aM,aT,s,0.,hol);
    else{vec2 q=(s-fr.xy)/fr.zw,e=vec2(1.)/(res*fr.zw);vec2 n=smoothstep(-e,e,q)*smoothstep(-e,e,1.-q);float in_=n.x*n.y;
      vec2 tq=.5+(s-.5)/pz.y+m*.003;float t=texture(aT,tq).r*a.ta;
      float gr=fract(sin(dot(floor(s*res),vec2(12.9898,78.233)))*43758.5453)-.5;
      vec3 pap=mix(sun+gr*.022,vec3(.165,.129,.110),t);
      if(in_>0.){vec3 w=look(a,aC,aM,aT,clamp(q,0.,1.),1.,0.);float y=dot(w,vec3(.35,.5,.15));w=mix(w,(vec3(1.02,.86,.62)*y*.9+vec3(.07,.05,.03)),pz.z*(1.-smoothstep(.93,.99,y)));c=mix(pap,w,in_);}else c=pap;}
  }
  if(k>0.){vec3 n=sun;if(bOn>.5){float q=1.-smoothstep(tint-w,tint+w,r);if(q>0.)n=mix(sun,look(b,bC,bM,bT,s,0.,0.),q);};c=k<1.?mix(c,n,k):n;}
  o=vec4(c,1.);
}`;
const sh=(t,x)=>{const h=gl.createShader(t);gl.shaderSource(h,x);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));return h;};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
const U={},un=n=>U[n]??=gl.getUniformLocation(pr,n);['aC','aM','aT','bC','bM','bT','sH'].forEach((n,i)=>gl.uniform1i(un(n),i));
const SUN=[.937,.925,.886];gl.uniform3f(un('sun'),...SUN);
const AN=gl.getExtension('EXT_texture_filter_anisotropic');
function tex(im,t=gl.createTexture()){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(AN)gl.texParameterf(gl.TEXTURE_2D,AN.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;}
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=no;i.src=u;});
const one=document.createElement('canvas');one.width=one.height=1;const blank=tex(one);
async function load(q){const v=q.t&&tall?'t':'';if(q.p&&q.v===v)return q.p;q.v=v;
 return q.p=Promise.all([pic(src(q.s+v,'')),pic(src(q.s+v,'-m')),q.hero?null:pic(src(q.s+v,'-a')),q.holo?pic(src('x-holo'+v,'')):null]).then(async im=>{if(q.v!==v)return;q.C=tex(im[0]);await 0;q.M=tex(im[1]);q.A=im[2]?tex(im[2]):blank;if(im[3])q.H=tex(im[3]);q.ok=true;});}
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
 else for(const [t,x,y,h] of tall?q.px:q.tx){let em=(tall?Math.min(h*W*1.5,h*H):h*Math.min(H,W/1.6))*D;g.font=`900 ${em}px PT`;g.letterSpacing=(-.045*em)+'px';const w=g.measureText(t).width,mx=pen.width*(tall?.9:.95);if(w>mx){em*=mx/w;g.font=`900 ${em}px PT`;g.letterSpacing=(-.045*em)+'px';}
  g.fillText(t,x*pen.width-.022*em,y*pen.height+em*.05);}
 q.T=tex(pen,q.T);q.tv=ver;}
let ver=0,FX0=null;
function size(){const nw=innerWidth,nh=$('pin').clientHeight||innerHeight;D=Math.min(devicePixelRatio||1,cap0,Math.sqrt(6e6/(nw*nh)));W=nw;H=nh;tall=W/H<.9;cv.width=Math.round(W*D);cv.height=Math.round(H*D);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(pr);if(window.CineFX&&FX0)FX0.resize(nw/nh);gl.uniform2f(un('res'),cv.width,cv.height);gl.uniform1f(un('asp'),W/H);ver++;size0();}
/* 쉬는 구도: 그림이 화면을 덮고 바깥이 보이지 않게 */
let AF=0;
function rest(q){const A=q.hero&&AF?AF:W/H,qa=tall&&q.t?q.ta:q.a,e=[Math.min(1,A/qa)/q.z,Math.min(1,qa/A)/q.z],c0=tall?q.pc:q.c,c=[clamp(c0[0],e[0]/2+.008,1-e[0]/2-.008),clamp(c0[1],e[1]/2+.008,1-e[1]/2-.008)];return {c,e,at:L=>[(L[0]-c[0])/e[0]+.5,(L[1]-c[1])/e[1]+.5]};}
function set(n,q,L,Z,ta=1){const R=rest(q),l=R.at(L);gl.uniform2f(un(n+'.c'),...R.c);gl.uniform2f(un(n+'.e'),...R.e);gl.uniform2f(un(n+'.L'),...L);gl.uniform2f(un(n+'.l'),...l);gl.uniform1f(un(n+'.Z'),Z);gl.uniform1f(un(n+'.lock'),q.door?1:0);gl.uniform1f(un(n+'.dim'),dimOf(q));gl.uniform3f(un(n+'.ink'),...(q.hero?[1,.973,.91]:[1,1,1]));gl.uniform1f(un(n+'.ta'),ta);
 if(q.tv!==ver)letter(q);const o=n==='a'?0:3;[q.C,q.M,q.T].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+o+i);gl.bindTexture(gl.TEXTURE_2D,t);});gl.activeTexture(gl.TEXTURE0+8);return l;}
/* 그림 속 한 점이 지금 화면의 어디에 있나 */
function scr(q,p,L,Z){const R=rest(q);return [0,1].map(i=>{const g=[mx,my][i]*R.e[i]*.0055;return (L[i]+(p[i]-g-L[i])*Z-R.c[i])/R.e[i]+.5;});}
const FX=window.CineFX(gl,{pic:n=>pic(src(n,'')),tex});
FX0=FX;
/* 전환용 두 장 */
let RT=[];function buffers(){RT.forEach(r=>{gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f);});RT=[0,1].map(()=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,cv.width,cv.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f};});gl.bindFramebuffer(gl.FRAMEBUFFER,null);RT.v=ver;}
const DIM={boy:1,moto:.92,pix:.86,d3:.84,real:.90,tg:.92,exg:1,exr:.66},dimOf=q=>DIM[q.s];
let u=0,ut=0,mx=0,my=0,tx=0,ty=0,last=0,shown=-9,slow=0,cnt=0;
function shot(q,L,Z,ta,fb,ho=1){ // 한 장면을 한 장으로
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.useProgram(pr);gl.uniform2f(un('m'),mx,my);gl.uniform1f(un('time'),clock);gl.uniform3f(un('pz'),0,1,0);const l=set('a',q,L,Z,ta);if(q.holo){gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,q.H);gl.activeTexture(gl.TEXTURE0+8);}gl.uniform1f(un('hol'),q.holo?ho:0);gl.uniform1f(un('bOn'),0);gl.uniform3f(un('circ'),0,0,-1);gl.drawArrays(gl.TRIANGLES,0,3);return l;}
let clock=0;
function draw(time){clock=time;
 const i=Math.min(N-1,Math.floor(u)),t=u-i,q=SC[i],n=SC[i+1];if(!q.ok)return false;
 if(i===0)return first0(t,q,n);
 const g=clamp((t-.22)/.70),k=FXK[i],drift=calm?1:1+.03*Math.min(t,.22)/.22; // 머무는 동안 카메라는 아주 천천히 다가간다
 if(g<=0||(n&&!n.ok)||!FX.ready(k)){shot(q,Lo(q),drift,1,null);return true;}
 if(calm){shot(g<.5||!n?q:n,g<.5||!n?Lo(q):Li(n),1,1,null);return true;}
 if(RT.v!==ver)buffers();const pr_=PRINT[k],ZB=1;
 shot(q,Lo(q),drift,1,RT[0].f,1-ss(.10,.50,g));if(n)shot(n,Li(n),ZB,k==='lift'?ss(.80,.95,g):k==='dusk'?0:1,RT[1].f,k==='lift'?ss(.30,.72,g):1);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const dq=k==='dusk'?n:k==='door'?q:null,dZ=k==='door'?drift:1,box=dq&&(([a,b],[c,d])=>[a,b,c,d])(scr(dq,dr(dq).slice(0,2),Lo(dq),dZ),scr(dq,dr(dq).slice(2),Lo(dq),dZ));if(k==='dusk'&&n.tv!==ver)letter(n);
 FX.draw(k,g,{A_:W/H,tall,box,TX:n?.T,off:[mx*.0055,my*.0055],hy:n?.door?scr(n,[.5,tall?n.ht:n.hy],Li(n),1)[1]:0,A:RT[0].t,B:RT[1].t,qa:q,qb:n,Ra:rest(q),Rb:n&&rest(n),dA:q.A,dB:n?.A,ZA:drift,ZB,m:[mx,my],time,paper:SUN,dimA:dimOf(q),dimB:n?dimOf(n):1,ta:1-ss(0,.12,g),tb:ss(.90,1,g)});
 return true;}
function first0(t,q,n){ // 종이 위 액자 → 화면 → 문틈의 빛
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);let g=clamp((t-.56)/.40);const flat=calm,L=q.o;gl.uniform1f(un('hol'),0);
 gl.uniform2f(un('m'),mx,my);gl.uniform1f(un('time'),clock);
 const f=calm?ss(.45,.55,t):ss(.02,.52,t),x0=tall?.11:.2,y0=tall?.21:.11,x1=tall?.89:.8,y1=tall?.78:.87,F=[lerp(x0,0,f),lerp(y0,0,f),lerp(x1,1,f),lerp(y1,1,f)];
 F[2]-=F[0];F[3]-=F[1];AF=F[2]*W/(F[3]*H);gl.uniform4f(un('fr'),...F);gl.uniform3f(un('pz'),f<1?1:0,1+f*.8+f*f*3.4,1-ss(.08,.42,t));
 const la=set('a',q,L,flat?1:Math.pow(5.2,g*g*1.05),(1-ss(.30,.44,t))*(calm?1:ss(0,1,intro)));
 const far=Math.hypot(Math.max(la[0],1-la[0])*W/H,Math.max(la[1],1-la[1]))*1.02;let r=0,cx=la[0],cy=la[1];if(g>.30)r=Math.pow((g-.30)/.70,2.2)*far*1.06;
 if(n.ok&&r>0){const back=clamp((g-.30)/.70),lb=set('b',n,Li(n),flat?1:Math.pow(3.4,Math.pow(1-back,1.7)),ss(.62,.95,back));cx=lerp(la[0],lb[0],back*.6);cy=lerp(la[1],lb[1],back*.6);r*=1.15;gl.uniform1f(un('bOn'),1);gl.uniform1f(un('tint'),r*ss(.10,.62,back)-.002);}else{gl.uniform1f(un('bOn'),0);r=0;}
 gl.uniform3f(un('circ'),cx,cy,r);gl.drawArrays(gl.TRIANGLES,0,3);return true;}
let intro=calm?1:0,t0=0;
let yrs=0;
function labels(){
 const i=Math.min(N,Math.floor(u)),t=u-i;
 // 글자는 장면이 바뀌는 동안 비켜 준다
 const cur=t<.52?i:i+1,w=c=>c>=N?-2:SC[c].w,A=w(Math.min(i,N)),B=w(i+1);
 caps.forEach((c,j)=>{const id=j;let a=0;if(id===A)a=B===A?1-ss(.20,.30,t)+ss(.86,.97,t):1-ss(.20,.32,t);else if(id===B)a=ss(.86,.97,t);c.style.opacity=a;c.style.visibility=a>.01?'visible':'hidden';c.style.transform=`translateY(${(1-a)*14}px)`;});
 const end=ss(N-.80,N-.66,u);const go0=ss(.40,.60,u),sc=Math.min(go0,1-end);$('pin').style.setProperty('--scrim',sc*lerp(1,.42,ss(5.55,5.95,u))*(1-ss(5.30,5.42,u)*(1-ss(5.78,5.97,u))));line.style.opacity=sc;line.style.visibility=sc<.02?'hidden':'visible';const ho=1-ss(.01,.16,u);$('hero').style.opacity=ho;$('hero').style.visibility=ho<.02?'hidden':'visible';
 $('bar').classList.toggle('dark',u>N-.42||u<.30);const yq=SC[cur];if(yq?.y&&yq.y!==yrs){yrs=yq.y;document.querySelector('.yr').textContent=yrs;}
 const p=pos(u);$('dot').style.left=p*100+'%';line.firstElementChild.firstElementChild.style.transform=`scaleX(${p})`;
 let s=0;STOP.forEach((x,j)=>{if(u>=x-.35)s=j;});if(s!==shown){shown=s;btn.forEach((b,j)=>j===s?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));}
}
function want(){const v=Math.floor(u);for(const j of [v,v+1,v+2,v-1])if(SC[j])load(SC[j]).catch(()=>{});for(const j of [v,v+1])if(FXK[j])FX.need(FXK[j]).catch(()=>{});}
let first=false;
function step(now){requestAnimationFrame(step);const dt=Math.min(.05,(now-last)/1000||.016);
 if(last&&first&&!document.hidden&&now-last<200){cnt++;if(now-last>24)slow++;if(cnt>=120){if(slow>70&&D>1){cap0=Math.max(1,D-.25);size();}cnt=slow=0;}}
 last=now;$('bar').classList.toggle('off',scrollY>$('end').offsetTop+40);if(document.hidden||scrollY>range()+innerHeight*1.05)return;
 ut=clamp(IV(scrollY/(SEG*innerHeight)),0,N);u=calm?ut:lerp(u,ut,1-Math.exp(-dt*7));if(Math.abs(u-ut)<.0004)u=ut;
 mx=lerp(mx,tx+Math.sin(now*.00031)*.25,1-Math.exp(-dt*3.5));my=lerp(my,ty+Math.cos(now*.00023)*.2,1-Math.exp(-dt*3.5));
 if(first&&intro<1)intro=Math.min(1,intro+dt/.9);
 want();if(draw(now/1000))first=true;labels();}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||calm)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;});
addEventListener('resize',()=>{if(innerWidth===W&&Math.abs(innerHeight-H)<120&&tall)return;const keep=u;size();if(keep>0&&keep<=N)scrollTo(0,V(keep)*SEG*innerHeight);});
addEventListener('keydown',e=>{if(dlg.open||e.ctrlKey||e.metaKey||e.altKey)return;const f=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!f)return;e.preventDefault();const j=f>0?Math.floor(ut+.05)+1:Math.ceil(ut-.05)-1;if(j>=N)btn[btn.length-1].click();else go(clamp(j,0,N-1));});
size();Promise.all([document.fonts.load('900 80px PT','CG비상'),document.fonts.load('800 80px Frame','CG Lighting')]).then(()=>{ver++;});
$('next').onclick=()=>go(1);$('contact').onclick=e=>{e.preventDefault();$('foot').scrollIntoView({behavior:calm?'auto':'smooth',block:'end'});};
$('home').onclick=e=>{try{sessionStorage.removeItem('pf-front');}catch{}if(history.length>1&&/\/start\/|\/$|\/index\.html|\/intro_mix\.html/.test(document.referrer.replace(/[?#].*/,''))&&document.referrer.startsWith(location.origin)){e.preventDefault();history.back();}};
if(location.hash==='#contact')requestAnimationFrame(()=>$('foot').scrollIntoView({block:'end'}));
window.__cine={set:(x,m2)=>{cancelAnimationFrame(0);u=ut=x;intro=1;if(m2){mx=m2[0];my=m2[1];}},draw,labels,SC,ready:()=>SC.every(q=>q.ok),all:()=>Promise.all([...SC.map(load),...FXK.filter(Boolean).map(FX.need)]),get u(){return u;}};
if(!/[?&]sim/.test(location.search))requestAnimationFrame(step);
})();
