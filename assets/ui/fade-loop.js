/* 배경음: 시작할 때 서서히 들리고, 끝나기 2초 전부터 서서히 사라진 뒤 처음부터 다시 서서히 들린다.
   밖에서는 지금까지처럼 volume · loop · play · pause를 그대로 쓰면 된다 */
window.fadeLoop=(a,{up:U=1.8,down:D=2}={})=>{
 if(!a||a.__fade)return a;a.__fade=1;
 const P=HTMLMediaElement.prototype,vol=Object.getOwnPropertyDescriptor(P,'volume'),lp=Object.getOwnPropertyDescriptor(P,'loop');let want=vol.get.call(a),env=0,t0=0,tm=0;
 const put=()=>vol.set.call(a,Math.max(0,Math.min(1,want*env)));lp.set.call(a,false);a.removeAttribute('loop');
 try{Object.defineProperty(a,'loop',{get:()=>true,set(){},configurable:true});Object.defineProperty(a,'volume',{get:()=>want,set(v){want=+v;put()},configurable:true})}catch{return a}
 const tick=()=>{let k=Math.min(1,(performance.now()-t0)/(U*1000)),z=1;const d=a.duration;k=k*k*(3-2*k);if(isFinite(d)&&d>D*4)z=Math.max(0,Math.min(1,(d-a.currentTime-.08)/D));env=k*Math.sin(z*Math.PI/2);put()};
 const go=()=>{t0=performance.now();env=0;put();clearInterval(tm);tm=setInterval(tick,40)};
 a.addEventListener('play',go);a.addEventListener('pause',()=>clearInterval(tm));a.addEventListener('ended',()=>{a.currentTime=0;a.play().catch(()=>{})});if(!a.paused)go();return a
};
