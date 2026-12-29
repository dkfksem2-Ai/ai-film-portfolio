(function(root){
 'use strict';
 const dir='assets/nb3/layers_v3/';
 // Embedded at build time so local previews never fetch JSON under file://.
 const offline={"version":"seoul_425_seedream_46","size":[2720,1530],"ref1456":[1456,818],"vp":[1366,708],"sp":1.55,"sRange":[0.9,2.1],"k":0.014,"ky":0.6,"overscan":1.02,"room":{"file":"room.jpg","depth":"room_depth.png"},"order":["L","Dfar","Dtop","chair","Dnear","side","R2"],"cards":{"L":{"file":"card_L.webp","rect":[0,817,782,713],"s":1.74,"label":"식탁 세트"},"Dfar":{"file":"card_deskfar.webp","rect":[1833,970,336,365],"s":1.28,"label":"책상 뒤 다리·뒤 가로대"},"Dtop":{"file":"card_desktop.webp","rect":[1815,697,669,420],"s":1.45,"label":"책상 상판·모니터·키보드","depth":"card_desktop_depth.png","dRange":[1.2,1.75]},"chair":{"file":"card_chair.webp","rect":[1714,912,389,559],"s":1.48,"label":"책상 의자","depth":"card_chair_depth.png","dRange":[1.35,1.62]},"Dnear":{"file":"card_desknear.webp","rect":[1994,1062,181,468],"s":1.68,"label":"책상 앞다리·앞 가로대"},"side":{"file":"card_side.webp","rect":[2157,743,523,787],"s":1.72,"label":"협탁·헤드셋·PC"},"R2":{"file":"card_R2.webp","rect":[2310,994,410,536],"s":1.9,"label":"서랍장·화분"}},"constellation":{"file":"constellation.png","depth":"constellation_depth.png","blend":"screen"},"paths":{"dish":{"file":"path_dish.png","nodes":["n78","n62","n33","n56","n52","n49","n27","n8","n22","n81","n97","n42","end_dish"]},"bag":{"file":"path_bag.png","nodes":["n78","n62","n33","end_bag"]},"monitor":{"file":"path_monitor.png","nodes":["n78","n54"],"route":[[1382.2,1132],[1582.9,972.6],[1617,886],[1632,813],[1750,786],[1799,740],[1854,690],[1931,648]]},"headset":{"file":"path_headset.png","nodes":["n78","n54","n59","n40","n41","n79","n68","end_headset"]}},"nodes":[{"id":"n78","x":1382.2,"y":1132,"s":1.475},{"id":"n62","x":1318.5,"y":1023.7,"s":1.441},{"id":"n33","x":1226.2,"y":966.3,"s":1.387},{"id":"n56","x":1216.7,"y":864.1,"s":1.396},{"id":"n52","x":1194.3,"y":784.5,"s":1.411},{"id":"n49","x":1063.7,"y":746.3,"s":1.411},{"id":"n27","x":1006.5,"y":720.7,"s":1.425},{"id":"n8","x":910.9,"y":650.5,"s":1.469},{"id":"n22","x":821.8,"y":609,"s":1.489},{"id":"n81","x":723,"y":768.6,"s":1.481},{"id":"n97","x":697.6,"y":778.1,"s":1.492},{"id":"n42","x":630.7,"y":806.7,"s":1.542},{"id":"end_dish","x":298.9,"y":823,"s":1.74},{"id":"end_bag","x":986.4,"y":1058.7,"s":1.3},{"id":"n54","x":1582.9,"y":972.6,"s":1.46},{"id":"n59","x":1662.6,"y":982.2,"s":1.464},{"id":"n40","x":1805.9,"y":972.6,"s":1.472},{"id":"n41","x":1872.8,"y":873.7,"s":1.466},{"id":"n79","x":1978,"y":854.6,"s":1.422},{"id":"end_monitor","x":2152.1,"y":703.3,"s":1.3},{"id":"n68","x":2118.1,"y":845.1,"s":1.37},{"id":"end_headset","x":2396.8,"y":751.9,"s":1.72}],"still":"end_v3_2k.webp","contacts":[{"name":"의자 왼쪽 뒷발","card":"chair","x":1775.1,"y":1379},{"name":"의자 왼쪽 앞발","card":"chair","x":1828.3,"y":1461},{"name":"의자 오른쪽 뒷발","card":"chair","x":2003.8,"y":1375},{"name":"의자 오른쪽 앞발","card":"chair","x":2087.6,"y":1457},{"name":"책상 뒤 가로대(왼쪽)","card":"Dfar","x":1940,"y":1321},{"name":"책상 뒤 가로대(오른쪽)","card":"Dfar","x":2090,"y":1321},{"name":"책상 뒤 오른다리 발","card":"Dfar","x":2149,"y":1324},{"name":"책상 앞다리 발","card":"Dnear","x":2016,"y":1516},{"name":"책상 앞 가로대","card":"Dnear","x":2090,"y":1510}],"thumbCards":{"dish":{"rect":[171.9,561.1,366.2,205.7],"anchor":[298.9,823],"title":"반찬통의 왕복","s":1.74,"sCard":1.86},"bag":{"rect":[773.4,774.4,366.2,205.7],"anchor":[986.4,1058.7],"title":"틈GO","s":1.3,"sCard":1.42},"monitor":{"rect":[1924.2,448.9,366.2,205.7],"anchor":[2152.1,703.3],"title":"CG Demo Reel","s":1.3,"sCard":1.42},"headset":{"rect":[2316.5,490,366.2,205.7],"anchor":[2396.8,751.9],"title":"비상구","s":1.72,"sCard":1.84}},"note":"s=깊이 계수(뒤 벽 1.0, 클수록 카메라 쪽). 화면 이동량(px)=k*화면폭*(s-sp)*커서(-1..1), 세로는 ky배. 방은 room_depth로 화소마다, 카드는 order 순서(뒤→앞)로 그리며 depth가 있는 카드는 그 지도(dRange로 풀어 읽음)로 화소마다, 없으면 상수 s로 통째 이동. 별자리는 constellation_depth로 이동. thumbCards의 s=물건(끝점) 깊이, sCard=작품 카드 깊이. contacts=바닥에 닿는 점(검산용).","textureSize":[3840,2160],"registration":"Fixed 2720 x 1530 design space. 3840 x 2160 static and room plates."};
 const films={dish:1,bag:2,monitor:0,headset:3},thumbs={dish:'02E',bag:'03B',monitor:'01F',headset:'04F'};
 // [작품 카드 깊이, 물건(끝점) 깊이] — v3.1부터 layers_v3.json의 thumbCards(sCard, s)에서 읽음. 없으면 예전 값.
 const depthsOld={dish:[1.86,1.74],bag:[1.42,1.30],monitor:[1.79,1.67],headset:[1.79,1.67]};
 const depthOf=k=>{const c=manifest.thumbCards[k];return c&&c.s!=null?[c.sCard!=null?c.sCard:c.s+.12,c.s]:depthsOld[k]};
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), local=location.protocol==='file:';
 const touch=matchMedia('(any-pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let manifest,ref,sw,sh,api=null,unavailable=false;
 // Under file:// opaque origins block texture uploads. Use the very same
 // encoded files bundled as local data URLs. HTTP never loads this pack.
 let localTextures;
 function loadLocal(){
  if(!localTextures)localTextures=new Promise((ok,no)=>{
   const script=document.createElement('script');
   script.src='assets/local_depth.js';
   script.onload=()=>root.ROOM_LOCAL?ok(root.ROOM_LOCAL):no(Error('Missing texture pack'));
   script.onerror=()=>no(Error('Missing texture pack'));
   document.head.append(script);
  });
  return localTextures;
 }
 async function init(){
  manifest=offline;
  if(!local){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),2500);
   try{
    const reply=await fetch(dir+'layers_v3.json',{signal:ctl.signal});
    if(!reply.ok)throw Error('manifest');
    const data=await reply.json();
    if(data.nodes.length!==22||!Object.keys(films).every(k=>data.thumbCards[k]&&data.paths[k]?.nodes?.length))throw Error('manifest data');
    manifest=data;
   }catch{unavailable=true}finally{clearTimeout(timer)}
  }
  [sw,sh]=manifest.size;
  const paths={},works={};
  for(const key in films){
   paths[key]=manifest.paths[key].nodes;
   works[key]=manifest.thumbCards[key].title;
  }
  ref={size:manifest.size,paths,works,cards:manifest.thumbCards,nodes:manifest.nodes.map(n=>({...n,text:n.text||''}))};
 }
 function map(w,h){
  const pan=w/h<1.04;
  const fill=document.documentElement.classList.contains('room-embed'); // 홈의 마지막 장면: 넓은 창에서는 화면을 꽉 채운다
  const foot=pan?Math.min(196,h*.31):0;
  const scale=pan?(h-foot)/sh:fill&&w/h>sw/sh?w/sw:Math.min(w/sw,h/sh);
  const width=sw*scale,height=sh*scale,left=pan?0:(w-width)/2,top=pan?0:(h-height)/2,objects={};
  for(const [k,c] of Object.entries(ref.cards)){
   objects[k]={film:films[k],caption:ref.works[k],card:c.rect.map(x=>x*scale),dot:c.anchor.map(x=>x*scale)};
  }
  return {pan,width,height,scale,left,top,objects};
 }
 function mount(stage,open){
  const clip=stage.parentElement,scene=clip.parentElement;
  const portals=document.createElement('div');portals.id='portals';
  const spots=document.createElement('div');spots.id='spots';
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('aria-hidden','true');portals.append(svg);
  stage.append(spots,portals);
  const buttons={},nav=document.getElementById('jumpWorks'),tips=document.getElementById('nodeTip');
  let active=null,layout,drag=null,suppress=false;
  let epoch=0,pending=false,hover='',focus='',aim=[0,0],factor=1;
  const nodes=ref.nodes.map(data=>{
   const btn=document.createElement('button');btn.type='button';btn.className='spot';btn.dataset.id=data.id;
   const enabled=!!data.text.trim();btn.tabIndex=enabled?0:-1;
   if(enabled){btn.setAttribute('aria-label',data.text);btn.setAttribute('aria-describedby','nodeTip')}
   else btn.setAttribute('aria-hidden','true');
   spots.append(btn);return {data,btn};
  });
  function hide(){
   active?.btn.classList.remove('lit');active=null;tips.hidden=true;tips.textContent='';
  }
  function tooltip(){
   if(!active)return;
   const r=active.btn.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   tips.style.left=clamp(cx-tips.offsetWidth/2,12,innerWidth-tips.offsetWidth-12)+'px';
   tips.style.top=clamp(cy-tips.offsetHeight>24?cy-tips.offsetHeight-20:cy+20,8,innerHeight-tips.offsetHeight-8)+'px';
  }
  function show(n){
   hide();if(!n?.data.text.trim())return;
   active=n;n.btn.classList.add('lit');tips.textContent=n.data.text;tips.hidden=false;tooltip();
  }
  function jump(key){
   const [x,,width]=layout.objects[key].card;
   clip.scrollTo({left:x+width/2-clip.clientWidth/2,behavior:reduced.matches?'instant':'smooth'});
  }
  function ready(){return !scene.hidden&&!stage.hidden&&!clip.inert&&!document.hidden&&!document.querySelector('dialog[open]')}
  function light(){const k=ready()?(hover||focus||null):null;api?.hover(k);if(root.ROOM_OBJECTS&&portals.dataset.on!==(k||'')){portals.dataset.on=k||'';for(const [n,o] of Object.entries(buttons)){o.btn.classList.toggle('on',n===k);o.obj?.classList.toggle('on',n===k)}root.ROOM_ON?.(k)}}
  function reset(){hover=focus='';aim=[0,0];api?.reset();hide()}
  // 모드 선택의 금속 테두리와 같은 말씨로, 더 가늘고 조용하게. 오목한 모서리, 위 가운데 작은 마름모, 가리키면 빛이 한 바퀴 돈다.
  function rim(key){
   const s=document.createElementNS(ns,'svg');s.classList.add('rim');s.dataset.metal=key==='dish'||key==='bag'?'silver':'gold';s.setAttribute('aria-hidden','true');
   const stops=s.dataset.metal==='gold'?['#7a5530','#f6dcab','#94683a','#ffeccb','#6d4a29']:['#46586c','#d6e6f6','#647a93','#f0f8ff','#3b4b5e'];
   const grad=`<defs><linearGradient id="rim-${key}" x1="0" y1="0" x2="1" y2="1">${stops.map((c,i)=>`<stop offset="${i/4}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
   const draw=()=>{
    const w=portals.isConnected?s.parentNode.clientWidth:0,h=s.parentNode?.clientHeight||0;if(!w||!h)return;
    const k=clamp(w/200,.5,1.5),o=4*k,c=8*k,g=8.5*k,n=v=>v.toFixed(2),x0=-o,y0=-o,x1=w+o,y1=h+o,m=w/2;
    const path=`M${n(m)} ${n(y0-g*.62)}L${n(m+g)} ${n(y0)}H${n(x1-c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1)} ${n(y0+c)}V${n(y1-c)}A${n(c)} ${n(c)} 0 0 0 ${n(x1-c)} ${n(y1)}H${n(x0+c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0)} ${n(y1-c)}V${n(y0+c)}A${n(c)} ${n(c)} 0 0 0 ${n(x0+c)} ${n(y0)}H${n(m-g)}Z`;
    const d=2.7*k,gem=`M${n(m)} ${n(y0-d*.9)}l${n(d)} ${n(d)}l${n(-d)} ${n(d)}l${n(-d)} ${n(-d)}Z`;
    const pins=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>`<circle cx="${n(x+Math.sign(m-x)*c*.24)}" cy="${n(y+Math.sign(h/2-y)*c*.24)}" r="${n(1.35*k)}"/>`).join('');
    s.setAttribute('viewBox',`0 0 ${w} ${h}`);
    s.innerHTML=grad+`<path class="rim-bed" d="${path}" stroke-width="${n(3.8*k)}"/><path class="rim-metal" d="${path}" stroke="url(#rim-${key})" stroke-width="${n(1.55*k)}"/><path class="rim-run" d="${path}" pathLength="1" stroke-width="${n(1.9*k)}"/><g class="rim-pins" fill="url(#rim-${key})">${pins}<path d="${gem}"/></g>`;
   };
   new ResizeObserver(draw).observe(s);return s;
  }
  for(const [key,c] of Object.entries(ref.cards)){
   const line=document.createElementNS(ns,'line');line.dataset.card=key;
   svg.append(line);
   const idx=films[key],name=c.title;
   const btn=document.createElement('button');btn.type='button';btn.className='room-card';btn.dataset.object=key;
   btn.setAttribute('aria-label',name+' 영상관 열기');btn.setAttribute('aria-haspopup','dialog');
   const cap=document.createElement('span'),photo=document.createElement('span'),picture=new Image();
   cap.className='room-caption';cap.textContent=name;photo.className='room-still';
   picture.src='assets/'+thumbs[key]+'.webp';picture.alt='';picture.draggable=false;
   photo.append(picture);btn.append(cap,photo,rim(key));portals.append(btn);
   btn.onclick=()=>{reset();open(idx,name)};
   btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&ready()){hover=key;light()}});
   btn.addEventListener('pointerleave',()=>{if(hover===key)hover='';light()});
   btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible')){focus=key;hover='';light()}});
   btn.addEventListener('blur',()=>{if(focus===key)focus='';light()});
   // 물건 자체를 가리키거나 눌러도 같은 작품이 켜진다(room.html에서만 자리표를 준다)
   let obj=null;const spec=root.ROOM_OBJECTS?.[key];
   if(spec){
    obj=document.createElement('button');obj.type='button';obj.className='room-obj';obj.dataset.object=key;obj.tabIndex=-1;obj.setAttribute('aria-hidden','true');
    const im=new Image();im.src=spec.src;im.alt='';im.draggable=false;obj.append(im);obj.spec=spec;portals.insertBefore(obj,portals.firstChild);
    obj.onclick=()=>btn.click();
    obj.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&ready()){hover=key;light()}});
    obj.addEventListener('pointerleave',()=>{if(hover===key)hover='';light()});
   }
   const link=document.createElement('button');link.type='button';link.dataset.jump=key;
   link.textContent=['데모릴','반찬통','틈GO','놀이시간'][idx];
   link.setAttribute('aria-label',name+' 위치로 이동');link.onclick=()=>jump(key);
   nav.append(link);buttons[key]={btn,link,line,c,obj,depth:depthOf(key)};
  }
  // All displacement vectors are linear in (s - sp). Sample a unit displacement once
  // per draw to keep the points, both ends of each leader and the cards synchronized.
  let prevDx,prevDy;
  function paint(){
   if(!layout||stage.hidden||scene.hidden)return;
   const [dx,dy]=api?api.delta(0,0,manifest.sp+1):[0,0];
   if(dx===prevDx&&dy===prevDy)return;
   prevDx=dx;prevDy=dy;
   for(const n of nodes){
    const ds=n.data.s-manifest.sp;
    n.btn.style.translate=(dx*ds)+'px '+(dy*ds)+'px';
   }
   for(const o of Object.values(buttons)){
    const [sc,so]=o.depth,dc=sc-manifest.sp,dp=so-manifest.sp;
    const [x,y,w,h,ax,ay]=o.base;
    o.btn.style.transform='translate3d('+(x+dx*dc)+'px,'+(y+dy*dc)+'px,0)';
    if(o.obj)o.obj.style.transform='translate3d('+(o.box[0]+dx*dp)+'px,'+(o.box[1]+dy*dp)+'px,0)';
    o.line.setAttribute('x1',x+w/2+dx*dc);o.line.setAttribute('y1',y+h+dy*dc);
    o.line.setAttribute('x2',ax+dx*dp);o.line.setAttribute('y2',ay+dy*dp);
   }
   tooltip();
  }
  function geometry(){
   prevDx=prevDy=undefined;
   if(!layout)return;
   const {width,height,scale}=layout;
   factor=api||pending?manifest.overscan:1;
   const sx=x=>((x/sw-.5)*factor+.5)*width,sy=y=>((y/sh-.5)*factor+.5)*height;
   svg.setAttribute('viewBox','0 0 '+width+' '+height);
   for(const {data,btn} of nodes){
    btn.style.left=sx(data.x)+'px';btn.style.top=sy(data.y)+'px';
   }
   // Reserve the right gutter at the maximum cursor excursion. The two cards
   // move as a pair, with their lower anchors still registered to the artwork.
   const [hx,,hw]=buttons.headset.c.rect;
   const reach=width*factor*manifest.k*(buttons.headset.depth[0]-manifest.sp);
   const inset=api||pending?Math.max(0,12.1+sx(hx+hw)+reach-width):0;
   for(const [name,o] of Object.entries(buttons)){
    const [x,y,w,h]=o.c.rect,[ax,ay]=o.c.anchor;
    const adjust=name==='headset'||name==='monitor'?inset:0;
    o.base=[sx(x)-adjust,sy(y),w*scale*factor,h*scale*factor,sx(ax),sy(ay)];
    Object.assign(o.btn.style,{left:'0px',top:'0px',width:o.base[2]+'px',height:o.base[3]+'px'});
    if(o.obj){const [X,Y,A,B]=o.obj.spec.rect;o.box=[sx(X),sy(Y)];Object.assign(o.obj.style,{width:A*scale*factor+'px',height:B*scale*factor+'px'})}
   }
   stage.dataset.depth=api?'webgl':pending?'loading':'still';
   paint();
  }
  function eligible(){return !unavailable&&root.RoomDepth&&!layout.pan&&!touch.matches&&!navigator.maxTouchPoints}
  function still(){
   ++epoch;pending=false;
   const old=api;api=null;
   if(old){old.onpaint=null;old.destroy()}
   geometry();
  }
  async function reconcile(){
   if(!eligible()){still();return}
   if(api||pending){geometry();return}
   const id=++epoch;pending=true;geometry();
   const lost=()=>{if(id===epoch){unavailable=true;still()}};
   try{
    const pack=local?await loadLocal():null;
    if(id!==epoch)return;
    const renderer=await RoomDepth.create(stage,manifest,f=>pack?pack[f]:dir+f,{onlost:lost,valid:()=>id===epoch});
    if(id!==epoch){renderer?.destroy();return}
    api=renderer;pending=false;
    api.onpaint=paint;geometry();api.aim(...aim);light();
   }catch{lost()}
  }
  function position(){
   if(!layout?.pan)return;
   const x=clip.scrollLeft,w=clip.clientWidth;
   scene.style.setProperty('--fraction',clamp(x/Math.max(1,clip.scrollWidth-w),0,1));
   for(const [k,{link,btn}] of Object.entries(buttons)){
    const [left,,cw]=layout.objects[k].card;
    // Keep the title on the portion of the photo still visible while panning.
    const shown=Math.max(0,Math.min(x+w,left+cw)-Math.max(x,left));
    const size=clamp(13*layout.width/1456,11,22);
    const min={dish:7.4,bag:3.3,monitor:7.6,headset:7.9}[k]*size;
    btn.style.setProperty('--cap-inset',Math.max(0,x+12-left)+'px');
    btn.style.setProperty('--cap-fade',clamp((shown-min-13)/18,0,1));
    btn.style.setProperty('--photo-fade',.36+.64*clamp((shown/cw-.32)/.56,0,1));
    link.classList.toggle('inside',left>=x-1&&left+cw<=x+w+1);
   }
  }
  function resize(){
   const w=clip.clientWidth,h=clip.clientHeight;if(!w||!h)return;
   hide();
   const frac=layout?.pan?(clip.scrollLeft+layout.viewport/2)/layout.width:null;
   const g=map(w,h);layout=g;layout.viewport=w;
   Object.assign(stage.style,{left:g.left+'px',top:g.top+'px',width:g.width+'px',height:g.height+'px'});
   stage.style.setProperty('--soft',Math.max(0,Math.min(38,g.top,g.height*.064))+'px');
   stage.style.setProperty('--lateral',Math.min(26,g.left,g.width*.023)+'px');
   stage.style.setProperty('--factor',manifest.overscan);
   stage.style.setProperty('--label',clamp(13*g.width/1456,11,22)+'px');
   stage.dataset.small=g.width<(g.pan?560:805)?'yes':'no';
   scene.dataset.pan=g.pan?'yes':'no';
   if(g.pan){
    // Keep a whole film in view on entry. Include the root when there is room.
    const [x,,cw]=g.objects.bag.card,rootX=ref.nodes.find(n=>n.id===ref.paths.bag[0]).x*g.scale;
    const framing=rootX-x+32<=w?(x+rootX)/2:x+cw/2;
    clip.scrollLeft=(frac===null?framing:frac*g.width)-w/2;
   }else clip.scrollLeft=0;
   scene.style.setProperty('--seen',Math.min(100,w/g.width*100)+'%');
   position();reconcile();
  }
  scene.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||!ready()||!eligible())return;
   aim=[1-2*e.clientX/innerWidth,1-2*e.clientY/innerHeight];api?.aim(...aim);
  },{passive:true});
  scene.addEventListener('pointerleave',()=>{hover='';aim=[0,0];api?.aim(0,0);light()});
  clip.addEventListener('scroll',()=>{hide();position()},{passive:true});
  clip.addEventListener('pointerdown',e=>{
   hide();suppress=false;
   if(e.pointerType==='mouse'&&e.button===0&&layout?.pan)drag={x:e.clientX,scroll:clip.scrollLeft,id:e.pointerId};
  });
  clip.addEventListener('pointermove',e=>{
   if(drag&&e.pointerId===drag.id){
    if(!suppress&&Math.abs(e.clientX-drag.x)>5){suppress=true;clip.setPointerCapture(e.pointerId);clip.classList.add('moving')}
    if(suppress)clip.scrollLeft=drag.scroll+drag.x-e.clientX;
   }
  });
  const finish=()=>{drag=null;clip.classList.remove('moving')};
  clip.addEventListener('pointerup',finish);clip.addEventListener('pointercancel',finish);
  clip.addEventListener('click',e=>{
   if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false;return}
   if(e.target.closest('.spot'))show(nodes.find(n=>n.btn===e.target));
  },true);
  spots.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')show(nodes.find(n=>n.btn===e.target))});
  spots.addEventListener('pointerout',hide);
  spots.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))show(nodes.find(n=>n.btn===e.target))});
  spots.addEventListener('focusout',hide);
  document.addEventListener('pointerdown',e=>{if(!clip.contains(e.target))hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){hide();e.stopImmediatePropagation()}},true);
  touch.addEventListener('change',()=>{reset();resize()});
  reduced.addEventListener('change',()=>{resize();light()});
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  new MutationObserver(()=>{if(scene.hidden)reset();else resize()}).observe(scene,{attributes:true,attributeFilter:['hidden']});
  new ResizeObserver(resize).observe(clip);resize();return resize;
 }
 root.RoomEnd={init,map,mount,get ref(){return ref},get api(){return api},get manifest(){return manifest}};
})(window);

