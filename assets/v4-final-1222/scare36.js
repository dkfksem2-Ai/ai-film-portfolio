/* 비상구 — 3D 귀신(선생님·남자아이·여자아이), 철문 컷신, 해바라기 빌런 */
(()=>{"use strict";
const W4=window.W4;if(!W4)return;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const EASE57=matchMedia("(pointer: coarse)").matches?.07:0;
const h1=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const play=(n,o)=>window.SoundView?.play(n,o),hurt=(k,ms,o)=>window.HudView?.hurt(k,ms,o||{});
const base=document.currentScript?.src.replace(/[^/]*$/,"")||"assets/v4-final-1222/",body=document.body;
const script=n=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=base+n;s.onload=ok;s.onerror=()=>no(Error(n));document.head.append(s)});

// 부풀린 모델(위치 · 두 면 텍스처 · 뼈 15개)을 three의 SkinnedMesh로 세운다
function actor36(T,d,mat){
 const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},g=new T.BufferGeometry();
 const p=new Int16Array(bin(d.pos)),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/d.sc;
 g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin(d.nrm)),3,true));
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(bin(d.uv)),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(bin(d.si)),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(bin(d.sw)),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin(d.idx)),1));
 const bones={},list=d.names.map((n,i)=>{const b=new T.Bone();b.name=n;bones[n]=b;const q=d.joints[i],o=d.parent[i]<0?[0,0,0]:d.joints[d.parent[i]];b.position.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]);b.userData.rest=b.position.clone();return b});
 d.parent.forEach((q,i)=>{if(q>=0)list[q].add(list[i])});
 const mesh=new T.SkinnedMesh(g,mat);mesh.add(list[0]);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(list));mesh.frustumCulled=false;mesh.normalizeSkinWeights();
 const root=new T.Group();root.add(mesh);return{root,mesh,bones,list,h:d.h}
}


/* ── 자세: 팔다리 마디가 향하는 방향을 몸 기준으로 적는다 ── */
const SEG={lua:"lla",lla:"lh",rua:"rla",rla:"rh",lul:"lll",lll:"lf",rul:"rll",rll:"rf"};
const REST={y:0,z:0,pel:[0,0,0],chest:[0,0,0],head:[0,0,0],lua:[-.42,-1,.05],lla:[-.2,-1,.2],rua:[.42,-1,.05],rla:[.2,-1,.2],lul:[-.06,-1,0],lll:[-.03,-1,0],rul:[.06,-1,0],rll:[.03,-1,0],yl:0,sh:[0,0],ikl:[-.05,.07,.14,0],ikr:[.05,.07,.14,0],ell:[-.7,-.8,.3],elr:[.7,-.8,.3],ft:1,fl:[0,0,0],fr:[0,0,0]};
const pose=o=>({...REST,...o});
const g4=a=>[-a[0],a[1],a[2],a[3]];
const mirror=p=>{const f=a=>[-a[0],a[1],a[2]],e=a=>[a[0],-a[1],-a[2]];return{y:p.y,z:p.z,pel:e(p.pel),chest:e(p.chest),head:e(p.head),lua:f(p.rua),lla:f(p.rla),rua:f(p.lua),rla:f(p.lla),lul:f(p.rul),lll:f(p.rll),rul:f(p.lul),rll:f(p.lll),yl:p.yl,ft:p.ft,fl:e(p.fr),fr:e(p.fl),sh:[p.sh[1],p.sh[0]],ikl:g4(p.ikr),ikr:g4(p.ikl),ell:f(p.elr),elr:f(p.ell)}};
function blend(a,b,t){t=clamp(t);const o={};for(const k in a)o[k]=typeof a[k]==="number"?mix(a[k],b[k],t):a[k].map((v,i)=>mix(v,b[k][i],t));return o}
function rig(T,a){
 const rest={};for(const k in SEG)rest[k]=a.bones[SEG[k]].userData.rest.clone().normalize();
 const d=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),t=new T.Vector3(),n=new T.Vector3(),w=new T.Vector3(),up=a.h/1.7,U=SEG;
 const LL=a.bones.lll.userData.rest.length()+a.bones.lf.userData.rest.length();
 a.pose=p=>{
  const B=a.bones;B.pelvis.position.copy(B.pelvis.userData.rest);B.pelvis.position.y+=p.y+p.yl*LL;B.pelvis.position.z+=p.z;
  B.pelvis.quaternion.setFromEuler(e.set(p.pel[0],p.pel[1],p.pel[2],"YXZ"));B.chest.quaternion.setFromEuler(e.set(p.chest[0],p.chest[1],p.chest[2],"YXZ"));B.head.quaternion.setFromEuler(e.set(p.head[0],p.head[1],p.head[2],"YXZ"));
  for(const [u,l] of [["lua","lla"],["rua","rla"],["lul","lll"],["rul","rll"]]){
   d.fromArray(p[u]).normalize();B[u].quaternion.setFromUnitVectors(rest[u],d);
   d.fromArray(p[l]).normalize().applyQuaternion(q.copy(B[u].quaternion).invert());B[l].quaternion.setFromUnitVectors(rest[l],d);
  }
  // 손이 닿을 자리(머리 기준 미터)를 주면 팔꿈치를 굽혀 그 자리로 보낸다
  for(const [i,k,u,l,h,el] of [[0,"ikl","lua","lla","lh","ell"],[1,"ikr","rua","rla","rh","elr"]]){
   const sh=B[u].position.copy(B[u].userData.rest);sh.y+=p.sh[i]*up;const K=p[k],g=K[3];if(g<.003)continue;
   t.set(K[0],K[1],K[2]).multiplyScalar(up).applyQuaternion(B.head.quaternion).add(B.head.position).sub(sh);
   const L1=B[l].userData.rest.length(),L2=B[h].userData.rest.length()+.075*up,D=clamp(t.length(),Math.abs(L1-L2)+.01,(L1+L2)*.995);t.normalize();
   const c=clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1);n.fromArray(p[el]);n.addScaledVector(t,-n.dot(t)).normalize();
   w.copy(t).multiplyScalar(c).addScaledVector(n,Math.sqrt(1-c*c));                     // 위팔
   d.fromArray(p[u]).normalize().lerp(w,g).normalize();B[u].quaternion.setFromUnitVectors(rest[u],d);
   n.copy(t).multiplyScalar(D).addScaledVector(w,-L1).normalize();                         // 아래팔
   d.fromArray(p[l]).normalize().lerp(n,g).normalize().applyQuaternion(q.copy(B[u].quaternion).invert());B[l].quaternion.setFromUnitVectors(rest[l],d);
  }
  // 발바닥은 땅과 나란히
  for(const [f,l,u] of [["lf","lll","lul"],["rf","rll","rul"]]){q.copy(B.pelvis.quaternion).multiply(B[u].quaternion).multiply(B[l].quaternion);B[f].quaternion.copy(q.invert());if(p.ft<1){const a=p[f==="lf"?"fl":"fr"];q.setFromEuler(e.set(a[0],a[1],a[2],"YXZ"));B[f].quaternion.slerp(q,1-p.ft)}}
  if(a.ground){let low=9;for(const [f,l,u] of [["lf","lll","lul"],["rf","rll","rul"]]){d.copy(B[f].userData.rest).applyQuaternion(B[l].quaternion).add(B[l].userData.rest).applyQuaternion(B[u].quaternion).add(B[u].userData.rest).applyQuaternion(B.pelvis.quaternion);low=Math.min(low,d.y+B.pelvis.position.y)}const foot=B.pelvis.userData.rest.y+B.lul.userData.rest.y+B.lll.userData.rest.y+B.lf.userData.rest.y;const need=mix(foot*.40,foot,p.ft);if(low<need)B.pelvis.position.y+=need-low}
 };
 a.leg=(rest.lul&&a.bones.lul.userData.rest)&&(a.bones.lll.userData.rest.length()+a.bones.lf.userData.rest.length());
 return a
}
/* 걷기: ph가 걸음 위상, A가 벌림, K가 무릎 */
function stride(p,ph,A,K,leg,arm=.5){
 const o={...p},L=(s,k)=>{const a=A*Math.sin(ph+k),b=a-K*Math.max(0,Math.cos(ph+k));return[[s*.06,-Math.cos(a),Math.sin(a)],[s*.03,-Math.cos(b),Math.sin(b)]]};
 const l=L(-1,0),r=L(1,Math.PI);o.lul=l[0];o.lll=l[1];o.rul=r[0];o.rll=r[1];
 o.y=p.y-leg*.5*(1-Math.cos(A))*(.55+.45*Math.cos(2*ph));
 o.pel=[p.pel[0],p.pel[1]+.10*Math.sin(ph)*A*2,p.pel[2]+.05*Math.sin(ph)];
 if(arm){const s=Math.sin(ph)*A*arm;o.lua=[p.lua[0],p.lua[1],p.lua[2]-s];o.rua=[p.rua[0],p.rua[1],p.rua[2]+s];o.lla=[p.lla[0],p.lla[1],p.lla[2]-s];o.rla=[p.rla[0],p.rla[1],p.rla[2]+s]}
 return o
}
/* 빛에 놀란 몸: 사람의 놀람 반사 순서를 따른다(Landis · Hunt 1939, Graziano). 0.1초 안에 눈을 감고 고개가 앞으로 · 어깨가 올라가고 · 팔꿈치와 무릎이 굽는다.
   그다음에야 저마다 다른 방어가 나온다: 빛이 오는 쪽 손으로 막기 · 두 손으로 얼굴 가리기 · 머리를 감싸고 웅크리기 · 등을 돌리기 · 뒤로 기기 */
const FLINCH=pose({yl:-.05,pel:[.08,0,0],chest:[.30,0,0],head:[.44,0,0],sh:[.055,.055],lua:[-.62,-.55,.62],lla:[.50,.42,.76],rua:[.62,-.55,.62],rla:[-.50,.42,.76],lul:[-.08,-1,.34],lll:[-.04,-1,-.34],rul:[.08,-1,.34],rll:[.04,-1,-.34]});
const BLOCK=pose({yl:-.03,pel:[-.04,.12,0],chest:[-.10,.18,.06],head:[.30,.46,.24],sh:[.02,.07],ikr:[-.19,.21,.27,1],elr:[.42,-1,.0],rua:[.4,.1,1],rla:[-.3,.8,.5],lua:[-.30,-.80,-.62],lla:[.62,-.45,-.62],lul:[-.10,-1,.10],lll:[-.05,-1,-.16],rul:[.10,-1,-.20],rll:[.05,-1,-.05]});
const ARCH=pose({yl:-.02,pel:[-.30,0,0],chest:[-.72,0,.10],head:[-.70,.2,.2],sh:[.05,.05],lua:[-1,.25,-.30],lla:[-.85,-.35,-.25],rua:[1,.05,-.35],rla:[.80,-.55,.10],lul:[-.14,-1,.30],lll:[-.06,-1,-.35],rul:[.14,-1,.22],rll:[.06,-1,-.38]});
const COVER=pose({yl:-.04,pel:[.10,0,0],chest:[.36,0,0],head:[.46,0,0],sh:[.05,.05],ikl:[-.045,.055,.150,1],ikr:[.045,.075,.150,1],ell:[-.55,-1,.15],elr:[.55,-1,.15],lul:[-.05,-1,.24],lll:[-.02,-1,-.28],rul:[.05,-1,.24],rll:[.02,-1,-.28]});
const CROSS=pose({pel:[.06,0,0],chest:[.26,.10,0],head:[.52,-.25,.10],sh:[.06,.06],ikl:[.12,.17,.19,1],ikr:[-.12,.12,.24,1],ell:[-.8,-.55,.45],elr:[.8,-.55,.45]});
const HUG=pose({yl:-.79,z:-.02,pel:[.62,0,0],chest:[.62,0,0],head:[.52,0,0],sh:[.06,.06],ikl:[-.07,.22,-.03,1],ikr:[.07,.20,-.05,1],ell:[-1,.10,.75],elr:[1,.10,.75],lul:[-.30,.34,1],lll:[-.05,-.62,-.80],rul:[.30,.34,1],rll:[.05,-.62,-.80]});
const CRAWL=pose({yl:-.66,pel:[1.30,0,0],chest:[.02,0,0],head:[-1.02,0,.0],lua:[-.90,.06,.42],lla:[.34,-.04,1],rua:[.90,.06,.42],rla:[-.34,-.04,1],lul:[-.42,-.02,1],lll:[-.10,-1,.10],rul:[.42,-.02,1],rll:[.10,-1,.10]});
const REAR=pose({yl:-.70,pel:[.62,0,0],chest:[-.10,.42,.10],head:[.10,.50,.25],sh:[.05,.08],ikr:[-.01,.08,.19,1],elr:[1,.35,.3],lua:[-.95,-.42,.40],lla:[-.10,-1,.12],lul:[-.42,.55,1],lll:[-.10,-.72,-.72],rul:[.42,.55,1],rll:[.10,-.72,-.72]});
const KNEEL=pose({yl:-.50,pel:[.16,0,0],chest:[.42,0,0],head:[.62,0,.18],lua:[-.30,-1,.22],lla:[-.06,-1,.18],rua:[.30,-1,.22],rla:[.06,-1,.18],lul:[-.22,-1,.30],lll:[-.06,-.10,-1],rul:[.22,-1,.30],rll:[.06,-.10,-1]});
const EYES=pose({pel:[-.04,0,0],chest:[-.10,.04,.03],head:[.24,.22,.14],sh:[.06,.07],lua:[-.66,-.52,.50],lla:[-.10,1,.16],rua:[.60,-.42,.58],rla:[.06,1,.10]});
const JOLT=pose({yl:-.05,pel:[.06,0,0],chest:[.24,0,0],head:[.40,.06,.05],sh:[.06,.06],lua:[-.66,-.60,.52],lla:[-.12,.72,.62],rua:[.66,-.58,.54],rla:[.12,.76,.60],lul:[-.08,-1,.34],lll:[-.04,-1,-.34],rul:[.08,-1,.34],rll:[.04,-1,-.34]});
/* 네 발로 기기: 손과 무릎이 엇갈려 나간다 */
function crawl(p,ph,A=.62){const o={...p},s=Math.sin(ph),c=Math.cos(ph),L=(k,v)=>[p[k][0],p[k][1]+v,p[k][2]],u=v=>Math.max(0,v)*.30;
 o.lua=L("lua",A*s);o.rua=L("rua",-A*s);o.lla=[p.lla[0],p.lla[1]+A*.7*s,p.lla[2]-u(c)*2];o.rla=[p.rla[0],p.rla[1]-A*.7*s,p.rla[2]-u(-c)*2];
 o.lul=L("lul",-A*.8*s);o.rul=L("rul",A*.8*s);o.pel=[p.pel[0]+.03*c,p.pel[1]+.10*s,p.pel[2]+.10*c];o.chest=[p.chest[0],p.chest[1]-.16*s,p.chest[2]-.10*c];o.yl=p.yl+.018*Math.cos(2*ph);return o}
const SHIELD=pose({pel:[-.10,.18,0],chest:[-.24,.42,.05],head:[.30,.55,.16],rua:[.30,.34,.95],rla:[-.86,.42,.34],lua:[-.45,.02,.95],lla:[.24,.86,.45]});
const REACH=pose({chest:[.16,0,0],head:[-.08,0,0],lua:[-.18,-.18,1],lla:[-.02,.05,1],rua:[.20,-.42,1],rla:[.02,-.12,1]});
const STILL=pose({chest:[.10,0,0],head:[.22,0,.10],lua:[-.26,-1,.04],lla:[-.1,-1,.12],rua:[.26,-1,.04],rla:[.1,-1,.12]});
const LUNGE=pose({pel:[.20,0,0],chest:[.34,0,0],head:[-.34,0,0],lua:[-.42,.25,1],lla:[.24,.30,1],rua:[.42,.25,1],rla:[-.24,.30,1]});
const SIT=pose({ft:0,fl:[.10,-.34,0],fr:[.16,.38,0],y:-.90,z:-.05,pel:[-.05,0,0],chest:[.20,0,0],head:[.30,0,.06],lul:[-.42,-.04,1],lll:[-.34,-.16,1],rul:[.42,-.04,1],rll:[.34,-.16,1],lua:[-.60,-1,.40],lla:[-.12,-.75,.75],rua:[.60,-1,.40],rla:[.12,-.75,.75]});
const CROUCH=pose({y:-.58,z:-.10,pel:[.55,0,0],chest:[.55,0,0],head:[-.75,0,0],lul:[-.40,-.35,.95],lll:[-.10,-.9,-.42],rul:[.40,-.35,.95],rll:[.10,-.9,-.42],lua:[-.50,-.95,.35],lla:[-.10,-1,.10],rua:[.50,-.95,.35],rla:[.10,-1,.10]});
const TOWER=pose({chest:[.10,0,0],head:[.26,0,0],lua:[-.62,-1,.12],lla:[-.22,-1,.30],rua:[.62,-1,.12],rla:[.22,-1,.30]});
const ROAR=pose({pel:[.06,0,0],chest:[-.22,0,0],head:[-.16,0,0],lua:[-1,-.20,.35],lla:[-.55,.30,.75],rua:[1,-.20,.35],rla:[.55,.30,.75]});
const UPARM=pose({pel:[.04,0,0],chest:[-.10,0,0],head:[.10,0,0],lua:[-.50,.70,.60],lla:[-.02,1,.42],rua:[.50,.70,.60],rla:[.02,1,.42]});
const SLAM=pose({pel:[.10,0,0],chest:[.26,0,0],head:[-.16,0,0],lua:[-.34,.10,1],lla:[-.02,.06,1],rua:[.34,.10,1],rla:[.02,.06,1]});
const UPARM59=pose({yl:-.10,pel:[.14,.10,0],chest:[-.16,.22,.10],head:[.02,-.30,.16],sh:[.13,.06],lua:[-.62,.72,.34],lla:[.10,1,.34],rua:[.62,-.20,.72],rla:[-.10,.50,1],lul:[-.20,-1,.26],lll:[-.08,-1,-.30],rul:[.22,-1,-.16],rll:[.08,-1,-.32]});
const SLAM59=pose({yl:-.16,z:.05,pel:[.30,-.06,0],chest:[.44,-.16,-.08],head:[-.46,.18,-.14],sh:[.10,.10],lua:[-.34,-.02,1],lla:[-.02,.10,1],rua:[.60,-.10,.80],rla:[-.08,.62,.90],lul:[-.20,-1,.34],lll:[-.08,-1,-.40],rul:[.22,-1,-.10],rll:[.08,-1,-.34]});
const LEAN=pose({pel:[.05,0,0],chest:[.20,0,0],head:[.02,0,.34],lua:[-.52,.45,.72],lla:[-.02,.80,.55],rua:[.52,.45,.72],rla:[.02,.80,.55]});

W4.scare36=async function(H){
 const {T,world,camera,data,gateGroup}=H,{scene,renderer}=world,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 if(!W4.models36)await script("scare36-models.js?v=1228e");
 const M=W4.models36;W4.models36=null;const clock={value:0};
 async function texture(src){const im=new Image();im.src=src;await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;renderer.initTexture(t);return t}
 const NOISE=`float h36(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n36(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h36(i),h36(i+vec3(1,0,0)),f.x),mix(h36(i+vec3(0,1,0)),h36(i+vec3(1,1,0)),f.x),f.y),mix(mix(h36(i+vec3(0,0,1)),h36(i+vec3(1,0,1)),f.x),mix(h36(i+vec3(0,1,1)),h36(i+1.),f.x),f.y),f.z);}`;
 /* 몸 그림과 그림자가 똑같이 부서지도록 한 식을 같이 쓴다(12/27 "그림자 사라질때 뚝 사라지지 않고") */
 const HEAD36="varying vec3 p36;uniform float way36,dis36,tall36,time36;\n",CUT36=`if(dis36>.001){float n=n36(p36*vec3(9.,7.,9.))*.50+n36(p36*34.)*.32+.18*n36(p36*110.),hy=clamp(p36.y/tall36,0.,1.);hy=way36>1.5?abs(hy-.55)*1.8:mix(hy,1.-hy,min(way36,1.));float e=mix(n,hy,.52)-dis36*1.16+.08;if(e<0.)discard;edge36=1.-smoothstep(0.,.075,e);}`;
 function skin(map,o){
  const u={dis36:{value:0},slip36:{value:0},rim36:{value:new T.Color(o.rim)},amb36:{value:o.amb},rimk36:{value:o.k},burn36:{value:0},tall36:{value:o.h},way36:{value:0},time36:clock};
  const m=new T.MeshStandardMaterial({map,roughness:.86,metalness:0,...(o.bump?{bumpMap:map,bumpScale:o.bump}:{})});m.customProgramCacheKey=()=>o.sun?"sunPatina":o.teacher?"teacherHair":"actor36";
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
   if(o.sun)s.uniforms.sunBand=world.sunBand||{value:-1};
   s.vertexShader="varying vec3 p36;uniform float slip36,time36;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
    p36=position;
    if(slip36>0. ${o.teacher?"&& position.y<1.18":""}){float b=floor(position.y*19.+floor(time36*13.)*3.7),r=fract(sin(b*91.7)*43758.5);transformed.x+=(r-.5)*slip36*step(.55,fract(r*7.3));transformed.z+=(fract(r*13.1)-.5)*slip36*.5;}`);
   s.fragmentShader=(o.sun?"uniform float sunBand;\n":"")+HEAD36+"uniform float amb36,rimk36,burn36;uniform vec3 rim36;\n"+NOISE+"\n"+s.fragmentShader
   .replace("#include <map_fragment>",`#include <map_fragment>
    float edge36=0.;${CUT36}diffuseColor.rgb*=1.-.80*edge36;
    ${o.sun?`
      if(sunBand>0.){
        vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
        float edge=wp.y+.032*sin(32.*wp.x+19.*wp.z)+.016*sin(61.*wp.z-37.*wp.x);
        if(edge<sunBand)discard;
        diffuseColor.rgb*=.12+.88*smoothstep(.0,.22,edge-sunBand);
      }
      // Bind-space grime follows the cloth as the bones turn.
      float coarse=n36(p36*6.3+.75),fray=n36(p36*41.),dust=n36(p36*152.);
      float mold=smoothstep(.45,.69,.46*coarse+.29*fray+.25*dust);
      float stain=smoothstep(.50,.71,.61*n36(p36*vec3(48.,7.,48.))+.39*dust);
      vec3 old=diffuseColor.rgb;
      vec3 fabric=mix(old,vec3(dot(old,vec3(.29,.56,.15))),.34)*vec3(.60,.55,.43);
      fabric*=mix(vec3(1.),vec3(.27,.235,.18),mold)*(.76+.38*fray);
      fabric*=1.-.34*(1.-smoothstep(.11,.56,p36.y));
      fabric=mix(fabric,fabric*vec3(.51,.28,.21),stain);
      // Cracked ivory mask, damp sockets, irregular dark streaks under each eye.
      if(vMapUv.x<.5 && vMapUv.y>.667){
        vec2 q=(vMapUv-vec2(.25,.862))*vec2(1.,1.5);
        float dx=abs(q.x)-.062;
        float socket=1.-smoothstep(.024,.074,length(vec2(dx,q.y*.59)));
        float tear=(1.-smoothstep(.002,.014,abs(dx+.005*sin(q.y*67.)+.009*(fray-.5))))*smoothstep(.021,.07,-q.y)*(1.-smoothstep(.076,.17,-q.y));
        fabric=mix(fabric,old*vec3(.68,.63,.51)*(.92-.46*mold),.67);
        fabric*=1.-.76*max(socket,tear);
      }
      diffuseColor.rgb=fabric;
    `:o.teacher?`
      float hair=smoothstep(.72,.87,p36.y/tall36)*(1.-smoothstep(.035,.22,dot(diffuseColor.rgb,vec3(.30,.58,.12))));
      diffuseColor.rgb*=1.-.44*hair;
    `:""}`)
   .replace("#include <opaque_fragment>",`
    {vec3 V=normalize(vViewPosition);
     ${o.sun?"outgoingLight+=diffuseColor.rgb*vec3(.31,.28,.25)*(1.-smoothstep(1.1,2.84,length(vViewPosition)))*max(0.,dot(V,normal));":""}
     float r=pow(clamp(1.-abs(dot(normal,V)),0.,1.),2.3);
     ${o.teacher?"r*=1.-.95*hair;outgoingLight*=1.-.38*hair;":""}
     outgoingLight+=diffuseColor.rgb*amb36+rim36*(r*rimk36)+vec3(.62,.70,.78)*(edge36*edge36*(.10+.55*burn36));}
    #include <opaque_fragment>`)};
  const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.customProgramCacheKey=()=>"actor36d";
  dm.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader="varying vec3 p36;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n p36=position;");s.fragmentShader=HEAD36+NOISE+"\n"+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n float edge36=0.;"+CUT36)};
  m.userData.u=u;m.userData.depth=dm;return m
 }
 async function actor(name,o){const d=M[name],t=await texture(d.map),a=rig(T,actor36(T,d,skin(t,{sun:name==="sun",teacher:name==="teacher",h:d.h,...o})));a.name=name;a.u=a.mesh.material.userData.u;a.mesh.name="actor36_"+name;a.mesh.castShadow=true;a.mesh.customDepthMaterial=a.mesh.material.userData.depth;a.mesh.receiveShadow=true;a.mesh.raycast=()=>{};a.root.visible=false;a.root.name="actor36";a.pose(REST);scene.add(a.root);
  /* 가루의 빛깔은 그 자리 살갗과 옷의 빛깔에서 딴다 */
  const c=document.createElement("canvas"),q=c.getContext("2d",{willReadFrequently:true});c.width=c.height=128;q.drawImage(t.image,0,0,128,128);const px=q.getImageData(0,0,128,128).data,G=a.mesh.geometry.attributes,W=a.mesh.geometry.boundingBox||(a.mesh.geometry.computeBoundingBox(),a.mesh.geometry.boundingBox),lin=v=>(v/255)**2.2;
  a.flake=i=>{const x=clamp(Math.floor(G.uv.getX(i)*128),0,127),y=clamp(Math.floor((1-G.uv.getY(i))*128),0,127),k=(y*128+x)*4;return[lin(px[k]),lin(px[k+1]),lin(px[k+2])]};
  /* 가루가 될 차례: 살갗이 사라지는 식과 같은 높이 순서로 줄을 세운다 */
  a.queue=(way,n)=>{const c=G.position.count,l=[];for(let k=0;k<n;k++){const i=Math.random()*c|0;let h=clamp(G.position.getY(i)/d.h);h=way>1.5?Math.abs(h-.55)*1.8:mix(h,1-h,Math.min(way,1));l.push([(mix(.5+(Math.random()+Math.random()-1)*.30,h,.52)+.08)/1.16,i])}return l.sort((p,q)=>p[0]-q[0])};
  return a}
 const cast={};
 for(const [n,o] of [["teacher",{rim:0x455763,amb:.11,k:.085}],["boy",{rim:0x7f9cb2,amb:.24,k:.24}],["girl",{rim:0x6f8a9e,amb:.085,k:.15}],["sun",{rim:0x665035,amb:.061,k:.065,bump:.92}]]){cast[n]=await actor(n,o);await W4.nextSlice?.()}
 /* 철문 옆 기둥에 아이가 붙여 둔 그림: 불빛이 약점이라는 것을 글이 아니라 그림으로 먼저 본다 */
 if(M.note){const t=await texture(M.note),n=new T.Mesh(new T.PlaneGeometry(.415,.519),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));n.position.set(-2.215,1.47,data.gate.closed[2]+.262);n.rotation.z=.035;n.name="note36";n.receiveShadow=true;n.raycast=()=>{};scene.add(n)}
 /* 재와 먼지: 같은 점 묶음 하나를 돌려 쓴다 */
 const N=220,P={pos:new Float32Array(N*3),v:new Float32Array(N*3),a:new Float32Array(N),s:new Float32Array(N),life:new Float32Array(N),at:0,g:new Float32Array(N)};P.pos.fill(-999);
 const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(P.pos,3));pg.setAttribute("a36",new T.BufferAttribute(P.a,1));pg.setAttribute("s36",new T.BufferAttribute(P.s,1));
 const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:700},c:{value:new T.Color(0xb9c2c6)}},vertexShader:"attribute float a36,s36;varying float v;uniform float H;void main(){v=a36;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(64.,s36*H/max(.2,-q.z));}",fragmentShader:"varying float v;uniform vec3 c;void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p)*4.;if(d>1.||v<.004)discard;gl_FragColor=vec4(c*.34,v*(1.-d)*(1.-d));}"});
 const dust=new T.Points(pg,pm);dust.name="dust36";dust.frustumCulled=false;dust.renderOrder=14;dust.visible=false;scene.add(dust);
 function puff(x,y,z,vx,vy,vz,size,alpha,life,g=0){const i=P.at=(P.at+1)%N;P.pos.set([x,y,z],i*3);P.v.set([vx,vy,vz],i*3);P.s[i]=size;P.a[i]=alpha;P.life[i]=life;P.g[i]=g;P["m"+i]=alpha;P["l"+i]=life;dust.visible=true}
 function airs(dt){if(!dust.visible)return;let any=false;for(let i=0;i<N;i++){if(P.life[i]<=0)continue;P.life[i]-=dt;any=true;const k=i*3,l=clamp(P.life[i]/P["l"+i]);P.v[k+1]-=P.g[i]*dt;for(let j=0;j<3;j++){P.v[k+j]*=1-1.5*dt;P.pos[k+j]+=P.v[k+j]*dt}if(P.pos[k+1]<.02){P.pos[k+1]=.02;P.v[k+1]*=-.1}P.a[i]=P["m"+i]*Math.min(1,(1-l)*9)*l;if(P.life[i]<=0){P.a[i]=0;P.pos[k+1]=-999}}
  pm.uniforms.H.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));for(const n of ["position","a36","s36"])pg.attributes[n].needsUpdate=true;dust.visible=any}
 const tmp=V(),tmp2=V(),look=V();
 function ash(a,n,out){a.root.updateMatrixWorld(true);const c=a.mesh.geometry.attributes.position.count;for(let i=0;i<n;i++){a.mesh.getVertexPosition(Math.random()*c|0,tmp);tmp.applyMatrix4(a.mesh.matrixWorld);puff(tmp.x,tmp.y,tmp.z,out.x*rnd(.15,.8)+rnd(-.2,.2),rnd(.15,.75),out.z*rnd(.15,.8)+rnd(-.2,.2),rnd(.008,.026),rnd(.25,.7),rnd(.8,1.9),-.12)}}

 /* 가루 7,000알: 떨어져 나온 자리에서 뒤쪽으로 쓸려 가며 흩어지고, 손전등이 닿는 만큼만 보인다 */
 const NA=7000,A36={a:new Float32Array(NA*4),b:new Float32Array(NA*4),c:new Float32Array(NA*4),g:new Float32Array(NA),at:0,end:0,t:0};A36.a.fill(-99);
 const ag=new T.BufferGeometry();ag.setAttribute("position",new T.BufferAttribute(new Float32Array(NA*3),3));for(const [n,k] of [["a",4],["b",4],["c",4],["g",1]])ag.setAttribute(n+"41",new T.BufferAttribute(A36[n],k).setUsage(T.DynamicDrawUsage));
 const au={T0:{value:0},H:{value:700},lp:{value:V()},ld:{value:V(0,0,-1)},li:{value:0}},am=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:au,
  vertexShader:`attribute vec4 a41,b41,c41;attribute float g41;uniform float T0,H,li;uniform vec3 lp,ld;varying vec4 v;varying vec2 r;void main(){float t=T0-a41.w,k=t/c41.w;v=vec4(0.);gl_Position=vec4(9.);gl_PointSize=0.;if(t<0.||k>1.)return;
   float s=fract(b41.w*913.7)*6.28;vec3 p=a41.xyz+b41.xyz*(1.-exp(-1.25*t))/1.25;float w=min(1.,t*.9)*.13*(1.-min(1.,g41*.2));p+=w*vec3(sin(p.y*7.+t*2.3+s)+.5*sin(p.z*15.+t*3.7),.6*sin(p.x*8.+t*1.9+s*2.),sin(p.x*6.+t*2.1+s)+.5*sin(p.y*17.-t*3.1));p.y=max(.012,p.y-.5*g41*t*t);
   vec3 d=p-lp;float l=length(d),c=smoothstep(.86,.975,dot(d/l,ld));vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(b41.w*(1.-.45*k)*H/max(.25,-q.z),1.2,42.);
   v=vec4(c41.rgb*(.035+li*c*1.75/(1.+.11*l*l)),smoothstep(0.,.05,t)*(1.-smoothstep(.45,1.,k))*mix(.35,1.,smoothstep(.012,.05,p.y)));r=vec2(s+t*(1.5+2.*sin(s)),fract(s*3.3));}`,
  fragmentShader:`varying vec4 v;varying vec2 r;void main(){vec2 p=gl_PointCoord*2.-1.;float c=cos(r.x),s=sin(r.x);p=mat2(c,-s,s,c)*p;p.y*=1.25+r.y;float d=max(abs(p.x)*.92+abs(p.y)*.38,abs(p.y)*.95+abs(p.x)*.22*r.y);float a=v.a*(1.-smoothstep(.62,.92,d));if(a<.01)discard;gl_FragColor=vec4(v.rgb*(.75+.5*p.x*p.y),a);}`});
 const ashes=new T.Points(ag,am);ashes.name="dust41";ashes.frustumCulled=false;ashes.renderOrder=15;ashes.visible=false;scene.add(ashes);let hot41=false;
 function grain(x,y,z,vx,vy,vz,size,col,life,g=0){const i=A36.at=(A36.at+1)%NA,s=A36.t;A36.a.set([x,y,z,s],i*4);A36.b.set([vx,vy,vz,size],i*4);A36.c.set([...col,life],i*4);A36.g[i]=g;A36.end=Math.max(A36.end,s+life);ashes.visible=hot41=true}
 function ashFrame(dt){if(!ashes.visible)return;const s=A36.t+=dt;if(s>A36.end){ashes.visible=false;A36.a.fill(-99);A36.t=A36.end=0;hot41=true}au.T0.value=s;au.H.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));au.lp.value.copy(world.lightPos);au.ld.value.copy(world.lightDir).normalize();au.li.value=world.lamp.visible?Math.min(1,world.lamp.intensity):0;if(hot41){hot41=false;for(const n of ["a41","b41","c41","g41"])ag.attributes[n].needsUpdate=true}}
 /* 몸이 사라진 만큼 그 자리에서 가루를 떼어 낸다. out: 쓸려 가는 쪽 */
 function crumble(a,g,k,out){a.root.updateMatrixWorld(true);const L=g.queue;let n=0;while(g.qi<L.length&&L[g.qi][0]<k&&n++<320){const i=L[g.qi++][1],c=a.flake(i),big=Math.random()<.12;a.mesh.getVertexPosition(i,tmp);tmp.applyMatrix4(a.mesh.matrixWorld);const v=rnd(.25,1.35),w=rnd(.75,1.25);grain(tmp.x,tmp.y,tmp.z,out.x*v+rnd(-.22,.22),rnd(.10,.80),out.z*v+rnd(-.22,.22),big?rnd(.012,.021):rnd(.004,.0105),[mix(c[0],.42,.45)*w,mix(c[1],.345,.45)*w,mix(c[2],.27,.45)*w],rnd(1.9,4.3),big?.05:-.05);if(Math.random()<.05)puff(tmp.x,tmp.y,tmp.z,out.x*v*.8+rnd(-.1,.1),rnd(.05,.35),out.z*v*.8+rnd(-.1,.1),rnd(.16,.42),rnd(.06,.13),rnd(1.4,2.8),-.02)}}

 /* 벽만 막는다. 유령은 낮은 물건과 철창을 지난다 */
 const tall=data.obstacles.filter(o=>o[4]<1.2&&o[5]>2);
 const inRoom=(x,z)=>{if(Math.abs(x)<1.5&&z>-14.5&&z<-14.2||x>5.4&&x<5.76&&z>-16.2&&z<-14.62)return"E";for(const k of ["lobby","L","R","E","P","P1","P2"]){const f=data.floors[k];if(f&&x>f[0]+.05&&x<f[1]-.05&&z>f[2]+.02&&z<f[3]-.02)return k}return null};
 const solid=(x,z,r=.22)=>tall.some(o=>x>o[0]-r&&x<o[1]+r&&z>o[2]-r&&z<o[3]+r);
 const free=(x,z,r)=>inRoom(x,z)&&!solid(x,z,r);
 function los(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.14);for(let i=1;i<n;i++){const t=i/n;if(solid(mix(x0,x1,t),mix(z0,z1,t),.01))return false}return true}
 const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

 /* ── 귀신 ── */
 const WHO={S2:"teacher",L:"boy",R:"girl",C1:"boy",C2:"girl"},GAIT={teacher:{v:.55,A:.30,K:.55,step:.62},boy:{v:.72,A:.36,K:.70,step:.46},girl:{v:.66,A:.34,K:.62,step:.60}};
 const nodd=(p,x,y,z)=>({...p,head:[p.head[0]+x,p.head[1]+y,p.head[2]+z]});
 /* 빛을 받았을 때 저마다 다른 몸짓. q 지금 자세, g 상태, a 몸, s 시각 · 물러나는 속도 back · 사라지는 시간 out · 사라지는 몸짓 go */
 const ACT={
  // 선생님: 빛이 오는 쪽 손바닥으로 막고, 다른 손은 등 뒤로 감춘 채 고개를 돌려 비틀비틀 물러난다 → 몸이 뒤로 활처럼 꺾이며 끌려 나간다
  S2:{way:0,back:g=>.30+.62*Math.max(0,Math.sin(g.ph*1.0))+.4*g.lit,pose:(g,a,s)=>{const P=stride(g.side0<0?mirror(BLOCK):BLOCK,g.ph,g.A*.7,g.K*.8,a.leg,0);return nodd(P,.05*Math.sin(s*9),.10*Math.sin(s*2.3),0)},
   out:3.1,go:(g,a,s,k)=>shake(blend(stride(g.side0<0?mirror(BLOCK):BLOCK,g.ph,g.A*.6,g.K*.6,a.leg,0),ARCH,.62*sm(k/.5)),s,.03+.03*k),speed:k=>.22*(1-k)},
  // 볼풀 남자아이: 두 팔을 얼굴 앞에서 엇갈리고, 비추는 만큼 공 속으로 가라앉는다 → 공 속으로 쏙 숨는다
  L:{way:1,back:()=>.10,pose:(g,a,s)=>nodd({...CROSS,chest:[CROSS.chest[0],CROSS.chest[1]+.28*Math.sin(s*3.1),0]},0,.20*Math.sin(s*3.1),0),out:2.9,go:(g,a,s,k)=>shake(blend(CROSS,COVER,.5*sm(k*2)),s,.03),speed:()=>.05},
  // 제작 과정 여자: 두 손으로 얼굴을 가리고 고개를 저으며 종종걸음으로 물러난다 → 돌아서서 얼굴을 가린 채 달아난다
  R:{way:0,soft:1,back:g=>.62+.40*g.lit,quick:1.9,pose:(g,a,s)=>nodd(stride(COVER,g.ph,g.A*.55,g.K*.7,a.leg,0),.05*Math.sin(s*3.7),.34*Math.sin(s*5.2),.10*Math.sin(s*2.6)),out:2.2,turn:1,go:(g,a,s,k)=>nodd(stride(COVER,g.ph,g.A*1.35,g.K*1.2,a.leg,0),0,.20*Math.sin(s*7),0),speed:k=>2.0*(1-.5*k)},
  // 두 번째로 만난 제작 과정 여자(12/27 "2번째 나왔을때는 먼지화"): 이번에는 달아나지 못하고, 얼굴을 가린 채 무릎이 꺾이며 가루가 된다
  R2:{way:1,back:g=>.34+.2*g.lit,quick:1.5,pose:(g,a,s)=>nodd(stride(COVER,g.ph,g.A*.45,g.K*.6,a.leg,0),.05*Math.sin(s*3.7),.34*Math.sin(s*5.2),.10*Math.sin(s*2.6)),out:3.4,go:(g,a,s,k)=>{const Q=blend(COVER,KNEEL,sm(k/.55));Q.ikl=[...COVER.ikl.slice(0,3),1];Q.ikr=[...COVER.ikr.slice(0,3),1];Q.ell=COVER.ell;Q.elr=COVER.elr;return shake(nodd(Q,0,.16*Math.sin(s*5)*(1-k),0),s,.03)},speed:()=>0},
  // 통로 남자아이: 그 자리에 주저앉아 머리를 감싸고 앞뒤로 흔든다 → 웅크린 채 위에서부터 부서진다
  C1:{way:1,back:()=>0,pose:(g,a,s)=>{const r=Math.sin(s*4.4);return shake({...HUG,pel:[HUG.pel[0]+.09*r,0,0],chest:[HUG.chest[0]+.08*r,.05*Math.sin(s*2),0]},s,.012+.02*g.lit)},out:3.1,go:(g,a,s,k)=>shake(HUG,s,.03+.03*k),speed:()=>0},
  // 뒤에서 기어 오는 여자: 상체를 일으켜 팔로 눈을 가리고, 한 손으로 바닥을 짚으며 물러난다 → 네 발로 뒷걸음치며 어둠으로 빨려 든다
  C2:{way:2,back:g=>.55+.5*g.lit,pose:(g,a,s)=>nodd({...REAR,chest:[REAR.chest[0],REAR.chest[1]+.12*Math.sin(s*3.4),REAR.chest[2]]},0,.16*Math.sin(s*4.1),0),out:2.8,go:(g,a,s,k)=>shake(blend(REAR,crawl(CRAWL,g.ph,.3),.4*sm(k)),s,.04),speed:k=>.4*(1-k)}
 };
 let dark36=false;
 const lore={met:0,banished:0,told:false},HOLD36=2,FALL36=1.15,again36={R:0};   // 비춘 지 2초에 움찔하고, 1.15초를 더 비추면 부서진다
 function ghosts(){
  const seen=new Set(),foot=world.userData?.foot7||scene.userData.foot7;let zone="",g=null,eligible=0,cool=0,then=0,wait=0,since=0;
  const ev=(p,o)=>H.signal("ghost",p,{x:H.screenX(look.copy(g.a.root.position).setY(1.2)),...o});
  function drop(){if(!g)return;g.a.root.visible=false;g.a.u.dis36.value=g.a.u.slip36.value=g.a.u.burn36.value=0;if(foot)foot.z=0;a0(g);const live=g;g=null;return live}
  function a0(o){o.a.u.way36.value=0}
  function clear(){if(g){ev("end");drop()}}
  /* 컷신이나 창이 잠깐 화면을 가져갈 때: 통로에서 따라온 귀신은 없애지 않고 숨겼다가 이어서 따라오게 한다 */
  const chaser=()=>g&&g.key[0]==="C"&&g.phase!=="flee"&&g.phase!=="hit";
  function pause(){if(!chaser())return clear();if(!g.park){g.park=then||performance.now()/1000;g.a.root.visible=false;ev("end")}}
  function resume(s){const w=s-g.park;g.at+=w;if(g.E)g.E+=w;if(g.jolt)g.jolt+=w;g.park=0;g.hot=g.lit=g.wince=0;g.react=false;g.a.root.visible=true;const p=g.a.root.position,c=camera.position;if(Math.hypot(p.x-c.x,p.z-c.z)<3){let b=null;for(const q of WAY)if(!b||Math.hypot(q[0]-c.x,q[1]-c.z)>Math.hypot(b[0]-c.x,b[1]-c.z))b=q;p.x=b[0];p.z=b[1]}ev("near")}
  /* 통로 → 문 → 엔딩 구역: 벽에 가리면 그 사이의 모퉁이를 거쳐 간다 */
  const WAY=[[6.35,-15.2],[4.9,-15.3],[1.35,-16.9],[-2.6,-18.6]],open51=(a,b,c,d)=>{const L=Math.hypot(c-a,d-b),n=Math.ceil(L/.12);for(let i=1;i<=n;i++){const t=i/n;if(solid(mix(a,c,t),mix(b,d,t),.2))return false}return true};
  function way(p,c){if(p.x>5.7&&c.x<5.4)return p.x>6.45?WAY[0]:WAY[1];if(open51(p.x,p.z,c.x,c.z))return[c.x,c.z];let b=null,s=1e9;for(const q of WAY.slice(1)){const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d<.35||!open51(p.x,p.z,q[0],q[1]))continue;const v=d+Math.hypot(q[0]-c.x,q[1]-c.z)+(open51(q[0],q[1],c.x,c.z)?0:6);if(v<s){s=v;b=q}}return b||[c.x,c.z]}
  function spot(view){
   const c=camera.position,y=Math.atan2(-view.x,-view.z),half=Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect);
   const ok=(x,z,lim)=>{const d=Math.hypot(x-c.x,z-c.z);if(d<1.9||d>7.5||!free(x,z,.3)||!los(c.x,c.z,x,z))return null;const a=Math.abs(angle(y,Math.atan2(-(x-c.x),-(z-c.z))));return a<(lim||half*.82)?{x,z,a,d}:null};
   if(zone==="S2")for(const p of [[.92,-12.2],[-.95,-12.2],[.2,-12.6]]){const q=ok(...p);if(q&&q.d>2.1)return{...q,bars:true}}
   if(zone==="L")for(const p of [[-13.55,-16.42],[-14.6,-16.4],[-12.9,-16.4]]){const q=ok(...p);if(q)return{...q,pool:true}}
   let best=null;
   for(const d of [4.1,3.4,4.8,2.8,2.3])for(const a of [.30,-.30,.16,-.16,.46,-.46,.62,-.62,.85,-.85]){const w=y+a,q=ok(c.x-Math.sin(w)*d,c.z-Math.cos(w)*d);if(!q)continue;const s=Math.abs(d-3.8)+Math.abs(Math.abs(a)-.32)*2.2;if(!best||s<best.s)best={...q,s}}
   return best
  }
  /* 빛이 닿는 정도: 1이면 정통, 그 사이는 가장자리 */
  function beam(){
   if(!world.lamp.visible||world.lamp.intensity<.02)return 0;const p=g.a.root.position,o=world.lightPos,f=world.lightDir,y=clamp(o.y+f.y*Math.hypot(p.x-o.x,p.z-o.z),g.base+.35,g.base+g.a.h*.95);
   tmp.set(p.x-o.x,y-o.y,p.z-o.z);const d=tmp.length();if(d>10)return 0;const c=tmp.dot(f)/Math.max(.001,d);if(c<=0)return 0;
   tmp2.set(p.x-camera.position.x,0,p.z-camera.position.z);const wide=Math.atan2(.24,d);const k=1-sm((Math.acos(Math.min(1,c))-wide-.09-EASE57)/.24);
   return k>.01&&los(o.x,o.z,p.x,p.z)?k:0
  }
  function begin(s,view,key=zone,at=spot(view)){
   if(!at){if(!wait)wait=s;return}wait=0;
   const n=WHO[key],a=cast[n];const act=key==="R"&&again36.R?ACT.R2:ACT[key];g={a,n,key,act,queue:act.soft?[]:a.queue(act.way,W4.software?1500:5000),qi:0,hot:0,react:false,...GAIT[n],at:s,phase:"still",lit:0,wince:0,ph:0,base:at.pool?-1.05:0,pool:!!at.pool,rose:!!at.pool,bars:!!at.bars,ux:0,idle:at.pool?1.5:1.15,seed:Math.random()*9,quiet:0,near:false};
   a.root.position.set(at.x,g.base,at.z);a.root.rotation.set(0,Math.atan2(camera.position.x-at.x,camera.position.z-at.z),0);a.root.visible=true;a.u.dis36.value=1;a.u.way36.value=0;a.u.slip36.value=.10;a.pose(key==="C2"?CRAWL:STILL);seen.add(key);lore.met++;if(key==="C2"){g.idle=.75;g.v=1.05;g.off=s;play("ghost_breath",{gain:.5,x:H.screenX(look.copy(a.root.position).setY(.6)),low:1700})}if(key==="C1")g.idle=1.5;ev(key==="L"?"blink":"edge")
  }
  const tick=(s,yaw,view)=>tick51(s,yaw,view)&&!dark36;
  function tick51(s,yaw,view){
   if(g&&g.park)resume(s);
   const dt=clamp(s-then,0,.1);then=s;clock.value=s%100;
   if(zone==="OPEN"&&!g){                                                        // 옆 통로: 앞에서 하나, 그걸 없애고 거의 다 왔을 때 뒤에서 하나
    const c=camera.position;if(s<Math.max(eligible,cool)||c.z>-14.1||c.x<6.6)return true;
    if(!seen.has("C1")){if(c.x>18.7||c.x<9)return true;if(view.x>-.45&&s-(since||=s)<5)return true;begin(s,view,"C1",{x:Math.max(6.9,c.x-5.6),z:-14.9})}
    else if(!seen.has("C2")&&c.x<10.6){begin(s,view,"C2",{x:Math.min(19,c.x+3.7),z:-14.85})}
    if(!g)return true
   }else if(!WHO[zone]&&zone!=="OPEN"&&!(zone==="E"&&g))return true;
   if(!g){if(seen.has(zone)||s<Math.max(eligible,cool))return true;begin(s,view);if(!g)return true}
   const a=g.a,u=a.u,p=a.root.position,c=camera.position,t=s-g.at;
   const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)||.001,ax=-dx/d,az=-dz/d,go51=g.key[0]==="C"?way(p,c):null,wx=go51?go51[0]-p.x:dx,wz=go51?go51[1]-p.z:dz,wd=Math.hypot(wx,wz)||.001;let lampOn=true;
   if(g.phase==="flee"){
    const A=g.act,k=clamp((s-g.flee)/A.out),sp=A.speed(k)*dt;g.ph+=dt*(A.turn?10:-8)*(1-.5*k)*(A.quick||1.2)/1.2;move(p,ax*sp,az*sp);u.way36.value=A.way;
    if(A.turn)a.root.rotation.y+=angle(a.root.rotation.y,Math.atan2(ax,az))*(1-Math.exp(-dt*9));
    u.dis36.value=A.soft?mix(g.from,1.08,sm(k)):mix(g.from,1.0,Math.pow(k,1.45));u.burn36.value=.35*(1-k);u.slip36.value=A.soft?.06+.10*k:.02;if(!A.soft)crumble(a,g,u.dis36.value,{x:ax*.9,z:az*.9});
    a.pose(A.go(g,a,s,k));if(foot)foot.z=g.key==="S2"?1-k:0;
    if(k>=1){const one=g.key;drop();cool=s+3.6;H.signal("ghost","end");if(one==="R"&&!again36.R){again36.R=1;seen.delete("R");cool=s+5.5}}   // 달아난 여자는 한 번 더 나온다
    return true
   }
   if(g.phase==="hit"){
    const k=(s-g.hitAt)/.62,e=sm(k/.26);a.root.rotation.y=Math.atan2(c.x-p.x,c.z-p.z);u.slip36.value=.03+.12*Math.random();u.dis36.value=k>.62?sm((k-.62)/.38)*1.1:0;
    a.pose(shake(LUNGE,s,.10));p.lerp(face(a,.46,a.h*.085),e);if(k>=1){const one=g.key;drop();cool=s+3.6;H.signal("ghost","end");if(one==="R"&&!again36.R){again36.R=1;seen.delete("R");cool=s+6}}
    return k<.18||k>.30
   }
   const light=beam(),full=light>.62;
   if(full)g.hot=Math.min(HOLD36+.6,g.hot+dt);else g.hot=Math.max(0,g.hot-dt*.45);if(!g.react&&g.hot>=HOLD36){g.react=true;g.jolt=s;play("ghost_wince",{gain:.5,x:H.screenX(look.copy(p).setY(1.2))});const f=world.lightDir;g.side0=((world.lightPos.x-p.x)*Math.cos(a.root.rotation.y)-(world.lightPos.z-p.z)*Math.sin(a.root.rotation.y))>=0?1:-1}if(g.react&&g.hot<=0)g.react=false;const mark=g.react?0:sm(g.hot/HOLD36);   // mark: 알아채기 직전까지 차오르는 떨림
   g.wince+=((!g.react?0:full?1:light>.04?.42:0)-g.wince)*(1-Math.exp(-dt*(full||light>.04?6.5:3.2)));
   if(full&&g.react){if(t>g.idle*.8)g.lit+=dt;g.dark=0}else{g.lit=Math.max(0,g.lit-dt*.55);g.dark=full?0:(g.dark||0)+dt}
   u.dis36.value=Math.max(1-sm(t/(g.key==="S2"?.34:.55)),(g.key==="S2"?0:.20)*sm(g.lit/FALL36));u.burn36.value=full&&g.react?.5:0;u.slip36.value=Math.max(.10*(1-sm(t/.6)),full?.004+.02*mark+.03*g.lit:h1(Math.floor(s*2.3)+g.seed)>.86?.07:0);if(!g.act.soft&&t>.8)crumble(a,g,u.dis36.value,{x:ax*.5,z:az*.5});
   if(g.rose){if(t<1.5)g.base=mix(-.75,.86,sm(t/1.5));else g.base+=((g.pool?.86:0)-g.base)*(1-Math.exp(-dt*3))}
   p.y=g.base;const yaw49=g.wince>.3?Math.atan2(dx,dz):Math.atan2(wx,wz);
   
   if(g.lit>=FALL36){g.base=p.y;g.phase="flee";g.flee=s;g.from=u.dis36.value;lore.banished++;ev("flee",{mode:"retreat"});return true}
   const walking=t>g.idle;
   let v=0;if(walking){if(g.wince>.55){v=-g.act.back(g)}else if(g.wince<.3||!g.react)v=(g.v+Math.min(.6,.055*Math.max(0,t-g.idle)))*(d>4.5?1.35:1)*(g.key==="R"?(h1(Math.floor(s*1.7))>.36?1.55:.12):g.key==="C1"?(h1(Math.floor(s*1.25)+7)>.42?2.5:0):1)*(full?.42*(h1(Math.floor(s*2.6)+g.seed)>.30?1:.15):1)}
   if(walking&&!v&&light>.04&&g.react){const f=world.lightDir,n=Math.hypot(f.x,f.z)||1,rx=-f.z/n,rz=f.x/n,sd=Math.sign((p.x-world.lightPos.x)*rx+(p.z-world.lightPos.z)*rz)||1;move(p,rx*sd*.62*dt-ax*.18*dt,rz*sd*.62*dt-az*.18*dt);g.ph+=dt*2.6;g.side=.3}g.side=Math.max(0,(g.side||0)-dt);
   if(v){const m=v*dt*(v<0?-1:1),sx=v<0?ax:wx/wd,sz=v<0?az:wz/wd;if(v>0&&g.dark<.35){/* 빛에서 벗어나면 잠깐 멈칫한다 */}else move(p,sx*m,sz*m);g.ph+=v*dt/g.step*Math.PI*1.05*(v<0?g.act.quick||1:1);if(v>0&&(g.key==="C1"||g.key==="C2")){const f=Math.floor(g.ph/Math.PI);if(f!==g.ft){g.ft=f;play("crawl"+(Math.random()*3|0),{gain:clamp(1.05-d*.13,.2,.9)*(g.key==="C2"?1:.6),x:H.screenX(look.copy(p).setY(.3)),rate:rnd(.9,1.12)})}}}
   a.root.rotation.y+=angle(a.root.rotation.y,yaw49)*(1-Math.exp(-dt*7));
   const go=walking&&v>0?1:0;g.go=(g.go||0)+(go-(g.go||0))*(1-Math.exp(-dt*4));
   let q=g.key==="C2"?crawl({...CRAWL,head:[CRAWL.head[0]+.10*Math.sin(s*2),CRAWL.head[1],CRAWL.head[2]]},g.ph,.62*clamp(Math.abs(v)*1.4,.12,1)):blend(STILL,REACH,g.go*clamp((5.2-d)/2.6));q.head=[q.head[0]+.06*Math.sin(s*1.3),q.head[1]+.10*Math.sin(s*.9+g.seed),q.head[2]+.16*Math.sin(s*.7)+(h1(Math.floor(s*5)+g.seed)>.90?.35:0)];
   if(g.key!=="C2"&&walking&&(Math.abs(v)>.02||g.side>0))q=stride(q,g.ph,g.A*clamp(Math.abs(v)*1.3,.45,1.1),g.K,a.leg,.25);
   if(g.wince>.02){q=blend(q,g.act.pose(g,a,s),sm(g.wince*1.15));if(full)q=shake(q,s,.02+.04*g.lit)}
   if(g.jolt){const j=s-g.jolt,w=j<.09?sm(j/.09):1-sm((j-.13)/.34);if(w>0)q=blend(q,g.key==="C2"?REAR:FLINCH,w*.92)}      // 놀람 반사가 먼저, 방어는 그다음
   if(mark>.02&&full){q.head=[q.head[0]-.10*mark,q.head[1],q.head[2]+.22*mark*Math.sin(s*1.1+g.seed)];q=shake(q,s,.012+.030*mark*mark)}
   a.pose(q);if(foot){foot.set(p.x,p.z,g.key==="S2"?1-u.dis36.value:0,a.root.rotation.y)}
   if(walking&&!g.near&&d<3.1&&g.wince<.3){g.near=true;g.phase="near";ev("near")}
   if(d<2.6&&g.wince<.3&&h1(Math.floor(s*16)+3)>.88)lampOn=false;              // 가까워지면 손전등이 깜빡인다
   if(g.key==="C2"&&t<.5)lampOn=h1(Math.floor(s*19)+5)>.55;                      // 뒤에서 나타나는 순간 손전등이 껌뻑인다
   if(d<(g.key==="C2"?1.05:.86)&&g.wince<.5&&!(full&&g.hot>1.2)){g.phase="hit";g.hitAt=s;g.hd=d;ev("hit");return true}
   /* 처음 만난 사람에게만: 아직 비춰 보지 않았으면 한 줄로 알려 준다 */
   if(!lore.told&&!g.lit&&walking&&t>g.idle+1.5){lore.told=true;H.hud.showNotice("손전등을 2초쯤 비추고 있으면 물러납니다",4600)}
   if(zone==="E"?s-g.E>80:t>(g.key==="C1"?40:24)||(d>8.5&&t>6)){g.phase="flee";g.flee=s;g.from=u.dis36.value}
   return lampOn
  }
  function move(p,x,z){if(g.bars||g.pool||free(p.x+x,p.z,.2))p.x+=x;if(g.bars||g.pool||free(p.x,p.z+z,.2))p.z+=z;if(g.key[0]==="C"&&p.x>5.7)p.z=clamp(p.z,-15.45,-14.25);if(g.bars&&p.z>-11.2)g.bars=false;if(g.pool){p.z=Math.max(p.z,-17.0);if(p.z>-15.4)g.pool=false}}
  function enter(k,s){if(k==="E"&&chaser()){zone=k;then=s;g.E=s;g.v*=1.12;return}clear();zone=k;then=s;wait=0;since=0;if(k==="OPEN")eligible=s+.8;if(WHO[k])eligible=s+(k==="S2"?.35:k==="L"?1.9:1.5)}
  return{enter,tick,clear:pause,force:(k,at,s)=>{clear();begin(s,V(0,0,-1),k,at);return g},get g(){return g},get mesh(){return g?.a.mesh||cast.teacher.mesh},read:()=>({zone,phase:g?.phase||"",visible:!!g,park:!!g?.park,key:g?.key||"",lit:g?.lit||0,wince:g?.wince||0,pos:g?g.a.root.position.toArray():null,seen:[...seen],eligible,cooldown:cool,...lore}),reset(k){seen.delete(k)}}
 }
 function shake(q,s,k){const o={...q},f=(a,i)=>a.map((v,j)=>v+k*(h1(Math.floor(s*22)*3+i*7+j)-.5)*2);o.chest=f(q.chest,1);o.head=f(q.head,2);o.lla=f(q.lla,3);o.rla=f(q.rla,4);return o}
 function face(a,dist,lift,y=camera.position.y){a.root.updateMatrixWorld(true);a.bones.head.getWorldPosition(tmp);const f=look.set(-Math.sin(H.pose().yaw),0,-Math.cos(H.pose().yaw));camera.getWorldDirection(f);f.y=0;f.normalize();const e=a.root.position;return tmp2.set(e.x+camera.position.x+f.x*dist-tmp.x,e.y+y-lift-tmp.y,e.z+camera.position.z+f.z*dist-tmp.z)}
 {const o=scene.getObjectByName("H221_GATE_pocket_face");if(o){o.visible=false;o.userData.gone=1;o.layers.mask=0;o.geometry.setDrawRange(0,0)}}
 const spirits=ghosts();world.useGhosts36(spirits);

 /* ── 컷신: 위아래 검은 띠, 화면 표시 숨기기, 카메라와 빛 ── */
 const css=document.createElement("style");css.textContent=`
 .bar36{position:fixed;left:0;right:0;height:0;background:#000;z-index:5;pointer-events:none;transition:height .30s cubic-bezier(.3,.7,.2,1)}#bar36a{top:0}#bar36b{bottom:0}
 body.cut36 .bar36{height:var(--bar36,11vh)}
 body.cut36>:is(header,footer,#control311,#shortcuts311,#target311,#flash311,#aim,#click36){opacity:0!important;pointer-events:none!important;transition:opacity .16s!important}
 #over36{position:fixed;inset:0;z-index:6;display:grid;place-content:center;justify-items:center;gap:1.1vh;background:#000;color:#e9dcc4;opacity:0;pointer-events:none;transition:opacity .16s;font:800 clamp(34px,6.4vw,120px)/1 Serif5,serif;letter-spacing:.06em}
 #over36 small{font-size:.24em;letter-spacing:.02em;color:#b7a88c;font-weight:800}#over36.on{opacity:1}#over36.out{transition:opacity .5s}
 #click36{position:fixed;z-index:4;left:50%;top:46%;translate:-50% -50%;display:grid;justify-items:center;gap:clamp(10px,1.7vh,20px);width:min(92vw,720px);padding:clamp(20px,3.6vh,40px) 24px;color:#f6ecd6;text-align:center;pointer-events:none;font:800 clamp(17px,1.35vw,26px)/1.45 Serif5,serif;text-shadow:0 1px 3px #000,0 0 16px #000;isolation:isolate;transition:opacity .22s;word-break:keep-all}
 #click36::before{content:"";position:absolute;inset:-7% -9%;z-index:-1;background:radial-gradient(closest-side,#040303e8 30%,#040303a8 66%,#04030300)}
 #click36[hidden]{display:none}#click36 b{font-size:clamp(30px,3.3vw,64px);line-height:1.1;color:#ffcf5a;letter-spacing:-.01em}
 #click36 svg{width:clamp(44px,3.6vw,68px);height:auto;overflow:visible}#click36 .press36{animation:press36 1.5s steps(1) infinite}@keyframes press36{0%,56%{fill:#ffcf5a}57%,100%{fill:#ffcf5a00}}
 #click36 .keys36{display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap;justify-content:center}#click36 kbd{display:inline-grid;place-content:center;min-width:1.9em;height:1.9em;margin:0 2px;padding:0 .35em;border:1px solid #d9caa8;border-bottom-width:3px;border-radius:5px;background:#15110ce0;font:inherit;font-size:.86em;line-height:1}
 body:has(#click36:not([hidden])) #start311{visibility:hidden}
 #homeExit12.sign40{left:50%;top:50%;bottom:auto;transform:translate(-50%,-50%);box-sizing:border-box;width:var(--w,460px);min-height:0;padding:calc(var(--w,460px)*.062) calc(var(--w,460px)*.07);gap:calc(var(--w,460px)*.055);justify-content:flex-start;border:0;border-radius:calc(var(--w,460px)*.03);background:#f4f6f7;color:#10151a;box-shadow:0 1px 0 #fff inset,0 calc(var(--w,460px)*.03) calc(var(--w,460px)*.11) #0008;letter-spacing:-.03em;transition:background .18s,color .18s,box-shadow .18s}
 #homeExit12.sign40::before{display:none}#homeExit12.sign40 svg{flex:none;width:calc(var(--w,460px)*.17);height:auto}#homeExit12.sign40 span{display:grid;gap:.18em;text-align:left}#homeExit12.sign40 b{font:800 calc(var(--w,460px)*.150)/1 Hall5,var(--font311);white-space:nowrap}#homeExit12.sign40 small{font:600 max(14px,calc(var(--w,460px)*.050))/1.25 Hall5,var(--font311);color:#4b5660;white-space:nowrap}
 #homeExit12.sign40:is(:hover,:focus-visible){background:#10151a;color:#fff;outline:3px solid #fff;outline-offset:3px}#homeExit12.sign40:is(:hover,:focus-visible) small{color:#c3ccd4}
 @media(prefers-reduced-motion:reduce){#click36 .press36{animation:none;fill:#ffcf5a}.bar36{transition:none}}`;document.head.append(css);
 const mk=(id,c)=>{const e=document.createElement("div");e.id=id;if(c)e.className=c;e.setAttribute("aria-hidden","true");body.append(e);return e};mk("bar36a","bar36");mk("bar36b","bar36");const over=mk("over36");over.innerHTML="GAME OVER<small>해바라기에게 잡혔습니다</small>";
 const bars=()=>{const w=innerWidth,h=innerHeight;let k=(h-w*9/16)/2;const tall58=h>w*1.15&&matchMedia("(pointer: coarse)").matches;if(tall58)k=h*.06;else if(k<h*.09)k=Math.max(h*.095,(h-w/2.2)/2);body.style.setProperty("--bar36",Math.round(k)+"px")};bars();addEventListener("resize",bars);
 let cut=null;const save={p:V(),q:new T.Quaternion(),fov:0},L36={pos:V(),dir:V(0,0,-1),power:0,fog:0};
 function startCut(c){cut={t:0,done:new Set(),...c};body.classList.add("cut36");play("cut_in",{gain:.5});body.dataset.busy="1"}
 function endCut(){const c=cut;cut=null;W4.cut36=null;body.classList.remove("cut36");c.end?.();H.ui()}
 const at=(c,k,t,f)=>{if(c.t>=t&&!c.done.has(k)){c.done.add(k);if(!c.skip||c.keep)f()}};
 const aim=(p,q)=>{camera.position.copy(p);camera.up.set(0,1,0);camera.lookAt(q)};
 const light=(p,q,power,fog=.10)=>{L36.pos.copy(p);L36.dir.copy(q).sub(p).normalize();L36.power=power;L36.fog=fog;W4.cut36=L36};
 const jig=(k,s)=>{camera.position.x+=k*(h1(s*61|0)-.5);camera.position.y+=k*(h1((s*61|0)+9)-.5);camera.rotation.z+=k*.35*(h1((s*61|0)+4)-.5)};
 const GX=data.gate.closed[0],GZ=data.gate.closed[2],GY=data.gate.raised[1];
 const groundDust=(n,k=1)=>{for(let i=0;i<n;i++){const x=GX+rnd(-1.9,1.9),s=Math.random()<.5?-1:1;puff(x,.05,GZ+s*.08,rnd(-.5,.5)*k,rnd(.15,.9)*k,s*rnd(.4,2.1)*k,rnd(.05,.20),rnd(.05,.15),rnd(.8,1.8),.3)}};

 /* 1) 철문이 떨어진다 — 3초 */
 let gateAsk=false;
 function gateCut(){
  gateGroup.position.y=GY;
  const A=V(1.15,.62,-9.35),A2=V(.95,.55,-9.75),Aq=V(-.10,3.62,GZ),B=V(-2.75,.62,-7.15),B2=V(-2.45,.66,-7.55),Bq=V(.20,1.42,GZ);
  startCut({keep:1,len:H.reduced.matches?1.6:3.25,run(c,s){
   const t=c.t;let y=GY;
   if(t<1.42){const e=clamp((t-.34)/.86),slip=.28*sm(e/.145)+.25*sm((e-.29)/.145)+.47*sm((e-.565)/.435);y=GY-.30*slip+(e>0&&e<1?.007*Math.sin(e*41)*Math.sin(Math.PI*e):0);
    aim(tmp.lerpVectors(A,A2,sm(t/1.5)),Aq);camera.fov=52;light(V(.35,1.25,-7.4),V(-.05,3.5,GZ),17);if(t>.34&&t<1.2)jig(.010,s);
    if(t>.34&&Math.random()<.5)puff(GX+rnd(-1.8,1.8),y+.02,GZ,rnd(-.1,.1),-.2,rnd(-.1,.1),rnd(.008,.02),rnd(.2,.5),rnd(.5,1),3)}
   else{const f=clamp((t-1.50)/.34);y=mix(GY-.30,0,f*f);if(t>1.84)y=.07*Math.max(0,Math.sin(Math.PI*(t-1.84)/.11))*(t<1.95?1:0);
    aim(tmp.lerpVectors(B,B2,sm((t-1.42)/1.8)),Bq);camera.fov=54;light(V(.55,1.45,-6.7),V(-.10,1.05,GZ),16);
    if(t>1.84)jig(.10*Math.exp(-(t-1.84)*5.5),s)}
   gateGroup.position.y=y;
   at(c,"drop",.34,()=>H.signal("gate","drop"));
   at(c,"slam",1.84,()=>{H.signal("gate","slam");world.lobbyOut?.();groundDust(70)});
  },end(){gateGroup.position.y=0;gateGroup.position.x=0}})
 }

  const sun=cast.sun;sun.ground=true;const seat={p:V(-4.18,0,-4.72),y:.42},dolls=[],mine=[];scene.traverse(o=>{if(o.name==="PROP_A")dolls.push(o)});
 const S={state:"seat",t:0,x:0,z:0,ph:0,pound:0,next:0,hits:0,steps:0,path:null,i:0,armed:0,since:0,n:0};
 const dist=()=>Math.hypot(camera.position.x-sun.root.position.x,camera.position.z-sun.root.position.z);
 const pan=()=>{const p=sun.root.position,a=angle(H.pose().yaw,Math.atan2(-(p.x-camera.position.x),-(p.z-camera.position.z)));return -Math.sin(a)};
 const behind=()=>{const p=sun.root.position,a=angle(H.pose().yaw,Math.atan2(-(p.x-camera.position.x),-(p.z-camera.position.z)));return Math.cos(a)<.1};
 let shakeGate=0;
 function bang(k=1,big){S.hits++;play("sun_bang"+(S.hits%3),{gain:k*clamp(1.15-dist()*.075,.25,1),x:pan(),rate:rnd(.93,1.05),low:behind()?2600:0});shakeGate=big?1:.72;const p=sun.root.position;for(let i=0;i<(big?16:8);i++)puff(GX+rnd(-1,1),rnd(.6,2.6),GZ-.05,rnd(-.2,.2),rnd(-.2,.1),-rnd(.1,.8),rnd(.008,.05),rnd(.10,.3),rnd(.5,1.2),1.4)}
 const GATEP=V(GX+.02,0,GZ+.62);

 /* ── 손: 손가락마다 마디 셋. len 길이, curl 굽힘, fan 벌림 ── */
 const FN=["t","i","m","r","p"],hq=new T.Quaternion(),hq2=new T.Quaternion(),he=new T.Euler(),hm=new T.Matrix4(),hx=V(),hy=V(),hz=V();
 function fingers(h,len=1,curl=.18,fan=0,s=0,jit=0){const sd=h==="l"?-1:1;FN.forEach((f,i)=>{const B=sun.bones,b=[0,1,2].map(k=>B[h+f+k]),c=(i?curl:curl*.55)*(1+.12*(i-2)*(i?1:0))+jit*(h1(Math.floor(s*9)+i*3.1+sd)-.5),L=len*(i===2?1.06:i===4?.92:i===0?.86:1);
   b[1].position.copy(b[1].userData.rest).multiplyScalar(L);b[2].position.copy(b[2].userData.rest).multiplyScalar(L);
   b[0].quaternion.setFromEuler(he.set(c*.72,i?0:sd*c*.5,sd*fan*(i?(i-2.5)*.15:-.35),"XYZ"));b[1].quaternion.setFromEuler(he.set(c*(L>1.3?.75:1.05),0,0));b[2].quaternion.setFromEuler(he.set(c*(L>1.3?.95:.7),0,0))})}
 /* 손바닥이 세계의 어느 자리에 어느 쪽으로 닿을지 정한다: at 손바닥 가운데, along 손가락이 뻗는 쪽, palm 손바닥이 보는 쪽 */
 function reach(P,list){
  sun.pose(P);const Q={...P,ikl:[0,0,0,0],ikr:[0,0,0,0]};
  for(const g of list){sun.root.updateMatrixWorld(true);const B=sun.bones;hx.copy(g.at);B.chest.worldToLocal(hx).sub(B.head.position).applyQuaternion(hq.copy(B.head.quaternion).invert()).divideScalar(sun.h/1.7);const k=g.w??1;Q[g.h==="l"?"ikl":"ikr"]=[hx.x,hx.y,hx.z,k];if(g.el)Q[g.h==="l"?"ell":"elr"]=g.el}
  sun.pose(Q);sun.root.updateMatrixWorld(true);
  for(const g of list){const b=sun.bones[g.h+"h"];if(!g.along){b.quaternion.identity();continue}hy.copy(g.along).normalize().negate();hz.copy(g.palm).negate();hz.addScaledVector(hy,-hz.dot(hy)).normalize();hx.crossVectors(hy,hz);hm.makeBasis(hx,hy,hz);hq.setFromRotationMatrix(hm);b.parent.getWorldQuaternion(hq2).invert().multiply(hq);b.quaternion.identity().slerp(hq2,g.w??1)}
  return Q
 }
 const freeHands=()=>{sun.bones.lh.quaternion.identity();sun.bones.rh.quaternion.identity()};
 /* ── 12/29 20:49 "해바라기 빌런 여전히 바보같은 모션이야. 조금 더 무섭고 위협있는 포즈와 애니메이션을 반영해"
    원칙: 머리는 치켜든 어깨 사이로 낮게, 눈은 몸이 어떻게 흔들려도 플레이어에게, 팔꿈치는 높고 바깥으로, 손은 갈고리, 좌우가 다르게. 느리게 조이다가 확 튄다 ── */
 const SCUTTLE=pose({yl:-.74,z:-.20,pel:[1.22,0,0],chest:[.16,0,0],head:[-1.22,0,0],sh:[.07,.07],lua:[-.66,-.62,.72],lla:[-.10,-1,.42],rua:[.66,-.62,.72],rla:[.10,-1,.42],lul:[-.30,-.62,.62],lll:[-.10,-1,-.46],rul:[.30,-.62,.62],rll:[.10,-1,-.46],ft:.35});
 const STALK=pose({yl:-.15,pel:[.28,.08,0],chest:[.46,.14,-.05],head:[-.40,-.22,.26],sh:[.14,.09],lua:[-.92,.34,.10],lla:[-.34,.42,.84],rua:[.86,-.20,.52],rla:[-.30,-.06,1],lul:[-.14,-1,.12],lll:[-.05,-1,-.18],rul:[.14,-1,.12],rll:[.05,-1,-.18]});
 const BROKEN=pose({yl:-.18,pel:[.36,-.18,.10],chest:[.54,-.26,-.28],head:[-.40,.36,-1.00],sh:[-.05,.15],lua:[-.36,-1,.12],lla:[-.20,-1,-.04],rua:[.74,.10,.72],rla:[-.26,.10,1],lul:[-.16,-1,.16],lll:[-.08,-1,-.20],rul:[.18,-1,-.02],rll:[.08,-1,-.22]});
 const ARCH59=pose({yl:-.16,pel:[-.10,.22,.06],chest:[-.46,.34,.20],head:[-.20,.42,.62],sh:[.12,.10],lua:[-.90,-.05,.48],lla:[-.36,-.10,1],rua:[.88,-.50,-.42],rla:[.62,-.30,-.70],lul:[-.24,-1,.42],lll:[-.08,-1,-.50],rul:[.28,-1,-.18],rll:[.10,-1,-.40]});
 const CORNER=pose({yl:-.68,z:-.14,pel:[.98,.10,0],chest:[.40,.16,-.06],head:[-1.10,-.22,.34],sh:[.13,.10],lua:[-.88,-.44,.44],lla:[-.02,-1,.30],rua:[.86,-.30,.60],rla:[.06,-1,.36],lul:[-.74,-.16,.62],lll:[-.16,-1,-.38],rul:[.74,-.20,.56],rll:[.16,-1,-.38],ft:.5});
 const ROAR59=pose({yl:-.20,pel:[.34,0,0],chest:[.40,0,.06],head:[-.66,0,-.20],sh:[.16,.13],lua:[-.98,.16,.06],lla:[-.16,.62,.86],rua:[.98,-.04,.12],rla:[.12,.46,.95],lul:[-.30,-1,.30],lll:[-.12,-1,-.34],rul:[.32,-1,-.10],rll:[.12,-1,-.34]});
 const GRAB59=pose({yl:-.20,pel:[.32,0,0],chest:[.46,0,.08],head:[-.60,0,.26],sh:[.15,.15],lua:[-.78,.36,.70],lla:[.22,.22,1],rua:[.78,.30,.74],rla:[-.22,.18,1],lul:[-.30,-1,.34],lll:[-.10,-1,-.42],rul:[.32,-1,-.06],rll:[.10,-1,-.36]});
 const LIMP59=pose({yl:-.10,pel:[.20,0,.03],chest:[1.10,0,.05],head:[.72,0,.12],lua:[-.10,-1,.10],lla:[-.03,-1,.02],rua:[.10,-1,.12],rla:[.03,-1,.02],lul:[-.20,-1,.24],lll:[-.08,-1,-.30],rul:[.20,-1,.24],rll:[.08,-1,-.30]});
 const mixP=(a,b,t)=>blend(a,{...a,...b},t),legs=(P,Q)=>({...P,lul:Q.lul,lll:Q.lll,rul:Q.rul,rll:Q.rll,y:Q.y});
 /* 갈고리 손: [뿌리(−뒤로), 가운데 마디, 끝마디, 벌림, 손끝 방향 x y z, 손바닥이 보는 쪽 x y z]. 방향은 몸 기준(왼손), 오른손은 좌우를 뒤집는다 */
 const HOOK59=[-.20,.70,.85,1.0, .10,-.05,1, 0,-1,.25],FLAT59=[-.30,.60,.35,1.15, -.10,-.22,1, 0,-1,-.15],CLAW59=[-.40,.70,.85,1.35, .05,.10,1, 0,-.75,.65],HANG59=[-.05,.40,.45,.8, .05,-1,.15, 1,0,.2],WIDE59=[-.35,.45,.55,1.35, .15,.45,1, .75,-.35,.6],UP59=[-.30,.75,.85,1.2, .10,1,.35, .25,-.35,1],RISE59=[-.32,.62,.80,1.25, .22,-.62,.78, 0,-.75,-.60],GRIP59=[.25,1.05,1.0,.7, .10,.1,1, .3,-1,.2],mixH=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t)));
 const hq3=new T.Quaternion();
 function claw(h,len,c,s=0,jit=0,w=1){const sd=h==="l"?-1:1,B=sun.bones;FN.forEach((f,i)=>{const b=[0,1,2].map(k=>B[h+f+k]),L=len*(i===2?1.06:i===4?.92:i===0?.86:1),v=1+.10*(i-2),j=jit*(h1(Math.floor(s*11)+i*3.1+sd)-.5);
   b[1].position.copy(b[1].userData.rest).multiplyScalar(L);b[2].position.copy(b[2].userData.rest).multiplyScalar(L);
   b[0].quaternion.setFromEuler(he.set((i?c[0]:c[0]*.4)*v+j*.5,i?0:sd*.2,sd*c[3]*(i?(i-2.5)*.15:-.38),"XYZ"));b[1].quaternion.setFromEuler(he.set(c[1]*v+j,0,0));b[2].quaternion.setFromEuler(he.set(c[2]*v+j,0,0))});
  const b=B[h+"h"];hy.set(-sd*c[4],c[5],c[6]).normalize().negate();hz.set(-sd*c[7],c[8],c[9]).negate();hz.addScaledVector(hy,-hz.dot(hy)).normalize();hx.crossVectors(hy,hz);hq.setFromRotationMatrix(hm.makeBasis(hx,hy,hz));
  hq3.copy(B.pelvis.quaternion).multiply(B.chest.quaternion).multiply(B[h+"ua"].quaternion).multiply(B[h+"la"].quaternion).invert();hq3.multiply(hq);w<1?b.quaternion.slerp(hq3,w):b.quaternion.copy(hq3)}
 const maw=k=>{const g=clamp(k);sun.bones.head.scale.set(1-.06*g,1+.20*g,1+.10*g)};   // 소리칠 때 얼굴이 위아래로 늘어난다
 /* 머리를 플레이어에게 묶는다: 골반 · 가슴이 돌아간 만큼 되돌린다 */
 const lock=(P,k=1)=>{P.head=[P.head[0]-k*(P.pel[0]-P.p0+P.chest[0]-P.c0),P.head[1]-k*(P.pel[1]-P.p1+P.chest[1]-P.c1),P.head[2]-k*.6*(P.pel[2]-P.p2+P.chest[2]-P.c2)];return P};
 const base59=P=>({...P,p0:P.pel[0],p1:P.pel[1],p2:P.pel[2],c0:P.chest[0],c1:P.chest[1],c2:P.chest[2]});
 /* 1. 네 발로 덮쳐 온다 */
 function scuttle(ph,k=1){const o=base59(SCUTTLE),s=Math.sin(ph),c=Math.cos(ph),u=v=>Math.max(0,v);
  o.lua=[-.74,-.56+.46*u(c)*k,.80+.80*s*k];o.rua=[.74,-.56+.46*u(-c)*k,.80-.80*s*k];o.lla=[-.04,-1+.34*u(c)*k,.44+.62*s*k];o.rla=[.04,-1+.34*u(-c)*k,.44-.62*s*k];
  o.lul=[-.66,-.06+.30*u(-c)*k,.62-.70*s*k];o.lll=[-.16,-1,-.42-.40*u(-c)*k];o.rul=[.66,-.06+.30*u(c)*k,.62+.70*s*k];o.rll=[.16,-1,-.42-.40*u(c)*k];
  o.yl+=.040*Math.cos(2*ph+.6)*k;o.pel=[1.22+.06*Math.cos(2*ph)*k,.20*s*k,.13*c*k];o.chest=[.16-.06*Math.cos(2*ph)*k,-.26*s*k,-.16*c*k];o.sh=[.07+.06*u(c)*k,.07+.06*u(-c)*k];lock(o);o.head[2]+=.10*s;
  o.hl=mixH(FLAT59,HOOK59,u(c));o.hr=mixH(FLAT59,HOOK59,u(-c));return o}
/* 2. 사냥꾼 걸음: 몸통은 거의 멈춘 채 다리만 길게 뻗고, 고개가 뚝뚝 꺾인다 */
 function stalk(ph,s,tilt,near){let o=base59(stride(STALK,ph,.60,1.15,sun.leg,0));const q=Math.sin(ph),br=Math.sin(s*2.2);
  o.yl-=.05*Math.abs(Math.cos(ph));o.pel=[o.pel[0]+.05*Math.cos(2*ph),o.pel[1]*.5,o.pel[2]];o.chest=[o.chest[0]+.05*Math.cos(2*ph)+.03*br,o.chest[1]-.07*q,o.chest[2]+.04*q];lock(o);o.head[2]=tilt;
  o.lua=[-.92,.36+.10*br-.10*q,.10+.14*q];o.lla=[-.36+.08*br,.46-.10*q,.86];o.rua=[.86,-.20-.06*br,.52-.14*q];o.rla=[-.30,-.06+.10*Math.sin(s*3.1),1];o.sh=[.14+.03*br,.09-.03*br];
  o=mixP(o,legs({...GRAB59,yl:o.yl,pel:o.pel,chest:o.chest,head:o.head},o),near*.9);const f=.5+.5*Math.sin(s*4.3);o.hl=mixH(RISE59,WIDE59,.30*f+near*.6);o.hr=mixH(HOOK59,WIDE59,.45*(1-f)+near*.5);return o}
 /* 3. 부서진 걸음: 목이 꺾인 채 한 손은 바닥을 긁고, 한 손은 허공을 움켜쥔다. 멈칫하다 왈칵 다가온다 */
 function broken(ph,s,near){let o=base59(stride(BROKEN,ph,.34,.60,sun.leg,0));const q=Math.sin(ph),lur=Math.pow(Math.max(0,q),3),gr=Math.pow(.5+.5*Math.sin(s*2.7),2);
  o.rul=[.14,-1,mix(o.rul[2],-.26,.7)];o.rll=[.08,-1,-.26];o.yl-=.07*lur;o.pel=[o.pel[0]+.10*lur,o.pel[1]+.10*q,o.pel[2]+.13*q];o.chest=[o.chest[0]+.16*lur,o.chest[1]-.12*q,o.chest[2]-.12*q];lock(o,.85);o.head[2]+=.07*Math.sin(s*1.9);
  o.lua=[-.36,-1,.12-.30*q];o.lla=[-.20,-1,-.04-.22*q];o.rua=[.74,.10+.12*lur,.72+.16*lur];o.rla=[-.26+.10*q,.10,1];
  o=mixP(o,legs({...GRAB59,yl:o.yl,pel:o.pel,chest:o.chest,head:o.head,lua:o.lua,lla:o.lla},o),near*.9);o.hl=mixH(HANG59,FLAT59,.4);o.hr=mixH(WIDE59,GRIP59,gr);return o}
 // Reach outside the shoulders. No head-relative IK during the chase.
 function spring(P,w,t){
  const load=sm(t/.38)*(1-sm((t-.40)/.35)),bite=sm((t-.36)/.49);
  const grab=legs({...GRAB59,yl:mix(P.yl,-.20,bite)-load*.13,
   pel:[.34+.15*load,0,.05],chest:[.36+.14*bite,.09*load,-.04],
   head:[-.59-.14*load,-.04,.17-.22*bite],
   lua:[-.92,.03+.19*bite,.48+.31*bite],rua:[.89,-.11+.32*bite,.50+.30*bite],
   lla:[-.03,.05,1],rla:[.03,.02,1],hl:mixH(HOOK59,CLAW59,bite),hr:mixH(HOOK59,CLAW59,bite)},P);
  return mixP(P,grab,sm(w)*(.64+.36*bite))
 }
 function dodgePath(p,dx,dz,d){
  let best=null,len=0;
  for(const sign of [1,-1]){
   const x=sign*dz/d,z=-sign*dx/d;
   for(let i=1;i<=13;i++){
    const r=.12*i,X=p.x+x*r,Z=p.z+z*r;
    if(Z>=GZ-.66||!free(X,Z,.45))break;
    if(r>len){len=r;best={x:x*r,z:z*r,side:sign,t:0,q:0}}
   }
  }
  return best||{x:0,z:0,side:1,t:0,q:0}
 }
 /* 데었을 때: 활처럼 젖혀졌다가 바닥에 웅크려 뒤로 기며 노려본다 */
 function recoil(u,ph,s){const a=1-sm((u-.13)/.17),q=Math.sin(ph);let C={...CORNER};C.lua=[-.88,-.44,.44+.34*q];C.rua=[.86,-.30,.60-.34*q];C.lul=[-.74,-.16+.10*q,.62-.26*q];C.rul=[.74,-.20-.10*q,.56+.26*q];C.pel=[.98,.10+.10*q,.06*q];C.chest=[.42,.16-.12*q,-.06];C.head=[C.head[0],C.head[1],C.head[2]+.05*q];
  const o=mixP(C,ARCH59,u<.13?sm(u/.09):a);const k=clamp(a);if(k>.05)o.head=[o.head[0],o.head[1]+.7*k*(h1(s*30|0)-.5),o.head[2]+.7*k*(h1((s*30|0)+5)-.5)];o.hl=mixH(FLAT59,HOOK59,a);o.hr=mixH(FLAT59,HANG59,a);return o}
 /* 포효: 웅크렸다가 얼굴부터 들이민다 */
 function roar(t,s){const k=sm((t-.16)/.12),o=mixP({...CORNER,yl:-.50,ft:.8},ROAR59,k),j=k*Math.exp(-Math.max(0,t-.28)*1.4);o.head=[o.head[0]+.05*j*(h1(s*33|0)-.5),o.head[1]+.34*j*(h1((s*33|0)+7)-.5),o.head[2]+.40*j*(h1((s*33|0)+3)-.5)];o.hl=mixH(HOOK59,UP59,k);o.hr=mixH(HOOK59,UP59,k);o.maw=k*(.55+.45*Math.exp(-Math.max(0,t-.3)*1.2));return o}
 const KEEP=Object.keys(REST),bare=P=>Object.fromEntries(KEEP.map(k=>[k,P[k]])),full=P=>({hl:HOOK59,hr:HOOK59,maw:0,...P});
 /* 고개: 가만히 노려보다가 뚝, 다른 쪽으로 꺾인다 */
 const NECK={a:.2,to:.2,at:0};
 function neck(s,dt,big){if(s>NECK.at){NECK.at=s+rnd(1.1,2.7);const d=(NECK.to>0?-1:1)*rnd(.18,big);NECK.to=d;if(big>.4&&Math.abs(NECK.to-NECK.a)>.4)play("sun_crack"+N3(),{gain:.42*clamp(1.15-dist()*.08,.12,1),x:pan(),rate:rnd(.86,1.02),low:behind()?2200:0})}NECK.a+=(NECK.to-NECK.a)*(1-Math.exp(-dt*26));return NECK.a}
 /* 눈빛: 어둠 속에서만 눈 두 점이 희미하게 남는다 */
 const shine=(()=>{const g=new T.BufferGeometry(),v=[],n=10;for(const [x,y,z,r] of [[-.063,.244,.2440,.0085],[.062,.256,.2425,.0085]])for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;v.push(x,y,z,x+Math.cos(a)*r,y+Math.sin(a)*r*1.25,z,x+Math.cos(b)*r,y+Math.sin(b)*r*1.25,z)}g.setAttribute("position",new T.Float32BufferAttribute(v,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffe2a8,transparent:true,opacity:0,depthWrite:false,fog:false}));m.name="shine59";m.raycast=()=>{};m.visible=false;sun.bones.head.add(m);return m})();
 function eyes(dt,s){const p=sun.root.position,L=S.state==="cut"||S.state==="down"?1:lightOn(p,.45,2.2),d=dist(),blink=h1(Math.floor(s*2.3))>.93&&(s*2.3)%1<.25?0:1,k=(1-clamp(L*1.6))*clamp((13-d)/4)*blink*(sun.root.visible?1:0);shine.material.opacity+=(.62*k-shine.material.opacity)*(1-Math.exp(-dt*(blink?6:40)));shine.visible=shine.material.opacity>.02}
 /* 쓰러짐: 뒤꿈치를 축으로 통나무처럼 뒤로 넘어가 등을 대고 눕는다. a 는 기운 각도(0 선 자세, π/2 누움) */
 const HEEL=-.262,PY=1.1865,PZ=-.07,topple=(P,a)=>{const ry=PY,rz=PZ-HEEL,c=Math.cos(a),n=Math.sin(a);return{...P,yl:P.yl*c,y:P.y+ry*c+rz*n-PY,z:HEEL+rz*c-ry*n-PZ,pel:[P.pel[0]-a,P.pel[1],P.pel[2]]}};
 const REEL=pose({pel:[-.04,0,.03],chest:[-.26,.06,.05],head:[-.34,.10,.14],sh:[.05,.05],lua:[-1,.18,.42],lla:[-.62,.70,.52],rua:[1,.02,.46],rla:[.66,.62,.56],lul:[-.13,-1,.10],lll:[-.05,-1,-.16],rul:[.13,-1,-.10],rll:[.06,-1,-.20]});
 const TOWER59=pose({yl:-.04,pel:[.18,.06,0],chest:[.36,.10,-.04],head:[-.28,-.14,.44],sh:[.12,.08],lua:[-.62,-.66,.30],lla:[-.02,-.72,.72],rua:[.66,-.60,.42],rla:[-.04,-.50,.90],lul:[-.14,-1,.10],lll:[-.05,-1,-.16],rul:[.14,-1,-.06],rll:[.05,-1,-.14]});
 const TOPPLE=pose({chest:[.10,0,.02],head:[.30,0,.08],sh:[.03,.03],lua:[-.86,-.05,.80],lla:[-.42,.35,1],rua:[.90,.06,.74],rla:[.40,.45,.95],lul:[-.11,-1,.05],lll:[-.05,-1,-.05],rul:[.13,-1,.12],rll:[.05,-1,-.10],ft:0,fl:[-.05,0,0],fr:[.05,0,0]});
 const LIE=pose({y:-.072,chest:[.02,0,.02],head:[.02,.30,.10],lua:[-.81,-.71,-.03],lla:[-.42,-1,.05],rua:[.85,-.64,-.03],rla:[.67,-.52,.06],lul:[-.17,-1,.035],lll:[-.10,-1,.03],rul:[.24,-1,.055],rll:[.06,-1,.02],ft:0,fl:[.16,-.66,0],fr:[.12,.76,0]});

 function plantFeet(P,k){
  const tuck=sm(k/.44),rise=sm((k-.26)/.70),release=sm((k-.82)/.18);
  P.y=mix(-.818,-.044,rise)*(1-release)+P.y*release;
  P.yl*=release;P.z=mix(-.07,0,tuck)*(1-release)+P.z*release;P.ft=1;
  const rot=new T.Quaternion().setFromEuler(new T.Euler(...P.pel,"YXZ"));
  for(const side of [-1,1]){
   const b=sun.bones,h=side<0?"l":"r",u=h+"ul",l=h+"ll",f=h+"f";
   const a=b[l].userData.rest.length(),d=b[f].userData.rest.length();
   const hip=b[u].userData.rest.clone().applyQuaternion(rot).add(b.pelvis.userData.rest);
   hip.y+=P.y+P.yl*sun.leg;hip.z+=P.z;
   const dir=V(side*mix(.385,.245,tuck),.322,mix(.535,-.098,tuck)).sub(hip);
   const reach=clamp(dir.length(),.06,a+d-.0003);dir.normalize();
   const pole=V(side*mix(1.0,.27,rise),.63,1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   const dot=clamp((a*a+reach*reach-d*d)/(2*a*reach),-1,1);
   const thigh=dir.clone().multiplyScalar(dot).addScaledVector(pole,Math.sqrt(1-dot*dot));
   const shin=dir.multiplyScalar(reach).addScaledVector(thigh,-a).normalize();
   for(const [key,segment] of [[u,thigh],[l,shin]])P[key]=segment.lerp(V(...P[key]).normalize(),release).normalize().toArray();
  }
 }
 function sunCut(){
  const back=H.pose(),me=camera.position.clone(),zone=v=>{body.dataset.state=v?"S2":"E";world.endMix236=v?0:1};
  sun.root.visible=false;sun.root.position.copy(seat.p);sun.root.rotation.set(0,seat.y,0);sun.pose(SIT);freeHands();fingers("l");fingers("r");S.state="cut";S.n=0;
  const F=V(Math.sin(seat.y),0,Math.cos(seat.y)),R=V(F.z,0,-F.x),spot=(f,r,y)=>V(seat.p.x+F.x*f+R.x*r,y,seat.p.z+F.z*f+R.z*r);
  const toGate=Math.atan2(GX-me.x,GZ-me.z)+Math.PI,T1=.62,T15=2.16,T2=4.30,T3=5.18,T4=6.27,len=8.60;
  startCut({len,run(c,s){
   const t=c.t;
   at(c,"a",0,()=>{play("sun_static",{gain:.75});hurt(.30,270,{hit:.15})});
   if(t<T1){camera.position.copy(me);camera.rotation.set(back.pitch,back.yaw,(h1(s*30|0)-.5)*.03,"YXZ");const on=h1(s*17|0)>.45;light(tmp.set(me.x+.2,me.y-.2,me.z),tmp2.set(me.x-Math.sin(back.yaw)*4,1.1,me.z-Math.cos(back.yaw)*4),on?5.5:0);jig(.02,s);return}
   if(t<T3)at(c,"zone",T1,()=>zone(true));
   if(t<T3){
    const wake=sm((t-1.42)/.82),rise=sm((t-2.22)/1.88),push=sm((t-T2)/.88);
    const sweep=sm((t-1.56)/.68),near=sm((t-T1)/1.95),snap=sm((t-3.64)/.32);
    if(world.sunBand)world.sunBand.value=sweep>0&&sweep<1?mix(2.04,.001,sweep):-1;
    sun.root.visible=world.sunBand?sweep>0:sweep>.5;
    for(const o of dolls)o.visible=world.sunBand?sweep<1:sweep<=.5;
    at(c,"fiber",1.62,()=>{play("sun_crack0",{gain:.48});petal(seat.p,9)});
    at(c,"rise",T15,()=>play("sun_rise",{gain:.75}));
    at(c,"neck",3.76,()=>{play("sun_crack0",{gain:.65});petal(seat.p,6)});
    const k=clamp((t-2.17)/1.95),curl=sm(k/.38),up=sm((k-.22)/.56);
    const seated={...SIT,y:-.698,fl:[-1.03,-.28,0],fr:[-1.01,.30,0],
      lul:[-.40,.07,.86],rul:[.40,.08,.86],lll:[-.29,-.39,.97],rll:[.29,-.40,.97]};
    let P=blend(seated,{...CROUCH,chest:[.43,.05,.03]},curl);
    P=blend(P,{...LIMP59,chest:[.65,.08,.11],head:[-.14,0,.17]},up);P=blend(P,TOWER59,sm((k-.61)/.39));
    const hang=sm((k-.18)/.38)*(1-snap);
    plantFeet(P,k);P.head=[mix(P.head[0]-.34*(1-curl),-.29,hang),P.head[1]+.12*(1-snap),P.head[2]+.22*(1-curl)+.11*hang*Math.sin(k*12)];
    P.chest=[P.chest[0],P.chest[1]+.09*hang,P.chest[2]+.09*Math.sin(k*9)*hang];
    const snarl=sm((t-T2)/.36);
    P=mixP({...P,hl:mixH(HANG59,HOOK59,snap),hr:mixH(HANG59,HOOK59,snap),maw:0},{...ROAR59,hl:CLAW59,hr:CLAW59,maw:.74},snarl);
    sun.root.position.copy(seat.p).addScaledVector(F,.48*push);
    sun.root.scale.setScalar(.94+.06*up);freeHands();sun.pose(P);
    sun.bones.head.scale.setScalar(1.52-.52*sm(k/.66)+.055*snarl);
    for(const h of ["l","r"])claw(h,1+.12*snap,P["h"+h],s,.06);
    sun.u.slip36.value=0;
    const y=mix(1.04,1.61,rise)+.31*push;
    aim(spot(3.48-.89*near-.86*push,-.86+.36*near+.46*push,.89-.26*near+.72*push),spot(.12+.5*push,0,y));
    camera.fov=49+6*rise+3*push;
    const dim=Math.sin(Math.PI*wake);
    light(spot(1.96,.98,1.73),spot(0,0,y),8.8-7.55*dim+1.5*rise,.024);
    at(c,"roar",T2+.13,()=>{play("sun_roar",{gain:.84});hurt(.2,200,{hit:.1})});
    jig(.002+.009*snarl,s);return}
   at(c,"home",T3,()=>{if(world.sunBand)world.sunBand.value=-1;sun.root.scale.setScalar(1);maw(0);zone(false);sun.u.slip36.value=0;sun.root.rotation.y=Math.PI;hurt(.7,420,{hit:.5})});
   // 내 자리에서 뒤를 돌아본다: 철문으로 달려와 두드린다
   const wh=sm((t-T3)/.34),off=sm((t-len+.62)/.6);camera.position.copy(me);const y0=back.yaw+(t<T3+.4?.55*(1-wh)*Math.sign(angle(toGate,back.yaw)||1):0),yy=toGate+angle(toGate,back.yaw)*off;
   camera.rotation.set(mix(.03,back.pitch,off),yy,0,"YXZ");camera.fov=mix(48,save.fov,off);
   const run=clamp((t-T3)/(T4-T3)),p=sun.root.position;
   if(run<1){p.set(mix(-1.2,GATEP.x,run),0,mix(-4.8,GATEP.z,run));sun.root.rotation.y=mix(Math.atan2(GATEP.x+1.2,GATEP.z+4.8),Math.PI,sm((run-.60)/.40));S.ph=run*Math.PI*6.2;{const ready=mixP(scuttle(S.ph),{...UPARM59,hl:HOOK59,hr:HOOK59},sm((run-.59)/.27));
     const P=mixP(ready,SLAM59,sm((run-.86)/.14));freeHands();sun.pose(P);claw("l",1,P.hl,s,.1);claw("r",1,P.hr,s,.1)}for(let i=0;i<6;i++)at(c,"f"+i,T3+(i+.5)/6.2*(T4-T3),()=>step(.9))}
   else{p.copy(GATEP);sun.root.rotation.y=Math.PI;poundPose(t-T4,s);at(c,"b0",T4,()=>{bang(1,true);hurt(.8,420,{hit:.7})});at(c,"b1",T4+.62,()=>{bang(.9);hurt(.4,240)});at(c,"b2",T4+1.18,()=>bang(.95));at(c,"r2",T4+1.0,()=>play("sun_breath",{gain:.5,x:0}))}
   light(tmp.set(me.x-Math.sin(yy)*.2+.16,me.y-.18,me.z-Math.cos(yy)*.2),tmp2.set(me.x-Math.sin(yy)*4,1.25,me.z-Math.cos(yy)*4),6.4,.08);
   jig(.05*Math.max(0,shakeGate-.3),s)
  },end(){if(world.sunBand)world.sunBand.value=-1;sun.root.scale.setScalar(1);sun.root.position.copy(GATEP);sun.root.rotation.y=Math.PI;W4.cut36=null;zone(false);for(const o of dolls)o.visible=false;sun.root.visible=true;maw(0);S.state="pound";S.t=len-T4;S.next=2.4-S.t;sun.u.slip36.value=0}})
 }
 /* 두 주먹으로 번갈아 두드린다. 이때 손은 멀쩡하다 */
 const slamOther=mirror(SLAM59),readyOther=mirror(UPARM59);
 function poundPose(t,s){
  const c=(t%.6)/.6,odd=Math.floor(t/.6)%2;
  // Start from the fist still on the grille, draw the opposite shoulder back, strike on the next beat.
  const impact=odd?slamOther:SLAM59,next=odd?SLAM59:slamOther;
  const wind=blend(impact,odd?UPARM59:readyOther,sm((c-.09)/.60));
  const P=blend(wind,next,sm((c-.69)/.31));
  P.head=[P.head[0],P.head[1]+.10*Math.sin(s*2.1),P.head[2]+.18*Math.sin(s*1.4)];
  S.beat=P;freeHands();sun.pose(shake(P,s,.009+.016*(1-sm(c/.2))));
  fingers("l",1,1.05,0);fingers("r",1,1.05,0)
 }
 const N3=()=>Math.random()*3|0;
 function step(k=1){const d=dist(),far=d>7||!los(sun.root.position.x,sun.root.position.z,camera.position.x,camera.position.z);S.steps++;const g=k*clamp(1.12-d*.052,.16,1);play("sun_step"+(S.steps%3),{gain:g,x:pan()*.9,rate:rnd(.92,1.02),low:far?clamp(2400-d*95,420,2400):0});if(d<4.2)hurt(.10+.10*(4.2-d),160,{x:pan()})}
 const knuckle=(g=.8)=>play("sun_crack"+N3(),{gain:g,x:rnd(-.3,.3),rate:rnd(.9,1.12)});
 const HEAVE=pose({yl:-.16,pel:[.34,0,0],chest:[.42,0,0],head:[-.42,0,0],lua:[-.36,-.62,.80],lla:[-.02,-.34,1],rua:[.36,-.62,.80],rla:[.02,-.34,1],lul:[-.20,-1,.52],lll:[-.05,-1,-.40],rul:[.20,-1,.52],rll:[.05,-1,-.40]}),HOLD=pose({chest:[-.06,0,0],head:[.24,0,0],lua:[-.52,1,.16],lla:[-.04,1,.10],rua:[.52,1,.16],rla:[.04,1,.10]});

 /* ── 손가락 컷신: 창살을 쥔 손 → 마디가 뚝뚝 늘어나며 창살 사이로 넘어옴 → 바닥에 손 그림자가 길어짐 → 철문을 걸어 들어 올리고 들어옴 ── */
 function handCut(){
  const back=H.pose(),me=camera.position.clone(),A1=2.75,A2=4.65,A3=7.55,len=8.35;S.state="cut";lockExit();const p=sun.root.position;p.copy(GATEP);sun.root.rotation.y=Math.PI;sun.root.visible=true;for(const o of dolls)o.visible=false;
  let bars=true;const barShade=v=>{if(v===bars)return;bars=v;gateGroup.traverse(o=>{if(o.isMesh)o.castShadow=v})};   // 손 그림자가 읽히도록 이 장면에서만 창살 그림자를 뺀다
  const grow=t=>{let v=1;for(const [a,b] of [[.62,.34],[1.10,.42],[1.62,.52],[2.16,.62]])v+=b*sm((t-a)/.20);return v};
  const HL=V(GX+.56,1.56,GZ+.115),HR=V(GX-.44,1.40,GZ+.115),FW=V(.02,.40,-1),FW2=V(-.05,.30,-1),PD=V(0,-1,-.4),stand=V(GX+.18,1.6,GZ-6.15);
  startCut({len,run(c,s){
   const t=c.t;
   if(t<A1){ // 손: 창살 사이로 손가락이 하나씩 길어져 카메라 쪽으로 넘어온다
    const L=grow(t),e=sm(t/.5),tap=.10*Math.sin(s*2.3);let P=pose({pel:[.10,0,0],chest:[.18,0,.03],head:[.16+.10*sm((t-1)/1),.10*Math.sin(t*1.1),.30*sm((t-.5)/1.6)],sh:[.03,.03]});p.z=GATEP.z-.02;p.x=GATEP.x-.02;
    reach(shake(P,s,.006),[{h:"l",at:HL,along:FW,palm:PD,el:[-1,-.5,-.1]},{h:"r",at:HR,along:FW2,palm:PD,el:[1,-.6,-.1]}]);
    const cr=mix(.55,.34+.22*Math.sin(t*2.1),sm((t-.5)/1.2));fingers("l",L,cr+.10*Math.sin(t*3.1),.55,s,.10);fingers("r",mix(1,L,sm((t-.9)/.5)),cr,.55,s,.10);
    aim(tmp.lerpVectors(V(GX+1.12,1.50,GZ-.66),V(GX+1.02,1.42,GZ-1.52),sm(t/A1)),tmp2.lerpVectors(V(GX+.52,1.54,GZ),V(GX+.22,1.60,GZ+.10),sm(t/A1)));camera.fov=mix(34,46,sm(t/A1));
    light(V(GX+1.35,1.05,GZ-2.1),V(GX+.28,1.56,GZ),h1(s*17|0)>.10?11:5,.03);
    [.62,1.10,1.62,2.16].forEach((q,i)=>at(c,"k"+i,q,()=>{knuckle(.75+.08*i);hurt(.22+.12*i,220);for(let j=0;j<5;j++)puff(HL.x+rnd(-.2,.2),HL.y+rnd(-.1,.1),HL.z-.1,rnd(-.1,.1),-.1,rnd(-.3,-.05),rnd(.006,.016),rnd(.2,.5),rnd(.5,1.1),1.6)}));at(c,"br",.1,()=>play("sun_breath",{gain:.7}));return}
   if(t<A2){ // 바닥: 등 뒤의 불빛에 비친 손 그림자가 내 발밑까지 길어진다
    const u=t-A1,k=sm(u/1.5);p.set(GX,0,GZ+.50);reach(shake(pose({pel:[.03,0,0],chest:[.02,0,0],head:[.06,0,.20*Math.sin(u*1.7)]}),s,.006),[{h:"l",at:V(GX+.86,1.02+.05*k,GZ+.10),along:V(.16,1,-.10),palm:V(0,-.1,-1),el:[-1,-.6,0]},{h:"r",at:V(GX-.86,1.08+.05*k,GZ+.10),along:V(-.16,1,-.10),palm:V(0,-.1,-1),el:[1,-.6,0]}]);
    const L=mix(1.15,2.75,k);fingers("l",L,.10+.12*Math.sin(u*3.1),.75+.35*k,s,.06);fingers("r",L,.10+.12*Math.sin(u*3.1+1.1),.75+.35*k,s,.06);
    aim(tmp.lerpVectors(V(GX+.30,2.05,GZ-4.55),V(GX+.10,2.30,GZ-5.05),k),tmp2.lerpVectors(V(GX,.20,GZ-1.2),V(GX,.05,GZ-1.75),k));camera.fov=52;
    barShade(false);light(V(GX,3.12,GZ+2.75),V(GX,.35,GZ-1.4),36,.10);at(c,"low",A1,()=>{play("sun_rise",{gain:.45,rate:.8});knuckle(.5)});at(c,"k5",A1+.8,()=>knuckle(.55));return}
   barShade(true);
   if(t<A3){ // 문: 길어진 손가락을 아래 살에 걸고 세 번에 나눠 들어 올린 뒤, 밑으로 들어온다. 나는 뒷걸음친다
    const u=t-A2,y=.42*sm((u-.12)/.26)+.62*sm((u-.52)/.28)+1.36*sm((u-.98)/.46),drop=clamp((u-2.42)/.30);gateGroup.position.y=(u<2.42?y:2.40*(1-drop*drop));if(u>.1&&u<1.45)gateGroup.position.x=.012*Math.sin(s*57);else gateGroup.position.x=0;
    const k=clamp(y/2.4),inn=sm((u-1.45)/.95),z=mix(GATEP.z+.02,GZ-1.35,inn);p.set(GX+.02,0,z);
    let P=blend(HEAVE,UPARM,sm(k*1.05));P=blend(P,HOLD,sm((k-.55)/.45));if(u>1.45){S.ph=inn*Math.PI*2.2;P=stride(blend({...HOLD,pel:[.20,0,0],chest:[.30,0,0],head:[-.35,0,.12]},STALK,sm((u-1.80)/.36)),S.ph,.40,.9,sun.leg,.1)}
    const gy=gateGroup.position.y+.10;if(u<2.0){const w=1-sm((u-1.75)/.25),X=.42;reach(shake(P,s,.02+.03*(1-k)),[{h:"l",at:tmp.set(GX+X,gy,GZ+.10).clone(),along:V(0,-.15,-1),palm:V(0,1,0),w,el:[-1,-.2,.2]},{h:"r",at:V(GX-X,gy,GZ+.10),along:V(0,-.15,-1),palm:V(0,1,0),w,el:[1,-.2,.2]}])}else{freeHands();sun.pose(shake(P,s,.02))}
    const L=mix(3.0,2.1,sm((u-1.6)/.8));fingers("l",L,mix(.62,.26,sm((u-1.8)/.4)),.5,s,.08);fingers("r",L,mix(.62,.26,sm((u-1.8)/.4)),.5,s,.08);if(u>2.0){const w=sm((u-2.0)/.4);claw("l",L,HOOK59,s,.1,w);claw("r",L,HOOK59,s,.1,w)}
    camera.position.lerpVectors(V(GX+.32,1.42,GZ-2.55),stand,sm((u-.4)/2.4));camera.position.y+=.03*Math.sin(u*9)*sm(u-.4);camera.up.set(0,1,0);camera.lookAt(tmp2.set(p.x,mix(1.05,1.62,sm(u/1.3)),Math.min(p.z,GZ)));camera.fov=mix(56,62,sm(u/2.5));
    light(tmp.set(camera.position.x+.18,camera.position.y-.24,camera.position.z+.1),tmp2.set(p.x,1.35,p.z),h1(s*15|0)>.14?10:3.5,.06);
    if(u>.12&&u<1.5&&Math.random()<.5)puff(GX+rnd(-1.8,1.8),gateGroup.position.y+.03,GZ,rnd(-.1,.1),-.1,rnd(-.1,.1),rnd(.008,.026),rnd(.2,.5),rnd(.5,1.1),2.4);
    at(c,"hv",A2+.05,()=>{play("gate_heave",{gain:.95});hurt(.5,300,{hit:.3})});for(let i=0;i<2;i++)at(c,"s"+i,A2+1.7+i*.42,()=>step(1));
    at(c,"slam",A2+2.72,()=>{play("gate_slam",{gain:1});shakeGate=1;groundDust(60);hurt(.75,420,{hit:.5})});jig(.012+.09*Math.max(0,shakeGate-.2),s);return}
   // 고개를 갸웃하다가 팔을 벌리고 소리친다
   const u=t-A3,k=sm(u/.18);gateGroup.position.y=0;gateGroup.position.x=0;freeHands();p.set(GX+.02,0,GZ-1.35);sun.root.rotation.y=Math.atan2(stand.x-p.x,stand.z-p.z);{const P=mixP(full(STALK),roar(u,s),sm(u/.12));S.last=P;sun.pose(P);claw("l",2.1,P.hl,s,.3);claw("r",2.1,P.hr,s,.3);maw(P.maw)}
   camera.position.copy(stand);camera.lookAt(tmp2.set(p.x,1.6,p.z));camera.fov=mix(62,save.fov,sm((u-.4)/.4));light(tmp.set(stand.x+.18,stand.y-.24,stand.z+.1),tmp2,11,.06);jig(.03*(1-sm((u-.4)/.4)),s);at(c,"roar",A3+.14,()=>{play("sun_roar",{gain:.95});hurt(.9,700,{hit:.8})})
  },end(){barShade(true);maw(0);S.key=-1;W4.cut36=null;gateGroup.position.y=0;gateGroup.position.x=0;camera.position.copy(stand);const p=sun.root.position,y=Math.atan2(-(p.x-stand.x),-(p.z-stand.z));H.look(y,0);sun.root.rotation.y=y+Math.PI;S.state="chase";S.n=0;S.t=0;S.on=0;S.back=0;S.w=0;S.was=0;S.gone=0;S.ph=0;S.wait=.22;S.evaded=false;S.dodge=null;S.len=2.1}})
 }
 function walkTo(x,z,v,dt,wall,L=1.12){const p=sun.root.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.12)return true;const m=Math.min(d,v*dt),sx=dx/d*m,sz=dz/d*m;if(!wall||free(p.x+sx,p.z,.34)||p.z>-14.6)p.x+=sx;if(!wall||free(p.x,p.z+sz,.34)||p.z>-14.6)p.z+=sz;
  const was=Math.floor(S.ph/Math.PI);S.ph+=v*dt/L*Math.PI;if(Math.floor(S.ph/Math.PI)!==was)step(S.n===2?.7:1);return false}
 /* 2초씩 세 번 비추면 쓰러진다. 달려듦 → 빠른 걸음 → 걷다시피. v 빠르기, lit 빛을 받을 때 느려지는 정도, L 보폭, len 손가락 */
 const HUNT=[{v:3.55,lit:.40,L:1.30,len:2.1},{v:1.95,lit:.46,L:1.12,len:1.75},{v:.92,lit:.58,L:.86,len:1.6}];
 function villain(dt,s){
  if(S.state==="seat"||S.state==="cut"||S.state==="gone")return;
  S.t+=dt;const p=sun.root.position,c=camera.position,d=dist();
  if(S.state==="pound"){
   poundPose(S.t,s);if((S.next-=dt)<=0){S.next+=.60;bang(.78)}
   if(c.z>GZ-2.15&&Math.abs(c.x-GX)<1.9)S.armed+=dt;else S.armed=Math.max(0,S.armed-dt);
   if(S.armed>.28){S.state="stare";S.t=0;play("sun_breath",{gain:.75,x:pan()});hurt(.34,1100)}
  }else if(S.state==="stare"){ // 두드리기를 멈추고 창살 사이로 내려다본다
   const k=sm(S.t/.6);p.x=mix(GATEP.x,GATEP.x-.02,k);let P=blend(S.beat||SLAM59,LEAN,k);
   P.head=[mix(P.head[0],.30,k),mix(P.head[1],clamp(-(c.x-p.x)*.5,-.5,.5),k),mix(P.head[2],.40*Math.sin(S.t*1.6),k)];freeHands();sun.pose(shake(P,s,.006));fingers("l",1,mix(1.05,.35,k),.3*k);fingers("r",1,mix(1.05,.35,k),.3*k);sun.root.rotation.y=Math.PI;
   if(S.t>.95)handCut()
  }else if(S.state==="chase"){
   const NEED=2,M=HUNT[S.n],L=lightOn(p,S.n===0?.45:.9,2.2),full_=L>.55&&!dark36&&!S.dodge&&S.back<=0&&!(S.wait>0);S.near=d<3.4;
   if(dark36){S.dark-=dt;if(S.dark<=0)dark36=false}
   if(full_){S.on+=dt;S.gone=0;if(!S.was){play("ghost_wince",{gain:.6,x:pan(),rate:.62});hurt(.18,200)}S.was=1;if(Math.random()<dt*(3+7*S.on))petal(p,1)}else{S.gone+=dt;if(S.gone>.35)S.was=0;if(!S.dodge)S.on=Math.max(0,S.on-dt*.5)}
   S.daze=Math.max(0,(S.daze||0)-dt);S.w+=((full_?1:0)-S.w)*(1-Math.exp(-dt*(full_?7:3)));
   const heat=clamp(S.on/NEED);sun.u.burn36.value=full_?.35:0;sun.u.slip36.value=0;
   const dx=c.x-p.x,dz=c.z-p.z,face_=Math.atan2(dx,dz);let P;
   if(S.n===1&&full_&&!S.evaded&&S.on>.48){
    S.dodge=dodgePath(p,dx,dz,Math.max(.01,d));S.evaded=true;
   }
   if(S.dodge){
    const a=S.dodge;a.t+=dt;const u=clamp(a.t/.87),q=sm((u-.13)/.65);
    go36(p,(q-a.q)*a.x,(q-a.q)*a.z);a.q=q;
    const dip=Math.sin(u*Math.PI),sway=a.side*dip;
    S.ph+=dt*6.5;P=stalk(S.ph,s,-sway*.29,0);
    P.yl-=.24*dip;P.pel=[.29,.36*sway,-.22*sway];P.chest=[.32,-.43*sway,.15*sway];
    P.head=[-.45,-.13*sway,-.26*sway];P.lua=[-.92,-.29,.42];P.rua=[.92,-.23,.39];
    if(u>.24&&!a.step){a.step=1;step(.86);petal(p,5)}
    if(u>=1){S.dodge=null;S.t=.14;step(.58)}
   }else if(S.back>0){ // 빛에 데어 비틀거리며 물러난다. 그사이 손전등이 잠깐 꺼진다
    S.back-=dt;const u=1.45-S.back,v=2.5*Math.exp(-u*2.1);go36(p,-dx/d*v*dt,-dz/d*v*dt);S.ph-=v*dt/1.0*Math.PI;P=recoil(u/1.45,S.ph,s);if(S.back<=0){S.on=0;S.w=0;S.t=0;S.wait=S.n===1?.30:.15;play("sun_breath",{gain:.6,x:pan()})}
   }else if(S.wait>0){S.wait-=dt;P=S.n===0?{...full(CORNER),hl:FLAT59,hr:FLAT59,yl:-.72}:S.n===1?stalk(S.ph,s,neck(s,dt,.6),0):broken(S.ph,s,0)}
   else{
    const ramp=sm(S.t/.45),v=M.v*(EASE57?.84:1)*ramp*mix(1,M.lit,clamp(S.w*1.25))*(S.daze>0?.2:1)*(dark36?1.08:1)*(S.n===2?.62+.76*Math.pow(Math.max(0,Math.sin(S.ph)),2):S.n===1?.80+.95*(S.surge=clamp((S.surge||0)+((s%1.9)<.42?dt*7:-dt*3.2))):1);walkTo(c.x,c.z,Math.min(v,Math.max(0,(d-1.98*S.w)/Math.max(.001,dt))),dt,true,M.L);
    const near=sm((3.1-d)/1.5);
    if(S.n===0)P=mixP(scuttle(S.ph,.35+.65*ramp),{...GRAB59,yl:-.30,hl:WIDE59,hr:WIDE59},near*.92);   // 덮치기 직전에 몸을 일으켜 두 손을 벌린다
    else if(S.n===1){P=stalk(S.ph,s,neck(s,dt,.7),near);const g=S.surge*(1-near);P.yl-=.10*g;P.pel=[P.pel[0]+.12*g,P.pel[1],P.pel[2]];P.chest=[P.chest[0]+.12*g,P.chest[1],P.chest[2]];P.head=[P.head[0]-.24*g,P.head[1],P.head[2]]}
    else{P=broken(S.ph,s,near);P.head=[P.head[0],P.head[1],P.head[2]+.5*neck(s,dt,.42)]}
    if(S.w>.01)P=spring(full(P),S.w,heat);
   }
   P=full(P);{const key=S.n*4+(S.dodge?3:S.back>0?1:S.wait>0?2:0);if(key!==S.key){S.from=S.last||P;S.xt=0;S.xd=S.back>0?.21:S.dodge?.14:.32;S.key=key}S.xt+=dt;if(S.xt<S.xd)P=mixP(S.from,P,sm(S.xt/S.xd));S.last=P}   // 상태가 바뀔 때 자세가 튀지 않게 이어 붙인다
   if(S.jolt&&s-S.jolt<.34&&S.back<=0){const j=s-S.jolt,w=j<.06?sm(j/.06):1-sm((j-.10)/.24);P={...P,yl:P.yl-.10*w,head:[P.head[0]+.34*w,P.head[1]-.40*w,P.head[2]+.36*w],chest:[P.chest[0]+.10*w,P.chest[1]+.24*w,P.chest[2]],sh:[P.sh[0]+.05*w,P.sh[1]+.05*w]}}
   sun.root.rotation.y+=angle(sun.root.rotation.y,face_)*(1-Math.exp(-dt*(S.n===0?9:5)));freeHands();sun.pose(P);S.len=(S.len||2.1)+(M.len-(S.len||2.1))*(1-Math.exp(-dt*2));const jt=S.back>0?.5:S.n===0?.08:.12+.09*S.w;claw("l",S.len,P.hl,s,jt);claw("r",S.len,P.hr,s,jt);maw(S.back>0?.9*Math.exp(-(1.45-S.back)*2.4):.35*S.w*heat);
   if((S.breath=(S.breath||1)-dt)<0){S.breath=S.n===2?rnd(1.5,2.2):rnd(2.4,3.6);play("sun_breath",{gain:.6*clamp(1.2-d*.08,.2,1),x:pan(),low:behind()?1500:0})}
   if(!S.told){S.told=true;H.hud.showNotice("해바라기를 2초씩 세 번 비추면 쓰러집니다",5200)}
   if(S.on>=NEED&&S.back<=0){
    S.on=0;if(S.n===2){S.state="lastRush";S.t=0;S.fromRush=P;S.rush=0;S.thud=0;S.knee=0;S.lay=undefined;S.free=0;dark36=false;petal(p,46);play("sun_roar",{gain:.8,x:pan(),rate:.8});hurt(.5,700);return}
    S.n++;S.back=1.45;S.surge=0;dark36=true;S.dark=.75;play("sun_roar",{gain:.62,x:pan(),rate:S.n===1?1.02:.9});play("sun_static",{gain:.32});hurt(.6,520,{hit:.4});petal(p,34);H.hud.showNotice(S.n===1?"해바라기가 휘청였습니다. 두 번 남았습니다":"한 번 남았습니다",2600)}
   if(d<1.02&&!S.dodge&&S.w<.55&&S.back<=0){caught(s);return}
  }else if(S.state==="lastRush"){
   const t=S.t,w=sm(t/.38),burst=sm((t-.40)/.45),snap=sm((t-.25)/.23);
   let P=mixP(S.fromRush,{...CORNER,yl:-.46,hl:HOOK59,hr:HOOK59},w);
   P=mixP(P,{...ROAR59,hl:CLAW59,hr:CLAW59},snap);
   P=mixP(P,{...GRAB59,yl:-.15,lla:[-.07,.05,1],rla:[.07,.05,1],hl:CLAW59,hr:CLAW59},burst);
   const dx=c.x-p.x,dz=c.z-p.z,l=Math.max(.01,Math.hypot(dx,dz)),v=Math.min(Math.max(0,l-1.51),1.28*(burst-S.rush));
   go36(p,v*dx/l,v*dz/l);S.rush=burst;
   sun.root.rotation.y+=angle(sun.root.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-dt*6));
   freeHands();sun.pose(P);maw(.32+.49*snap);claw("l",S.len,P.hl,s,.08);claw("r",S.len,P.hr,s,.08);
   if(t>.86){
    S.state="down";S.t=0;S.P=bare(P);S.hq=[sun.bones.lh.quaternion.clone(),sun.bones.rh.quaternion.clone()];
    play("sun_crack0",{gain:.7,x:pan()});petal(p,21);
   }
  }else if(S.state==="down"){ // 뒤로 비틀거리다가 통나무처럼 넘어가 등을 대고 눕는다. 손가락이 원래 길이로 오그라들면 비상구가 다시 열린다
   const t=S.t,T0=1.12,T1=1.80,END=1.555;
   if(S.lay===undefined){ // 넘어질 자리: 등 뒤로 2.4미터가 비어 있는 쪽 가운데, 보는 쪽에서 비스듬한(50도 안팎) 자리를 고른다. 똑바로 뒤로 넘어가면 신발 밑창만 보인다
    S.aim=0;S.was_=null;
    const y0=sun.root.rotation.y,low=(x,z)=>!inRoom(x,z)||data.obstacles.some(o=>o[4]<.5&&o[5]>.12&&x>o[0]-.24&&x<o[1]+.24&&z>o[2]-.24&&z<o[3]+.24);let best=-1;
    for(const o of [.9,-.9,.65,-.65,1.15,-1.15,.4,-.4,1.4,-1.4,0,1.8,-1.8,2.3,-2.3,3.1]){const y=y0+o,bx=-Math.sin(y),bz=-Math.cos(y);let n=0;for(const r of [.4,.8,1.2,1.6,2,2.35,2.7]){const x=p.x+bx*r,z=p.z+bz*r;if(low(x,z)||Math.hypot(x-c.x,z-c.z)<.75)break;
      n++;if(r>=1.2&&r<=2.35)for(const v of [-1.13,-.68,.68,1.13])if(low(x+bz*v,z-bx*v))n-=.71}n-=Math.abs(Math.abs(o)-.9)*(Math.abs(o)<.9?1.1:.7);if(n>best){best=n;S.lay=y}}}
   sun.root.rotation.y+=angle(sun.root.rotation.y,S.lay)*(1-Math.exp(-dt*5.5));
   // 시선: 넘어가는 몸을 따라 천천히 내려간다. 보는 사람이 직접 돌리면 그 자리에서 손을 뗀다. 등지고 있을 때는 건드리지 않는다
   if(t>T0-.05&&t<T1+1.5&&!S.aim&&!H.reduced.matches){const q=H.pose(),w=S.was_;if(w&&Math.abs(angle(w[0],q.yaw))+Math.abs(w[1]-q.pitch)>.004)S.aim=1;else{const r=1.15,bx=p.x-Math.sin(S.lay)*r,bz=p.z-Math.cos(S.lay)*r,D=Math.hypot(bx-c.x,bz-c.z),ty=Math.atan2(-(bx-c.x),-(bz-c.z)),dy=angle(q.yaw,ty);if(Math.abs(dy)>1.1)S.aim=1;else{const tp=clamp(Math.atan2(.18-c.y,Math.max(1.1,D))-.10,-.72,0),g=(1-Math.exp(-dt*3.1))*sm((t-T0+.05)/.45);H.look(q.yaw+dy*.85*g,q.pitch+(tp-q.pitch)*g);const v=H.pose();S.was_=[v.yaw,v.pitch]}}}
   const bk=t>.22&&t<T0?.62*Math.sin((t-.22)/(T0-.22)*Math.PI):0;if(bk){go36(p,-Math.sin(S.lay)*bk*dt,-Math.cos(S.lay)*bk*dt);S.ph-=bk*dt/.40*Math.PI}
   let P=blend(S.P||JOLT,JOLT,sm(t/.12));const w=sm((t-.22)/.34),wob=Math.exp(-Math.max(0,t-T0)*6);
   let R=stride(REEL,S.ph,.24*(1-sm((t-T0+.2)/.2)),.7,sun.leg,.12);R.chest=[R.chest[0]+.10*Math.sin(t*7.1)*wob,R.chest[1]+.12*Math.sin(t*5.3)*wob,R.chest[2]+.10*Math.sin(t*6.2)*wob];const fl=Math.sin(t*11)*.30*wob;R.lua=[R.lua[0],R.lua[1]+fl,R.lua[2]];R.rua=[R.rua[0],R.rua[1]-fl,R.rua[2]];P=blend(P,R,w);
   if(t>T0-.12)P=blend(P,TOPPLE,sm((t-T0+.12)/.34));
   const k=clamp((t-T0)/(T1-T0)),after=t-T1,hop=after>0?Math.abs(Math.sin(after*Math.PI/.25))*Math.exp(-after*8.5):0;let a_=END*Math.pow(k,2.35)-.085*hop;
   if(t>T1-.10)P=blend(P,LIE,sm((t-T1+.10)/.42));
   if(after>0){P.head=[P.head[0]+.16*hop,P.head[1],P.head[2]];const lift=.30*hop;P.lla=[P.lla[0],P.lla[1],P.lla[2]+lift];P.rla=[P.rla[0],P.rla[1],P.rla[2]+lift];P.lll=[P.lll[0],P.lll[1],P.lll[2]+lift*.4];const tw=Math.exp(-(((after-2.1)/.07)**2))+.6*Math.exp(-(((after-2.35)/.06)**2));P.rla=[P.rla[0],P.rla[1],P.rla[2]+.10*tw]}
   if(t>=T0)P=topple(P,a_);P=shake(P,s,.012*(1-sm((t-.4)/.8)));freeHands();sun.pose(P);maw(.9*(1-sm((t-.3)/.6)));if(S.hq&&t<.35){const w=1-sm(t/.35);sun.bones.lh.quaternion.slerp(S.hq[0],w);sun.bones.rh.quaternion.slerp(S.hq[1],w)}
   const L=mix(S.len||1.6,1,sm((t-1.5)/1.1)),cl=mix(.28,.46,sm((t-2.5)/1.0)),tw=after>2&&after<2.5?.5*Math.abs(Math.sin((after-2)*Math.PI*2)):0;fingers("l",L,cl,.4);fingers("r",L,cl+tw,.4);
   sun.u.slip36.value=0;sun.u.burn36.value=Math.max(0,.4*(1-t/1.6));
   for(const [n,q] of [[1,.46],[2,.86]])if(S.knee<n&&t>q){S.knee=n;play("sun_step"+n,{gain:.8,x:pan()})}
   if(S.thud<1&&t>T1-.01){S.thud=1;play("sun_step0",{gain:1,x:pan(),rate:.72});play("gate_slam",{gain:.16,x:pan(),low:420,rate:.8});play("sun_over",{gain:.30});hurt(.4,320);const fx=-Math.sin(S.lay),fz=-Math.cos(S.lay);for(let i=0;i<54;i++){const q=rnd(.2,2.5),e=rnd(-.55,.55);puff(p.x+fx*q-fz*e,.05,p.z+fz*q+fx*e,-fz*e*rnd(.8,2.2)+rnd(-.2,.2),rnd(.08,.5),fx*e*rnd(.8,2.2)+rnd(-.2,.2),rnd(.03,.12),rnd(.05,.15),rnd(.9,1.9),.3)}}
   if(S.thud<2&&t>T1+.25){S.thud=2;play("sun_step2",{gain:.5,x:pan(),rate:.85})}
   if(!S.free&&t>3.2){S.free=1;openExit();H.hud.showNotice(matchMedia("(any-pointer: coarse)").matches?"비상구가 열렸습니다. 뒤로 돌아 나가거나 ‘현실’\u2060을 누르세요":"비상구가 열렸습니다. 뒤로 돌아 나가거나 Enter를 누르세요",9000)}
  }
 }
 function petal(p,n){for(let i=0;i<n;i++){const y=rnd(1.55,2.25),a=rnd(0,6.28),r=rnd(.10,.34);grain(p.x+Math.cos(a)*r,y,p.z+Math.sin(a)*r,Math.cos(a)*rnd(.1,.7),rnd(-.05,.5),Math.sin(a)*rnd(.1,.7),rnd(.030,.062),[rnd(.62,.80),rnd(.30,.42),rnd(.02,.05)],rnd(1.8,3.2),rnd(.35,.7))}}
 const go36=(p,x,z)=>{if(free(p.x+x,p.z,.34)||p.z>-14.6)p.x+=x;if(free(p.x,p.z+z,.34)&&p.z+z<GZ-.6)p.z+=z};
 /* 빛이 몸에 닿는 정도(귀신과 같은 셈) */
 function lightOn(p,lo,hi){if(!world.lamp.visible||world.lamp.intensity<.02)return 0;const o=world.lightPos,f=world.lightDir,y=clamp(o.y+f.y*Math.hypot(p.x-o.x,p.z-o.z),lo,hi);tmp.set(p.x-o.x,y-o.y,p.z-o.z);const d=tmp.length();if(d>11)return 0;const c=tmp.dot(f)/Math.max(.001,d);if(c<=0)return 0;tmp2.set(p.x-camera.position.x,0,p.z-camera.position.z);const k=1-sm((Math.acos(Math.min(1,c))-Math.atan2(.34,d)-.09-EASE57)/.24);return k>.01&&los(o.x,o.z,p.x,p.z)?k:0}
 /* 비상구: 닫혀 있는 동안에는 문 앞까지 걸어가도 넘어가지 않는다 */
 const exitP=world.endingAim?.exitPoint,exitZ=exitP?.z;let shut=false;
 function lockExit(){if(shut)return;shut=true;if(exitP)exitP.z=-900;world.exitDoor?.(false);const a=angle(H.pose().yaw,Math.atan2(-(.45-camera.position.x),-(exitZ-camera.position.z)));setTimeout(()=>{play("door_shut",{gain:clamp(1.2-Math.abs(exitZ-camera.position.z)*.03,.55,1),x:-Math.sin(a)});hurt(.25,260,{x:-Math.sin(a)})},300)}
 function openExit(){if(!shut)return;shut=false;if(exitP)exitP.z=exitZ;world.exitDoor?.(true);play("door_open",{gain:.95})}
 function caught(s){
  S.state="gone";dark36=false;const me=camera.position.clone(),r=H.pose(),y=Math.atan2(-(sun.root.position.x-me.x),-(sun.root.position.z-me.z));
  startCut({len:1.55,run(c,s){const k=c.t,p=sun.root.position,e=sm(k/.30);camera.position.copy(me);camera.rotation.set(.18*e,y+angle(y,r.yaw)*(1-e),0,"YXZ");if(!c.p0)c.p0=p.clone();sun.root.rotation.y=Math.atan2(me.x-p.x,me.z-p.z);{const P=mixP(S.last?full(S.last):{...GRAB59,hl:WIDE59,hr:WIDE59},{...GRAB59,hl:mixH(WIDE59,GRIP59,sm((k-.10)/.30)),hr:mixH(WIDE59,GRIP59,sm((k-.14)/.30))},e);const Q=shake(P,s,.04);Q.head=[Q.head[0],Q.head[1]+.30*Math.exp(-k*2)*(h1(s*31|0)-.5),Q.head[2]+.36*Math.exp(-k*2)*(h1((s*31|0)+5)-.5)];sun.pose(Q);claw("l",1.9,P.hl,s,.2);claw("r",1.9,P.hr,s,.2);maw(.3+.7*e)}p.copy(c.p0);p.lerp(face(sun,mix(1.05,.78,sm((k-.3)/.6)),.20),e);
    light(tmp.set(me.x+.25,me.y-.35,me.z),tmp2.set(p.x,1.7,p.z),h1(s*19|0)>.25?6:1,0);jig(.05,s);at(c,"x",0,()=>{play("sun_roar",{gain:.9,from:.25});hurt(1,1100,{hit:1})});at(c,"k",.92,()=>{over.classList.remove("out");over.classList.add("on");play("sun_over",{gain:.7})})},
   end(){sun.root.visible=false;if(exitP)exitP.z=exitZ;shut=false;setTimeout(()=>H.toReal(),900)}})
 }
 let inE=0,z0=0;
 const BALL={list:[],held:null,hot:null};
 const api={
  busy:()=>!!cut,open:()=>!/^(seat|cut|gone)$/.test(S.state),shut:()=>shut,
  gateZone:(x,z)=>(Math.abs(x-GX)<1.75&&z<=-6.6)||(x<-6.9&&z<=-10.2)||z<=-11.15,
  gate(){gateGroup.position.y=GY;gateAsk=true},
  enter(d){if(d==="E"&&S.state==="seat"){inE=performance.now();z0=camera.position.z}
   if(d==="REAL"){maw(0);shine.visible=false;S.state="gone";dark36=false;shut=false;if(exitP)exitP.z=exitZ;gateGroup.position.y=0;sun.root.visible=false;drop41();for(const b of BALL.list){b.m.position.copy(b.home);b.rest=true;b.v.set(0,0,0)}tag.hidden=true;over.classList.add("out");over.classList.remove("on");for(const o of dolls)o.visible=true}},
  before(now,dt){
   const s=now/1000;clock.value=s%100;airs(dt);ashFrame(dt);{const q=shut?"lock":S.free||S.state==="gone"?"open":"before";if(document.body.dataset.sun!==q)document.body.dataset.sun=q}sign();
   if(shakeGate>0){shakeGate=Math.max(0,shakeGate-dt*2.4);const k=shakeGate*shakeGate;gateGroup.position.x=.018*k*Math.sin(s*92);gateGroup.position.z=-.055*k*Math.abs(Math.sin(s*61))}else if(S.state!=="lift"&&(gateGroup.position.x||gateGroup.position.z))gateGroup.position.x=gateGroup.position.z=0;
   if(H.moving()&&S.state!=="seat"&&S.state!=="gone"&&H.state()==="E"){sun.root.visible=false;S.state="gone";dark36=false}   // 밖으로 나가는 중
   if(!cut&&gateAsk&&!H.moving()){gateAsk=false;gateCut()}
   if(!cut&&H.state()==="E"&&S.state==="seat"&&!H.moving()&&!H.dialog()){const c=camera.position;if(c.z<(spirits.g?-20.2:-17.6)||now-inE>(spirits.g?16000:5200))sunCut()}
   if(S.state!=="seat"&&S.state!=="gone")eyes(dt,s);if(!cut){villain(dt,s);balls(dt,s);guide();return false}
   save.p.copy(camera.position);save.q.copy(camera.quaternion);save.fov=save.fov&&cut.t>0?save.fov:camera.fov;cut.t+=dt;
   cut.run(cut,s);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true},
  after(){const f=cut?.t>=cut?.len;camera.position.copy(save.p);camera.quaternion.copy(save.q);camera.fov=save.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();if(f){save.fov=0;endCut()}},
  skip(){if(cut&&cut.t>.5&&cut.len-cut.t>.35&&S.state!=="gone"){cut.skip=true;cut.t=cut.len}},
  _:{S,cast,spirits,BALL,grab,toss,play:n=>n==="gate"?gateCut():n==="sun"?sunCut():n==="hand"?handCut():null,get cut(){return cut},step:t=>{if(cut)cut.t=t}}
 };
 /* 공(12/27 "뒤에 있는 공 2개를 집어서 던질수있게 노란색 빨간색 공만"): 해바라기가 나타난 뒤에만 집힌다. 맞히면 잠깐 멍해질 뿐, 놀이다 */
 {const m=new T.Matrix4(),q=new T.Quaternion(),sc=V(),found=[];scene.traverse(e=>{if(!e.isInstancedMesh||e.name!=="E_BALLPOOL_L")return;for(let i=0;i<e.count;i++){e.getMatrixAt(i,m);m.premultiply(e.matrixWorld);m.decompose(tmp,q,sc);if(tmp.y<.2&&tmp.x>-1.95&&tmp.x<2&&tmp.z<-19.1&&tmp.z>-20.6)found.push([e,i,tmp.clone(),sc.x])}});
  const zero=new T.Matrix4().makeScale(0,0,0),at=[...new Map(found.map(f=>[f[2].z.toFixed(1),f])).values()].sort((a,b)=>b[2].z-a[2].z).slice(0,2);for(const [e,i] of found){e.setMatrixAt(i,zero);e.instanceMatrix.needsUpdate=true}
  [[0xf2b21a,"노란"],[0xc42430,"빨간"]].forEach(([c,n],i)=>{const f=at[i],r=f?.[3]||.108,b=new T.Mesh(new T.SphereGeometry(r,40,26),new T.MeshStandardMaterial({color:c,roughness:.34,metalness:0,emissive:c,emissiveIntensity:.012}));b.position.copy(f?.[2]||V(-1.6,r,-19.6-i*.7));b.position.y=r;b.castShadow=b.receiveShadow=true;b.name="ball41_"+i;b.raycast=()=>{};scene.add(b);BALL.list.push({m:b,r,n,v:V(),home:b.position.clone(),rest:true})})}
 const phone30=matchMedia("(pointer:coarse) and (max-width:700px)"),pad30=H.el("touch");
 const tag=mk("ball41");tag.hidden=true;
 // 엄지로 누르는 공 단추와 철창 쪽 안내는 걷기 레버 맞은편에서 한 자리만 쓴다.
 const gate30=document.createElement("span"),arrow30=document.createElement("b");
 gate30.id="gate30";gate30.hidden=true;gate30.append(arrow30," 철창 쪽");arrow30.textContent="↑";
 function layout30(){
  gate30.hidden=true;
  if(phone30.matches){
   pad30.append(gate30,tag);tag.removeAttribute("aria-hidden");tag.setAttribute("role","button");tag.tabIndex=0;
  }else{
   gate30.remove();if(tag.parentNode!==body)body.append(tag);
   tag.setAttribute("aria-hidden","true");tag.removeAttribute("role");tag.removeAttribute("tabindex");
  }
  delete tag.dataset.k;
 }
 layout30();phone30.addEventListener("change",layout30);
 function playBall30(e){
  if(!phone30.matches||!canPlay()||tag.hidden)return;
  e.preventDefault();e.stopPropagation();
  if(BALL.held)toss();else if(BALL.hot)grab(BALL.hot);
 }
 tag.addEventListener("click",playBall30);
 tag.addEventListener("keydown",e=>{if(!e.repeat&&(e.key==="Enter"||e.key===" "))playBall30(e)});
 css.textContent+=`
 @media (pointer:coarse) and (max-width:700px){
  #touch #ball41,#touch #gate30{position:absolute;inset:auto 4px 40px auto;translate:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:8px 16px;background:#100e0aeb;color:#ffebbe;border:1px solid #e9c279aa;border-radius:28px;white-space:nowrap;font:700 clamp(13px,3.8vw,17px)/1.25 Hall5,var(--font311)}
  #touch #ball41{pointer-events:auto;touch-action:manipulation;cursor:pointer}
  #touch #ball41:active{background:#4e3c1b}
  #touch #gate30{pointer-events:none}
  #gate30 b{display:inline-block;font:700 24px/1 sans-serif;color:#ffd176}
  #touch #ball41[hidden],#touch #gate30[hidden],body.cut36 #touch :is(#ball41,#gate30),#touch:has(:is(#ball41,#gate30):not([hidden])) #look57{display:none}
 }
 `;
css.textContent+=`#door49{position:fixed;inset:0;z-index:2147483000;overflow:hidden}#door49 i{position:absolute;top:0;bottom:0;width:50.05%;background:linear-gradient(90deg,#17130f,#0e0b0a 58%,#1a1512 96%,#4a3520);box-shadow:0 0 70px #000;transition:transform .56s cubic-bezier(.55,.02,.2,1)}#door49 i:first-child{left:0;transform:translateX(-102%);border-right:1px solid #ffdca0}#door49 i:last-child{right:0;transform:translateX(102%) scaleX(-1);border-right:1px solid #ffdca0}#door49.shut i:first-child{transform:none}#door49.shut i:last-child{transform:scaleX(-1)}@media(prefers-reduced-motion:reduce){#door49 i{transition-duration:.18s}}`;css.textContent+=`#ball41{position:fixed;z-index:4;left:50%;top:calc(50% + 34px);translate:-50% 0;display:flex;align-items:center;gap:8px;padding:6px 13px 6px 8px;border-radius:99px;background:#0b0907c9;color:#f6ecd6;font:700 clamp(15px,1.05vw,20px)/1.2 Hall5,var(--font311);white-space:nowrap;pointer-events:none}#ball41[hidden]{display:none}#ball41.hold{top:calc(50% + 13vh)}#ball41 i{width:1em;height:1em;border-radius:50%;background:var(--c)}body.cut36>#ball41{display:none}`;
 const canPlay=()=>api.open()&&!cut&&H.state()==="E"&&!H.moving()&&!H.dialog();
 const ballHit=(p,r)=>{const f=data.floors.E;if(p.x<f[0]+r||p.x>f[1]-r)return"x";if(p.z<f[2]+r||p.z>f[3]-r)return"z";for(const o of data.obstacles)if(p.y>o[4]-r&&p.y<o[5]+r&&p.x>o[0]-r&&p.x<o[1]+r&&p.z>o[2]-r&&p.z<o[3]+r)return Math.min(p.x-o[0]+r,o[1]+r-p.x)<Math.min(p.z-o[2]+r,o[3]+r-p.z)?"x":"z";return""};
 function balls(dt,s){
  const ok=canPlay(),c=camera.position;camera.getWorldDirection(look);let best=null,bd=.985;
  if(BALL.held&&!ok)drop41();
  for(const b of BALL.list){const p=b.m.position;
   if(b===BALL.held){tmp.copy(c).addScaledVector(look,1.18);p.lerp(tmp,1-Math.exp(-dt*(b.near?26:11)));if(p.distanceTo(tmp)<.05)b.near=true;b.m.rotation.y+=dt*.6;continue}
   if(ok&&!BALL.held&&(b.rest||b.v.lengthSq()<5)){tmp.copy(p).sub(c);const d=tmp.length(),k=tmp.normalize().dot(look)+Math.min(.012,.0016*b.r/.1*(3/Math.max(1,d)));if(d<3.1&&k>bd){bd=k;best=b}}
   if(b.rest)continue;const v=b.v;v.y-=9.8*dt;const sp=v.length(),n=Math.max(1,Math.ceil(sp*dt/.05));
   for(let i=0;i<n;i++){const h=dt/n;for(const ax of ["x","z"]){const o=p[ax];p[ax]+=v[ax]*h;if(ballHit(p,b.r)===ax||ballHit(p,b.r)){p[ax]=o;thump(b,Math.abs(v[ax]));v[ax]*=-.58}}p.y+=v.y*h;if(p.y<b.r){p.y=b.r;if(v.y<-.5){thump(b,-v.y);v.y*=-.62}else v.y=0}if(p.y>2.75){p.y=2.75;v.y*=-.4}}
   if(p.y<=b.r+.002){const f=Math.exp(-dt*.85);v.x*=f;v.z*=f}b.m.rotateOnWorldAxis(tmp.set(v.z,0,-v.x).normalize(),Math.hypot(v.x,v.z)*dt/b.r);
   if(Math.hypot(v.x,v.z)<.04&&Math.abs(v.y)<.05&&p.y<=b.r+.002){b.rest=true;v.set(0,0,0)}
   if(sun.root.visible&&/^chase$/.test(S.state)){const q=sun.root.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);if(d<.40&&p.y>.3&&p.y<2.35&&sp>1.6){const nx=dx/(d||1),nz=dz/(d||1),vn=v.x*nx+v.z*nz;if(vn<0){v.x-=1.5*vn*nx;v.z-=1.5*vn*nz}v.y+=.6;S.jolt=s;S.daze=1.1;petal(q,9);play("ball_hit",{gain:.8,x:pan()})}}
  }
  BALL.hot=best;const show=ok&&(BALL.held||best),b=BALL.held||best;
  if(phone30.matches){
   const guideGate=!show&&!cut&&!H.dialog()&&!H.moving()&&H.state()==="E"&&S.state==="pound";
   if(gate30.hidden===guideGate)gate30.hidden=!guideGate;
   if(guideGate){
    const dx=GX-c.x,dz=GZ-c.z,deg=Math.round(Math.atan2(look.x*dz-look.z*dx,look.x*dx+look.z*dz)*180/Math.PI);
    if(gate30.dataset.angle!==String(deg)){gate30.dataset.angle=deg;arrow30.style.transform="rotate("+deg+"deg)"}
   }
  }
  if(tag.hidden===!!show)tag.hidden=!show;if(show&&tag.dataset.k!==b.n+!!BALL.held){tag.dataset.k=b.n+!!BALL.held;tag.classList.toggle("hold",!!BALL.held);tag.style.setProperty("--c",b.n==="노란"?"#f2b21a":"#d5303c");tag.innerHTML="<i></i>"+(BALL.held?(phone30.matches?"공 던지기":"클릭해서 던지기"):b.n+" 공 집기")}
 }
 function thump(b,k){const n=performance.now();if(k<.7||n-(b.snd||0)<70)return;b.snd=n;play("ball_hit",{gain:clamp(k*.13,.06,.7),rate:rnd(.94,1.08),x:clamp(H.screenX(b.m.position),-1,1)})}
 function drop41(){const b=BALL.held;if(!b)return;BALL.held=null;b.m.castShadow=true;b.rest=false;b.v.set(0,0,0)}
 function grab(b){BALL.held=b;b.rest=false;b.near=false;b.m.castShadow=false;b.v.set(0,0,0);play("ball_grab",{gain:.6})}
 function toss(){const b=BALL.held;if(!b)return;BALL.held=null;b.m.castShadow=true;camera.getWorldDirection(b.v);const f=b.v.clone();b.v.multiplyScalar(8.6);b.v.y+=1.35;if(ballHit(b.m.position,b.r)){b.m.position.copy(camera.position).addScaledVector(f,.25)}play("ball_throw",{gain:.7})}
 {let dn=null;addEventListener("pointerdown",e=>{dn=[e.clientX,e.clientY]},true);addEventListener("click",e=>{if(e.button||e.target!==H.canvas||!canPlay())return;if(!H.locked()&&dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;if(BALL.held)toss();else{let b=BALL.hot;if(!H.locked()){const r=H.canvas.getBoundingClientRect();tmp.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height,.5).unproject(camera).sub(camera.position).normalize();b=null;for(const q of BALL.list){tmp2.copy(q.m.position).sub(camera.position);const d=tmp2.length();if(d<3.1&&Math.acos(clamp(tmp2.normalize().dot(tmp),-1,1))<Math.atan2(q.r*1.5,d))b=q}}if(!b)return;grab(b)}e.preventDefault();e.stopImmediatePropagation()},true)}
 /* 처음 들어오면 화면 한가운데: 클릭해야 걸을 수 있다 */
 const coarse=matchMedia("(pointer: coarse)").matches,card=mk("click36");card.removeAttribute("aria-hidden");card.setAttribute("role","status");card.hidden=true;
 card.innerHTML=coarse?'<b>화면을 밀어 둘러보세요</b><span>왼쪽 원을 밀면 걷습니다</span>'
  :'<svg viewBox="0 0 48 68" fill="none" stroke="#f6ecd6" stroke-width="3"><path class="press36" stroke="none" d="M24 3.5C13 3.5 5 11.5 5 23v4h19z"/><rect x="4" y="3" width="40" height="62" rx="20"/><path d="M24 3v24M4 27h40"/></svg><b>화면을 클릭하세요</b><span class="why36">클릭하면 걷기가 시작됩니다</span><span class="keys36"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>또는</span><span><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> 이동</span><span>마우스 둘러보기</span></span>';
 /* 현실 홀의 나가는 문: 안내판을 문 한가운데에 붙이고, 체험관으로 바로 간다 */
 const out=document.getElementById("homeExit12"),DOOR=V(58.80,1.44,-68.96),HOME="index.html#games";
 if(out){out.href=HOME;out.classList.add("sign40");out.setAttribute("aria-label","처음으로 · 게임 컨텐츠 체험관");out.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 7H9a2 2 0 0 0-2 2v30a2 2 0 0 0 2 2h13M41 24H19M27 15l-9 9 9 9"/></svg><span><b>처음으로</b><small>게임 컨텐츠 체험관</small></span>';
  const go=e=>{e.preventDefault();e.stopImmediatePropagation();if(document.pointerLockElement)document.exitPointerLock();if(document.getElementById("door49"))return;try{sessionStorage.setItem("pf-room","1")}catch{}const d=document.createElement("div");d.id="door49";d.innerHTML="<i></i><i></i>";document.body.append(d);void d.offsetWidth;d.className="shut";setTimeout(()=>play("gate_slam",{gain:.20,low:620,rate:1.25}),430);setTimeout(()=>location.assign(HOME),H.reduced.matches?260:760)};addEventListener("pageshow",e=>{if(e.persisted)document.getElementById("door49")?.remove()});
  document.addEventListener("click",e=>{if(e.target.closest?.("#homeExit12")&&!(e.button>0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey))go(e)},true);
  let down=null;addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY]},true);
  addEventListener("click",e=>{if(out.hidden||e.button||H.state()!=="REAL"||H.dialog()||H.moving()||e.target!==H.canvas)return;const lk=H.locked();if(!lk&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
   if(lk)camera.getWorldDirection(tmp);else{const r=H.canvas.getBoundingClientRect();tmp.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height,.5).unproject(camera).sub(camera.position).normalize()}
   if(tmp.z>=-.05)return;const t=(DOOR.z-camera.position.z)/tmp.z,y=camera.position.y+t*tmp.y;if(t>0&&Math.abs(camera.position.x+t*tmp.x-DOOR.x)<.94&&y>.01&&y<2.58)go(e)},true)}
 function sign(){if(!out||out.hidden)return;const r=H.canvas.getBoundingClientRect();look.copy(DOOR).project(camera);const front=look.z<1&&look.z>-1;tmp.copy(DOOR).setX(DOOR.x+.96).project(camera);
  const half=Math.abs(tmp.x-look.x)*r.width/2;out.style.opacity=front?"1":"0";out.style.pointerEvents=front?"auto":"none";if(!front)return;
  const w=clamp(half*2,Math.min(360,r.width*.80),Math.min(760,r.width*.86));out.style.setProperty("--w",w.toFixed(1)+"px");out.style.left=clamp(r.left+(look.x+1)/2*r.width,r.left+w/2+10,r.right-w/2-10).toFixed(1)+"px";out.style.top=clamp(r.top+(1-look.y)/2*r.height,r.top+110,r.bottom-150).toFixed(1)+"px"}
 let walked=false,once=0;
 function guide(){const now=performance.now(),on=H.locked();if(on||(coarse&&H.pushed()))walked=true;if(!once&&H.el("load").hidden)once=now;
  const show=H.el("load").hidden&&!on&&H.state()!=="REAL"&&!H.dialog()&&!H.moving()&&(coarse?!walked&&now-once<9000:walked||H.state()==="S0")&&!window.__quest285?.active?.()&&!document.querySelector("#film-control[data-phase=playing]");
  if(card.hidden===show){card.hidden=!show;card.classList.toggle("again36",walked);if(show&&walked&&!coarse)card.querySelector(".why36").textContent="클릭하면 이어서 걷습니다"}}
 let rattle=0;const deny=e=>{if(!shut||H.state()!=="E"||H.dialog())return false;e.preventDefault();e.stopImmediatePropagation();const n=performance.now();if(n-rattle>900){rattle=n;play("sun_bang2",{gain:.30,rate:1.25,low:2600});H.hud.showNotice("비상구가 닫혀 있습니다. 해바라기를 2초씩 세 번 비추세요",3600)}return true};
 addEventListener("keydown",e=>{if((e.code==="Enter"||e.code==="NumpadEnter")&&!e.target.closest?.("button,a,dialog"))deny(e)},true);addEventListener("click",e=>{if(e.target.closest?.("#next311"))deny(e)},true);
 addEventListener("keydown",e=>{if(cut&&!e.repeat&&(e.key==="Enter"||e.key==="Escape"||e.code==="Space")){e.preventDefault();e.stopImmediatePropagation();api.skip()}},true);
 /* 보이기 전에 셰이더를 미리 만든다 */
 try{const g=new T.Group(),keep=[];for(const n in cast)keep.push(cast[n].root);keep.push(dust,ashes);const vis=keep.map(o=>o.visible);for(const o of keep)o.visible=true;g.children=keep;const job=world.compile36(g);g.children=[];keep.forEach((o,i)=>{o.visible=vis[i]});await job}catch(e){console.warn("compile36",e)}
 W4.hold49=()=>(!!cut||!!spirits.g)&&(W4.held49||=performance.now(),performance.now()-W4.held49<20000)||(W4.held49=0,false);
 if(!W4.software||W4.warmTest49)try{
  const rt=new T.WebGLRenderTarget(64,36,{type:T.HalfFloatType,samples:4}),px=new Uint16Array(4),old=renderer.getRenderTarget(),mask=camera.layers.mask,list=[...Object.values(cast)],p=camera.position,f=camera.getWorldDirection(V());f.y=0;f.normalize();
  dust.visible=ashes.visible=true;
  for(const a of [null,...list]){if(!document.getElementById("load")?.hidden)try{W4.meter?.("귀신 자리 잡는 중",98)}catch{}
   if(a){a.root.visible=true;a.root.position.set(p.x+f.x*3,0,p.z+f.z*3);a.u.dis36.value=.35}
   light(V(p.x+.2,p.y-.2,p.z),V(p.x+f.x*3,1.1,p.z+f.z*3),6);world.lamp.shadow.needsUpdate=true;
   for(let i=0;i<2;i++){renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,camera);renderer.readRenderTargetPixels(rt,0,0,1,1,px);renderer.setRenderTarget(old);if(a)a.u.dis36.value=0}
   if(a){a.root.visible=false;a.root.position.set(0,0,0)}await W4.paint?.()}
  W4.cut36=null;dust.visible=ashes.visible=false;rt.dispose();world.lamp.shadow.needsUpdate=true
 }catch(e){W4.cut36=null;console.warn("warm36",e)}
 W4.scare36api=api;return api
};
})();
