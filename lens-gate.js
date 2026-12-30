
/* A sprung stop: a short contact, a muted return and a much quieter case resonance.
   The audio graph and the preview use the same kernels and distance threshold. */
function lensStops(rate) {
  const bank=[];
  function contact(seed, pitch, gain, tail, second){
    let out=new Float32Array(Math.ceil(rate*.069));
    let a=0,b=0,lo=0;
    for(let j=0;j<out.length;j++){
      let t=j/rate;
      const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1);
      const hit=(z,k,m)=>{
        if(z<0)return 0;
        const phase=6.2831853*k*pitch*(z+.00023*(1-Math.exp(-z/.001)));
        const x=1-Math.exp(-z/.00031);
        return m*x*(.35*Math.sin(phase)*Math.exp(-z/(.00235*tail))
          +.27*Math.sin(phase*2.42+.17)*Math.exp(-z/(.00185*tail))
          +.34*Math.sin(phase*.426)*Math.exp(-z/(.0047*tail))
          +.16*Math.sin(phase*3.51)*Math.exp(-z/.0014));
      };
      const n=noise();lo+=(1-Math.exp(-5700/rate))*(n-lo);
      a+=(1-Math.exp(-16200/rate))*(n-a);b+=(1-Math.exp(-4900/rate))*(a-b);
      out[j]=gain*(hit(t,1,1)+hit(t-.0049,.74,second)+
         (1.93*(a-b)+1.51*lo)*(1-Math.exp(-t/.00014))*(Math.exp(-t/.0038)+(t>.0059?.33*Math.exp(-(t-.0059)/.002):0)));
    }
    return out;
  }
  [1140,1080,1165,1110,1095,1180].forEach((f,i)=>bank.push(contact(8043+i,f,.233,1,.25)));
  bank.push(contact(743,848,.228,1.26,.34),contact(514,969,.16,1.04,.19),contact(417,728,.148,1.2,.21));
  let last=-5,previous=null;
  function turn(before,after,t,play){
    if(Math.abs(after-before)<.00001)return;
    const k=after>=before?1:-1;
    const near=x=>Math.floor((x-24)/3.06+.47);
    const n=near(after);
    if(near(before)===n||t-last<.095||previous===n&&t-last<.13)return;
    last=t;previous=n;
    play((n*5+19+k)%6,n%3===0?.98:.80+.04*(n%3),0);
  }
  function snap(type,t,play){
    last=t+.02;
    if(type==='shutter'){play(6,.90,0);play(8,.72,.033)}
    else play(7,.75,0);
  }
  return {bank,turn,snap};
}
(function(){
  let ctx,bus,muted=false,stops,buffers,meter,signal,tick=0,peak=0;
  const active=new Set();
  function monitor(){
    const bars=document.getElementById('meters');
    if(!bars||tick||!meter||muted)return;
    const start=performance.now();
    function show(now){
      tick=0;
      if(muted||document.hidden){bars.style.removeProperty('--level');return}
      meter.getFloatTimeDomainData(signal);
      let p=0;for(const x of signal)p=Math.max(p,Math.abs(x));
      peak=Math.max(p,peak);
      if(peak>0)bars.title='효과음 최고 레벨 '+Math.round(20*Math.log10(peak))+' dBFS';
      bars.style.setProperty('--level',Math.min(1.6,.68+p*6.5));
      if(now-start<160||active.size)tick=requestAnimationFrame(show);else bars.style.removeProperty('--level');
    }
    tick=requestAnimationFrame(show)
  }
  function unlock(){
    if(muted)return;
    try{
      if(!ctx||ctx.state==='closed'){
        const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
        ctx=new A();bus=ctx.createGain();bus.gain.value=.55;bus.connect(ctx.destination);
        stops=lensStops(ctx.sampleRate);
        buffers=stops.bank.map(d=>{let b=ctx.createBuffer(1,d.length,ctx.sampleRate);b.getChannelData(0).set(d);return b});
        meter=ctx.createAnalyser();meter.fftSize=2048;signal=new Float32Array(meter.fftSize);bus.connect(meter)
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch(_){ctx=null}
  }
  const can=()=>ctx&&stops&&!muted&&!document.hidden;
  function play(i,vol,delay){
    if(!can())return;
    const voice=ctx.createBufferSource(),gain=ctx.createGain();
    voice.buffer=buffers[i];gain.gain.value=vol;voice.connect(gain);gain.connect(bus);
    active.add(voice);
    voice.onended=()=>{active.delete(voice);voice.disconnect();gain.disconnect()};
    voice.start(ctx.currentTime+delay);monitor()
  }
  function hush(){for(const v of active)try{v.stop()}catch(_){}active.clear()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  window.LensSound={unlock,mute(v){muted=!!v;if(muted)hush()},
    turn(a,b){if(can())stops.turn(a,b,ctx.currentTime,play)},
    detent(){play(0,.87,0)},shutter(){if(can())stops.snap('shutter',ctx.currentTime,play)},
    release(){if(can())stops.snap('release',ctx.currentTime,play)}};
})();
window.LensGate=(()=>{
'use strict';
const PI=Math.PI,T=PI*2,D=PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=v=>clamp(v)**2*(3-2*clamp(v)),mix=(a,b,g)=>a+(b-a)*g;
const lens=document.querySelector('#lens'),shade=document.querySelector('#shade'),snd=window.LensSound;
const base=lens.children[0],front=lens.children[1],c=front.getContext('2d'),b=base.getContext('2d'),plate=document.createElement('canvas'),g=plate.getContext('2d');
let size=1152,ax=0,ay=0,raf=0;
const disc=(ctx,r,col,x=0,y=0)=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill()};
const stroke=(ctx,r,col,width=1,from=0,to=T)=>{ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,from,to);ctx.stroke()};
const stops=(gr,colors)=>{for(let i=0;i<colors.length;i++){const a=colors[i];typeof a==='string'?gr.addColorStop(i/(colors.length-1),a):gr.addColorStop(a[0],a[1])}return gr};
const spec=(ctx,theta,col)=>stops(ctx.createConicGradient(theta,0,0),col);
const aura=(ctx,x,y,r,col)=>disc(ctx,r,stops(ctx.createRadialGradient(x,y,0,x,y,r),col),x,y);
const metal=['#07090d',[.075,'#303744'],[.135,'#9eaec4'],[.16,'#dbe4ee'],[.21,'#53637c'],[.25,'#16191f'],[.34,'#010204'],[.47,'#232630'],[.56,'#9199a3'],[.65,'#383c46'],[.727,'#0b0d13'],[.865,'#465777'],[.95,'#161a21'],'#07090d'];
const anod=['#070a0d','#242932','#373f4c','#191e27','#080a0d','#151822','#303138','#141920','#080a0e','#141822','#070a0d'];
const sapphire=['#02070d','#5c8bd0','#b3efff','#142750','#041127','#266593','#1a3452','#210d34','#5c3e84','#151936','#02070d'];
function etch(ctx,str,r,center,sz,space,reverse=false,color='#c2c6cf'){
 ctx.save();ctx.fillStyle=color;ctx.font='600 '+sz+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
 const widths=[...str].map(s=>ctx.measureText(s).width+space),sign=reverse?-1:1;
 ctx.rotate(center-sign*widths.reduce((p,q)=>p+q,0)*.5/r);
 [...str].forEach((s,i)=>{let a=sign*widths[i]*.5/r;ctx.rotate(a);ctx.save();ctx.translate(0,-r);if(reverse)ctx.rotate(PI);ctx.fillText(s,0,0);ctx.restore();ctx.rotate(a)});ctx.restore()
}
const marks=[24,28,35,40,50,55,60,70],turn=m=>(m-24)*2.85*D;
function machine(){
 size=Math.max(700,Math.min(1800,Math.round(lens.clientWidth*Math.min(2.3,Math.max(devicePixelRatio,1.75)))));
 for(let ctx of [b,c,g]){ctx.canvas.width=ctx.canvas.height=size;ctx.setTransform(size/1000,0,0,size/1000,size/2,size/2)}
 let rim=spec(b,PI*.68,metal),dark=spec(b,PI*.68,anod),blue=spec(b,PI*.68,sapphire);
 disc(b,465,'#010307');disc(b,462,rim);disc(b,459,'#020306');disc(b,457,dark);
 for(let i=0;i<7;i++)stroke(b,457-i*1.32,i%2?'#fff1':'#020305cc',.86);
 disc(b,449,'#040508');disc(b,446,rim);disc(b,443,'#070808');disc(b,441,dark);disc(b,427,'#090c0f');
 disc(b,424,stops(b.createLinearGradient(-300,-357,183,440),['#2c3139','#1b1f26','#0b0e13','#10141a','#1b2029']));
 for(let i=0;i<58;i++)stroke(b,424-i*.68,i%2?'#0002':'#fff1',.35);
 disc(b,382,'#040508');disc(b,380,rim);disc(b,378,'#080a0d');
 for(let i=0;i<10;i++){stroke(b,376-i*2.3,dark,1.3);stroke(b,375.4-i*2.3,'#090a0d',.9)}
 disc(b,356,blue);disc(b,353,'#090c12');stroke(b,350,rim,1.6);disc(b,348,'#000');
 stroke(b,458,'#c2e9ff',1.45,3.67,4.12);stroke(b,444,'#7ec9fa',2.1,3.89,4.78);
 b.save();b.rotate(-.73);aura(b,0,-448,48,['#bdedff87','#529aff29','#5a93ff00']);b.restore();
 // Stationary scale index and engraved depth of field marks
 b.fillStyle='#84c6ff';b.beginPath();b.moveTo(-7,-458);b.lineTo(7,-458);b.lineTo(0,-443);b.closePath();b.fill();
 b.shadowBlur=6;b.shadowColor='#4f9dff';b.fillRect(-2,-444,4,18);b.shadowBlur=0;
 // relief of the rotating rubber grip
 for(let i=0;i<275;i++){
  g.save();g.rotate(T*i/275);g.fillStyle='#000a';g.fillRect(-4,-441,6,14);
  g.fillStyle=i%5?'#c9d3e438':'#dee8f55a';g.fillRect(-3,-440,1.4,12);g.restore()
 }
 for(let i=0;i<=46;i++){
  const v=i+24,cap=marks.includes(v),len=cap?15:i%2?8:5;
  g.save();g.rotate(-turn(v));g.fillStyle=cap?'#e7ebf0':'#82909f';g.fillRect(cap?-1.45:-.7,-423,cap?2.9:1.45,len);
  if(cap){g.font='600 21px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText(v,0,-395)}g.restore();
 }
 etch(g,'C I N E   Z O O M',403,1.07,18,1.3);etch(g,'24–70 mm     1:2.8',403,2.82,20,2.2,true);
 etch(g,'Ø 82',403,1.95,19,2.0,true,'#98a8ba');
 for(let a of [.48,1.68,2.18,3.62]){g.save();g.rotate(a);disc(g,3,'#cbe1f7',0,-403);g.restore()}
}
// Nine overlapping iris leaves, each tangent to the same aperture.
function iris(radius){
 const N=9,theta=T/N,r=radius;
 c.save();c.rotate(-.23+r/534);
 c.beginPath();c.arc(0,0,347,0,T);c.clip();
 for(let i=0;i<N;i++){
 
 c.rotate(theta);const k=r*Math.tan(theta*.5);
 c.beginPath();c.moveTo(-k,-r);c.lineTo(k,-r);c.lineTo(640,-r);c.lineTo(640*Math.cos(theta)-r*Math.sin(theta),-640*Math.sin(theta)-r*Math.cos(theta));c.lineTo(-k,-r);
 c.fillStyle=stops(c.createLinearGradient(-k,-r,235,-390),['#202938','#0e121b','#303644','#05070a']);c.fill();
 c.lineWidth=1.5;c.strokeStyle='#06090edd';c.stroke();
 }
 c.restore()
}
function coat(tilt){
 const x=ax*26,y=ay*26;
 c.save();c.beginPath();c.arc(0,0,347,0,T);c.clip();
 c.fillStyle=stops(c.createRadialGradient(0,-8,80,0,0,349),['#0c284000',[.53,'#0413300b'],[.80,'#03081c59'],[.91,'#09122b95'],[.98,'#020409f4'],'#040915']);c.fillRect(-350,-350,700,700);
 stroke(c,344,spec(c,3.3,sapphire),4);
 c.globalCompositeOperation='screen';
 aura(c,-229-x,-245-y,229,['#426bc26e','#2536bd33','#01239900']);
 aura(c,202+x,281+y,149,['#9737673f','#2c08a200']);
 c.rotate(-.52+tilt*.18);
 c.save();c.scale(1,.38);aura(c,x-33,-715+y,324,['#b6e6ff5d','#5686df26','#00175d00']);c.restore();
 c.beginPath();c.ellipse(x-43,-284+y,180,27,-.06,0,T);
 c.fillStyle=stops(c.createLinearGradient(-230,0,134,0),['#507dba00','#6f90e51e','#9bb7e437','#7fb0cc00']);c.fill();
 c.save();c.translate(x/.94,y*.7);stroke(c,309,'#89cff534',1.6,3.76,5.24);stroke(c,299,'#8b95ff30',2,1,2.41);
 c.restore();
 for(let i=0;i<4;i++){
 c.save();c.translate(x*.42+i*15,-310+y+3*i);c.rotate(i*.025);
 c.scale(1,.23);aura(c,0,0,54-i*9,['#cfedff6a','#3b86ff00']);c.restore()
 }
 c.restore()
}


function paint(im,at,mm,speed,opening){
 c.clearRect(-500,-500,1000,1000);c.save();c.rotate(turn(mm));c.drawImage(plate,-500,-500,1000,1000);c.restore();
 if(im&&im.naturalWidth){const h=688*mm/24,w=h*im.naturalWidth/im.naturalHeight;c.save();c.beginPath();c.arc(0,0,346,0,T);c.clip();c.drawImage(im,-at[0]*w,-at[1]*h,w,h);c.restore()}
 iris((323-14*speed)*opening);coat((mm-24)/46);if(opening<.5)disc(c,346,'rgba(2,5,9,'+(.98-1.96*opening)+')');
}
/* 들어갈 때 .84초, 나올 때 .63초 */
function run(kind,im,at,done){
 cancelAnimationFrame(raf);machine();snd.unlock();const from=kind==='in'?28:70,to=kind==='in'?70:28,time=kind==='in'?840:635;let t0=0,was=from,hit=false,last=0;lens.classList.add('on');
 const f=n=>{t0=t0||n;const u=clamp((n-t0)/time),s=smooth(u),mm=mix(from,to,s),dt=Math.max(1,n-last||16),v=clamp(Math.abs(mm-was)*1000/dt/70);last=n;let o=1,fade=0;
  if(kind==='in'){o=1-smooth((u-.55)/.41);fade=smooth((u-.65)/.35);if(!hit&&u>=.71){hit=true;snd.shutter()}}else{o=smooth(u/.75);fade=1-smooth(u/.48);if(!hit&&u>=.12){hit=true;snd.release()}}
  snd.turn(was,mm);was=mm;lens.style.transform='scale('+(kind==='in'?1+.32*s:1+.32*(1-s))+')';shade.style.opacity=fade;paint(im,at,mm,v,o);
  if(u<1)raf=requestAnimationFrame(f);else{shade.style.opacity=0;lens.classList.remove('on');lens.style.transform='';done()}};
 paint(im,at,from,0,kind==='in'?1:0);raf=requestAnimationFrame(f);
}
return{run,mute:v=>snd.mute(v)};
})();
