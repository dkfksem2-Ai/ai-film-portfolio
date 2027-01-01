(()=>{'use strict';
const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;uniform float A,dt;uniform vec2 S;`,
VS=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.;v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
/* 화면 좌표: v 의 y 는 위가 1. 성운 셰이더의 s 는 위가 0 이므로 s=(v.x,1-v.y). 길이의 단위는 화면 높이 */
const NEB=`uniform sampler2D G;
float h2_(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 neb(vec2 w){vec2 p=(w-S)*vec2(A,1.);float zn=max(1.02,max(max(S.x,1.-S.x)*A/1.7917/.5,max(S.y/.345,(1.-S.y)/.655)))+.05;vec2 n=A<.9?vec2(.5-p.y*1.42/1.7917/zn,.345+p.x*1.42/zn):vec2(.5,.345)+p/vec2(1.7917,1.)/zn;vec3 N=textureLod(G,n,2.6).rgb;
 float lum=dot(N,vec3(.2126,.7152,.0722)),mob=1.-smoothstep(.79,1.26,A),e=.84-.042*smoothstep(.14,.60,w.y)-.10*smoothstep(.61,.84,w.y)-.198*smoothstep(.78,.93,w.y);e+=mob*(.30*smoothstep(.52,.16,w.y)-.021-.037*smoothstep(.70,.94,w.y));e+=.019*sin(w.y*15.)+.017*sin(w.x*12.+w.y*6.)-.065*lum;
 float band=smoothstep(e-.062-.10*mob,e+.051+.08*mob,w.x);return N;}
vec4 pig(vec3 c){float M=max(c.r,max(c.g,c.b)),m=min(c.r,min(c.g,c.b)),d=M-m;if(M<.02)return vec4(0.);float h=d<.001?0.:M==c.r?mod((c.g-c.b)/d,6.):M==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;h*=60.;
 vec4 t=vec4(348.,34.,176.,226.),q=abs(mod(h-t+180.,360.)-180.)/vec4(30.,26.,30.,30.);vec4 w=exp(-q*q);w/=max(w.r+w.g+w.b+w.a,.25);return w*smoothstep(.03,.34,M)*(.35+.65*smoothstep(.10,.45,d/M));}`;
window.PFFlow=(gl,T0,phone)=>{
 if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const U0=8,W=phone?96:176,HH=phone?96:100,DW=phone?224:512,DH=phone?288:288;let bad=false;
 const sh=(y,x)=>{const s=gl.createShader(y);gl.shaderSource(s,x);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));bad=true}return s},
 P=f=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);const u={};return{p,u:n=>u[n]===undefined?u[n]=gl.getUniformLocation(p,n):u[n]}},
 tex=(w,h,i,f,t,lin)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+U0);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);for(const[k,q]of[[gl.TEXTURE_MIN_FILTER,lin],[gl.TEXTURE_MAG_FILTER,lin],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,q);const b=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)bad=true;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{x,b,w,h}},
 two=(...a)=>{const o={a:tex(...a),b:tex(...a),swap(){const t=o.a;o.a=o.b;o.b=t}};return o},hf=gl.HALF_FLOAT;
 const V=two(W,HH,gl.RG16F,gl.RG,hf,gl.LINEAR),Q=two(W,HH,gl.R16F,gl.RED,hf,gl.NEAREST),C=tex(W,HH,gl.R16F,gl.RED,hf,gl.NEAREST),D=two(DW,DH,gl.RGBA16F,gl.RGBA,hf,gl.LINEAR),K=two(DW>>1,DH>>1,gl.RGBA16F,gl.RGBA,hf,gl.LINEAR),R0=tex(DW>>1,DH>>1,gl.RGBA16F,gl.RGBA,hf,gl.LINEAR);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(bad)return null;
 const px=`vec2 e=1./vec2(textureSize(X,0));`,
 pS=P(H+`uniform sampler2D X;uniform vec4 a;uniform vec3 f;uniform vec4 z[3];void main(){vec2 p=v*vec2(A,1.),q=a.xy*vec2(A,1.),d=a.zw*vec2(A,1.)-q;float k=clamp(dot(p-q,d)/max(dot(d,d),1e-7),0.,1.),r=length(p-q-d*k);vec2 u=texture(X,v).xy;float g=exp(-r*r/(f.z*f.z));u=mix(u,u+f.xy,g);
  for(int i=0;i<3;i++){if(z[i].w==0.)continue;vec2 c=p-z[i].xy*vec2(A,1.);float l=length(c);u+=c/max(l,.02)*z[i].w*exp(-pow((l-z[i].z)/.10,2.));}o=vec4(u,0.,1.);}`),
 pA=P(H+`uniform sampler2D X;void main(){vec2 u=texture(X,v).xy;vec2 b=v-u*dt/vec2(A,1.);o=vec4(texture(X,b).xy*exp(-dt*(2.2+.9*smoothstep(.0,.05,.06-length(u)))),0.,1.);}`),
 pC=P(H+`uniform sampler2D X;void main(){${px}float a=texture(X,v+vec2(e.x,0.)).y-texture(X,v-vec2(e.x,0.)).y-texture(X,v+vec2(0.,e.y)).x+texture(X,v-vec2(0.,e.y)).x;o=vec4(a*.5);}`),
 pW=P(H+`uniform sampler2D X,Y;void main(){${px}float l=texture(Y,v-vec2(e.x,0.)).x,r=texture(Y,v+vec2(e.x,0.)).x,b=texture(Y,v-vec2(0.,e.y)).x,t=texture(Y,v+vec2(0.,e.y)).x,c=texture(Y,v).x;vec2 g=vec2(abs(t)-abs(b),abs(l)-abs(r));g/=length(g)+1e-4;vec2 u=texture(X,v).xy+g*c*dt*1.6;float m=length(u);o=vec4(u*min(1.,.34/max(m,1e-4)),0.,1.);}`),
 pD=P(H+`uniform sampler2D X;void main(){${px}vec2 c=texture(X,v).xy;float l=texture(X,v-vec2(e.x,0.)).x,r=texture(X,v+vec2(e.x,0.)).x,b=texture(X,v-vec2(0.,e.y)).y,t=texture(X,v+vec2(0.,e.y)).y;if(v.x<e.x)l=-c.x;if(v.x>1.-e.x)r=-c.x;if(v.y<e.y)b=-c.y;if(v.y>1.-e.y)t=-c.y;o=vec4((r-l+t-b)*.5);}`),
 pJ=P(H+`uniform sampler2D X,Y;void main(){${px}o=vec4((texture(X,v-vec2(e.x,0.)).x+texture(X,v+vec2(e.x,0.)).x+texture(X,v-vec2(0.,e.y)).x+texture(X,v+vec2(0.,e.y)).x-texture(Y,v).x)*.25);}`),
 pG=P(H+`uniform sampler2D X,Y;void main(){${px}vec2 g=vec2(texture(Y,v+vec2(e.x,0.)).x-texture(Y,v-vec2(e.x,0.)).x,texture(Y,v+vec2(0.,e.y)).x-texture(Y,v-vec2(0.,e.y)).x)*.5;o=vec4(texture(X,v).xy-g,0.,1.);}`),
 /* D: xy 밀려 온 거리(높이 단위, y 위쪽) · z 남은 시간 · w 지금의 세기 */
 pM=P(H+`uniform sampler2D X,Y;uniform vec4 a;uniform vec2 f;void main(){vec2 u=texture(Y,v).xy,b=v-u*dt/vec2(A,1.);vec4 d=texture(X,b);float sp=length(u);d.xy-=u*dt;vec2 p=v*vec2(A,1.),q=a.xy*vec2(A,1.),l=a.zw*vec2(A,1.)-q;float k_=clamp(dot(p-q,l)/max(dot(l,l),1e-7),0.,1.),g=f.x>0.?f.x*exp(-dot(p-q-l*k_,p-q-l*k_)/(f.y*f.y)):0.,s=smoothstep(.03,.30,sp);d.z=clamp(max(d.z-dt/4.2,min(1.,g*1.6)),0.,1.);
  float k=1.-smoothstep(.04,.36,d.z);d.xy*=exp(-dt*(.55+2.3*k));float m=length(d.xy);d.xy*=m>.03?(.03+.04*(1.-exp(-(m-.03)/.04)))/m:1.;d.w=mix(d.w,s,1.-exp(-dt*(s>d.w?14.:1.5)));o=d;}`),
 pR=P(H+NEB+`void main(){o=pig(neb(vec2(v.x,1.-v.y)));}`),
 pP=P(H+`uniform sampler2D X,Y,Z,L;void main(){vec2 e=1.5/vec2(textureSize(X,0)),u=texture(Y,v).xy,b=v-u*dt/vec2(A,1.);vec4 l=texture(L,v),c=texture(X,b),n=(texture(X,b+vec2(e.x,0.))+texture(X,b-vec2(e.x,0.))+texture(X,b+vec2(0.,e.y))+texture(X,b-vec2(0.,e.y)))*.25;
  c=mix(c,n,min(.5,dt*(.8+9.*l.w)*smoothstep(0.,.2,l.z)));o=mix(texture(Z,v),c,l.z<.004?0.:exp(-dt*1.5*(1.-smoothstep(.04,.36,l.z))));}`);
 if(bad)return null;
 let A=1.78,Sx=.5,Sy=.3,key='',live=0,q=[],bl=[],first=true;
 const run=(p,t,o)=>{gl.useProgram(p.p);let i=0;for(const k in o){const l=p.u(k);if(!l)continue;const x=o[k];if(typeof x==='number')gl.uniform1f(l,x);else if(x.length===2)gl.uniform2f(l,...x);else if(x.length===3)gl.uniform3f(l,...x);else if(x instanceof Float32Array)gl.uniform4fv(l,x);else if(x.length===4)gl.uniform4f(l,...x);else{gl.activeTexture(gl.TEXTURE0+U0+i);gl.bindTexture(gl.TEXTURE_2D,x.x);gl.uniform1i(l,U0+i);i++}}gl.bindFramebuffer(gl.FRAMEBUFFER,t.b);gl.viewport(0,0,t.w,t.h);gl.drawArrays(gl.TRIANGLES,0,3)};
 const api={
  /* 손이 지나간 자리: 화면 비율 좌표(위가 0) */
  stir(x0,y0,x1,y1,dt,g=1,r=.075){if(q.length<6)q.push([x0,1-y0,x1,1-y1,dt,g,r])},
  burst(x,y,r,g){bl.push([x,1-y,r,g])},
  get live(){return live},
  step(dt,a,s,hold){if(hold&&!live&&!q.length)return;dt=Math.min(dt,1/24);const k=[a.toFixed(3),s[0].toFixed(3),s[1].toFixed(3)].join();if(k!==key){key=k;A=a;Sx=s[0];Sy=s[1];first=true}
   if(q.length||bl.length)live=9;else live=Math.max(0,live-dt);if(!live&&!first)return;
   const B=gl.getParameter(gl.BLEND);gl.disable(gl.BLEND);const n={A,dt,S:[Sx,Sy]};
   if(first&&api.ready){first=false;run(pR,R0,{...n,G:{x:T0}});run(pR,K.a,{...n,G:{x:T0}})}
   const lq=q[q.length-1],z=new Float32Array(12);bl.slice(0,3).forEach((c,i)=>z.set(c,i*4));if(!q.length&&bl.length)q.push([0,0,0,0,1,0,.01]);bl=[];
   for(const[x0,y0,x1,y1,d,g,r]of q){const vx=(x1-x0)*A/Math.max(d,.004),vy=(y1-y0)/Math.max(d,.004),m=Math.hypot(vx,vy),f=m?Math.min(.15,.034*m**.55)*Math.min(1,.42+A*.46)/m*g:0;run(pS,V.b,{...n,X:V.a,a:[x0,y0,x1,y1],f:[vx*f,vy*f,r],'z[0]':z});V.swap();z.fill(0)}q=[];
   run(pA,V.b,{...n,X:V.a});V.swap();run(pC,C,{...n,X:V.a});run(pW,V.b,{...n,X:V.a,Y:C});V.swap();run(pD,C,{...n,X:V.a});
   gl.bindFramebuffer(gl.FRAMEBUFFER,Q.a.b);for(let i=0;i<(phone?10:16);i++){run(pJ,Q.b,{...n,X:Q.a,Y:C});Q.swap()}run(pG,V.b,{...n,X:V.a,Y:Q.a});V.swap();
   run(pM,D.b,{...n,X:D.a,Y:V.a,a:lq?[lq[0],lq[1],lq[2],lq[3]]:[0,0,0,0],f:[lq&&lq[6]>.02?Math.min(1,lq[5]*1.6):0,.16]});D.swap();run(pP,K.b,{...n,X:K.a,Y:V.a,Z:R0,L:D.a});K.swap();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(B)gl.enable(gl.BLEND);api.bind()},
  bind(){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,D.a.x);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,K.a.x);gl.activeTexture(gl.TEXTURE0)},
  refresh(){key=''},ready:false};
 api.bind();return api}
/* 성운 셰이더에 끼우는 조각. 섞인 색은 물감의 규칙을 따른다: 빨강+노랑=주황, 노랑+초록=연두, 노랑+파랑=초록, 초록+파랑=하늘, 빨강+파랑=보라, 빨강+초록=호박 */
window.PFFlow.glsl=`uniform sampler2D FD,FP;uniform float fon;
vec3 mixc(vec4 f){const vec3 R=vec3(1.,.17,.34),Y=vec3(1.,.80,.24),G_=vec3(.08,.84,.66),B=vec3(.18,.32,1.);
 return f.r*f.r*R+f.g*f.g*Y+f.b*f.b*G_+f.a*f.a*B+2.*(f.r*f.g*vec3(1.,.43,.04)+f.g*f.b*vec3(.66,.76,.32)+f.g*f.a*vec3(.14,.74,.36)+f.b*f.a*vec3(.08,.64,1.)+f.r*f.a*vec3(.68,.20,1.)+f.r*f.b*vec3(.96,.66,.34));}
vec3 stirred(vec3 N,vec4 d,vec4 c){float s=c.r+c.g+c.b+c.a;if(s<.02)return N;vec4 f=c/s;float m=1.-max(max(f.r,f.g),max(f.b,f.a)),k=smoothstep(.10,.34,m)*smoothstep(.012,.10,length(d.xy))*smoothstep(.02,.34,d.z)*smoothstep(.02,.20,s)*(1.-.75*smoothstep(.75,1.15,max(N.r,max(N.g,N.b))));vec3 C=mixc(f);C/=max(C.r,max(C.g,C.b));C=pow(C,vec3(1.22));float M=max(N.r,max(N.g,N.b)),L=dot(N,vec3(.30,.50,.20));return mix(N,C*mix(L*1.5,M,.55)*1.06+N*N*.10,k*.42);}
`})();
