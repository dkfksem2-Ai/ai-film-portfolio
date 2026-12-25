// Only read the existing TEAM data. Media is loaded on demand.
const $=id=>document.getElementById(id), D=window.TEAM;
const coarse=matchMedia('(pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const panel=$('panel'),body=$('body');
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const para=t=>t?'<p>'+esc(t)+'</p>':'', title=t=>'<h3>'+esc(t)+'</h3>';
const grid=a=>'<div class="grid">'+a.join('')+'</div>';
const list=a=>'<ul>'+a.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>';
const section=(label,content)=>'<section>'+title(label)+content+'</section>';
const fig=m=>m?'<figure><img loading="lazy" src="'+esc(m.img)+'.webp" alt="'+esc(m.caption||m.label||'')+'"><figcaption>'+esc(m.caption||m.label)+'</figcaption></figure>':'';
const clip=m=>'<video controls playsinline preload="none" poster="'+esc(m.poster)+'.webp" src="'+esc(m.mp4)+'"></video>';
const pairs=arr=>list(arr.map(row=>row.join(' · ')));
const intro=()=>title(D.title.join(' ')+' '+D.subtitle)+para(D.label)+para(D.logline)+para(D.notice)+
  para('본 페이지의 영상과 이미지는 생성형 AI를 활용해 제작된 가상의 콘텐츠입니다. 등장 인물 및 장면은 실제가 아닙니다.')+
  fig(D.overviewBg)+pairs(D.overview.facts)+pairs(D.overview.synopsis)+para(D.overview.intent.line)+list(D.overview.intent.goals)+
// Keep the original controls as reference text in the project information.
  grid(D.cams.map(c=>section(c.name,fig(c.dark)+fig(c.lit))))+
  section('기존 감시 카메라 화면 조작법',para(D.hint.join(' / '))+para(D.hintTouch.join(' / ')));
function film(){
 return clip({mp4:D.video.mp4,poster:D.video.poster.replace('.webp','')})+'<div class="chapters">'+
 D.video.chapters.map(([t,l])=>'<button data-seek="'+t+'">'+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+' '+esc(l)+'</button>').join('')+'</div>'+
 para(D.overview.intent.goals[0])+pairs(D.overview.facts)+fig(D.filmBg);
}
function lift(){
 const m=D.lift;
 return title(m.no+' · '+m.title)+para(m.time)+clip(m)+para(m.text)+para(m.note)+title(m.pov.title)+para(coarse.matches?m.pov.textTouch:m.pov.text)+
 '<canvas id="reality"></canvas>'+para(m.pov.label)+fig(D.divider);
}
function processPage(s){
 let info=para(s.label)+title(s.title)+para(coarse.matches&&s.textTouch?s.textTouch:s.text);
 if(s.kind==='strip')return info+grid(s.items.map(fig));
 if(s.kind==='exp')return info+'<canvas id="reality"></canvas><button id="swap">가상 ↔ 현실</button>'+para((coarse.matches?s.hintTouch:s.hint).join('   /   '))+
 s.maps.map(m=>title(m.name)+pairs(m.pairs)+grid([fig(m.game),fig(m.real)])).join('');
 if(s.kind==='plan')return info+fig(s.main)+grid(s.side.map(fig))+fig(s.bg);
 return info+fig(s.main)+'<video controls playsinline muted preload="none" poster="'+s.holoClip.still+'.webp" src="'+s.holoClip.webm+'"></video>'+grid(s.side.map(fig));
}
function sets(){
 const m=D.sets;
 return title(m.title)+para(m.label)+para(m.text)+m.pairs.map(p=>grid([fig(p.game),fig(p.real)])).join('')+para(m.source)+fig(m.bg)+fig(D.processBg);
}
function mine(){
 return para(D.mineIntro.span)+para(D.mineIntro.text)+fig(D.mineIntro.bg)+D.mine.map(m=>section(m.title,para(m.tag)+clip(m)+para(m.label)+list(m.points)+grid([fig({img:m.end}),fig(m.bg)]))).join('');
}
function cast(){
 const v=D.cast.villain;
 return para(D.cast.text)+D.cast.people.map(p=>section(p.name,para(p.tag+' · '+p.meta.join(' · '))+grid([fig(p.face),fig(p.body)])+para(p.persona)+para(p.story)+para(p.quote)+fig(p.bg))).join('')+
 section(v.name,para(v.tag+' · '+v.meta.join(' · '))+grid([fig(v.sheet),fig(v.head),fig(v.glove)])+para(v.concept)+para(v.story)+para(v.credit)+fig(v.bg))+
 section(D.cast.boards.title,para(D.cast.boards.text)+grid(D.cast.boards.items.map(fig)));
}
function why(){
 return title(D.why.title)+para(D.why.lead)+D.why.items.map(m=>section(m.no+' · '+m.title,para(m.text)+grid(m.imgs.map(fig)))).join('')+fig(D.why.bg);
}
function credits(){
 return grid(D.credits.map(c=>section(c.name,para(c.position)+list(c.roles))))+fig(D.creditsBg)+para(D.notice);
}
const pages={
 info:[['작품 정보',intro]],
 L:[['본편',film]],
 R:[...D.process.map(s=>[s.title,()=>processPage(s)]),[D.sets.label,sets]],
 E:[['Role Position',mine],[D.cast.title,cast],['왜 Quest 3·3S',why],['팀원',credits],['반전',lift]]
};
let effect;
function attachReality(pov){
 const cv=$('reality'),m=pov?{game:D.lift.pov.virtual,real:D.lift.pov}:D.process.find(s=>s.kind==='exp').maps[0];
 let real=false;
 const init=()=>{
   if(location.protocol==='file:'||!window.HorrorScene)return;
   effect=HorrorScene(cv,{host:cv,pov,holo:true,cams:[{dark:m.game.img+'.webp',lit:m.real.img+'.webp',darkDepth:m.game.depth,litDepth:m.real.depth}],enabled:()=>cv.isConnected&&panel.open,lensEnabled:()=>false,lightOn:()=>!pov});
 };
 const toggle=()=>{
   real=!real;
   if(effect)effect.setReal(real,.5,.5);
   else cv.style.background='center / cover url("'+(real?m.real:m.game).img+'.webp")';
 };
 cv.style.background='center / cover url("'+m.game.img+'.webp")';
 init();
 if(pov){const chosen=effect;Promise.resolve(effect?.ready).then(()=>{if(cv.isConnected&&chosen===effect)toggle()})}
 else {cv.onclick=toggle;$('swap').onclick=toggle}
}
function clearPage(){
 body.querySelectorAll('video').forEach(v=>v.pause());
 effect?.stop();effect=null;body.replaceChildren();
}
function showPage(key,n){
 clearPage();
 Array.from($('tabs').children).forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
 body.innerHTML=pages[key][n][1]();body.scrollTop=0;
 if(key==='E'){
   $('heading').textContent='현실 · '+pages[key][n][0];
   $('tabs').children[n]?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 if($('reality'))attachReality(key==='E'&&n===4);
 body.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>{const v=body.querySelector('video');v.currentTime=+b.dataset.seek;v.play().catch(()=>{})});
}
function showPanel(key,n=0){
 $('heading').textContent=({info:'작품 정보',L:'볼풀장',R:'제작 과정',E:'엔딩'})[key];
 $('tabs').replaceChildren();
 if(pages[key].length>1)pages[key].forEach(([name],i)=>{
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>showPage(key,i);$('tabs').append(b);
 });
 panel.showModal();showPage(key,n);
}
$('close').onclick=()=>panel.close();
panel.onclose=()=>{if(!panel.open) clearPage()};
panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()};
$('subtitle').textContent=D.subtitle;
