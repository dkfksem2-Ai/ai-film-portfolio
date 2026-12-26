/* 1999년 봄 소풍 들판 (2026-12-26). 예전 picnic.html의 복셀 들판을 그대로 옮기고, 강가를 도는 길 · 웅덩이와 돌 · 같은 반 친구들 · 벚꽃잎을 더해 직접 달리게 했다.
   화면을 3분의 1 크기로 그려 도트처럼 보이게 하고, 그 그림을 lunch.js가 한 화면에 옮겨 그린다. */
window.PicnicWorld={create(){'use strict';const THREE=window.THREE;
  const PIX=3;
  const canvas=document.createElement('canvas');const renderer=new THREE.WebGLRenderer({canvas,antialias:false});renderer.setPixelRatio(1);
  const scene=new THREE.Scene();const SKY=new THREE.Color('#d9eefc');scene.background=SKY;scene.fog=new THREE.Fog(SKY,90,560);
  const camera=new THREE.PerspectiveCamera(62,1,.05,420);
  scene.add(new THREE.HemisphereLight('#f4faff','#e2cfb4',1.6));
  const sun=new THREE.DirectionalLight('#fff6e2',1.45);sun.position.set(6,10,4);scene.add(sun);
  const cube=new THREE.BoxGeometry(1,1,1),lam=new THREE.MeshLambertMaterial();
  function blocks(list,parent=scene){const m=new THREE.InstancedMesh(cube,lam,list.length),o=new THREE.Object3D(),c=new THREE.Color();
    list.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[4]||1,b[5]||1,b[6]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(b[3]))});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;parent.add(m);return m}
  const vox=(c,x,y,z,sx,sy,sz,parent)=>{const m=new THREE.Mesh(cube,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m};
  const rnd=(a=>()=>((a=Math.imul(a^a>>>15,a|1)^(a+Math.imul(a^a>>>7,a|61)),((a^a>>>14)>>>0)/4294967296)))(1999);
  const pick=arr=>arr[Math.floor(rnd()*arr.length)];
  const pathX=z=>4+z*.35;
  // 달리는 길: 오른쪽 끝에서 강가를 따라 돌아 정자 앞을 지나 돗자리로
  const route=new THREE.CatmullRomCurve3([[20,-1],[18.4,-8.6],[10.5,-12.8],[1,-12.5],[-9.5,-12.9],[-16.6,-9.4],[-17.4,-3.2],[-12.4,2],[-8.2,6.3],[-2,8.6],[3.6,7.6],[4.6,4.6]].map(q=>new THREE.Vector3(q[0],0,q[1])));
  const LEN=route.getLength(),near=route.getSpacedPoints(240),routeDist=(x,z)=>{let m=99;for(const p of near){const e=(p.x-x)**2+(p.z-z)**2;if(e<m*m)m=Math.sqrt(e)}return m};
  // ground, river, path, Minecraft-style stepped terrain & details
  const ground=[];
  for(let x=-30;x<=30;x++)for(let z=-30;z<=30;z++){
    if(z<-16&&z>-21){
      ground.push([x,-1.4,z,'#4f8ec4']);
      ground.push([x,-.9,z,pick(['#6fb6e6','#7cc1ec','#64a9dc'])]);
      continue;
    }
    const d=Math.hypot(x,z),path=routeDist(x,z)<1.75||(Math.abs(x-pathX(z))<1.1&&z>-16&&z<-12);
    const stepH=(d>22&&z>0)?Math.min(3,Math.floor((d-22)/3.5)):0;
    const topY=-.5+stepH;
    // 마인크래프트식 흙 블록 단면(잔디 아래 흙층)
    for(let y=-1.5;y<topY;y+=1){
      ground.push([x,y,z,pick(['#8b5a36','#7a4e2d','#96633c'])]);
    }
    ground.push([x,topY,z,path?pick(['#d9c08a','#e2cb98','#cbb07a']):pick(['#86c25a','#7ab650','#92cc63','#80bb55'])]);
  }
  blocks(ground);
  // 나무 다리 + 마인크래프트 울타리 기둥·난간·랜턴
  const bridge=[];
  const bx0=Math.round(pathX(-16));
  for(let z=-21;z<=-16;z++){
    for(let dx=-1;dx<=1;dx++)bridge.push([bx0+dx,-.35,z,'#a5703f',1,.3,1]);
    [-1.45,1.45].forEach(side=>{
      if(z===-21||z===-16||z===-18){
        bridge.push([bx0+side,.15,z,'#7a4e33',.22,.85,.22]);
        if(z===-21||z===-16)bridge.push([bx0+side,.68,z,'#ffde7a',.26,.26,.26]);
      }
      bridge.push([bx0+side,.32,z,'#b8834a',.12,.12,1]);
      bridge.push([bx0+side,.08,z,'#b8834a',.12,.12,1]);
    });
  }
  blocks(bridge);
  // 강가 수련잎(연꽃)과 갈대 블록
  const riverDeco=[];
  [[-6,-18.2],[-2,-19.4],[3,-17.6],[11,-18.8],[-12,-17.8],[14,-19.2]].forEach(([rx,rz])=>{
    riverDeco.push([rx,-.38,rz,'#4e943a',.65,.06,.65]);
    if(rnd()>.4)riverDeco.push([rx,-.3,rz,'#f7b8c8',.22,.14,.22]);
  });
  [[-9,-15.6],[-8.6,-15.4],[8,-15.5],[8.4,-15.7],[-4,-21.4],[12,-21.3]].forEach(([rx,rz])=>{
    for(let h=0;h<3;h++)riverDeco.push([rx,-.2+h*.35,rz,'#68b048',.16,.35,.16]);
  });
  blocks(riverDeco);
  // 마인크래프트식 하늘 해 블록
  const sunBlocks=[];
  [['#fffbd6',4.2,4.2,4.2],['#ffe680',4.8,4.8,3.6]].forEach(([c,a,b,d])=>{const m=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:c,fog:false}));m.position.set(18,23,-28);m.scale.set(a,b,d);scene.add(m)});
  const hills=[];for(let a=20;a<160;a+=3){const r=40+rnd()*6,h=2+Math.floor(rnd()*6),x=Math.cos(a*Math.PI/180)*r,z=Math.sin(a*Math.PI/180)*r;for(let y=0;y<h;y++)hills.push([Math.round(x),y,Math.round(z),y>h-2?'#8fb4a6':(y>h-3?'#7aa596':'#8b5a36'),3,1,3])}blocks(hills);
  const mat=[];for(let x=-4;x<=3;x++)for(let z=-3;z<=4;z++)mat.push([x+.5,0,z+.5,(x+z)&1?'#f4efe4':'#d9534a',1,.08,1]);blocks(mat);
  // 들판 복셀 잔디·민들레·양귀비·튤립 블록 디테일
  const flora=[];
  for(let i=0;i<140;i++){
    const fx=Math.round((rnd()-.5)*42),fz=Math.round((rnd()-.5)*40);
    if(fz<-15&&fz>-22)continue;
    if(routeDist(fx,fz)<2.3)continue;
    if(fx>=-5&&fx<=4&&fz>=-4&&fz<=5)continue;
    if(Math.hypot(fx,fz)>22)continue;
    const gx=fx+(rnd()-.5)*.4,gz=fz+(rnd()-.5)*.4;
    flora.push([gx,.14,gz,pick(['#5da13b','#6ab043','#4e8f31']),.12,.32,.12]);
    if(rnd()<.55){
      flora.push([gx+.14,.1,gz-.1,pick(['#5da13b','#6ab043']),.1,.24,.1]);
    }
    if(rnd()<.42){
      const fcol=pick(['#e04842','#f6d33c','#f29cb6','#ffffff','#ff9e44']);
      flora.push([gx,.34,gz,fcol,.22,.16,.22]);
    }
  }
  blocks(flora);
  const trees=[];
  function tree(tx,tz,h){for(let y=0;y<h;y++)trees.push([tx,y,tz,'#7a4e33']);for(let x=-2;x<=2;x++)for(let y=0;y<3;y++)for(let z=-2;z<=2;z++){if(Math.abs(x)+Math.abs(z)+y*.6>3.6||rnd()<.18)continue;trees.push([tx+x,h+y,tz+z,pick(['#ffb0c9','#ffc4d6','#ff9dbd','#ffdbe7'])])}}
  [[-8,-7,5],[7,-9,6],[-15,12.5,5],[12,2,5],[4.4,-15.2,6],[-5,12.6,5],[10,11,4],[-20.5,-13,6],[16,-15,5],[-3,-8.8,5],[-13,-15.3,5],[-21.6,1.5,5],[13.4,-8.6,5]].forEach(t=>tree(...t));blocks(trees);
  // ---- V9.21: 맑은 하늘(솜사탕 구름 파노라마), 강 건너 1999년 한국 동네, 마인크래프트 디테일 ----
  const clouds=new THREE.Group();scene.add(clouds);
  const skyDome=new THREE.Mesh(new THREE.SphereGeometry(230,48,24),new THREE.MeshBasicMaterial({color:'#bfe2fb',side:THREE.BackSide,fog:false,depthWrite:false}));
  skyDome.renderOrder=-10;scene.add(skyDome);
  new THREE.TextureLoader().load(window.__SKY_PANO||'assets/v921/sky-pano.webp',tx=>{tx.colorSpace=THREE.SRGBColorSpace;tx.minFilter=THREE.LinearFilter;tx.magFilter=THREE.LinearFilter;tx.generateMipmaps=false;skyDome.material.map=tx;skyDome.material.color.set('#ffffff');skyDome.material.needsUpdate=true});
  // 파노라마의 밝은 해 자리(u .40)를 복셀 해 방향에 맞춘다
  {const ug=.40*Math.PI*2,gx=-Math.cos(ug),gz=Math.sin(ug);skyDome.rotation.y=Math.atan2(gz,gx)-Math.atan2(-28,18)}
  // 블록마다 16×16 픽셀 결 (마인크래프트 텍스처 느낌)
  {const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){const v=Math.round(224+rnd()*31-(x===0||y===0?12:0)-(x===15||y===15?6:0));g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)}
   const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.colorSpace=THREE.SRGBColorSpace;lam.map=t;lam.needsUpdate=true}
  // 멀리까지 이어지는 땅과 강
  {const flat=(w,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m};
   flat(520,256,0,-.02,-16+128,'#86bf58');flat(520,240,0,-.02,-21-120,'#93bd66');
   flat(520,5,0,-.42,-18.5,'#6fb3e4');flat(520,1.2,0,-.2,-15.6,'#c9b98f');flat(520,1.2,0,-.2,-21.4,'#c9b98f');
   flat(520,20,0,.02,-45,'#c4c0b0');flat(520,2,0,.03,-34.6,'#8f8c84')}
  const city=[];
  const B=(x,y,z,c,sx,sy,sz)=>city.push([x,y,z,c,sx,sy,sz]);
  // 아파트 (정면이 강 쪽 +z를 본다)
  function apt(x,z,floors,w,d,body,stripe){
    const h=floors*1.1;B(x,h/2-.5,z,body,w,h,d);
    for(let f=0;f<floors;f++){const y=f*1.1+.15;
      B(x,y-.32,z+d/2+.08,'#f4f1ea',w-.2,.12,.16);
      for(let wx=-w/2+.9;wx<=w/2-.6;wx+=1.3){B(x+wx,y,z+d/2+.04,rnd()<.12?'#ffe7a8':pick(['#5b7a99','#4f6d8c','#6a88a6']),.8,.55,.06)}
      for(let wz=-d/2+.9;wz<=d/2-.6;wz+=1.6){B(x+w/2+.03,y,z+wz,'#5b7a99',.06,.5,.7);B(x-w/2-.03,y,z+wz,'#5b7a99',.06,.5,.7)}}
    B(x,h-.4,z+d/2+.05,stripe,w,.35,.06);
    B(x-w/2+.9,h-.5+.9,z-d/4,'#d9d4c8',1.6,1.8,1.4);
    B(x+w/2-1.5,h-.5+.5,z,'#e9e6dc',1,.8,1);
    // 옆면 큰 색 띠 (그 시절 단지 표시)
    B(x+w/2+.05,h*.55,z,stripe,.06,h*.5,1.2);
  }
  // 빨간 벽돌 빌라 + 옥상 초록 방수페인트 + 물탱크
  function villa(x,z,floors,w,d){
    const h=floors*1;B(x,h/2-.5,z,pick(['#b5654a','#a85a40','#c27458','#9c5a44']),w,h,d);
    B(x,h-.48,z,'#5fae8a',w-.15,.06,d-.15);
    B(x+w/2-.7,h+.15,z-d/2+.7,'#4f9a5a',.8,.9,.8);
    for(let f=0;f<floors;f++)for(let wx=-w/2+.8;wx<=w/2-.6;wx+=1.4)B(x+wx,f+.05,z+d/2+.03,'#3e5266',.7,.45,.06);
  }
  // 상가: 1층 가게 간판 블록
  function shop(x,z,w,d,floors){
    const h=floors*1.05;B(x,h/2-.5,z,pick(['#e8e1cf','#d8d2c2','#efe9da']),w,h,d);
    B(x,.65,z+d/2+.12,pick(['#d9453a','#2f6fb3','#f2c43a','#2e9a63','#e6772e']),w-.3,.6,.12);
    B(x,-.05,z+d/2+.05,'#3a4b58',w-.6,.75,.05);
    for(let f=1;f<floors;f++)B(x,f*1.05,z+d/2+.03,'#5b7a99',w-.8,.5,.05);
  }
  // 강 건너 가까운 줄: 빌라와 상가
  for(let x=-66;x<=66;x+=8.5){const r=rnd();const z=-40-rnd()*5;if(r<.2)continue;if(r<.62)villa(x,z,3+Math.floor(rnd()*2),4.5,4);else shop(x,z,5,4,2+Math.floor(rnd()*2))}
  // 동네 사이 가로수
  for(let x=-70;x<=70;x+=5){if(rnd()<.45)continue;const z=-35.5;B(x,.6,z,'#6e4a2c',.3,1.6,.3);B(x,1.9,z,pick(['#5e9e3c','#4f8f33','#6aab45']),1.6,1.4,1.6)}
  // 그 뒤로 아파트 단지
  [[-70,-84,12],[-46,-90,15],[-22,-82,13],[4,-94,17],[30,-86,14],[56,-92,12],[82,-86,13]].forEach(([x,z,f],i)=>apt(x,z,f,i%3===1?12:9,4.4,pick(['#efe8d8','#e9e4d8','#f2ede2']),pick(['#5b8fc7','#d9534a','#4f9a5a','#e3a33b'])));
  // 더 멀리 높은 아파트
  [[-60,-122,20],[-14,-128,23],[34,-124,21],[78,-130,19]].forEach(([x,z,f])=>apt(x,z,f,10,5,'#e4e2dc','#8fa9c4'));
  // 교회 첨탑과 빨간 십자가
  B(-34,3.5,-52,'#ece6d6',3.4,8,4.4);B(-34,8.6,-52,'#ece6d6',1.4,3,1.4);B(-34,11.2,-52,'#e03a33',.25,2.2,.25);B(-34,11.6,-52,'#e03a33',1.1,.25,.25);
  // 오른쪽 옆: 낮은 동네
  for(let z=-26;z<=26;z+=6){villa(58+rnd()*6,z,2+Math.floor(rnd()*3),4,4.5)}
  for(let z=-24;z<=24;z+=7){shop(-60-rnd()*5,z,5,4.5,2+Math.floor(rnd()*2))}
  // 뒤쪽 멀리 산과 전망 타워
  const ridge=(cx,cz,len,peak,col,axis)=>{for(let s=-len;s<=len;s+=4){const hgt=Math.max(2,peak*(1-Math.pow(s/len,2))*(.75+rnd()*.35));for(let y=0;y<hgt;y+=4){const k=1-y/hgt;const wdt=4+k*10;axis==='x'?B(cx+s,y+1.5,cz,col,4,4,wdt):B(cx,y+1.5,cz+s,col,wdt,4,4)}}};
  ridge(0,-170,190,52,'#a9c6bd','x');ridge(-70,-150,70,30,'#9dbcaa','x');ridge(80,-152,60,28,'#9dbcaa','x');
  ridge(0,150,150,36,'#a3c1b0','x');ridge(-150,0,120,30,'#a3c1b0','z');ridge(150,0,120,28,'#a3c1b0','z');
  B(24,40,148,'#cfd3d6',1.4,16,1.4);B(24,50,148,'#f4f4f2',3.6,2.2,3.6);B(24,52.6,148,'#d9534a',.5,4,.5);
  blocks(city);
  // 정자: 기둥은 붉게, 지붕은 짙은 기와
  {const P=[],px=-17,pz=7;
   P.push([px,.1,pz,'#bdb5a3',5.6,.4,5.6]);
   [[-2.2,-2.2],[2.2,-2.2],[-2.2,2.2],[2.2,2.2],[0,-2.2],[0,2.2],[-2.2,0],[2.2,0]].forEach(([dx,dz])=>P.push([px+dx,1.2,pz+dz,'#b8432f',.32,2.6,.32]));
   P.push([px,2.6,pz,'#3f8a6b',5,.24,5]);P.push([px,2.85,pz,'#4b4f55',6.6,.26,6.6]);P.push([px,3.15,pz,'#5a5f66',5.4,.34,5.4]);P.push([px,3.5,pz,'#4b4f55',3.8,.34,3.8]);P.push([px,3.85,pz,'#5a5f66',1.8,.36,1.8]);
   [[-3.2,-3.2],[3.2,-3.2],[-3.2,3.2],[3.2,3.2]].forEach(([dx,dz])=>P.push([px+dx,3.05,pz+dz,'#4b4f55',.6,.3,.6]));
   P.push([px,.38,pz,'#a5703f',4.4,.16,4.4]);
   blocks(P)}
  // 초록 잎 나무, 이끼 낀 돌, 키 큰 풀
  {const T=[];
   const oak=(tx,tz,h)=>{for(let y=0;y<h;y++)T.push([tx,y,tz,'#6e4a2c']);for(let x=-2;x<=2;x++)for(let y=0;y<3;y++)for(let z=-2;z<=2;z++){if(Math.abs(x)+Math.abs(z)+y*.7>3.4||rnd()<.15)continue;T.push([tx+x,h-1+y,tz+z,pick(['#5e9e3c','#4f8f33','#6aab45','#579639'])])}};
   [[-22,-5,5],[17,7,5],[-9,17,4],[13.6,-3.6,4],[-21,15,5],[19,16,4]].forEach(t=>oak(...t));
   [[-7.6,10.6],[9,-3],[-10,-9],[6,15],[-13.2,-4]].forEach(([x,z])=>{for(let i=0;i<4;i++)T.push([x+(i%2)*.8,-.2+Math.floor(i/2)*.6,z+(i>1?.4:0),pick(['#8d8f91','#7b7e80','#9a9c9e','#6f8a5a']),.8,.6,.8])});
   for(let i=0;i<60;i++){const x=Math.round((rnd()-.5)*40),z=Math.round((rnd()-.5)*36);if(z<-14&&z>-23)continue;if(x>=-6&&x<=5&&z>=-5&&z<=6)continue;if(routeDist(x,z)<2.4)continue;if(Math.hypot(x,z)>21)continue;
     T.push([x+.2,.05,z,'#5aa13a',.08,.5,.08],[x-.15,.0,z+.1,'#4e9133',.08,.4,.08],[x,.0,z-.18,'#66b046',.08,.45,.08])}
   blocks(T)}
  // 하늘에 뜬 방패연과 실
  const kite=new THREE.Group();kite.position.set(-7,13,-12);scene.add(kite);
  vox('#fbf7ec',0,0,0,1.3,1.7,.04,kite);vox('#d9453a',0,.1,.03,.6,.6,.02,kite);vox('#2f6fb3',0,-.62,.03,1.3,.22,.02,kite);vox('#f2c43a',0,.75,.03,1.3,.2,.02,kite);
  const tailG=new THREE.Group();tailG.position.y=-.85;kite.add(tailG);for(let i=0;i<5;i++)vox(i%2?'#d9453a':'#f2c43a',0,-i*.38,0,.14,.34,.02,tailG);
  const kiteLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:'#f4efe4',transparent:true,opacity:.7}));scene.add(kiteLine);
  const kiteAnchor=new THREE.Vector3(-17,1.2,7);
  // 돗자리 위 소품 + 라탄 피크닉 바구니 + 벗어둔 운동화
  blocks([
    [1.7,.25,-.5,'#4f8fcf',.22,.42,.22],[1.7,.5,-.5,'#f4efe4',.18,.08,.18],
    [-1.5,.14,-.3,'#d9534a',.2,.2,.2],[-1.5,.28,-.3,'#5a8a3a',.04,.08,.04],
    [-1.25,.14,-.1,'#e8c93f',.2,.2,.2],[2.4,.06,1.2,'#f6e7c8',1.1,.04,.8],
    // 피크닉 바구니
    [-2.2,.22,-1.4,'#c79553',.72,.38,.52],[-2.2,.42,-1.4,'#a87638',.78,.06,.58],
    [-2.2,.56,-1.4,'#8f5d26',.08,.28,.54],
    // 돗자리 가장자리에 벗어둔 작은 운동화 한 켤레
    [3.2,.08,2.6,'#3f6aa8',.18,.1,.32],[3.2,.04,2.6,'#f4efe4',.2,.04,.34],
    [3.48,.08,2.45,'#3f6aa8',.18,.1,.32],[3.48,.04,2.45,'#f4efe4',.2,.04,.34]
  ]);
  // 나비 두 마리 (복셀 날개짓)
  const butterflies=[];
  [['#fff275',-2.6,1.2,-.8],['#ff9ebb',2.8,1.4,-1.8],['#8be8ff',-1.2,1.6,-3.2]].forEach(([col,bx,by,bz],i)=>{
    const bg=new THREE.Group();bg.position.set(bx,by,bz);scene.add(bg);
    const wL=vox(col,-.08,0,0,.14,.04,.18,bg);
    const wR=vox(col,.08,0,0,.14,.04,.18,bg);
    vox('#3a2e28',0,0,0,.04,.05,.16,bg);
    butterflies.push({g:bg,wL,wR,x0:bx,y0:by,z0:bz,ph:i*2.1});
  });

  // ---- 락앤락 반찬통: 투명 몸통, 테두리 있는 뚜껑, 네 면의 잠금 날개 ----
  const box=new THREE.Group();box.position.set(0,.08,-.15);box.scale.setScalar(1.35);scene.add(box);
  const W=1.1,D=.75,H=.42;
  const glass=new THREE.MeshLambertMaterial({color:'#dff1fd',transparent:true,opacity:.34,side:THREE.BackSide,depthWrite:false});
  const bodyM=new THREE.Mesh(new THREE.BoxGeometry(W,H,D),glass);bodyM.position.y=H/2;box.add(bodyM);
  vox('#cfe6f5',0,.01,0,W+.02,.02,D+.02,box); // 바닥
  [[0,H,D/2,W+.05,.035,.035],[0,H,-D/2,W+.05,.035,.035],[W/2,H,0,.035,.035,D],[-W/2,H,0,.035,.035,D],[-W/2,H/2,D/2,.025,H,.025],[W/2,H/2,D/2,.025,H,.025],[-W/2,H/2,-D/2,.025,H,.025],[W/2,H/2,-D/2,.025,H,.025]].forEach(b=>vox('#f6fbff',...b,box)); // 테두리와 모서리
  [-.150,.180].forEach(x=>vox('#e9f5fd',x,.085,0,.016,.17,D-.02,box)); // 칸막이
  const gm={},grain=c=>gm[c]||(gm[c]=new THREE.MeshLambertMaterial({color:c,map:lam.map})),food=[];
  const dish=(x,z,c,list)=>{const g=new THREE.Group();g.position.set(x,.02,z);g.userData.c=c;list.forEach(b=>{const m=new THREE.Mesh(cube,grain(b[6]));m.position.set(b[0],b[1],b[2]);m.scale.set(b[3],b[4],b[5]);g.add(m)});box.add(g);food.push(g)};
  const egg=[[0,.10,0,.112,.20,.28,'#e9a92e'],[0,.202,0,.104,.012,.262,'#ffe27a'],[0,.209,0,.072,.012,.21,'#f0b63c'],[0,.216,0,.04,.012,.15,'#fff0a8'],[0,.10,.142,.10,.18,.008,'#ffe27a'],[0,.10,.147,.066,.13,.008,'#f0b63c'],[0,.10,.152,.032,.07,.008,'#fff0a8']];
  const broc=[[0,.05,0,.07,.10,.07,'#b9d98a'],[0,.15,0,.18,.11,.17,'#3f8a3a'],[-.05,.215,.02,.09,.07,.09,'#5aa84a'],[.055,.205,-.03,.08,.07,.08,'#2f7432'],[.02,.225,.05,.07,.06,.07,'#79c661'],[-.04,.195,-.055,.07,.07,.07,'#357c35']];
  const octo=[[0,.15,0,.13,.17,.13,'#ee4a33'],[0,.243,0,.095,.03,.095,'#ff765c'],[-.034,.165,.068,.022,.032,.008,'#241410'],[.034,.165,.068,.022,.032,.008,'#241410'],[-.055,.035,.055,.045,.07,.06,'#d23a26'],[.055,.035,.055,.045,.07,.06,'#d23a26'],[0,.03,.075,.045,.06,.05,'#e8452f'],[-.055,.035,-.05,.045,.07,.06,'#b92f1d'],[.055,.035,-.05,.045,.07,.06,'#b92f1d'],[.03,.262,.02,.03,.012,.03,'#ffd0c0']];
  for(const z of[-.19,.15])for(const x of[-.47,-.35,-.23])dish(x,z,'#ffd75a',egg);
  [[-.055,-.20],[.085,-.01],[-.05,.19]].forEach(p=>dish(p[0],p[1],'#4f9a3a',broc));
  [[.275,-.20],[.44,-.17],[.285,.10],[.45,.14]].forEach(p=>dish(p[0],p[1],'#e8452f',octo));
  const lid=new THREE.Group();lid.position.set(0,H,-D/2);box.add(lid); // 뒤 모서리 축
  vox('#f4f8fb',0,.035,D/2,W+.06,.07,D+.06,lid);
  vox('#9cc7e6',0,.075,D/2,W-.08,.015,D-.08,lid); // 뚜껑 가운데 패킹 색
  // 날개: 각 면 가운데에 붙어서, 닫히면 아래로 내려와 몸통을 잡고 열리면 바깥으로 젖혀진다
  const wingMat=new THREE.MeshLambertMaterial({color:'#3f7fc2'});
  const wingSpecs=[{p:[0,0,D+.035],axis:'x',sign:1},{p:[0,0,-.035],axis:'x',sign:-1},{p:[W/2+.035,0,D/2],axis:'z',sign:-1},{p:[-W/2-.035,0,D/2],axis:'z',sign:1}];
  const wings=wingSpecs.map(s=>{const g=new THREE.Group();g.position.set(...s.p);lid.add(g);
    const plate=new THREE.Mesh(cube,wingMat);const along=s.axis==='x';plate.scale.set(along?.42:.035,.16,along?.035:.42);plate.position.y=-.08;g.add(plate);
    const nub=new THREE.Mesh(cube,wingMat);nub.scale.set(along?.2:.05,.04,along?.05:.2);nub.position.set(along?0:-.02*s.sign,-.15,along?.02*s.sign:0);g.add(nub);
    return {g,s,t:0,target:0}});
  const hitBox=new THREE.Mesh(new THREE.BoxGeometry(W+.4,H+.5,D+.4),new THREE.MeshBasicMaterial({visible:false}));hitBox.position.y=H/2;box.add(hitBox);

  // ---- 유년기 아이 (영상 #04의 초록 줄무늬 옷)와 노란 모자를 쓴 같은 반 친구들 ----
  function makeKid(o={}){const g=new THREE.Group(),skin=o.skin||'#f1c9a5',hair=o.hair||'#5a3a26',A=o.a||'#4f9a4a',B=o.b||'#f4efe4',P=o.p||'#2f4f80';scene.add(g);
   vox(skin,0,1.08,0,.42,.42,.42,g);vox(hair,0,1.3,0,.46,.14,.46,g);vox(hair,0,1.18,-.18,.46,.3,.12,g);vox('#2b2018',-.1,1.1,.215,.06,.08,.02,g);vox('#2b2018',.1,1.1,.215,.06,.08,.02,g);vox('#e98f86',0,.98,.215,.12,.03,.02,g);
   for(let i=0;i<4;i++)vox(i%2?B:A,0,.62+i*.08,0,.46,.08,.28,g);
   const L=[[-.3,.9],[.3,.9],[-.11,.56],[.11,.56]].map(([x,y])=>{const l=new THREE.Group();l.position.set(x,y,0);g.add(l);return l});
   L.slice(0,2).forEach(a=>{vox(A,0,-.08,0,.14,.18,.16,a);vox(skin,0,-.25,0,.12,.18,.14,a)});L.slice(2).forEach(l=>{vox(P,0,-.1,0,.16,.2,.18,l);vox(skin,0,-.32,0,.13,.24,.14,l);vox('#f4efe4',0,-.48,.03,.15,.08,.2,l)});
   if(o.hat){vox('#f7cf3a',0,1.42,0,.48,.14,.48,g);vox('#f7cf3a',0,1.36,.16,.62,.04,.5,g)}
   if(o.pack){vox(o.pack,0,.8,-.24,.38,.42,.2,g);vox('#ffffff',0,.78,-.35,.2,.14,.03,g)}
   g.scale.setScalar(o.s||1.1);return{g,armL:L[0],armR:L[1],legL:L[2],legR:L[3]}}
  const me=makeKid({pack:'#d9534a'}),kid=me.g;
  // 두 손에 든 반찬통
  const carry=new THREE.Group();carry.position.set(0,.70,.42);kid.add(carry);{const g=new THREE.Mesh(cube,new THREE.MeshLambertMaterial({color:'#e4f4ff',transparent:true,opacity:.55}));g.scale.set(.62,.22,.42);carry.add(g);vox('#f6cf45',-.17,-.02,0,.2,.15,.32,carry);vox('#3f8a3a',.05,-.03,0,.16,.13,.32,carry);vox('#d8402f',.21,-.03,0,.13,.13,.32,carry);vox('#f4f8fb',0,.13,0,.66,.06,.46,carry);vox('#3f7fc2',0,.10,.24,.24,.1,.03,carry)}

  // 꽃잎
  const N=420,pg=new THREE.BufferGeometry(),pp=new Float32Array(N*3),sp=new Float32Array(N);
  for(let i=0;i<N;i++){pp[i*3]=(rnd()-.5)*30;pp[i*3+1]=rnd()*12;pp[i*3+2]=(rnd()-.5)*30;sp[i]=.3+rnd()*.7}
  pg.setAttribute('position',new THREE.BufferAttribute(pp,3));scene.add(new THREE.Points(pg,new THREE.PointsMaterial({color:'#f7b6c8',size:.09})));


  // ---- 달리기 ----
  const UP=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),T=new THREE.Vector3(),S=new THREE.Vector3(),O=new THREE.Vector3(),C=new THREE.Vector3(),K=new THREE.Vector3();
  const at=(d,x,out)=>{const u=Math.max(0,Math.min(1,d/LEN));route.getPointAt(u,out);route.getTangentAt(Math.min(.9999,u),T);S.set(-T.z,0,T.x);out.addScaledVector(S,x);if(d>LEN)out.addScaledVector(T,d-LEN);if(d<0)out.addScaledVector(T,d);return out}; // x: 길 오른쪽이 +
  const seeded=(a=>()=>((a=Math.imul(a^a>>>15,a|1)^(a+Math.imul(a^a>>>7,a|61)),((a^a>>>14)>>>0)/4294967296)))(515);
  const obs=[],petals=[],flock=[];
  function stone(d,x){const g=new THREE.Group();at(d,x,P);g.position.copy(P);scene.add(g);[[0,.16,0,.72,.42,.6,'#8d8f91'],[.22,.30,.1,.4,.34,.4,'#a3a5a7'],[-.25,.10,-.12,.36,.3,.4,'#7b7e80'],[0,.40,0,.3,.08,.26,'#6f8a5a']].forEach(b=>vox(b[6],b[0],b[1],b[2],b[3],b[4],b[5],g));g.rotation.y=seeded()*6;obs.push({k:'stone',d,x,r:.72,g})}
  function puddle(d,x){const g=new THREE.Group();at(d,x,P);g.position.copy(P);scene.add(g);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(Math.abs(i)+Math.abs(j)>3)continue;vox((i+j)&1?'#7cc1ec':'#8fd0f5',i*.32,.035,j*.32,.33,.03,.33,g)}vox('#e9f8ff',-.25,.055,.2,.3,.012,.08,g);obs.push({k:'puddle',d,x,r:.86,g})}
  const petalGeo=new THREE.BoxGeometry(.2,.2,.06),petalMat=new THREE.MeshLambertMaterial({color:'#ff9dbd',emissive:'#7a2f4a'});
  function petal(d,x){const g=new THREE.Group();for(let i=0;i<5;i++){const m=new THREE.Mesh(petalGeo,petalMat);const a=i/5*6.283;m.position.set(Math.cos(a)*.15,Math.sin(a)*.15,0);m.rotation.z=a;g.add(m)}vox('#ffe680',0,0,.03,.12,.12,.06,g);at(d,x,P);g.position.copy(P);g.position.y=.72;scene.add(g);petals.push({d,x,g,on:true})}
  {const lane=[-1.05,0,1.05];let prev=1;const n=13,gap=(LEN-19)/(n-1);
   for(let i=0;i<n;i++){const d=10+i*gap,hard=i>=5,free=[(prev+1)%3,(prev+2)%3][seeded()<.5?0:1];
    [0,1,2].filter(l=>l!==free&&(hard||l===prev)).forEach((l,j)=>((i+j)%2?puddle:stone)(d+(j?.5:0),lane[l]));
    for(let k=0;k<4;k++)petal(d-1.5+k*.95,lane[free]+(k<1?(lane[prev]-lane[free])*.25:0));prev=free}}
  [['#e9604f','#fff','#46608f','#4f8fcf'],['#4f8fcf','#fff','#7a5a3a','#f2c43a'],['#f2a13a','#fff','#3f6a4a','#9a5fc7'],['#9a5fc7','#fff','#46608f','#e9604f'],['#ef7fa3','#fff','#7a4a5a','#4f9a5a'],['#3aa79a','#fff','#46608f','#ef7fa3']].forEach((c,i)=>flock.push({...makeKid({a:c[0],b:c[1],p:c[2],pack:c[3],hat:true,s:1.02,hair:i%2?'#2e2320':'#5a3a26'}),d:6+i*7.2+(i%2)*2,x:[-1.45,1.45][i%2],v:3.05+(i%3)*.22,ph:i*1.7,wob:0}));
  // 돗자리 옆에 먼저 앉은 친구들
  blocks([...Array(25)].map((_,i)=>[7.2+(i%5),.0,-.2+Math.floor(i/5),(i%5+Math.floor(i/5))&1?'#f4efe4':'#5b8fc7',1,.07,1]));
  [[7.6,.2,.6],[9.4,-.3,-.4],[11,1.8,-1.3],[8.4,3.4,2.6]].forEach(([x,z,r],i)=>{const k=makeKid({a:['#f2c43a','#e9604f','#4f8fcf','#9a5fc7'][i],hat:i!==1,s:1.02,hair:'#3a2a22'});k.g.position.set(x,-.28,z);k.g.rotation.y=r;k.legL.rotation.x=k.legR.rotation.x=-1.45;k.armL.rotation.x=k.armR.rotation.x=-.6;k.sit=true});
  // 물방울 · 부스러기
  const NP=90,bits=new THREE.InstancedMesh(cube,new THREE.MeshLambertMaterial(),NP),bd=[...Array(NP)].map(()=>({l:0})),bo=new THREE.Object3D(),bc=new THREE.Color();let bi=0;scene.add(bits);bits.frustumCulled=false;
  for(let i=0;i<NP;i++){bo.scale.setScalar(0);bo.updateMatrix();bits.setMatrixAt(i,bo.matrix);bits.setColorAt(i,bc.set('#fff'))}
  function burst(x,y,z,cols,n,pw=2.4,sz=.1){for(let i=0;i<n;i++){const b=bd[bi];bi=(bi+1)%NP;const a=Math.random()*6.283,q=pw*(.4+Math.random()*.6);Object.assign(b,{x,y,z,vx:Math.cos(a)*q*.6,vy:q,vz:Math.sin(a)*q*.6,l:.7,s:sz*(.6+Math.random()*.8)});bits.setColorAt(bd.indexOf(b),bc.set(cols[i%cols.length]))}bits.instanceColor.needsUpdate=true}
  const st={mode:'idle',d:0,x:0,tx:0,v:0,petals:0,total:petals.length,shift:0,slosh:0,sv:0,bumps:0,LEN,stun:0,shake:0,open:0,left:food.length,all:food.length};let on=()=>{},step=0,hop=0,hv=0,camT=0,wingN=0;
  box.visible=false;const home=food.map(f=>({p:f.position.clone(),r:f.rotation.clone()}));
  function limbs(k,p,a){k.legL.rotation.x=Math.sin(p)*a;k.legR.rotation.x=-Math.sin(p)*a}
  function resize(w,h){renderer.setSize(Math.max(2,Math.ceil(w/PIX)),Math.max(2,Math.ceil(h/PIX)),false);camera.aspect=w/h;camera.fov=w<h?74:60;camera.updateProjectionMatrix()}
  function start(cb){on=cb||on;Object.assign(st,{mode:'run',d:0,x:0,tx:0,v:0,petals:0,shift:0,slosh:0,sv:0,bumps:0,stun:0,shake:0,open:0,left:food.length});petals.forEach(p=>{p.on=true;p.g.visible=true});obs.forEach(o=>o.hit=0);wingN=0;wings.forEach(w=>{w.target=0;w.t=0});st.look=null;st.lid=0;flock.forEach(f=>{f.d=f.d0??(f.d0=f.d);f.wob=0});box.visible=false;kid.visible=true;carry.visible=true;at(-3.6,.6,C);C.y=3;camera.position.copy(C)}
  function arrive(){st.mode='sit';camT=0;C.copy(camera.position);kid.visible=false;box.visible=true;const k=st.shift,rn=(a=>()=>((a=Math.imul(a^a>>>15,a|1)^(a+Math.imul(a^a>>>7,a|61)),((a^a>>>14)>>>0)/4294967296)))(77);
   food.forEach((f,i)=>{f.visible=true;f.position.copy(home[i].p);f.rotation.copy(home[i].r);const s=st.slosh>=0?1:-1;f.position.x=Math.max(-.48,Math.min(.46,home[i].p.x+s*k*(.10+.28*rn())));f.position.z=Math.max(-.27,Math.min(.27,home[i].p.z+(rn()-.5)*k*.34));f.position.y+=k*.05*rn();f.rotation.z=(rn()-.5)*k*1.7;f.rotation.y=(rn()-.5)*k*1.5});on('arrive',st)}
  function wing(){if(wingN>=4||st.mode!=='seat')return;wings[wingN].target=1;wingN++;on('wing',wingN);if(wingN===4)setTimeout(()=>{st.open=1;on('lid')},260)}
  const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
  const over=(x,y)=>{mv.set(x*2-1,1-y*2);ray.setFromCamera(mv,camera);return ray.intersectObject(hitBox).length>0};
  function eat(x,y){if(st.mode!=='seat'||!st.open||!st.left)return false;let f=null;if(x!==undefined){mv.set(x*2-1,1-y*2);ray.setFromCamera(mv,camera);const h=ray.intersectObjects(food.filter(q=>q.visible));f=h[0]?.object.parent;if(!f&&!ray.intersectObject(hitBox).length)return false}f=f||food.find(q=>q.visible);if(!f)return false;f.getWorldPosition(P);f.visible=false;st.left--;burst(P.x,P.y+.1,P.z,[f.userData.c,'#ffffff'],7,1.7,.05);on('eat',st.left);return true}
  function update(dt,t){
   const run=st.mode==='run';
   if(run){st.stun=Math.max(0,st.stun-dt);const goal=(3.9+1.7*Math.min(1,st.d/(LEN*.6)))*(st.stun>0?.42:1);st.v+=(goal-st.v)*(1-Math.exp(-dt*(st.stun>0?9:2.2)));st.d+=st.v*dt;
    const px=st.x;st.x+=(st.tx-st.x)*(1-Math.exp(-dt*7.5));const vx=(st.x-px)/Math.max(.001,dt);st.sv+=(-vx*2.6-st.slosh*46-st.sv*5)*dt;st.slosh+=st.sv*dt;st.shift=Math.min(1,st.shift+Math.max(0,Math.abs(st.slosh)-.16)*dt*.35);
    hv-=16*dt;hop=Math.max(0,hop+hv*dt);if(hop===0&&hv<0)hv=0;
    at(st.d,st.x,P);kid.position.copy(P);const a=Math.atan2(T.x,T.z);kid.rotation.y=a-Math.max(-.5,Math.min(.5,vx*.10));step+=st.v*dt*2.9;kid.position.y=Math.abs(Math.sin(step))*.10+hop;limbs(me,step,.95);me.armL.rotation.x=me.armR.rotation.x=-1.15+Math.sin(step*2)*.05;carry.rotation.z=st.slosh*.9;carry.position.y=.70+Math.sin(step*2)*.015;
    if(Math.floor(step/Math.PI)!==me.n){me.n=Math.floor(step/Math.PI);on('step')}
    for(const p of petals)if(p.on&&Math.abs(p.d-st.d)<.55&&Math.abs(p.x-st.x)<.62){p.on=false;p.g.visible=false;st.petals++;burst(p.g.position.x,.8,p.g.position.z,['#ffb0c9','#fff'],6,1.8,.08);on('petal',st.petals)}
    for(const o of obs)if(!o.hit&&Math.abs(o.d-st.d)<.42&&Math.abs(o.x-st.x)<o.r-.12){o.hit=1;st.bumps++;st.stun=o.k==='stone'?.55:.35;st.shake=1;st.shift=Math.min(1,st.shift+(o.k==='stone'?.17:.09));st.sv+=(st.x>=o.x?1:-1)*(o.k==='stone'?6:3.4);hv=o.k==='stone'?3.6:1.6;burst(P.x,.2,P.z,o.k==='stone'?['#d9c08a','#a3a5a7']:['#8fd0f5','#e9f8ff'],o.k==='stone'?12:24,o.k==='stone'?2.2:3.2,.1);on(o.k)}
    for(const f of flock){f.d+=f.v*dt;f.wob*=Math.exp(-dt*3);if(Math.abs(f.d-st.d)<.6&&Math.abs(f.x+f.dx-st.x)<.62&&f.wob<.2){f.wob=1;st.shift=Math.min(1,st.shift+.05);st.sv+=(st.x>f.x?1:-1)*2.6;st.tx+=(st.x>f.x?.5:-.5);on('friend')}}
    at(st.d-4.5,st.x*.45,K);K.y=2.75+hop*.3;camera.position.lerp(K,1-Math.exp(-dt*6));st.shake*=Math.exp(-dt*6);camera.position.y+=Math.sin(t*61)*.07*st.shake;at(st.d+3.4,st.x*.55,O);camera.lookAt(O.x,.85,O.z);
    if(st.d>=LEN-.2)arrive();
   }else if(st.mode==='idle'){const a=t*.05;camera.position.set(Math.cos(a)*13,5.2,Math.sin(a)*13);camera.lookAt(0,1,-2);kid.visible=false}
   else{camT=Math.min(1,camT+dt/1.5);const e=camT*camT*(3-2*camT),tall=camera.aspect<1;K.set(0,tall?3.2:2.05,tall?1.75:1.42);camera.position.lerpVectors(C,K,e);O.set(0,.30,tall?-.34:-.30);if(!st.look){st.look=new THREE.Vector3();camera.getWorldDirection(st.look);st.look.multiplyScalar(4).add(C)}P.lerpVectors(st.look,O,e);camera.lookAt(P);if(camT===1&&st.mode==='sit'){st.mode='seat';on('seat')}}
   for(const f of flock){f.dx=Math.sin(t*1.3+f.ph)*.18;at(Math.min(f.d,LEN+30),f.x+f.dx,P);f.g.position.copy(P);f.g.visible=f.d<LEN-1.5;f.g.rotation.y=Math.atan2(T.x,T.z)+Math.sin(f.wob*18)*f.wob*.6;f.g.position.y=Math.abs(Math.sin(t*8+f.ph))*.08;limbs(f,t*8+f.ph,.8);f.armL.rotation.x=-Math.sin(t*8+f.ph)*.8;f.armR.rotation.x=Math.sin(t*8+f.ph)*.8;if(f.ph>5)f.armR.rotation.x=-2.7+Math.sin(t*9)*.2}
   for(const p of petals)if(p.on){p.g.rotation.y=t*2.4+p.d;p.g.position.y=.72+Math.sin(t*3+p.d)*.07}
   wings.forEach(w=>{w.t+=(w.target-w.t)*Math.min(1,dt*12);const a=w.t*1.75*w.s.sign;if(w.s.axis==='x')w.g.rotation.x=-a;else w.g.rotation.z=-a});
   st.lid=(st.lid||0)+((st.open?1:0)-(st.lid||0))*Math.min(1,dt*5);lid.rotation.x=-st.lid*2.70;wings[1].g.visible=st.lid<.15;
   for(let i=0;i<NP;i++){const b=bd[i];if(b.l>0){b.l-=dt;b.vy-=8*dt;b.x+=b.vx*dt;b.y=Math.max(.02,b.y+b.vy*dt);b.z+=b.vz*dt;bo.position.set(b.x,b.y,b.z);bo.scale.setScalar(b.l>0?b.s*Math.min(1,b.l*4):0);bo.updateMatrix();bits.setMatrixAt(i,bo.matrix)}}bits.instanceMatrix.needsUpdate=true;
   for(let i=0;i<N;i++){pp[i*3+1]-=sp[i]*dt*.6;pp[i*3]+=Math.sin(t*.7+i)*dt*.2;if(pp[i*3+1]<0)pp[i*3+1]=12}pg.attributes.position.needsUpdate=true;
   skyDome.position.copy(camera.position);skyDome.rotation.y+=dt*.0035;kite.position.set(-7+Math.sin(t*.4)*1.2,13+Math.sin(t*.7)*.6,-12+Math.cos(t*.33)*.8);kite.rotation.z=Math.sin(t*.9)*.18;kite.rotation.y=Math.sin(t*.3)*.25;tailG.rotation.z=Math.sin(t*2.4)*.35;
   {const a=kiteLine.geometry.attributes.position;a.setXYZ(0,kiteAnchor.x,kiteAnchor.y,kiteAnchor.z);a.setXYZ(1,kite.position.x,kite.position.y-.8,kite.position.z);a.needsUpdate=true}
   butterflies.forEach(b=>{const a=t*1.6+b.ph;b.g.position.set(b.x0+Math.cos(a)*.8,b.y0+Math.sin(a*2.2)*.22,b.z0+Math.sin(a)*.8);b.g.rotation.y=-a;const q=Math.sin(t*18+b.ph)*.65;b.wL.rotation.z=q;b.wR.rotation.z=-q});
   renderer.render(scene,camera);
  }
  return{canvas,st,resize,start,update,wing,eat,over,steer(x){st.tx=Math.max(-1.5,Math.min(1.5,x))},nudge(x){st.tx=Math.max(-1.5,Math.min(1.5,st.tx+x))},skip(){if(st.mode==='run'){st.d=LEN;arrive()}},dispose(){renderer.dispose();renderer.forceContextLoss?.()}};
}};
