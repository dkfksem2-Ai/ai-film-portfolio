/* 비상구 소리 — 배경음 네 가지와 효과음. 음악은 실제 악기 녹음(현실 곡은 12/24에 새로 씀, 이어지는 음 없음) VSCO 2 CE(CC0), 발소리 바탕은 Kenney(CC0), 나머지는 직접 합성 */
(()=>{"use strict";
const $=i=>document.getElementById(i),body=document.body,base=document.currentScript?.src.replace(/[^/]*$/,"")||"assets/sound-view/",V="1228g";
const NEW=/^(?:ghost_breath|ghost_wince|sun_|cut_in|white36|clear41|ball_|gate_heave|door_|crawl)/,raw={},wait={},buf={},beds={};let ctx,out,duck,music,fx,room,want="",on=false,whiteUntil=0,quiet=0,lastNear=0;
const BED={bed_under:.92,bed_close:.95,bed_dream:1.0,bed_lobby:.95},M=.75;           // M: 되풀이 앞뒤 여유(초)
const MIX={S0:{bed_under:1},S1:{bed_under:1},S2:{bed_under:1},OPEN:{bed_under:.85,bed_close:.45},L:{bed_close:1,bed_under:.38},R:{bed_close:.7,bed_under:.6},E:{bed_close:1,bed_under:.5},REAL:{bed_dream:1}};
function script(n){return wait[n]||=new Promise((ok,no)=>{const s=document.createElement("script");s.src=base+n+".js?v="+V;s.onload=()=>ok();s.onerror=()=>{delete wait[n];no(Error(n));};document.head.append(s);});}
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
async function sound(n){if(buf[n])return buf[n];return buf[n]=(async()=>{await script(/^bed_/.test(n)?n:NEW.test(n)?"sfx36":"sfx");const b=await ctx.decodeAudioData(bytes(raw[n]));raw[n]=null;return b;})().catch(e=>{delete buf[n];throw e;});}
function start(){
  if(ctx)return;ctx=new AudioContext({latencyHint:"interactive"});
  out=ctx.createGain();out.gain.value=0;const c=ctx.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=5;c.attack.value=.004;c.release.value=.22;out.connect(c).connect(ctx.destination);
  duck=ctx.createGain();duck.connect(out);music=ctx.createBiquadFilter();music.type="lowpass";music.frequency.value=20000;music.Q.value=.3;music.connect(duck);fx=ctx.createGain();fx.gain.value=.86;fx.connect(out);
}
const glide=(p,v,s)=>{const t=ctx.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,Math.max(.01,s/3));};
async function bed(n){
  if(beds[n])return beds[n];const b=beds[n]={g:ctx.createGain(),v:0};b.g.gain.value=0;b.g.connect(music);
  try{const d=await sound(n),s=ctx.createBufferSource();s.buffer=d;s.loop=true;s.loopStart=M;s.loopEnd=d.duration-M-(d.__tail||0);const L=LEN[n];if(L)s.loopEnd=M+L;s.connect(b.g);s.start(0,M+(n==="bed_dream"||n==="bed_lobby"?0:Math.random()*20));b.s=s;}catch{delete beds[n];return null;}
  return b;
}
const LEN={"bed_under": 84.0, "bed_close": 66.0, "bed_dream": 82.10526, "bed_lobby": 50.5263};
function mix(){
  if(!ctx||!on)return;const real=body.dataset.state==="REAL",view=!!window.QuestView?.open;
  const m=view?{bed_lobby:1}:MIX[body.dataset.state]||{bed_under:1};want=JSON.stringify(m);const mine=want;
  const late=performance.now()<whiteUntil?1500:0;                                       // 흰빛이 걷힌 다음에 음악이 들어온다
  for(const n in beds)if(!m[n])glide(beds[n].g.gain,0,view||real?1.5:3.2);
  setTimeout(async()=>{for(const n in m){const b=await bed(n);if(b&&want===mine)glide(b.g.gain,m[n]*BED[n],real&&!view?(b.v++?2.:5.5):view?1.5:3.4);}},late);
}
function silent(){                                                                       // 영상이 나올 때는 음악이 비켜 준다
  if(!ctx||!on)return;const p=$("film-control")?.dataset.phase,film=["playing","starting"].includes(p)||[...document.querySelectorAll("video")].some(v=>!v.paused&&!v.muted&&v.volume>0&&v.getClientRects().length);
  const d=film?0:1;if(d!==quiet){quiet=d;glide(duck.gain,d,film?.7:2.4);}
}
async function play(n,o={}){
  if(!ctx||!on||document.hidden)return;try{
    const b=await sound(n);if(!on)return;const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=b;s.playbackRate.value=o.rate||1;g.gain.value=o.gain??1;p.pan.value=Math.max(-.85,Math.min(.85,(o.x||0)*.85));if(o.low){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=o.low;f.Q.value=.4;s.connect(f).connect(g);}else s.connect(g);g.connect(p).connect(fx);s.__g=g;const began=ctx.currentTime;s.start(0,Math.min(o.from||0,b.duration-.05));o.syncLift?.(()=>ctx.state==="running"?ctx.currentTime-began:null);return s;}catch{}
}
let nearing=null;async function hush(){const s=await nearing;nearing=null;try{const g=s?.__g;if(g){g.gain.setTargetAtTime(0,ctx.currentTime,.06);s.stop(ctx.currentTime+.4);}}catch{}}
const vary=()=>.96+Math.random()*.08;
function set(v){
  on=v;if(v){start();ctx.resume().catch(()=>{});quiet=-1;glide(out.gain,1,.5);script("sfx").then(()=>["hand_burst","hand_stir","ghost_hit","ghost_near","gate_drop","gate_lift","gate_slam","ui_press","ui_move"].forEach(n=>sound(n).catch(()=>{}))).catch(()=>{});script("sfx36").then(()=>["ghost_breath","ghost_wince","clear41","ball_grab","ball_throw","ball_hit","cut_in","sun_static","sun_rise","sun_roar","sun_breath","sun_over","sun_bang0","sun_bang1","sun_bang2","sun_step0","sun_step1","sun_step2","gate_heave","door_shut","door_open","crawl0","crawl1","crawl2"].forEach(n=>sound(n).catch(()=>{}))).catch(()=>{});mix();silent();}
  else if(ctx){glide(out.gain,0,.18);setTimeout(()=>!on&&ctx.suspend().catch(()=>{}),420);}
}
const SFX={hand:{stir:["hand_stir",.62],burst:["hand_burst",1],grip:["hand_grip",.72],sink:["hand_sink",.6]},ghost:{flee:["ghost_breath",.74],edge:["ghost_edge",.62],near:["ghost_near",.66],hit:["ghost_hit",.95],blink:["ghost_blink",.55]},gate:{drop:["gate_drop",.8],lift:["gate_lift",.62],slam:["gate_slam",1.15]}};
document.addEventListener("walk5",e=>{
  const d=e.detail||{},now=performance.now();
  if(d.type==="white"){
    if(d.phase==="start"){const ms=+d.ms||1250;whiteUntil=now+ms+2800;play("clear41",{from:Math.max(0,1.7-ms/1000),gain:.95});if(ctx&&on)for(const n in beds)glide(beds[n].g.gain,0,Math.max(.4,ms/1000));}
    else if(d.phase==="end")mix();
    return;
  }
  const s=SFX[d.type]?.[d.phase];if(!s)return;
  if(d.phase==="near"){if(now-lastNear<2600)return;lastNear=now;}
  if(d.phase==="flee"||d.phase==="hit")hush();                                          // 다가오던 소리는 여기서 끊는다
  const p=play(s[0],{gain:s[1],x:d.x,rate:d.type==="gate"?1:vary(),syncLift:d.syncLift});if(d.phase==="near")nearing=p;
  if(ctx&&on&&(d.phase==="hit"||d.phase==="burst")){music.frequency.cancelScheduledValues(ctx.currentTime);music.frequency.setValueAtTime(260,ctx.currentTime);music.frequency.setTargetAtTime(20000,ctx.currentTime+.9,1.1);}   // 맞은 뒤 귀가 먹먹해진다
});
/* 발소리: 어느 방에서나 로비에서 듣던 발소리 하나로 걷는다 */
(function shoes(){const W=window.W4;if(!W?.stride319){setTimeout(shoes,400);return;}const old=W.stride319;W.stride319=st=>old(st==="L"||st==="R"?"S2":st);})();
/* 화면 단추 소리 */
let over=null,overAt=0;
document.addEventListener("pointerover",e=>{const b=e.target.closest?.("button,a.back1222");if(b===over)return;over=b;const now=performance.now();if(!b||b.disabled||e.pointerType==="touch"||now-overAt<60)return;overAt=now;play(body.dataset.state==="REAL"?"ui_glass":"ui_move",{gain:.8,rate:vary()});},true);
document.addEventListener("click",e=>{const b=e.target.closest?.("button");if(!b||b.disabled||b.id==="sound"||b.getAttribute("aria-disabled")==="true")return;play(body.dataset.state==="REAL"?"ui_open":"ui_press",{gain:.62});},true);
document.addEventListener("keydown",e=>{if(e.code==="Enter"&&!e.repeat&&body.dataset.state!=="REAL"&&body.dataset.busy!=="1"&&!document.querySelector("dialog[open]")&&!$("next311")?.disabled)play("ui_press",{gain:.62});},true);
document.addEventListener("quest285closed",()=>{play("ui_back",{gain:.6});setTimeout(mix,30);});
const sw=$("sound");
new MutationObserver(()=>set(sw.getAttribute("aria-pressed")==="true")).observe(sw,{attributes:true,attributeFilter:["aria-pressed"]});
let lastView=false;new MutationObserver(()=>{mix();silent();}).observe(body,{attributes:true,attributeFilter:["data-state"]});
if($("film-control"))new MutationObserver(silent).observe($("film-control"),{attributes:true,attributeFilter:["data-phase"]});
setInterval(()=>{const v=!!window.QuestView?.open;if(v!==lastView){lastView=v;if(v)play("ui_open",{gain:.6});mix();}silent();},180);
document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(on)ctx.resume().catch(()=>{});});
/* 게임처럼, 첫 클릭·첫 Enter에 소리도 함께 켠다. 끈 적이 있으면 꺼진 채로 둔다 */
const mem={get(){try{return localStorage.getItem("about-sfx")==="off"?"off":localStorage.getItem("walk5sound")==="off"&&localStorage.getItem("about-sfx")===null?"off":"on";}catch{return null;}},set(v){try{for(const k of ["about-sfx","game-sound","walk5sound"])localStorage.setItem(k,v);}catch{}}};
sw.addEventListener("click",e=>{if(e.isTrusted){done();setTimeout(()=>mem.set(sw.getAttribute("aria-pressed")==="true"?"on":"off"),0);}});
function first(e){
  if(!e.isTrusted||!$("load").hidden||sw.disabled||(e.type==="keydown"&&e.code!=="Enter")||e.target.closest?.("#sound,a"))return;
  done();if(mem.get()!=="off"&&sw.getAttribute("aria-pressed")!=="true")sw.onclick?.({isTrusted:true});
}
function done(){for(const t of ["pointerup","keydown"])removeEventListener(t,first,true);}
for(const t of ["pointerup","keydown"])addEventListener(t,first,true);
window.SoundView={put(n,s){raw[n]=s;},play,_:{get ctx(){return ctx},get on(){return on},beds,buf,get quiet(){return quiet},get want(){return want},get out(){return out}}};
})();
