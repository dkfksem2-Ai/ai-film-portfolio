// 모드 선택 화면. 금속 테두리는 거리장에서 깎고, 커서를 조명으로 써서 비춘다.
// 커서가 지나간 자리는 물 표면의 파동(높이장)으로 남는다. 연기처럼 끌리던 색 막은 뺐다(12/22 18:12).
(() => {
'use strict';
const VS=`#version 300 es
in vec2 a; out vec2 v; void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const H=`#version 300 es
precision highp float; precision highp sampler2D; in vec2 v; out vec4 o;`;
const F={
splat:H+`uniform sampler2D t; uniform vec2 p,asp,prev; uniform vec3 c; uniform float r;
 void main(){vec2 a=(v-prev)*asp,b=(p-prev)*asp;float h=clamp(dot(a,b)/max(dot(b,b),1e-9),0.,1.);
 vec2 d=a-b*h;o=vec4(texture(t,v).rgb+c*exp(-dot(d,d)/r),1.);}`,
move:H+`uniform sampler2D u,t; uniform vec2 px; uniform float dt,fade;
 void main(){vec2 q=v-dt*texture(u,v).xy*px;o=vec4(texture(t,q).rgb/(1.+fade*dt),1.);}`,
curl:H+`uniform sampler2D u; uniform vec2 px;
 void main(){float a=texture(u,v+vec2(px.x,0)).y-texture(u,v-vec2(px.x,0)).y,b=texture(u,v+vec2(0,px.y)).x-texture(u,v-vec2(0,px.y)).x;o=vec4(.5*(a-b),0,0,1);}`,
vort:H+`uniform sampler2D u,w; uniform vec2 px; uniform float dt;
 void main(){float L=texture(w,v-vec2(px.x,0)).x,R=texture(w,v+vec2(px.x,0)).x,B=texture(w,v-vec2(0,px.y)).x,T=texture(w,v+vec2(0,px.y)).x,C=texture(w,v).x;
 vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=15.*C;f.y*=-1.;o=vec4(clamp(texture(u,v).xy+f*dt,-900.,900.),0,1);}`,
div:H+`uniform sampler2D u; uniform vec2 px;
 void main(){float L=texture(u,v-vec2(px.x,0)).x,R=texture(u,v+vec2(px.x,0)).x,B=texture(u,v-vec2(0,px.y)).y,T=texture(u,v+vec2(0,px.y)).y;o=vec4(.5*(R-L+T-B),0,0,1);}`,
prs:H+`uniform sampler2D q,d; uniform vec2 px;
 void main(){o=vec4((texture(q,v-vec2(px.x,0)).x+texture(q,v+vec2(px.x,0)).x+texture(q,v-vec2(0,px.y)).x+texture(q,v+vec2(0,px.y)).x-texture(d,v).x)*.25,0,0,1);}`,
grad:H+`uniform sampler2D q,u; uniform vec2 px;
 void main(){vec2 g=vec2(texture(q,v+vec2(px.x,0)).x-texture(q,v-vec2(px.x,0)).x,texture(q,v+vec2(0,px.y)).x-texture(q,v-vec2(0,px.y)).x);o=vec4(texture(u,v).xy-g,0,1);}`,
wave:H+`uniform sampler2D t; uniform vec2 px,p,prev,asp; uniform float push,keep;
 void main(){vec2 c=texture(t,v).xy;float n=texture(t,v+vec2(px.x,0)).x+texture(t,v-vec2(px.x,0)).x+texture(t,v+vec2(0,px.y)).x+texture(t,v-vec2(0,px.y)).x;
 float h=(2.*c.x-c.y+.46*(n-4.*c.x))*keep; vec2 a=(v-prev)*asp,b=(p-prev)*asp;float k=clamp(dot(a,b)/max(dot(b,b),1e-9),0.,1.);vec2 d=a-b*k;
 h-=push*exp(-dot(d,d)/.00016);o=vec4(clamp(h,-1.5,1.5),c.x,0,1);}`,
blur:H+`uniform sampler2D t; uniform vec2 px;
 void main(){vec3 s=vec3(0);float n=0.;for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/50.);s+=w*texture(t,v+px*float(i)).rgb;n+=w;}o=vec4(s/n,1.);}`,
view:H+`
uniform sampler2D uRoom,uSoft,uArt0,uArt1,uVel,uWave;
uniform vec2 uRes,uMouse,uDyePx; uniform float uTime,uBg,uClear,uLamp,uUnit;
uniform vec4 uBox[2]; uniform vec4 uSt[2]; uniform vec2 uPlate[2]; uniform vec2 uAsp[2]; uniform vec2 uFocus[2]; uniform float uRoomAsp;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*noise(p)+.27*noise(p*2.1+7.)+.15*noise(p*4.3+3.)+.08*noise(p*8.7);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float shape(vec2 p,vec2 b,float k){
 vec2 q=abs(p)-b;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.);
 d=max(d,24.*k-length(q));                         // 오목하게 파낸 모서리
 d=smin(d,length(p-vec2(0.,b.y-5.*k))-27.*k,20.*k);    // 위 가운데 문장 자리
 d=smin(d,length(p-vec2(0.,-b.y+1.*k))-7.*k,16.*k);    // 아래 가운데 매듭
 return d;
}
float bump(float t,float a,float w){float x=(t-a)/w;return abs(x)<1.?sqrt(1.-x*x)*w:0.;}
float relief(float t,float k){return .85*bump(t,4.6*k,4.6*k)+.9*bump(t,15.2*k,1.7*k);}
vec3 studio(vec3 r){                              // 스튜디오 조명: 위 소프트박스, 옆 띠조명, 어두운 바닥
 float top=smoothstep(.12,.62,r.y)*smoothstep(1.02,.7,r.y),side=smoothstep(.45,.72,-r.x)*smoothstep(1.,.8,-r.x);
 return vec3(.15,.155,.17)+top*vec3(1.35,1.30,1.2)+side*vec3(.62,.72,.88)+.12*smoothstep(-.2,-.8,r.y)*vec3(.8,.55,.35);
}
vec3 room(vec2 uv){
 vec2 s=uRes.x/uRes.y>uRoomAsp?vec2(1.,uRoomAsp*uRes.y/uRes.x):vec2(uRes.x/uRes.y/uRoomAsp,1.);
 vec2 q=(uv-.5)*s+.5;
 vec3 a=texture(uSoft,q).rgb*.50; if(uClear<.01)return a;
 return mix(a,texture(uRoom,q).rgb,uClear);
}
float perimeter(vec2 p,vec2 b){                   // 위 문장에서 양옆으로 내려가 아래에서 만나는 길이(0..1)
 p=clamp(p,-b,b); vec2 e=b-abs(p); float s=e.y<e.x?(p.y>0.?abs(p.x):b.x+2.*b.y+b.x-abs(p.x)):b.x+b.y-p.y; return s/(2.*b.x+2.*b.y);
}
// 콘텐츠 테두리: 홈을 따라 놓인 별이 차례로 켜지고, 지나온 길이 별자리 선처럼 이어진다
float starAt(float j,float n,float side){return (j+.5+.62*(hash(vec2(j,side*7.+3.))-.5))/n;}
vec3 stars(float s,float t,float half_,float side,float k){
 float n=max(6.,floor(half_/(74.*k))),u=s/half_,g=0.,ln=0.;
 for(int q=0;q<2;q++){
  float h=fract(uTime*.15+float(q)*.5+side*.21),gone=fract(h-u+1.);
  ln+=exp(-gone*9.)*smoothstep(0.,.035,gone);
 }
 float j=floor(u*n);
 for(float i=-1.;i<=1.;i+=1.){
  float c=clamp(j+i,0.,n-1.),at=starAt(c,n,side); vec2 a=abs(vec2(s-at*half_,t-11.5*k));
  float lit=0.; for(int q=0;q<2;q++){float h=fract(uTime*.15+float(q)*.5+side*.21);lit+=exp(-fract(h-at+1.)*8.5);}
  float tw=.5+.5*sin(uTime*(1.1+1.7*hash(vec2(c,side+5.)))+c*2.4),e=.10+.20*tw*tw+1.45*lit,sz=.75+.7*hash(vec2(c+9.,side));
  g+=e*(exp(-a.x/(1.15*k)-a.y/(8.5*k*sz))+exp(-a.y/(1.15*k)-a.x/(12.*k*sz))+1.3*exp(-dot(a,a)/(5.5*k*k*sz))+.16*exp(-dot(a,a)/(120.*k*k)));
 }
 return vec3(g,ln,0.);
}
void main(){
 vec2 px=v*uRes;
 // 물 표면의 기울기
 vec2 wp=uDyePx/1.5; float hx=texture(uWave,v+vec2(wp.x,0)).x-texture(uWave,v-vec2(wp.x,0)).x,hy=texture(uWave,v+vec2(0,wp.y)).x-texture(uWave,v-vec2(0,wp.y)).x;
 vec3 wn=normalize(vec3(-hx*5.5,-hy*5.5,1.));
 vec2 bend=-wn.xy*34.*uUnit;
 vec3 bg=room(v+bend/uRes);
 vec2 vg=v-.5; bg*=1.-.75*dot(vg,vg);
 float alpha=uBg; vec3 col=bg*alpha;
 vec3 lamp=vec3(uMouse,120.*uUnit);
 float busy=max(uSt[0].y,uSt[1].y);
 for(int i=0;i<2;i++){
  vec4 B=uBox[i]; float op=uSt[i].x; if(op<.004)continue;
  float hov=uSt[i].y,run=uSt[i].z,hit=uSt[i].w,k=uPlate[i].y;
  vec2 b=B.zw,p=px-B.xy;
  if(any(greaterThan(abs(p),b+vec2(150.*k))))continue;
  vec3 tint=i==0?vec3(1.,.66,.30):vec3(.36,.70,1.);
  vec3 metal=i==0?vec3(.93,.72,.46):vec3(.66,.75,.86);
  float d=shape(p,b,k),t=-d;
  // 바깥: 그림자와 켜졌을 때의 빛
  float sh=smoothstep(46.*k,-10.*k,shape(p+vec2(0.,15.*k),b,k))*.62*op*(1.-step(0.,t));
  col*=1.-sh; alpha=alpha+(1.-alpha)*sh;
  float around=perimeter(p,b),lit=smoothstep(around-.02,around+.05,run*1.08);
  float wave=i==0?.62+.38*sin(uTime*2.1-around*17.+1.4*sin(uTime*.7+around*9.)):.16+.05*sin(uTime*1.3);
  vec3 sky=i==1&&d<64.*k&&t<76.*k?stars(around*(2.*b.x+2.*b.y),t,2.*b.x+2.*b.y,step(0.,p.x),k)*lit*hov:vec3(0.);
  if(d>0.){float g=exp(-d/(15.*k))*.30+exp(-d/(52.*k))*.20;col+=tint*g*lit*hov*wave*op*(1.+1.6*hit)+(tint*.6+.4)*sky.x*exp(-d/(5.*k))*op*.8+tint*sky.y*(exp(-d/(13.*k))*.42)*op;}
  // 네 귀의 별
  vec2 c=abs(p)-b; float cr=length(c),star=exp(-abs(c.x)/(1.1*k)-abs(c.y)/(7.5*k))+exp(-abs(c.y)/(1.1*k)-abs(c.x)/(7.5*k));
  float bead=smoothstep(4.4*k,3.6*k,cr); vec3 bn=normalize(vec3(sign(p)*c/(4.4*k),.75));
  float ring=smoothstep(1.*k,.2*k,abs(cr-9.5*k));
  if(d>-1.){
   vec3 L=normalize(lamp-vec3(px,0.)); float at=uLamp/(1.+dot(px-uMouse,px-uMouse)/(9e4*uUnit*uUnit));
   vec3 s=metal*(.16+.55*max(dot(bn,normalize(vec3(-.4,.7,.6))),0.)+1.6*at*pow(max(dot(bn,L),0.),6.));
   col=mix(col,s,bead*op); alpha=max(alpha,bead*op);
   col+=metal*ring*.20*op*(1.+2.*lit*hov); col+=mix(metal,tint,.4)*star*op*(.10+.95*lit*hov*wave+hit);
  }
  if(t>0.){
   float e=.8*uUnit; vec2 g=vec2(shape(p+vec2(e,0.),b,k)-shape(p-vec2(e,0.),b,k),shape(p+vec2(0.,e),b,k)-shape(p-vec2(0.,e),b,k)); g/=max(length(g),1e-4);
   float slope=(relief(t+.6*k,k)-relief(t-.6*k,k))/(1.2*k);
   vec2 grain=vec2(noise(p*vec2(.9,.035)/k)-.5,noise(p*vec2(.035,.9)/k)-.5)*.34;
   float worn=fbm(p*.045/k+float(i)*9.),pits=noise(p*.75/k);
   vec3 n=normalize(vec3(g*slope*1.15+grain*abs(g.yx),1.));
   float rail=max(smoothstep(0.,.8*k,t)*smoothstep(9.6*k,8.8*k,t),smoothstep(13.2*k,13.8*k,t)*smoothstep(17.2*k,16.6*k,t));
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   vec3 f0=metal*mix(.40,1.08,smoothstep(.26,.72,worn+.20*abs(slope)))*(.80+.28*pits);
   vec3 L=normalize(lamp-vec3(px,0.)),h=normalize(L+vec3(0.,0.,1.));
   float at=uLamp/(1.+dot(px-uMouse,px-uMouse)/(7.5e4*uUnit*uUnit)),sp=pow(max(dot(n,h),0.),46.);
   vec3 m=f0*(studio(r)*.86+.07)+f0*at*(2.9*sp+.55*max(dot(n,L),0.))*vec3(1.,.95,.86);
   m*=.62+.38*smoothstep(0.,2.5*k,t);
   // 홈: 켜지면 문장에서 시작한 빛이 양옆으로 흐른다
   float groove=smoothstep(9.*k,10.*k,t)*smoothstep(13.9*k,13.*k,t);
   float head=exp(-abs(around-run*1.08)*60.)*step(.01,run)*step(run,.995);
   vec3 inner=vec3(.012,.013,.017)+tint*groove*(lit*hov*((i==0?.35:.06)+1.05*wave)+head*2.2+hit*1.6);
   // 안쪽 그림과 글자판
   float y0=-b.y+uPlate[i].x,pt=smoothstep(16.5*k,17.5*k,t);
   vec2 as=uAsp[i],q=p; vec2 lo=vec2(-b.x,y0-46.*k),hi=b; vec2 ctr=.5*(lo+hi),half_=.5*(hi-lo);
   float ia=as.x/as.y,ba=half_.x/half_.y; vec2 cov=ia>ba?vec2(half_.y*ia,half_.y):vec2(half_.x,half_.x/ia);
   vec2 par=(uMouse-B.xy)/uRes*uLamp*-16.*k; vec2 au=(q-ctr+bend*.42+par)/(cov*(1.05+.045*hov))*.5+uFocus[i];
   vec3 art=(i==0?texture(uArt0,vec2(au.x,au.y)):texture(uArt1,vec2(au.x,au.y))).rgb;
   float gray=dot(art,vec3(.3,.59,.11)); float dim=busy*(1.-hov);
   art=mix(vec3(gray),art,mix(.82,1.06,hov)-.42*dim)*mix(.74,1.08,hov)*(1.-.38*dim);
   float shade=smoothstep(y0-8.*k,y0+92.*k,p.y);
   vec3 plate=(i==0?vec3(.060,.044,.034):vec3(.026,.036,.052))*(1.+.55*hov)+.012*(fbm(p*.02/k)-.5);
   vec2 cell=p/(46.*k)+float(i)*3.7; vec2 id=floor(cell),fr=fract(cell)-.5; vec2 jit=vec2(hash(id),hash(id+9.))*.7-.35; float dots=smoothstep(.055,.02,length(fr-jit));
   vec2 nb=id+vec2(1.,0.); vec2 j2=vec2(hash(nb),hash(nb+9.))*.7-.35+vec2(1.,0.); vec2 ab=j2-jit,ap=fr-jit; float ln=smoothstep(.022,.006,length(ap-ab*clamp(dot(ap,ab)/dot(ab,ab),0.,1.)))*step(.42,hash(id+4.));
   plate+=metal*(dots*.17+ln*.075)*smoothstep(-.1*b.x,b.x,p.x)*smoothstep(y0+4.*k,y0-20.*k,p.y)*(1.+1.5*hov);
   vec3 body=mix(plate,art,shade);
   float dl=abs(p.y-y0),len=smoothstep(b.x-22.*k,b.x*.25,abs(p.x));
   body+=metal*(smoothstep(1.1*k,.3*k,dl)*len*(.36+.5*lit*hov)+smoothstep(.9*k,.2*k,abs(abs(p.x)+dl-7.*k))*.55);
   body*=mix(.34,1.,smoothstep(17.*k,46.*k,t))+.0; body+=tint*exp(-(t-17.*k)/(15.*k))*lit*hov*wave*.26*step(17.*k,t);
   body+=tint*hit*.16;
   // 문장 원판
   float md=length(p-vec2(0.,b.y-5.*k)),disc=smoothstep(22.6*k,21.8*k,md);
   vec3 en=mix(vec3(.03,.032,.040),tint*.20,hov*lit)+.05*studio(normalize(vec3(p-vec2(0.,b.y-5.*k),24.*k)));
   float mr=bump(md,20.*k,2.4*k); float ms=(bump(md+.6*k,20.*k,2.4*k)-bump(md-.6*k,20.*k,2.4*k))/(1.2*k);
   vec3 mn=normalize(vec3(-(p-vec2(0.,b.y-5.*k))/max(md,.01)*ms,1.)); vec3 mm=f0*1.15*(studio(reflect(vec3(0,0,-1),mn))*.7+.06)+f0*at*2.6*pow(max(dot(mn,h),0.),30.);
   en=mix(en,mm,smoothstep(0.,.8*k,mr));
   vec3 pan=mix(inner,body,pt); pan=mix(pan,m*(1.-.35*dim),rail); pan=mix(pan,en,disc);
   if(i==1){pan+=mix(tint,vec3(1.),.25*sky.y)*sky.y*groove*1.5+tint*sky.y*.20*exp(-(t-17.*k)/(13.*k))*step(17.*k,t);vec3 s=(tint*.45+.62)*sky.x*exp(-max(0.,t-20.*k)/(7.*k));pan+=s*(1.-min(pan,vec3(1.))*.5);}
   float aa=smoothstep(0.,1.2*uUnit,t)*op;
   col=mix(col,pan,aa); alpha=alpha+(1.-alpha)*aa;
  }
 }
 // 유체: 얇은 빛 막과 물결의 반짝임
 float slope_=dot(wn.xy,normalize(vec2(-.5,.8))); float glint=.17*smoothstep(.02,.9,slope_)*max(0.,slope_);
 vec3 hue=mix(vec3(1.,.70,.40),vec3(.46,.74,1.),smoothstep(.34,.66,v.x));
 vec3 film=min(hue*glint,vec3(.16)); col*=1.-.22*max(0.,-slope_);
 col=col+film*(1.-col); alpha=max(alpha,min(1.,dot(film,vec3(.4))));
 col+=(hash(px+fract(uTime))-.5)/255.;
 o=vec4(col,clamp(alpha,0.,1.));
}`};
const el=id=>document.getElementById(id);
const modes=el('modes'),sky=el('sky'),cards=[el('enter'),el('deep')];
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
let gl,canvas,P={},quad,tex={},fl,ready=false,raf=0,last=0,scale=1,slow=0,shown=0,from='',lost=false;
const st=cards.map(()=>({hov:0,run:0,hit:0,on:false,op:0}));
const mouse={x:-9e3,y:-9e3,px:0,py:0,lamp:0,in:false,moved:0};
function build(fs){
 const p=gl.createProgram();
 for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}
 return {p,u};
}
function target(w,h,float){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
 if(float)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('target');
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f,w,h};
}
const pair=(w,h)=>{let a=target(w,h,true),b=target(w,h,true);return {get r(){return a},get w(){return b},swap(){[a,b]=[b,a]}}};
function pass(name,out,set){
 const q=P[name];gl.useProgram(q.p);gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.f:null);gl.viewport(0,0,out?out.w:canvas.width,out?out.h:canvas.height);
 let n=0;for(const k in set){const x=set[k],l=q.u[k];if(l===undefined)continue;
  if(x&&x.t){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(l,n++)}
  else if(typeof x==='number')gl.uniform1f(l,x);else if(x.v4)gl.uniform4fv(l,x.v4);else if(x.v2)gl.uniform2fv(l,x.v2);
  else gl['uniform'+x.length+'fv'](l,x)}
 gl.drawArrays(gl.TRIANGLES,0,3);
}
function picture(src){return new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function upload(im,mip){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 gl.generateMipmap(gl.TEXTURE_2D);
 for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
 return {t,w:im.naturalWidth||im.width,h:im.naturalHeight||im.height};
}
async function prepare(){
 canvas=document.createElement('canvas');canvas.id='gate';canvas.setAttribute('aria-hidden','true');
 gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('no gl');
 gl.getExtension('OES_texture_float_linear');
 for(const k in F)P[k]=build(F[k]);
 quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 // 파일로 직접 열면 그림을 화면 데이터로 못 읽으므로 함께 실어 둔 묶음을 쓴다
 const pack=window.GATE_PICTURES||{},src=k=>location.protocol==='file:'&&pack[k]?pack[k]:({room:'assets/nb3/layers_v3/end_v3_2k.webp',a:cards[0].querySelector('.art').getAttribute('src'),b:cards[1].querySelector('.art').getAttribute('src')})[k];
 const im=await Promise.all(['room','a','b'].map(k=>picture(src(k))));
 tex.room=upload(im[0]);tex.a=upload(im[1]);tex.b=upload(im[2]);
 const s1=target(480,270),s2=target(480,270);
 pass('blur',s1,{t:tex.room,px:[1/480,0]});pass('blur',s2,{t:s1,px:[0,1/270]});pass('blur',s1,{t:s2,px:[1.6/480,0]});pass('blur',s2,{t:s1,px:[0,1.6/270]});tex.soft=s2;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stop();modes.classList.remove('gate-on')});
 modes.insertBefore(canvas,sky.nextSibling);ready=true;
}
function fluid(){
 const a=innerWidth/innerHeight,h=innerWidth<800?112:150,w=Math.round(h*a),dh=innerWidth<800?256:400,dw=Math.round(dh*a);
 if(fl&&fl.w===w&&fl.dw===dw)return;
 fl={w,h,dw,dh,u:pair(w,h),q:pair(w,h),d:target(w,h,true),c:target(w,h,true),wave:pair(dw,dh),clock:0,energy:0};
}
function splat(x,y,ox,oy,vx,vy,power){
 const p=[x/innerWidth,1-y/innerHeight],prev=[ox/innerWidth,1-oy/innerHeight],asp=[innerWidth/innerHeight,1];
 pass('splat',fl.u.w,{t:fl.u.r,p,prev,asp,c:[vx,-vy,0],r:.0006});fl.u.swap();
 fl.energy=1;
}
function ripple(dt){
 const p=[mouse.x/innerWidth,1-mouse.y/innerHeight],prev=fl.at||p,asp=[innerWidth/innerHeight,1];
 fl.clock=Math.min(fl.clock+dt*132,6);const n=Math.floor(fl.clock);fl.clock-=n;
 for(let i=0;i<n;i++){pass('wave',fl.wave.w,{t:fl.wave.r,px:[1/fl.dw,1/fl.dh],p,prev,asp,push:i===0?fl.push||0:0,keep:.988});fl.wave.swap()}
 if(n){fl.at=p;fl.push=0}
}
function flow(dt){
 const px=[1/fl.w,1/fl.h];
 pass('curl',fl.c,{u:fl.u.r,px});pass('vort',fl.u.w,{u:fl.u.r,w:fl.c,px,dt});fl.u.swap();
 pass('div',fl.d,{u:fl.u.r,px});
 for(let i=0;i<14;i++){pass('prs',fl.q.w,{q:fl.q.r,d:fl.d,px});fl.q.swap()}
 pass('grad',fl.u.w,{q:fl.q.r,u:fl.u.r,px});fl.u.swap();
 pass('move',fl.u.w,{u:fl.u.r,t:fl.u.r,px,dt,fade:1.5});fl.u.swap();
 fl.energy*=Math.exp(-dt*.62);
}
function draw(now){
 raf=0;if(modes.hidden||lost)return;
 const dt=Math.min(.033,Math.max(.001,(now-last)/1000||.016));last=now;
 const dpr=Math.min(devicePixelRatio||1,2)*scale,W=Math.round(innerWidth*dpr),Hh=Math.round(innerHeight*dpr);
 if(canvas.width!==W||canvas.height!==Hh){canvas.width=W;canvas.height=Hh}
 fluid();
 // 커서
 mouse.lamp+=((mouse.in?1:0)-mouse.lamp)*(1-Math.exp(-dt*7));
 if(mouse.moved){
  const vx=(mouse.x-mouse.px)/dt,vy=(mouse.y-mouse.py)/dt,s=Math.hypot(vx,vy),m=Math.min(1,900/(s||1));
  if(s>4){splat(mouse.x,mouse.y,mouse.px,mouse.py,vx*m*.075,vy*m*.075,Math.min(.5,.08+s/2600));fl.push=Math.min(.34,.05+s/5200)}
  mouse.px=mouse.x;mouse.py=mouse.y;mouse.moved=0;
 }
 if(fl.energy>.004){flow(dt);ripple(dt)}
 // 카드 자리는 화면 배치를 그대로 읽는다
 const box=[],state=[],plate=[],asp=[],any=st.some(s=>s.on);let busy=false;
 cards.forEach((c,i)=>{
  const r=c.getBoundingClientRect(),s=st[i],goal=s.on?1:(!any?(i===0?.42:.50):0);
  s.op=+getComputedStyle(c).opacity;
  s.hov+=(goal-s.hov)*(1-Math.exp(-dt*(goal>s.hov?9:5)));
  s.run=goal>0&&s.op>.8?Math.min(1,s.run+dt*(s.on?1.9:.8)):Math.max(0,s.run-dt*(s.hov<.03?4:0));
  s.hit*=Math.exp(-dt*5);
  const k=Math.min(1.12,Math.max(.62,r.width/560));c.style.setProperty('--k',k);
  box.push((r.left+r.width/2)*dpr,(innerHeight-r.top-r.height/2)*dpr,r.width/2*dpr,r.height/2*dpr);
  state.push(s.op,s.hov,s.run,s.hit);
  plate.push((c.querySelector('.info').getBoundingClientRect().height)*dpr,k*dpr);
  const t=i?tex.b:tex.a;asp.push(t.w,t.h);
  if(Math.abs(goal-s.hov)>.004||s.op<.999||s.hit>.01||goal>0)busy=true;
 });
 const age=(now-shown)/1000,ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 const clear=from==='burst'||from==='room'?1-ease(age/.95):0;
 gl.disable(gl.BLEND);
 pass('view',null,{uRoom:tex.room,uSoft:tex.soft,uArt0:tex.a,uArt1:tex.b,uVel:fl.u.r,uWave:fl.wave.r,uRes:[W,Hh],uDyePx:[1.5/fl.dw,1.5/fl.dh],uMouse:[mouse.x*dpr,(innerHeight-mouse.y)*dpr],
  uTime:now/1000%600,uBg:+getComputedStyle(sky).opacity,uClear:clear,uLamp:mouse.lamp,uUnit:dpr,uBox:{v4:box},uSt:{v4:state},uPlate:{v2:plate},uAsp:{v2:asp},uFocus:{v2:[.5,box[2]/box[3]>1.45?.66:.555,.5,.46]},uRoomAsp:16/9});
 // 느린 기기에서는 해상도를 먼저 내린다
 slow=dt>.026?slow+1:Math.max(0,slow-1);if(slow>24&&scale>.55){scale*=.8;slow=0}
 if(busy||age<2.4||fl.energy>.004||Math.abs((mouse.in?1:0)-mouse.lamp)>.01)wake();
}
function wake(){if(ready&&!raf&&!modes.hidden&&!lost&&!document.hidden){raf=requestAnimationFrame(draw)}}
function stop(){cancelAnimationFrame(raf);raf=0}
function select(i,on){st[i].on=on;wake()}
cards.forEach((c,i)=>{
 c.addEventListener('pointerenter',()=>select(i,true));
 c.addEventListener('pointerleave',()=>select(i,c.matches(':focus-visible')));
 c.addEventListener('focus',()=>{if(c.matches(':focus-visible')){st.forEach((s,j)=>s.on=j===i);wake()}});
 c.addEventListener('blur',()=>select(i,c.matches(':hover')));
 // 고르면 테두리가 한 번 번쩍인 뒤 들어간다
 c.addEventListener('click',e=>{
  if(!modes.classList.contains('gate-on')||c.dataset.go||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  e.preventDefault();e.stopImmediatePropagation();st[i].hit=1;st[i].on=true;wake();
  setTimeout(()=>{c.dataset.go=1;c.click();delete c.dataset.go;st[i].on=false},190);
 },true);
});
modes.addEventListener('pointermove',e=>{
 if(!mouse.in){mouse.px=e.clientX;mouse.py=e.clientY;if(fl)fl.at=null}
 mouse.x=e.clientX;mouse.y=e.clientY;mouse.in=true;mouse.moved=1;wake();
});
modes.addEventListener('pointerdown',e=>{mouse.px=e.clientX;mouse.py=e.clientY;mouse.x=e.clientX+.1;mouse.y=e.clientY;mouse.in=true;if(ready&&fl&&modes.classList.contains('gate-on')){for(let k=0;k<8;k++){const a=k*Math.PI/4;splat(e.clientX+Math.cos(a)*14,e.clientY+Math.sin(a)*14,e.clientX,e.clientY,Math.cos(a)*42,Math.sin(a)*42,.09)}fl.at=[e.clientX/innerWidth,1-e.clientY/innerHeight];fl.push=.9;wake()}});
document.documentElement.addEventListener('pointerleave',()=>{mouse.in=false;wake()});
addEventListener('resize',wake);addEventListener('scroll',wake,true);document.addEventListener('visibilitychange',()=>{last=performance.now();wake()});
document.addEventListener('keydown',e=>{
 if(modes.hidden||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
 const i=cards.indexOf(document.activeElement);
 if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();cards[Math.min(1,i+1)].focus({focusVisible:true})}
 else if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();cards[Math.max(0,i<0?0:i-1)].focus({focusVisible:true})}
 else if(e.code==='KeyR')el('returnRoom').click();
});
let loading;
window.Gate={
 warm(){if(quiet.matches)return Promise.resolve(false);return loading=loading||prepare().then(()=>true,e=>{canvas?.remove();ready=false;console.info('gate: still',e.message);return false})},
 async show(kind){
  from=kind;shown=last=performance.now();st.forEach(s=>{s.on=false;s.hov=s.run=s.hit=0});
  if(!await this.warm()||modes.hidden)return;
  modes.classList.add('gate-on');wake();
 },
 state:st
};
})();
