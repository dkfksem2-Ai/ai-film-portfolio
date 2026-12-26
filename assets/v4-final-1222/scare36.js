/* 비상구 — 3D 귀신(선생님·남자아이·여자아이), 철문 컷신, 해바라기 빌런 */
(()=>{"use strict";
const W4=window.W4;if(!W4)return;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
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
const REST={y:0,z:0,pel:[0,0,0],chest:[0,0,0],head:[0,0,0],lua:[-.42,-1,.05],lla:[-.2,-1,.2],rua:[.42,-1,.05],rla:[.2,-1,.2],lul:[-.06,-1,0],lll:[-.03,-1,0],rul:[.06,-1,0],rll:[.03,-1,0],yl:0,sh:[0,0],ikl:[-.05,.07,.14,0],ikr:[.05,.07,.14,0],ell:[-.7,-.8,.3],elr:[.7,-.8,.3]};
const pose=o=>({...REST,...o});
const g4=a=>[-a[0],a[1],a[2],a[3]];
const mirror=p=>{const f=a=>[-a[0],a[1],a[2]],e=a=>[a[0],-a[1],-a[2]];return{y:p.y,z:p.z,pel:e(p.pel),chest:e(p.chest),head:e(p.head),lua:f(p.rua),lla:f(p.rla),rua:f(p.lua),rla:f(p.lla),lul:f(p.rul),lll:f(p.rll),rul:f(p.lul),rll:f(p.lll),yl:p.yl,sh:[p.sh[1],p.sh[0]],ikl:g4(p.ikr),ikr:g4(p.ikl),ell:f(p.elr),elr:f(p.ell)}};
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
   d.fromArray(p[l]).normalize();q.setFromUnitVectors(rest[l],d);B[l].quaternion.copy(B[u].quaternion).invert().multiply(q);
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
   d.fromArray(p[l]).normalize().lerp(n,g).normalize();q.setFromUnitVectors(rest[l],d);B[l].quaternion.copy(B[u].quaternion).invert().multiply(q);
  }
  // 발바닥은 땅과 나란히
  for(const [f,l,u] of [["lf","lll","lul"],["rf","rll","rul"]]){q.copy(B.pelvis.quaternion).multiply(B[u].quaternion).multiply(B[l].quaternion);B[f].quaternion.copy(q.invert())}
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
const EYES=pose({pel:[-.06,.10,0],chest:[-.16,.16,.08],head:[.16,.36,.22],sh:[.03,.10],ikr:[-.30,.36,.52,1],elr:[1,-.35,.2],lua:[-.80,-.20,.55],lla:[-.45,.35,.80]});
/* 네 발로 기기: 손과 무릎이 엇갈려 나간다 */
function crawl(p,ph,A=.62){const o={...p},s=Math.sin(ph),c=Math.cos(ph),L=(k,v)=>[p[k][0],p[k][1]+v,p[k][2]],u=v=>Math.max(0,v)*.30;
 o.lua=L("lua",A*s);o.rua=L("rua",-A*s);o.lla=[p.lla[0],p.lla[1]+A*.7*s,p.lla[2]-u(c)*2];o.rla=[p.rla[0],p.rla[1]-A*.7*s,p.rla[2]-u(-c)*2];
 o.lul=L("lul",-A*.8*s);o.rul=L("rul",A*.8*s);o.pel=[p.pel[0]+.03*c,p.pel[1]+.10*s,p.pel[2]+.10*c];o.chest=[p.chest[0],p.chest[1]-.16*s,p.chest[2]-.10*c];o.yl=p.yl+.018*Math.cos(2*ph);return o}
const SHIELD=pose({pel:[-.10,.18,0],chest:[-.24,.42,.05],head:[.30,.55,.16],rua:[.30,.34,.95],rla:[-.86,.42,.34],lua:[-.45,.02,.95],lla:[.24,.86,.45]});
const REACH=pose({chest:[.16,0,0],head:[-.08,0,0],lua:[-.18,-.18,1],lla:[-.02,.05,1],rua:[.20,-.42,1],rla:[.02,-.12,1]});
const STILL=pose({chest:[.10,0,0],head:[.22,0,.10],lua:[-.26,-1,.04],lla:[-.1,-1,.12],rua:[.26,-1,.04],rla:[.1,-1,.12]});
const LUNGE=pose({pel:[.20,0,0],chest:[.34,0,0],head:[-.34,0,0],lua:[-.42,.25,1],lla:[.24,.30,1],rua:[.42,.25,1],rla:[-.24,.30,1]});
const SIT=pose({y:-.90,z:-.05,pel:[-.05,0,0],chest:[.20,0,0],head:[.30,0,.06],lul:[-.42,-.04,1],lll:[-.34,-.16,1],rul:[.42,-.04,1],rll:[.34,-.16,1],lua:[-.60,-1,.40],lla:[-.12,-.75,.75],rua:[.60,-1,.40],rla:[.12,-.75,.75]});
const CROUCH=pose({y:-.58,z:-.10,pel:[.55,0,0],chest:[.55,0,0],head:[-.75,0,0],lul:[-.40,-.35,.95],lll:[-.10,-.9,-.42],rul:[.40,-.35,.95],rll:[.10,-.9,-.42],lua:[-.50,-.95,.35],lla:[-.10,-1,.10],rua:[.50,-.95,.35],rla:[.10,-1,.10]});
const TOWER=pose({chest:[.10,0,0],head:[.26,0,0],lua:[-.62,-1,.12],lla:[-.22,-1,.30],rua:[.62,-1,.12],rla:[.22,-1,.30]});
const ROAR=pose({y:-.06,pel:[.06,0,0],chest:[-.22,0,0],head:[-.16,0,0],lua:[-1,-.20,.35],lla:[-.55,.30,.75],rua:[1,-.20,.35],rla:[.55,.30,.75]});
const UPARM=pose({pel:[.04,0,0],chest:[-.10,0,0],head:[.10,0,0],lua:[-.50,.70,.60],lla:[-.02,1,.42],rua:[.50,.70,.60],rla:[.02,1,.42]});
const SLAM=pose({pel:[.10,0,0],chest:[.26,0,0],head:[-.16,0,0],lua:[-.34,.10,1],lla:[-.02,.06,1],rua:[.34,.10,1],rla:[.02,.06,1]});
const LEAN=pose({pel:[.05,0,0],chest:[.20,0,0],head:[.02,0,.34],lua:[-.52,.45,.72],lla:[-.02,.80,.55],rua:[.52,.45,.72],rla:[.02,.80,.55]});

W4.scare36=async function(H){
 const {T,world,camera,data,gateGroup}=H,{scene,renderer}=world,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 if(!W4.models36)await script("scare36-models.js");
 const M=W4.models36;W4.models36=null;const clock={value:0};
 async function texture(src){const im=new Image();im.src=src;await im.decode();const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;renderer.initTexture(t);return t}
 const NOISE=`float h36(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n36(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h36(i),h36(i+vec3(1,0,0)),f.x),mix(h36(i+vec3(0,1,0)),h36(i+vec3(1,1,0)),f.x),f.y),mix(mix(h36(i+vec3(0,0,1)),h36(i+vec3(1,0,1)),f.x),mix(h36(i+vec3(0,1,1)),h36(i+1.),f.x),f.y),f.z);}`;
 function skin(map,o){
  const u={dis36:{value:0},slip36:{value:0},rim36:{value:new T.Color(o.rim)},amb36:{value:o.amb},rimk36:{value:o.k},burn36:{value:0},tall36:{value:o.h},way36:{value:0},time36:clock};
  const m=new T.MeshStandardMaterial({map,roughness:.86,metalness:0});m.customProgramCacheKey=()=>"actor36";
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
   s.vertexShader="varying vec3 p36;uniform float slip36,time36;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
    p36=position;
    if(slip36>0.){float b=floor(position.y*19.+floor(time36*13.)*3.7),r=fract(sin(b*91.7)*43758.5);transformed.x+=(r-.5)*slip36*step(.55,fract(r*7.3));transformed.z+=(fract(r*13.1)-.5)*slip36*.5;}`);
   s.fragmentShader="varying vec3 p36;uniform float way36,dis36,amb36,rimk36,burn36,tall36,time36;uniform vec3 rim36;\n"+NOISE+"\n"+s.fragmentShader
   .replace("#include <map_fragment>",`#include <map_fragment>
    float edge36=0.;
    if(dis36>.001){float n=n36(p36*vec3(7.,5.,7.)+vec3(0.,-time36*.35,0.))*.60+n36(p36*27.)*.28+.12*n36(p36*83.);
     float hy=clamp(p36.y/tall36,0.,1.);hy=way36>1.5?abs(hy-.55)*1.8:mix(hy,1.-hy,min(way36,1.));float e=mix(n,hy,.36)-dis36*1.18+.10;if(e<0.)discard;edge36=1.-smoothstep(0.,.11,e);diffuseColor.rgb*=1.-.86*edge36;}`)
   .replace("#include <opaque_fragment>",`
    {vec3 V=normalize(vViewPosition);float r=pow(clamp(1.-abs(dot(normal,V)),0.,1.),2.3);
     outgoingLight+=diffuseColor.rgb*amb36+rim36*(r*rimk36)+vec3(.62,.70,.78)*(edge36*edge36*(.10+.55*burn36));}
    #include <opaque_fragment>`)};
  m.userData.u=u;return m
 }
 async function actor(name,o){const d=M[name],t=await texture(d.map),a=rig(T,actor36(T,d,skin(t,{h:d.h,...o})));a.name=name;a.u=a.mesh.material.userData.u;a.mesh.name="actor36_"+name;a.mesh.castShadow=true;a.mesh.receiveShadow=true;a.mesh.raycast=()=>{};a.root.visible=false;a.root.name="actor36";a.pose(REST);scene.add(a.root);
  const c=document.createElement("canvas");return a}
 const cast={};
 for(const [n,o] of [["teacher",{rim:0x5d7f9a,amb:.13,k:.17}],["boy",{rim:0x7f9cb2,amb:.24,k:.24}],["girl",{rim:0x6f8a9e,amb:.085,k:.15}],["sun",{rim:0x5c4a2c,amb:.030,k:.055}]]){cast[n]=await actor(n,o);await W4.nextSlice?.()}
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

 /* 벽만 막는다. 유령은 낮은 물건과 철창을 지난다 */
 const tall=data.obstacles.filter(o=>o[4]<1.2&&o[5]>2);
 const inRoom=(x,z)=>{if(Math.abs(x)<1.5&&z>-14.5&&z<-14.2)return"E";for(const k of ["lobby","L","R","E","P","P1","P2"]){const f=data.floors[k];if(f&&x>f[0]+.05&&x<f[1]-.05&&z>f[2]+.02&&z<f[3]-.02)return k}return null};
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
   out:1.55,go:(g,a,s,k)=>shake(blend(stride(g.side0<0?mirror(BLOCK):BLOCK,g.ph,g.A,g.K,a.leg,0),ARCH,sm(k/.36)),s,.05+.05*k),speed:k=>.3+2.1*sm(k/.5)*(1-k)},
  // 볼풀 남자아이: 두 팔을 얼굴 앞에서 엇갈리고, 비추는 만큼 공 속으로 가라앉는다 → 공 속으로 쏙 숨는다
  L:{way:1,back:()=>.10,sink:1,pose:(g,a,s)=>nodd({...CROSS,chest:[CROSS.chest[0],CROSS.chest[1]+.28*Math.sin(s*3.1),0]},0,.20*Math.sin(s*3.1),0),out:1.15,go:(g,a,s,k)=>shake(blend(CROSS,HUG,.35*sm(k*2)),s,.05),speed:()=>.12},
  // 제작 과정 여자: 두 손으로 얼굴을 가리고 고개를 저으며 종종걸음으로 물러난다 → 돌아서서 얼굴을 가린 채 달아난다
  R:{way:0,back:g=>.62+.40*g.lit,quick:1.9,pose:(g,a,s)=>nodd(stride(COVER,g.ph,g.A*.55,g.K*.7,a.leg,0),.05*Math.sin(s*3.7),.34*Math.sin(s*5.2),.10*Math.sin(s*2.6)),out:1.7,turn:1,go:(g,a,s,k)=>nodd(stride(COVER,g.ph,g.A*1.35,g.K*1.2,a.leg,0),0,.20*Math.sin(s*7),0),speed:k=>2.0*(1-.5*k)},
  // 통로 남자아이: 그 자리에 주저앉아 머리를 감싸고 앞뒤로 흔든다 → 웅크린 채 위에서부터 부서진다
  C1:{way:1,back:()=>0,pose:(g,a,s)=>{const r=Math.sin(s*4.4);return shake({...HUG,pel:[HUG.pel[0]+.09*r,0,0],chest:[HUG.chest[0]+.08*r,.05*Math.sin(s*2),0]},s,.012+.02*g.lit)},out:1.6,go:(g,a,s,k)=>shake(HUG,s,.03+.10*k),speed:()=>0},
  // 뒤에서 기어 오는 여자: 상체를 일으켜 팔로 눈을 가리고, 한 손으로 바닥을 짚으며 물러난다 → 네 발로 뒷걸음치며 어둠으로 빨려 든다
  C2:{way:2,back:g=>.55+.5*g.lit,pose:(g,a,s)=>nodd({...REAR,chest:[REAR.chest[0],REAR.chest[1]+.12*Math.sin(s*3.4),REAR.chest[2]]},0,.16*Math.sin(s*4.1),0),out:1.35,go:(g,a,s,k)=>shake(crawl(CRAWL,g.ph,.8),s,.05),speed:k=>3.0*(1-.6*k)}
 };
 let dark36=false;
 const lore={met:0,banished:0,told:false};
 function ghosts(){
  const seen=new Set(),foot=world.userData?.foot7||scene.userData.foot7;let zone="",g=null,eligible=0,cool=0,then=0,wait=0,since=0;
  const ev=(p,o)=>H.signal("ghost",p,{x:H.screenX(look.copy(g.a.root.position).setY(1.2)),...o});
  function drop(){if(!g)return;g.a.root.visible=false;g.a.u.dis36.value=g.a.u.slip36.value=g.a.u.burn36.value=0;if(foot)foot.z=0;a0(g);const live=g;g=null;return live}
  function a0(o){o.a.u.way36.value=0}
  function clear(){if(g){ev("end");drop()}}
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
   tmp2.set(p.x-camera.position.x,0,p.z-camera.position.z);const wide=Math.atan2(.24,d);const k=1-sm((Math.acos(Math.min(1,c))-wide-.09)/.24);
   return k>.01&&los(o.x,o.z,p.x,p.z)?k:0
  }
  function begin(s,view,key=zone,at=spot(view)){
   if(!at){if(!wait)wait=s;return}wait=0;
   const n=WHO[key],a=cast[n];g={a,n,key,act:ACT[key],...GAIT[n],at:s,phase:"still",lit:0,wince:0,ph:0,base:at.pool?-1.05:0,pool:!!at.pool,rose:!!at.pool,bars:!!at.bars,ux:0,idle:at.pool?1.5:1.15,seed:Math.random()*9,quiet:0,near:false};
   a.root.position.set(at.x,g.base,at.z);a.root.rotation.set(0,Math.atan2(camera.position.x-at.x,camera.position.z-at.z),0);a.root.visible=true;a.u.dis36.value=1;a.u.way36.value=0;a.u.slip36.value=.10;a.pose(key==="C2"?CRAWL:STILL);seen.add(key);lore.met++;if(key==="C2"){g.idle=.75;g.v=1.05;g.off=s;play("ghost_breath",{gain:.5,x:H.screenX(look.copy(a.root.position).setY(.6)),low:1700})}if(key==="C1")g.idle=1.5;ev(key==="L"?"blink":"edge")
  }
  function tick(s,yaw,view){
   const dt=clamp(s-then,0,.1);then=s;clock.value=s%100;
   if(zone==="OPEN"&&!g){                                                        // 옆 통로: 앞에서 하나, 그걸 없애고 거의 다 왔을 때 뒤에서 하나
    const c=camera.position;if(s<Math.max(eligible,cool)||c.z>-14.1||c.x<6.6)return true;
    if(!seen.has("C1")){if(c.x>18.7||c.x<9)return true;if(view.x>-.45&&s-(since||=s)<5)return true;begin(s,view,"C1",{x:Math.max(6.9,c.x-5.6),z:-14.9})}
    else if(!seen.has("C2")&&c.x<10.6){begin(s,view,"C2",{x:Math.min(19,c.x+3.7),z:-14.85})}
    if(!g)return true
   }else if(!WHO[zone]&&zone!=="OPEN")return !dark36;
   if(!g){if(seen.has(zone)||s<Math.max(eligible,cool))return true;begin(s,view);if(!g)return true}
   const a=g.a,u=a.u,p=a.root.position,c=camera.position,t=s-g.at;
   const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz)||.001,ax=-dx/d,az=-dz/d;let lampOn=true;
   if(g.phase==="flee"){
    const A=g.act,k=clamp((s-g.flee)/A.out),sp=A.speed(k)*dt;g.ph+=dt*(A.turn?10:-8)*(1-.5*k)*(A.quick||1.2)/1.2;move(p,ax*sp,az*sp);u.way36.value=A.way;
    if(A.turn)a.root.rotation.y+=angle(a.root.rotation.y,Math.atan2(ax,az))*(1-Math.exp(-dt*9));
    if(A.sink){g.base+=(-1.35-g.base)*(1-Math.exp(-dt*3.4));p.y=g.base;if(!g.ball){g.ball=1;play("hand_stir",{gain:.7,x:H.screenX(look.copy(p).setY(1))});play("hand_sink",{gain:.55,x:H.screenX(look.copy(p).setY(1))})}}
    u.dis36.value=mix(g.from,1.08,A.sink?sm((k-.45)/.55):sm(k));u.burn36.value=1-k;u.slip36.value=.06+.20*k;if(!A.sink&&Math.random()<dt*(g.key==="C1"?120:70)*(1-k))ash(a,2,g.key==="C1"?{x:ax*.2,z:az*.2}:{x:ax,z:az});
    a.pose(A.go(g,a,s,k));if(foot)foot.z=g.key==="S2"?1-k:0;
    if(k>=1){drop();cool=s+3.6;H.signal("ghost","end")}
    return true
   }
   if(g.phase==="hit"){
    const k=(s-g.hitAt)/.62,e=sm(k/.26);a.root.rotation.y=Math.atan2(c.x-p.x,c.z-p.z);u.slip36.value=.03+.12*Math.random();u.dis36.value=k>.62?sm((k-.62)/.38)*1.1:0;
    a.pose(shake(LUNGE,s,.10));p.lerp(face(a,.46,a.h*.085),e);if(k>=1){drop();cool=s+3.6;H.signal("ghost","end")}
    return k<.18||k>.30
   }
   const light=beam(),full=light>.62;
   g.wince+=((full?1:light>.04?.42:0)-g.wince)*(1-Math.exp(-dt*(full||light>.04?6.5:3.2)));
   if(light>.04){if((g.off0||0)>.45||g.off0===undefined){g.jolt=s;const f=world.lightDir,rx=-f.z,rz=f.x;g.side0=((world.lightPos.x-p.x)*Math.cos(a.root.rotation.y)-(world.lightPos.z-p.z)*Math.sin(a.root.rotation.y))>=0?1:-1}g.off0=0}else g.off0=(g.off0||0)+dt;
   if(light>.04&&!g.touched&&t>.35){g.touched=true;play("ghost_wince",{gain:.5,x:H.screenX(look.copy(p).setY(1.2))})}
   if(full){if(t>g.idle*.8)g.lit+=dt;g.dark=0}else{g.lit=Math.max(0,g.lit-dt*.55);g.dark=(g.dark||0)+dt}
   u.dis36.value=Math.max(1-sm(t/.55),.40*sm(g.lit/2));u.burn36.value=full?.5:0;u.slip36.value=Math.max(.10*(1-sm(t/.6)),full?.018+.03*g.lit:h1(Math.floor(s*2.3)+g.seed)>.86?.07:0);
   if(g.rose){if(t<1.5)g.base=mix(-.75,.86,sm(t/1.5));else g.base+=((g.pool?.86:0)-g.base)*(1-Math.exp(-dt*3))}
   p.y=g.base;let face=Math.atan2(dx,dz);
   if(g.act.sink){const deep=.30*sm(g.lit/2)*(g.wince>.3?1:.4);p.y=g.base-deep}
   if(g.lit>=2){g.base=p.y;g.phase="flee";g.flee=s;g.from=u.dis36.value;lore.banished++;ev("flee",{mode:"retreat"});ash(a,26,{x:ax,z:az});return true}
   const walking=t>g.idle;
   let v=0;if(walking){if(g.wince>.55){v=-g.act.back(g)}else if(g.wince<.3)v=(g.v+Math.min(.6,.055*Math.max(0,t-g.idle)))*(d>4.5?1.35:1)*(g.key==="R"?(h1(Math.floor(s*1.7))>.36?1.55:.12):g.key==="C1"?(h1(Math.floor(s*1.25)+7)>.42?2.5:0):1)}
   if(walking&&!v&&light>.04){const f=world.lightDir,n=Math.hypot(f.x,f.z)||1,rx=-f.z/n,rz=f.x/n,sd=Math.sign((p.x-world.lightPos.x)*rx+(p.z-world.lightPos.z)*rz)||1;move(p,rx*sd*.62*dt-ax*.18*dt,rz*sd*.62*dt-az*.18*dt);g.ph+=dt*2.6;g.side=.3}g.side=Math.max(0,(g.side||0)-dt);
   if(v){const m=v*dt*(v<0?-1:1),sx=v<0?ax:-ax,sz=v<0?az:-az;if(v>0&&g.dark<.35){/* 빛에서 벗어나면 잠깐 멈칫한다 */}else move(p,sx*m,sz*m);g.ph+=v*dt/g.step*Math.PI*1.05*(v<0?g.act.quick||1:1);if(v>0&&(g.key==="C1"||g.key==="C2")){const f=Math.floor(g.ph/Math.PI);if(f!==g.ft){g.ft=f;play("crawl"+(Math.random()*3|0),{gain:clamp(1.05-d*.13,.2,.9)*(g.key==="C2"?1:.6),x:H.screenX(look.copy(p).setY(.3)),rate:rnd(.9,1.12)})}}}
   a.root.rotation.y+=angle(a.root.rotation.y,face)*(1-Math.exp(-dt*7));
   const go=walking&&v>0?1:0;g.go=(g.go||0)+(go-(g.go||0))*(1-Math.exp(-dt*4));
   let q=g.key==="C2"?crawl({...CRAWL,head:[CRAWL.head[0]+.10*Math.sin(s*2),CRAWL.head[1],CRAWL.head[2]]},g.ph,.62*clamp(Math.abs(v)*1.4,.12,1)):blend(STILL,REACH,g.go*clamp((5.2-d)/2.6));q.head=[q.head[0]+.06*Math.sin(s*1.3),q.head[1]+.10*Math.sin(s*.9+g.seed),q.head[2]+.16*Math.sin(s*.7)+(h1(Math.floor(s*5)+g.seed)>.90?.35:0)];
   if(g.key!=="C2"&&walking&&(Math.abs(v)>.02||g.side>0))q=stride(q,g.ph,g.A*clamp(Math.abs(v)*1.3,.45,1.1),g.K,a.leg,.25);
   if(g.wince>.02){q=blend(q,g.act.pose(g,a,s),sm(g.wince*1.15));if(full)q=shake(q,s,.02+.04*g.lit)}
   if(g.jolt){const j=s-g.jolt,w=j<.09?sm(j/.09):1-sm((j-.13)/.34);if(w>0)q=blend(q,g.key==="C2"?REAR:FLINCH,w*.92)}      // 놀람 반사가 먼저, 방어는 그다음
   a.pose(q);if(foot){foot.set(p.x,p.z,g.key==="S2"?1-u.dis36.value:0,a.root.rotation.y)}
   if(walking&&!g.near&&d<3.1&&g.wince<.3){g.near=true;g.phase="near";ev("near")}
   if(d<2.6&&g.wince<.3&&h1(Math.floor(s*16)+3)>.88)lampOn=false;              // 가까워지면 손전등이 깜빡인다
   if(g.key==="C2"&&t<.5)lampOn=h1(Math.floor(s*19)+5)>.55;                      // 뒤에서 나타나는 순간 손전등이 껌뻑인다
   if(d<(g.key==="C2"?1.05:.86)&&g.wince<.5){g.phase="hit";g.hitAt=s;g.hd=d;ev("hit");return true}
   /* 처음 만난 사람에게만: 아직 비춰 보지 않았으면 한 줄로 알려 준다 */
   if(!lore.told&&!g.lit&&walking&&t>g.idle+1.5){lore.told=true;H.hud.showNotice("손전등을 비추면 물러납니다",4200)}
   if(t>(g.key==="C1"?40:24)||(d>8.5&&t>6)){g.phase="flee";g.flee=s;g.from=u.dis36.value}
   return lampOn
  }
  function move(p,x,z){if(g.bars||g.pool||free(p.x+x,p.z,.2))p.x+=x;if(g.bars||g.pool||free(p.x,p.z+z,.2))p.z+=z;if(g.key[0]==="C")p.z=clamp(p.z,-15.45,-14.25);if(g.bars&&p.z>-11.2)g.bars=false;if(g.pool){p.z=Math.max(p.z,-17.0);if(p.z>-15.4)g.pool=false}}
  function enter(k,s){clear();zone=k;then=s;wait=0;since=0;if(k==="OPEN")eligible=s+.8;if(WHO[k])eligible=s+(k==="S2"?1.0:k==="L"?3.1:2.7)}
  return{enter,tick,clear,force:(k,at,s)=>{clear();begin(s,V(0,0,-1),k,at);return g},get g(){return g},get mesh(){return g?.a.mesh||cast.teacher.mesh},read:()=>({zone,phase:g?.phase||"",visible:!!g,lit:g?.lit||0,wince:g?.wince||0,pos:g?g.a.root.position.toArray():null,seen:[...seen],eligible,cooldown:cool,...lore}),reset(k){seen.delete(k)}}
 }
 function shake(q,s,k){const o={...q},f=(a,i)=>a.map((v,j)=>v+k*(h1(Math.floor(s*22)*3+i*7+j)-.5)*2);o.chest=f(q.chest,1);o.head=f(q.head,2);o.lla=f(q.lla,3);o.rla=f(q.rla,4);return o}
 function face(a,dist,lift,y=camera.position.y){a.root.updateMatrixWorld(true);a.bones.head.getWorldPosition(tmp);const f=look.set(-Math.sin(H.pose().yaw),0,-Math.cos(H.pose().yaw));camera.getWorldDirection(f);f.y=0;f.normalize();const e=a.root.position;return tmp2.set(e.x+camera.position.x+f.x*dist-tmp.x,e.y+y-lift-tmp.y,e.z+camera.position.z+f.z*dist-tmp.z)}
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
 const bars=()=>{const w=innerWidth,h=innerHeight;let k=(h-w*9/16)/2;if(k<h*.09)k=Math.max(h*.095,(h-w/2.2)/2);body.style.setProperty("--bar36",Math.round(k)+"px")};bars();addEventListener("resize",bars);
 let cut=null;const save={p:V(),q:new T.Quaternion(),fov:0},L36={pos:V(),dir:V(0,0,-1),power:0,fog:0};
 function startCut(c){cut={t:0,done:new Set(),...c};body.classList.add("cut36");play("cut_in",{gain:.5});body.dataset.busy="1"}
 function endCut(){const c=cut;cut=null;W4.cut36=null;body.classList.remove("cut36");c.end?.();H.ui()}
 const at=(c,k,t,f)=>{if(c.t>=t&&!c.done.has(k)){c.done.add(k);f()}};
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
  startCut({len:H.reduced.matches?1.6:3.25,run(c,s){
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

 /* 2) 해바라기 빌런 */
 const sun=cast.sun,seat={p:V(-4.18,0,-4.72),y:.42},dolls=[];scene.traverse(o=>{if(o.name==="PROP_A")dolls.push(o)});
 const S={state:"seat",t:0,x:0,z:0,ph:0,pound:0,next:0,hits:0,steps:0,path:null,i:0,armed:0,since:0};
 const dist=()=>Math.hypot(camera.position.x-sun.root.position.x,camera.position.z-sun.root.position.z);
 const pan=()=>{const p=sun.root.position,a=angle(H.pose().yaw,Math.atan2(-(p.x-camera.position.x),-(p.z-camera.position.z)));return -Math.sin(a)};
 const behind=()=>{const p=sun.root.position,a=angle(H.pose().yaw,Math.atan2(-(p.x-camera.position.x),-(p.z-camera.position.z)));return Math.cos(a)<.1};
 let shakeGate=0;
 function bang(k=1,big){S.hits++;play("sun_bang"+(S.hits%3),{gain:k*clamp(1.15-dist()*.075,.25,1),x:pan(),rate:rnd(.93,1.05),low:behind()?2600:0});shakeGate=big?1:.72;const p=sun.root.position;for(let i=0;i<(big?16:8);i++)puff(GX+rnd(-1,1),rnd(.6,2.6),GZ-.05,rnd(-.2,.2),rnd(-.2,.1),-rnd(.1,.8),rnd(.008,.05),rnd(.10,.3),rnd(.5,1.2),1.4)}
 const GATEP=V(GX+.02,0,GZ+.62);
 function sunCut(){
  const back=H.pose(),me=camera.position.clone(),zone=v=>{body.dataset.state=v?"S2":"E";world.endMix236=v?0:1};
  for(const o of dolls)o.visible=false;sun.root.visible=true;sun.root.position.copy(seat.p);sun.root.rotation.set(0,seat.y,0);sun.pose(SIT);S.state="cut";
  const F=V(Math.sin(seat.y),0,Math.cos(seat.y)),R=V(F.z,0,-F.x),spot=(f,r,y)=>V(seat.p.x+F.x*f+R.x*r,y,seat.p.z+F.z*f+R.z*r);
  const toGate=Math.atan2(GX-me.x,GZ-me.z)+Math.PI,T1=.85,T2=3.45,T3=4.35,T4=5.45,len=8.0;
  startCut({len,run(c,s){
   const t=c.t,twitch=Math.floor(s*12)/12;
   at(c,"a",0,()=>{play("sun_static",{gain:.75});hurt(1,T1*1000,{hit:1})});
   if(t<T1){camera.position.copy(me);camera.rotation.set(back.pitch,back.yaw,(h1(s*30|0)-.5)*.03,"YXZ");const on=h1(s*17|0)>.45;light(tmp.set(me.x+.2,me.y-.2,me.z),tmp2.set(me.x-Math.sin(back.yaw)*4,1.1,me.z-Math.cos(back.yaw)*4),on?5.5:0);jig(.02,s);return}
   if(t<T3)at(c,"zone",T1,()=>zone(true));
   if(t<T2){ // 앉아 있다가 일어선다
    const k=clamp((t-T1-.55)/1.85),q=Math.floor(k*15)/15;let P=blend(SIT,CROUCH,sm(q/.42));P=blend(P,TOWER,sm((q-.42)/.52));
    const jerk=t-T1<.55?sm((t-T1-.18)/.12):1;P.head=[P.head[0]-.30*jerk*(1-q),P.head[1]+.5*jerk*Math.sin(twitch*19)*(1-q)*.5,P.head[2]+.35*jerk*(1-q)+(h1(twitch*12)-.5)*.16];sun.pose(shake(P,s,.018));
    sun.u.slip36.value=h1(s*14|0)>.72?.10:0;
    const hy=mix(1.35,2.05,sm(q));aim(spot(mix(3.15,2.72,sm((t-T1)/2.6)),-.95,.40),spot(0,-.02,hy*.80));camera.fov=52;
    light(spot(1.75,1.05,.24),spot(0,0,hy*.86),(h1(s*11|0)>.16?13.5:3)*(t-T1<.12?0:1),.05);jig(.006+.02*sm(q),s);
    at(c,"st1",T1,()=>hurt(.78,700,{hit:.4}));at(c,"rise",T1+.5,()=>{play("sun_rise",{gain:.8});hurt(.42,1900)});return}
   if(t<T3){ // 얼굴이 화면을 덮는다
    const k=(t-T2)/(T3-T2);let P=blend(TOWER,ROAR,sm(k/.22));P=shake(P,s,.05);sun.pose(P);sun.u.slip36.value=.04;sun.root.position.copy(seat.p).addScaledVector(F,mix(0,.9,sm(k)));
    const hx=sun.root.position;aim(tmp.set(hx.x+F.x*mix(1.75,1.12,sm(k)),1.72,hx.z+F.z*mix(1.75,1.12,sm(k))),tmp2.set(hx.x,1.98,hx.z));camera.fov=58;
    light(V(hx.x+F.x*1.5+R.x*.5,.85,hx.z+F.z*1.5+R.z*.5),V(hx.x,2.0,hx.z),h1(s*19|0)>.2?12:1,0);jig(.035,s);
    at(c,"roar",T2,()=>{play("sun_roar",{gain:.92});hurt(1,850,{hit:1})});return}
   at(c,"home",T3,()=>{zone(false);sun.u.slip36.value=0;sun.root.rotation.y=Math.PI;hurt(.7,420,{hit:.5})});
   // 내 자리에서 뒤를 돌아본다: 철문으로 달려와 두드린다
   const wh=sm((t-T3)/.34),off=sm((t-len+.62)/.6);camera.position.copy(me);const y0=back.yaw+(t<T3+.4?.55*(1-wh)*Math.sign(angle(toGate,back.yaw)||1):0),yy=toGate+angle(toGate,back.yaw)*off;
   camera.rotation.set(mix(.03,back.pitch,off),yy,0,"YXZ");camera.fov=mix(48,save.fov,off);
   const run=clamp((t-T3)/(T4-T3)),p=sun.root.position;
   if(run<1){p.set(mix(-1.2,GATEP.x,run),0,mix(-4.8,GATEP.z,run));sun.root.rotation.y=Math.atan2(GATEP.x+1.2,GATEP.z+4.8);S.ph=run*Math.PI*6.2;sun.pose(stride(blend(REACH,UPARM,sm((run-.55)/.45)),S.ph,.62,1.1,sun.leg,.2));for(let i=0;i<6;i++)at(c,"f"+i,T3+(i+.5)/6.2*(T4-T3),()=>step(.9))}
   else{p.copy(GATEP);sun.root.rotation.y=Math.PI;poundPose(t-T4,s);at(c,"b0",T4,()=>{bang(1,true);hurt(.8,420,{hit:.7})});at(c,"b1",T4+.62,()=>{bang(.9);hurt(.4,240)});at(c,"b2",T4+1.18,()=>bang(.95));at(c,"r2",T4+1.0,()=>play("sun_breath",{gain:.5,x:0}))}
   light(tmp.set(me.x-Math.sin(yy)*.2+.16,me.y-.18,me.z-Math.cos(yy)*.2),tmp2.set(me.x-Math.sin(yy)*4,1.25,me.z-Math.cos(yy)*4),6.4,.08);
   jig(.05*Math.max(0,shakeGate-.3),s)
  },end(){W4.cut36=null;zone(false);S.state="pound";S.t=0;S.next=.55;sun.u.slip36.value=0}})
 }
 function poundPose(t,s){const c=(t%.6)/.6,odd=Math.floor(t/.6)%2,k=c<.18?1-sm(c/.18):c<.42?0:sm((c-.42)/.5);let P=blend(SLAM,UPARM,k);if(odd)P=mirror(P);P.head=[P.head[0],P.head[1]+.2*Math.sin(s*2.1),P.head[2]+.18*Math.sin(s*1.4)];sun.pose(shake(P,s,.012))}
 const N3=()=>Math.random()*3|0;
 function step(k=1){const d=dist(),far=d>7||!los(sun.root.position.x,sun.root.position.z,camera.position.x,camera.position.z);S.steps++;const g=k*clamp(1.12-d*.052,.16,1);play("sun_step"+(S.steps%3),{gain:g,x:pan()*.9,rate:rnd(.92,1.02),low:far?clamp(2400-d*95,420,2400):0});if(d<4.2)hurt(.10+.10*(4.2-d),160,{x:pan()})}
 const HEAVE=pose({yl:-.16,pel:[.34,0,0],chest:[.42,0,0],head:[-.42,0,0],lua:[-.36,-.62,.80],lla:[-.02,-.34,1],rua:[.36,-.62,.80],rla:[.02,-.34,1],lul:[-.20,-1,.52],lll:[-.05,-1,-.40],rul:[.20,-1,.52],rll:[.05,-1,-.40]}),HOLD=pose({chest:[-.06,0,0],head:[.24,0,0],lua:[-.52,1,.16],lla:[-.04,1,.10],rua:[.52,1,.16],rla:[.04,1,.10]});
 function walkTo(x,z,v,dt,wall){const p=sun.root.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.12)return true;const m=Math.min(d,v*dt),sx=dx/d*m,sz=dz/d*m;if(!wall||free(p.x+sx,p.z,.34))p.x+=sx;if(!wall||free(p.x,p.z+sz,.34))p.z+=sz;
  sun.root.rotation.y+=angle(sun.root.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-dt*4.5));const L=1.12,was=Math.floor(S.ph/Math.PI);S.ph+=v*dt/L*Math.PI;if(Math.floor(S.ph/Math.PI)!==was)step();return false}
 function villain(dt,s){
  if(S.state==="seat"||S.state==="cut"||S.state==="gone")return;
  S.t+=dt;const p=sun.root.position,c=camera.position,d=dist();
  if(S.state==="pound"){
   poundPose(S.t,s);if((S.next-=dt)<=0){S.next=h1(S.hits*3.3)>.72?1.25:.6;bang(.78)}
   if(c.z>GZ-2.15&&Math.abs(c.x-GX)<1.9)S.armed+=dt;else S.armed=Math.max(0,S.armed-dt);
   if(S.armed>.28){S.state="stare";S.t=0;play("sun_breath",{gain:.75,x:pan()});hurt(.34,1500)}
  }else if(S.state==="stare"){ // 두드리기를 멈추고 창살 사이로 내려다본다
   const k=sm(S.t/.7);p.x+=(clamp(c.x,GX-1.0,GX+1.0)-p.x)*(1-Math.exp(-dt*2.2));let P=blend(SLAM,LEAN,k);P.head=[.30*k,clamp(-(c.x-p.x)*.5,-.5,.5),.36*Math.sin(S.t*.9)];sun.pose(shake(P,s,.006));sun.root.rotation.y=Math.PI;
   if(S.t>1.25){S.state="lift";S.t=0;S.x0=p.x;lockExit();play("gate_heave",{gain:.95,x:pan()});play("sun_rise",{gain:.4,x:pan()})}
  }else if(S.state==="lift"){ // 가운데 살을 잡고 세 번에 나눠 들어 올린다
   const t=S.t,y=.62*sm((t-.10)/.42)+.72*sm((t-.74)/.44)+1.16*sm((t-1.46)/.62),k=y/2.5;gateGroup.position.y=y;S.lift=y;if(t>.1&&t<2.1)gateGroup.position.x=.012*Math.sin(s*57)*(Math.sin(t*4.4)>0?1:.3);
   let P=blend(HEAVE,UPARM,sm(k*1.05));P=blend(P,HOLD,sm((k-.55)/.45));sun.pose(shake(P,s,.02+.03*(1-k)));p.x+=(GX+.02-p.x)*(1-Math.exp(-dt*3));sun.root.rotation.y=Math.PI;
   if(Math.random()<dt*26)puff(GX+rnd(-1.8,1.8),y+.03,GZ,rnd(-.1,.1),-.1,rnd(-.1,.1),rnd(.008,.026),rnd(.2,.5),rnd(.5,1.1),2.4);
   if(t>2.15){S.state="under";S.t=0;S.z0=p.z}
  }else if(S.state==="under"){ // 문을 받쳐 든 채 밑으로 들어온다. 손을 놓으면 문이 등 뒤에서 떨어진다
   const v=.95;S.ph+=v*dt/1.12*Math.PI;const was=S.fs;S.fs=Math.floor(S.ph/Math.PI);if(was!==S.fs)step(.9);p.z-=v*dt;const f=GZ-.95-p.z;
   let P=stride(blend(HOLD,TOWER,sm((f+.35)/.5)),S.ph,.36,.8,sun.leg,.1);sun.pose(P);if(p.z<GZ-.95&&!S.fall)S.fall=S.t;
   if(S.fall){const g=clamp((S.t-S.fall)/.36);gateGroup.position.y=S.lift*(1-g*g);if(g>=1){gateGroup.position.y=0;S.state="chase";S.t=0;S.lit=0;S.on=0;S.sum=0;S.back=0;play("gate_slam",{gain:clamp(1.2-d*.05,.5,1.1),x:pan()});shakeGate=1;groundDust(46);hurt(.5,320)}}
  }else if(S.state==="chase"){ // 플레이어를 향해 걸어온다. 비추면 팔로 막고 물러나지만, 오래 비추면 손전등이 잠깐 꺼진다
   const L=lightOn(p,.9,2.3),full=L>.55&&!dark36;S.near=d<3.4;
   if(dark36){S.dark-=dt;if(S.dark<=0){dark36=false;S.on=0}}
   if(full){S.on+=dt;S.sum+=dt;if(!S.was){S.jolt=s;play("ghost_wince",{gain:.6,x:pan(),rate:.62});hurt(.18,200)}S.was=1;S.gone=0;if(S.on>1.55&&S.sum<5.0&&d<6.5){dark36=true;S.dark=.95;play("sun_static",{gain:.32})}}else{S.gone=(S.gone||0)+dt;if(S.gone>.35)S.was=0;S.on=Math.max(0,S.on-dt*.8)}
   S.w=(S.w||0)+((full?1:0)-(S.w||0))*(1-Math.exp(-dt*(full?8:3)));
   const heat=S.sum/5;sun.u.burn36.value=full?.35:0;sun.u.slip36.value=full?.02+.03*heat:h1(s*3|0)>.93?.05:0;
   if(S.sum>=5.0){S.state="down";S.t=0;dark36=false;play("sun_roar",{gain:.8,x:pan(),rate:.8});hurt(.5,700);return}
   const dx=c.x-p.x,dz=c.z-p.z;let P;
   if(S.w>.5){const v=.34;go36(p,-dx/d*v*dt,-dz/d*v*dt);S.ph-=v*dt/1.12*Math.PI*1.2;P=stride(TOWER,S.ph,.26,.6,sun.leg,.1)}
   else{const v=dark36?1.95:Math.min(1.34,.92+S.t*.012)*(S.near?1.08:1);walkTo(c.x,c.z,v,dt,true);P=stride(d<3.4?blend(TOWER,REACH,clamp((3.4-d)/1.6)):TOWER,S.ph,dark36?.56:.40,.85,sun.leg,.45)}
   sun.root.rotation.y+=angle(sun.root.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-dt*6));
   P.pel=[P.pel[0],P.pel[1],P.pel[2]+.07*Math.sin(S.ph)];P.head=[P.head[0]-.1,P.head[1],P.head[2]+.14*Math.sin(S.ph*.5)];
   if(S.w>.02){const E={...EYES,chest:[EYES.chest[0],EYES.chest[1]+.14*Math.sin(s*2.7),EYES.chest[2]],head:[EYES.head[0],EYES.head[1]+.20*Math.sin(s*4.3),EYES.head[2]],lul:P.lul,lll:P.lll,rul:P.rul,rll:P.rll,y:P.y};P=blend(P,E,sm(S.w*1.1));P=shake(P,s,.02+.05*heat)}
   if(S.jolt&&s-S.jolt<.5){const j=s-S.jolt,w=j<.1?sm(j/.1):1-sm((j-.14)/.34);P=blend(P,FLINCH,w*.7)}
   sun.pose(P);if((S.breath=(S.breath||1)-dt)<0){S.breath=rnd(2.4,3.6);play("sun_breath",{gain:.6*clamp(1.2-d*.08,.2,1),x:pan(),low:behind()?1500:0})}
   if(!S.told&&S.t>1.2){S.told=true;H.hud.showNotice("비상구가 닫혔습니다. 해바라기에게 손전등을 비추세요",5200)}
   if(d<1.02&&S.w<.55){caught(s);return}
  }else if(S.state==="down"){ // 무릎이 꺾이고 고개가 떨어진다. 인형으로 돌아가면 비상구가 다시 열린다
   const t=S.t,k=sm((t-.55)/1.0);let P=blend(blend(EYES,ROAR,sm(t/.25)),KNEEL,k);P=shake(P,s,.06*(1-sm((t-.9)/1.0)));if(t>2.2)P.head=[P.head[0]+.03*Math.sin(s*.7),P.head[1],P.head[2]];sun.pose(P);
   sun.u.slip36.value=t<1.4?.05:h1(s*2|0)>.96?.03:0;sun.u.burn36.value=Math.max(0,.4*(1-t/1.6));
   if(!S.thud&&t>1.35){S.thud=1;play("sun_step0",{gain:1,x:pan()});play("sun_over",{gain:.34});hurt(.3,300);for(let i=0;i<26;i++)puff(p.x+rnd(-.4,.4),.06,p.z+rnd(-.4,.4),rnd(-.7,.7),rnd(.1,.5),rnd(-.7,.7),rnd(.03,.12),rnd(.06,.16),rnd(.8,1.6),.3)}
   if(!S.free&&t>2.4){S.free=1;openExit();H.hud.showNotice("비상구가 열렸습니다",4200)}
  }
 }
 const go36=(p,x,z)=>{if(free(p.x+x,p.z,.34)||p.z>-14.6)p.x+=x;if(free(p.x,p.z+z,.34)&&p.z+z<GZ-.6)p.z+=z};
 /* 빛이 몸에 닿는 정도(귀신과 같은 셈) */
 function lightOn(p,lo,hi){if(!world.lamp.visible||world.lamp.intensity<.02)return 0;const o=world.lightPos,f=world.lightDir,y=clamp(o.y+f.y*Math.hypot(p.x-o.x,p.z-o.z),lo,hi);tmp.set(p.x-o.x,y-o.y,p.z-o.z);const d=tmp.length();if(d>11)return 0;const c=tmp.dot(f)/Math.max(.001,d);if(c<=0)return 0;tmp2.set(p.x-camera.position.x,0,p.z-camera.position.z);return 1-sm((Math.acos(Math.min(1,c))-Math.atan2(.34,d)-.09)/.24)}
 /* 비상구: 닫혀 있는 동안에는 문 앞까지 걸어가도 넘어가지 않는다 */
 const exitP=world.endingAim?.exitPoint,exitZ=exitP?.z;let shut=false;
 function lockExit(){if(shut)return;shut=true;if(exitP)exitP.z=-900;world.exitDoor?.(false);const a=angle(H.pose().yaw,Math.atan2(-(.45-camera.position.x),-(exitZ-camera.position.z)));setTimeout(()=>{play("door_shut",{gain:clamp(1.2-Math.abs(exitZ-camera.position.z)*.03,.55,1),x:-Math.sin(a)});hurt(.25,260,{x:-Math.sin(a)})},300)}
 function openExit(){if(!shut)return;shut=false;if(exitP)exitP.z=exitZ;world.exitDoor?.(true);play("door_open",{gain:.95})}
 function caught(s){
  S.state="gone";dark36=false;const me=camera.position.clone(),r=H.pose(),y=Math.atan2(-(sun.root.position.x-me.x),-(sun.root.position.z-me.z));
  startCut({len:1.55,run(c,s){const k=c.t,p=sun.root.position,e=sm(k/.30);camera.position.copy(me);camera.rotation.set(.18*e,y+angle(y,r.yaw)*(1-e),0,"YXZ");if(!c.p0)c.p0=p.clone();sun.root.rotation.y=Math.atan2(me.x-p.x,me.z-p.z);sun.pose(shake(blend(REACH,LUNGE,e),s,.05));p.copy(c.p0);p.lerp(face(sun,mix(1.0,.72,sm((k-.3)/.6)),.30),e);
    light(tmp.set(me.x+.25,me.y-.35,me.z),tmp2.set(p.x,1.7,p.z),h1(s*19|0)>.25?6:1,0);jig(.05,s);at(c,"x",0,()=>{play("sun_roar",{gain:.9,from:.25});hurt(1,1100,{hit:1})});at(c,"k",.92,()=>{over.classList.remove("out");over.classList.add("on");play("sun_over",{gain:.7})})},
   end(){sun.root.visible=false;if(exitP)exitP.z=exitZ;shut=false;setTimeout(()=>H.toReal(),900)}})
 }
 let inE=0,z0=0;
 const api={
  busy:()=>!!cut,open:()=>!/^(seat|cut|gone)$/.test(S.state),shut:()=>shut,
  gateZone:(x,z)=>(Math.abs(x-GX)<1.75&&z<=-6.6)||(x<-6.9&&z<=-10.2)||z<=-11.15,
  gate(){gateGroup.position.y=GY;gateAsk=true},
  enter(d){if(d==="E"&&S.state==="seat"){inE=performance.now();z0=camera.position.z}
   if(d==="REAL"){S.state="gone";dark36=false;shut=false;if(exitP)exitP.z=exitZ;gateGroup.position.y=0;sun.root.visible=false;over.classList.add("out");over.classList.remove("on");for(const o of dolls)o.visible=true}},
  before(now,dt){
   const s=now/1000;clock.value=s%100;airs(dt);sign();
   if(shakeGate>0){shakeGate=Math.max(0,shakeGate-dt*2.4);const k=shakeGate*shakeGate;gateGroup.position.x=.018*k*Math.sin(s*92);gateGroup.position.z=-.055*k*Math.abs(Math.sin(s*61))}else if(S.state!=="lift"&&(gateGroup.position.x||gateGroup.position.z))gateGroup.position.x=gateGroup.position.z=0;
   if(H.moving()&&S.state!=="seat"&&S.state!=="gone"&&H.state()==="E"){sun.root.visible=false;S.state="gone";dark36=false}   // 밖으로 나가는 중
   if(!cut&&gateAsk&&!H.moving()){gateAsk=false;gateCut()}
   if(!cut&&H.state()==="E"&&S.state==="seat"&&!H.moving()&&!H.dialog()){const c=camera.position;if(c.z<-17.6||now-inE>5200)sunCut()}
   if(!cut){villain(dt,s);guide();return false}
   save.p.copy(camera.position);save.q.copy(camera.quaternion);save.fov=save.fov&&cut.t>0?save.fov:camera.fov;cut.t+=dt;
   cut.run(cut,s);camera.updateProjectionMatrix();camera.updateMatrixWorld();return true},
  after(){const f=cut?.t>=cut?.len;camera.position.copy(save.p);camera.quaternion.copy(save.q);camera.fov=save.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();if(f){save.fov=0;endCut()}},
  skip(){if(cut&&cut.t>.5&&cut.len-cut.t>.35&&S.state!=="gone")cut.t=cut.len},
  _:{S,cast,spirits,play:n=>n==="gate"?gateCut():n==="sun"?sunCut():null,get cut(){return cut},step:t=>{if(cut)cut.t=t}}
 };
 /* 처음 들어오면 화면 한가운데: 클릭해야 걸을 수 있다 */
 const coarse=matchMedia("(any-pointer: coarse)").matches&&!matchMedia("(any-pointer: fine)").matches,card=mk("click36");card.removeAttribute("aria-hidden");card.setAttribute("role","status");card.hidden=true;
 card.innerHTML=coarse?'<b>화면을 밀어 둘러보세요</b><span>아래 화살표 단추로 걷습니다</span>'
  :'<svg viewBox="0 0 48 68" fill="none" stroke="#f6ecd6" stroke-width="3"><path class="press36" stroke="none" d="M24 3.5C13 3.5 5 11.5 5 23v4h19z"/><rect x="4" y="3" width="40" height="62" rx="20"/><path d="M24 3v24M4 27h40"/></svg><b>화면을 클릭하세요</b><span class="why36">클릭하면 걷기가 시작됩니다</span><span class="keys36"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>또는</span><span><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> 이동</span><span>마우스 둘러보기</span></span>';
 /* 현실 홀의 나가는 문: 안내판을 문 한가운데에 붙이고, 체험관으로 바로 간다 */
 const out=document.getElementById("homeExit12"),DOOR=V(58.80,1.44,-68.96),HOME="index.html#games";
 if(out){out.href=HOME;out.classList.add("sign40");out.setAttribute("aria-label","처음으로 · 게임 컨텐츠 체험관");out.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 7H9a2 2 0 0 0-2 2v30a2 2 0 0 0 2 2h13M41 24H19M27 15l-9 9 9 9"/></svg><span><b>처음으로</b><small>게임 컨텐츠 체험관</small></span>';
  const go=e=>{e.preventDefault();e.stopImmediatePropagation();if(document.pointerLockElement)document.exitPointerLock();location.assign(HOME)};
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
 let rattle=0;const deny=e=>{if(!shut||H.state()!=="E"||H.dialog())return false;e.preventDefault();e.stopImmediatePropagation();const n=performance.now();if(n-rattle>900){rattle=n;play("sun_bang2",{gain:.30,rate:1.25,low:2600});H.hud.showNotice("비상구가 닫혀 있습니다. 해바라기에게 손전등을 비추세요",3600)}return true};
 addEventListener("keydown",e=>{if((e.code==="Enter"||e.code==="NumpadEnter")&&!e.target.closest?.("button,a,dialog"))deny(e)},true);addEventListener("click",e=>{if(e.target.closest?.("#next311"))deny(e)},true);
 addEventListener("keydown",e=>{if(cut&&!e.repeat&&(e.key==="Enter"||e.key==="Escape"||e.code==="Space")){e.preventDefault();e.stopImmediatePropagation();api.skip()}},true);
 /* 보이기 전에 셰이더를 미리 만든다 */
 try{const g=new T.Group(),keep=[];for(const n in cast)keep.push(cast[n].root);keep.push(dust);const vis=keep.map(o=>o.visible);for(const o of keep)o.visible=true;g.children=keep;const job=world.compile36(g);g.children=[];keep.forEach((o,i)=>{o.visible=vis[i]});await job}catch(e){console.warn("compile36",e)}
 W4.scare36api=api;return api
};
})();
