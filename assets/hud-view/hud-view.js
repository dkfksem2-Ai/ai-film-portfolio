/* 비상구 화면 표시 — 다쳤을 때의 화면 깨짐, 글자 다듬기 */
(()=>{"use strict";
const $=i=>document.getElementById(i),body=document.body,calm=matchMedia("(prefers-reduced-motion:reduce)");
/* '다음: 볼풀장' → 위에 작은 '다음', 아래에 큰 장소 이름. 본편 재생 단추도 같은 크기로 */
function tidy(){
  const n=$("next311")?.querySelector("span")?.firstChild;
  if(n?.nodeType===3&&(/:/.test(n.data)||/^(다음|전투 건너뛰기|잠긴 비상구)$/.test(n.data.trim()))){const w=body.dataset.state!=="E"||!body.dataset.sun?"다음":body.dataset.sun==="lock"?"잠긴 비상구":body.dataset.sun==="open"?"다음":"전투 건너뛰기";if(n.data!==w)n.data=w;}
  const f=$("film-control"),s=f?.querySelector("span");
  if(s&&f.classList.contains("primary311")!==s.classList.contains("name5"))s.classList.toggle("name5",f.classList.contains("primary311"));
}
for(const id of ["next311","film-control"])if($(id))new MutationObserver(tidy).observe($(id),{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
tidy();new MutationObserver(tidy).observe(body,{attributes:true,attributeFilter:["data-sun","data-state"]});
/* 현실 홀의 대기·재시도 문구를 보존하고 터치 안내만 교체한다. */
if(matchMedia("(any-pointer:coarse)").matches){
  const prompt="제품을 누르면 크게 보기";
  function bindHint11(){
    const hint=$("qh285hint");
    if(!hint)return false;
    const update=()=>{
      if(hint.textContent==="제품을 바라보고 클릭"){
        hint.dataset.touch11=prompt;
        hint.setAttribute("aria-label",prompt);
      }else{
        delete hint.dataset.touch11;
        hint.removeAttribute("aria-label");
      }
    };
    new MutationObserver(update).observe(hint,{childList:true});
    update();
    return true;
  }
  if(!bindHint11()){
    const mounted=new MutationObserver(()=>{if(bindHint11())mounted.disconnect()});
    mounted.observe(body,{childList:true});
  }
}

/* ── 화면 깨짐: 지금 화면을 그대로 받아 찢고, 색을 가르고, 기어 다니는 노이즈를 얹는다 ── */
const F=`#version 300 es
precision highp float;uniform sampler2D S;uniform vec2 R;uniform float t,k,side,hit,still;out vec4 o;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
/* 느린 두 층의 움직임을 유지하고 미세한 두 층은 기존 평균으로 합친다. */
float f4(vec2 p){return .5*n(p)+.25*n(p*2.03+17.1)+.09375;}
void main(){
 vec2 u=gl_FragCoord.xy/R,c=u-.5;float q=floor(t*24.),q2=floor(t*11.),a=R.x/R.y;
 float near=smoothstep(-.35,.75,c.x*2.*side*step(.05,abs(side))+.25);
 /* 찢어진 가로줄: 두께가 제각각이고 줄마다 다른 순간에 튄다 */
 float rows=mix(9.,46.,h(vec2(q2,3.))),r=floor(u.y*rows+n(vec2(u.y*6.,q2))*1.7),g=h(vec2(r,q));
 float tear=step(1.-(.16+.34*hit)*k,g)*(h(vec2(r+31.,q))-.5)*(.10+.26*hit)*k;
 float band=smoothstep(.09,.0,abs(fract(u.y*.8-t*.9)-.5)-.02);tear+=band*(n(vec2(u.y*R.y*.35,t*50.))-.5)*.055*k;
 vec2 v=u+vec2(tear+sin(u.y*31.+t*37.)*.0022*k*hit,(h(vec2(q,9.))-.5)*.012*hit*k)*(1.-still);
 float d=dot(c,c),sp=(.0035+.017*hit)*k*(1.+5.*d)*(1.-.6*still);vec2 dr=vec2(sp,sp*.18);
 vec3 s=vec3(texture(S,v+dr).r,texture(S,v).g,texture(S,v-dr).b);
 float l=dot(s,vec3(.3,.55,.15));s=mix(s,vec3(l*1.25,l*.42,l*.34),k*(.18+.42*hit));s*=1.+.35*hit*k;
 /* 기어 다니는 노이즈: 알갱이가 덩어리져 가장자리에서 안으로 몰려온다 */
 vec2 w=c*vec2(a,1.);float m=f4(w*vec2(3.1,7.)+vec2(q2*.37,-t*2.6)),e=length(c*vec2(1.72,1.9));
 float crawl=smoothstep(.62,.30,m+.62-e*.55-.26*k-.12*near*k);crawl*=1.-still;
 float gr=h(floor(gl_FragCoord.xy/vec2(3.,1.6))+q*7.13),gb=h(floor(gl_FragCoord.xy/vec2(17.,2.4))+q*3.7);
 float bl=smoothstep(.40,.62,f4(w*vec2(2.2,5.)-vec2(q2*.21,t*1.3)));vec3 st=vec3(gr*gr)*mix(vec3(.80,.74,.64),vec3(.86,.10,.07),bl*(.55+.35*hit));st=mix(st,vec3(0.),step(.60,gb));
 s=mix(s,st,crawl*k*.93);s+=(gr-.5)*.16*k*(1.-still);
 float line=step(1.-.03*k-.05*hit*k,h(vec2(floor(u.y*R.y/2.),q+5.)));s=mix(s,vec3(gr)*vec3(.95,.86,.74),line*step(.45,n(vec2(u.x*22.,q)))*(1.-still)*.8);
 /* 눈가로 번지는 핏줄 */
 float an=atan(w.y,w.x),rd=length(w*vec2(.92,1.12));float ve=abs(f4(vec2(an*5.4,rd*3.2-t*.22)+f4(w*5.)*1.1)*2.-1.);
 float vein=smoothstep(.13+.07*hit,.0,ve)*smoothstep(.50-.24*k,.90,rd)*k;s=mix(s,vec3(.34,.016,.012)*(.6+.6*gr),vein*(.72+.28*hit));
 float vg=smoothstep(.46-.16*hit*k,1.02,rd);s=mix(s,vec3(.055,.002,.002),vg*k*(.55+.4*hit));
 o=vec4(clamp(s,0.,1.),1.)*smoothstep(0.,.16,k);
}`;
let cv,gl,U,tex,live=false,last=0,T0=0,frame=0;const st={k:0,to:0,side:0,hit:0,until:0,blink:0};
/* 부팅 중 한 번만 시작한다. 신호를 처리하는 쪽은 준비 여부만 읽는다. */
let stage="pending";
function disable(){
  stage="disabled";live=false;gl=null;
  if(cv)cv.classList.remove("on");
}
function prepare(){
  if(stage!=="pending"||!$("view"))return;
  cv=document.createElement("canvas");cv.id="hurt5";cv.setAttribute("aria-hidden","true");$("view").after(cv);
  cv.addEventListener("webglcontextlost",disable);
  gl=cv.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});
  if(!gl)return disable();
  stage="compiling";
  const parallel=gl.getExtension("KHR_parallel_shader_compile");
  const P=gl.createProgram();
  for(const [kind,source] of [
    [gl.VERTEX_SHADER,"#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER,F]
  ]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(P,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(P);

  // 지원하지 않는 장치와 첫 그리기에서 GPU 완료를 기다릴 때도 CPU를 멈추지 않는다.
  function afterCommands(done){
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(!fence)return disable();
    gl.flush();
    requestAnimationFrame(function poll(){
      if(!gl)return;
      const status=gl.clientWaitSync(fence,0,0);
      if(status===gl.TIMEOUT_EXPIRED)return requestAnimationFrame(poll);
      gl.deleteSync(fence);
      if(status===gl.WAIT_FAILED)return disable();
      done();
    });
  }
  function finish(){
    if(!gl)return;
    if(parallel&&!gl.getProgramParameter(P,parallel.COMPLETION_STATUS_KHR))
      return requestAnimationFrame(finish);
    if(!gl.getProgramParameter(P,gl.LINK_STATUS)){
      if(!gl.isContextLost())console.warn("hurt5",gl.getProgramInfoLog(P));
      gl.deleteProgram(P);return disable();
    }
    stage="warming";
    size();gl.useProgram(P);
    U=Object.fromEntries(["R","t","k","side","hit","still"].map(n=>[n,gl.getUniformLocation(P,n)]));
    tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    // 실제 효과와 같은 경로를 2×2로 먼저 그린다. 게임 캔버스는 읽지 않는다.
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
    gl.viewport(0,0,2,2);gl.uniform2f(U.R,2,2);gl.uniform1f(U.k,.15);
    gl.drawArrays(gl.TRIANGLES,0,3);
    afterCommands(()=>{stage="ready";});
  }
  if(parallel)requestAnimationFrame(finish);
  else afterCommands(finish);
}
function size(){const q=window.W4?.software?.35:Math.min(1,1280/innerWidth)*Math.min(devicePixelRatio||1,1.25),w=Math.max(2,Math.round(innerWidth*q)),h=Math.max(2,Math.round(innerHeight*q));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
// The main canvas is transient. Sample it synchronously after an actual
// scene render; a separate animation callback can land on a skipped frame.
function draw(now){
  if(!live||!gl)return;const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
  if(now>st.until)st.to=0;
  st.k+=(st.to-st.k)*(1-Math.exp(-dt*(st.to>st.k?26:3.4)));st.hit*=Math.exp(-dt*1.9);
  let k=st.k;if(now<st.blink)k=Math.max(k,.85);
  if((k<.012&&st.to===0)||body.dataset.state==="REAL"||document.querySelector("dialog[open]")){live=false;st.k=0;cv.classList.remove("on");return;}
  size();gl.viewport(0,0,cv.width,cv.height);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,$("view"));}catch{live=false;cv.classList.remove("on");return;}
  const beat=1+.10*Math.sin((now-T0)*.0118);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.t,calm.matches?1.7:(now-T0)/1000%60);gl.uniform1f(U.k,Math.min(1,k*beat));gl.uniform1f(U.side,st.side);gl.uniform1f(U.hit,Math.min(1,st.hit));gl.uniform1f(U.still,calm.matches?1:0);
  gl.drawArrays(gl.TRIANGLES,0,3);frame++;cv.classList.add("on");
}
function hurt(level,ms,o={}){
  if(body.dataset.state==="REAL"||stage!=="ready")return;const now=performance.now();
  st.to=level;st.until=now+ms;if(o.x!=null)st.side=Math.max(-1,Math.min(1,o.x));if(o.hit)st.hit=Math.max(st.hit,o.hit);if(o.blink)st.blink=now+o.blink;
  if(!live){live=true;last=now;T0=now;}
}
document.addEventListener("walk5",e=>{
  const d=e.detail||{};
  if(d.type==="ghost"){
    if(d.phase==="edge")hurt(.15,1500,d);
    else if(d.phase==="near")hurt(.46,2600,d);
    else if(d.phase==="hit")hurt(1,700,{x:d.x,hit:1});
    else if(d.phase==="blink")hurt(Math.max(st.to,.3),260,{x:d.x,blink:110,hit:.45});
    else if(d.phase==="end")st.until=0;
  }else if(d.type==="hand"&&d.phase==="burst")hurt(.62,240,{x:d.x,hit:.55});
});
// Warm the cross-canvas copy while the main scene is still behind the loader.
function primeCopy(){
  if(stage!=="ready"||live||!gl)return;
  size();
  try{
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,$("view"));
    gl.viewport(0,0,cv.width,cv.height);
    gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.k,0);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }catch{/* draw will retry with the next available frame */}
}
window.HudView={hurt,primeCopy,afterRender:draw,_:{st,get live(){return live},get frame(){return frame},get stage(){return stage}}};
requestAnimationFrame(prepare);
})();
