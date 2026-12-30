W4.modules["exhibits"] = (() => {
'use strict';


const D = window.TEAM;
const boards = D.cast.boards;
const person = D.cast.people[1];
const villain = D.cast.villain;
const plan = D.process.find(item => item.kind === "plan");

const items = [
  {media: boards.items[0], title: boards.title,
   caption: "팀 기획안", note: "SC001부터 SC010까지 열 장 가운데 첫 장입니다. 해바라기 놀이학교에 들어와 첫 번째 규칙을 듣는 장면을 그렸습니다."},
  {media: person.body, title: "등장인물", names:[["윤서아",person.tag],["한도윤",D.cast.people[0].tag]],
   caption: [person.tag, ...person.meta].join(" · "), note: person.persona},
  {media: villain.sheet, title: villain.name + " 빌런",
   caption: villain.credit, note: villain.concept},
  {media: plan.main, title: plan.title,
   caption: plan.main.caption, note: plan.text}
];

const inside = () =>
  document.body.dataset.state === "R" && document.body.dataset.mode === "walk";

let gallery;

function install(T, scene, camera, keys, next, world) {
  const canvas = document.getElementById("view");
  const insert = scene.getObjectByName("frame_insert");
  const border = scene.getObjectByName("frame");
  const loader = new T.TextureLoader();
  const prints = Array(items.length).fill(null);
  const pending = Array(items.length).fill(null);
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();

  const dialog = document.createElement("dialog");
  dialog.id = "r-exhibit";
  dialog.setAttribute("aria-labelledby", "r-exhibit-title");
  const svg311 = d => `<svg aria-hidden="true" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2.2"
    stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  dialog.innerHTML = `
    <div class="lab49">
      <h2 id="r-exhibit-title"></h2>
      <p data-caption></p>
      <p data-note></p>
      <div class="nav49">
        <button type="button" class="back311" aria-label="이전 그림">${svg311("M21 12H4m7-7-7 7 7 7")}</button>
        <span class="n49"><b></b><i>/ ${items.length}</i></span>
        <button type="button" class="forward311" aria-label="다음 그림">${svg311("M3 12h17m-7-7 7 7-7 7")}</button>
      </div>
    </div>
    <div class="exImage311">
      <img alt="">
      <p class="exName40 l" hidden></p><p class="exName40 r" hidden></p>
    </div>
    <button type="button" class="x49" autofocus aria-label="닫기">${svg311("M5 5l14 14M19 5 5 19")} 닫기 <kbd>Esc</kbd></button>`;
  document.body.append(dialog);

  let selected311 = 0;
  let hover311 = -1;
  const edges311 = Array(items.length).fill(null);
  const img = dialog.querySelector("img");

  function show(i) {
    i = (i + items.length) % items.length;
    selected311 = i;
    const item = items[i];
    keys.clear();
    dialog.querySelector("h2").textContent = item.title;
    dialog.querySelector("[data-caption]").textContent = item.caption;
    dialog.querySelector("[data-note]").textContent = item.note;
    img.alt = [item.title, item.caption].filter(Boolean).join(" · ");
    img.src = item.media.img + ".webp";
    dialog.classList.toggle("names40",Boolean(item.names));
    dialog.querySelectorAll(".exName40").forEach((p,k)=>{p.hidden=!item.names;if(item.names){p.innerHTML="<b></b><small></small>";p.firstChild.textContent=item.names[k][0];p.lastChild.textContent=item.names[k][1];}});
    dialog.querySelector(".lab49").scrollTop = 0;dialog.querySelector(".n49 b").textContent = i + 1;dialog.classList.remove("in49");void dialog.offsetWidth;dialog.classList.add("in49");
    if (!dialog.open) {
      W4.enterViewer4(dialog);
      dialog.showModal();
    }
  }

  dialog.querySelector(".back311").onclick = () => show(selected311-1);
  dialog.querySelector(".forward311").onclick = () => show(selected311+1);
  dialog.querySelector(".x49").onclick = () => dialog.close();
  dialog.addEventListener("close", () => canvas.focus({preventScroll: true}));

  window.addEventListener("keydown", event => {
    if (!dialog.open) return;
    event.stopImmediatePropagation();
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (!event.repeat) show(selected311 + (event.key === "ArrowRight" ? 1 : -1));
      return;
    }
    if (event.key === "Enter" &&
        event.target.closest?.(".back311,.forward311")) return;
    if (event.key !== "Escape" && event.key !== "Enter") return;
    event.preventDefault();
    if (event.repeat) return;
    dialog.close();
    if (event.key === "Enter") next();
  }, true);

  function hit311(e) {
    if (!inside() || dialog.open) return -1;
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return -1;
    if (!e || document.pointerLockElement === canvas) pointer.set(0,0);
    else pointer.set(
      2*(e.clientX-r.left)/r.width-1,
      1-2*(e.clientY-r.top)/r.height
    );
    camera.updateMatrixWorld();
    ray.setFromCamera(pointer,camera);
    ray.far = 3.2;
    const h = ray.intersectObjects(scene.children,true)[0];
    ray.far = Infinity;
    if (!h) return -1;
    const i = h.object === insert || h.object === border
      ? h.instanceId : h.object.userData.exhibitIndex;
    return Number.isInteger(i) && prints[i] ? i : -1;
  }

  if (world) {
    world.exhibitHit311 = hit311;
    world.exhibitHover311 = i => {
      if (hover311 === i) return;
      if (edges311[hover311]) edges311[hover311].visible = false;
      hover311 = i;
      if (edges311[i]) edges311[i].visible = true;
    };
  }

  let press = null;
  canvas.addEventListener("pointerdown", e => {
    press = inside() && e.isPrimary && e.button === 0
      ? {id: e.pointerId, x: e.clientX, y: e.clientY} : null;
  });
  const moved = e => Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5;
  canvas.addEventListener("pointermove", e => {
    if (press?.id === e.pointerId && moved(e)) press = null;
  });
  canvas.addEventListener("pointercancel", () => { press = null; });
  canvas.addEventListener("lostpointercapture", () => { press = null; });
  canvas.addEventListener("pointerup", e => {
    if (!press || press.id !== e.pointerId) return;
    const click = !moved(e);
    press = null;
    if (!click || !inside() || dialog.open) return;

    const i = hit311(e);
    if (i >= 0) show(i);
  });


  // The lamp irradiates the picture from above at any viewing distance.
  const paperLight12=`
    uniform vec4 lampPaper12; // print width, height, emitter height and half length
    uniform float paperGain13;
    vec3 paperIrradiance12(vec2 uv){
      vec2 q=(uv-.5)*lampPaper12.xy;
      float down=max(.05,lampPaper12.z-q.y);
      float end=max(abs(q.x)-lampPaper12.w,0.);
      // Finite warm strip, baffled downlight and matte reflection from the wall.
      float cone=.17+.46*down;
      float reach=exp(-.74*end*end/(cone*cone));
      // Retain a soft, wide wash above, with a steady falloff to the foot.
      float spill=(.72+.28*reach)/(1.+.87*down*down+.12*q.x*q.x);
      vec2 d=min(uv,1.-uv)*lampPaper12.xy;
      float contact=1.-.22*exp(-min(d.x,d.y)*87.);
      return contact*(vec3(.156,.143,.126)+vec3(.546,.490,.401)*spill);
    }
  `;
  function pictureLight1222(mesh, center, size, index){
    const arm=new T.Group();
    arm.name='R_pictureLight_'+index;
    arm.position.y=2.51-center.y;
    mesh.add(arm);
    const width=Math.min(.87,size.x*.62); // matches the emitting length in lampPaper12
    const uniforms={};
    function add(geo,material,z,y=0,x=0){
      const part=new T.Mesh(geo,material);
      part.position.set(x,y,z);
      part.raycast=()=>{};
      part.userData.noscan=true;
      arm.add(part);
      return part;
    }
    const metal=new T.MeshLambertMaterial({
      color:0x69462d,emissive:0x19120b
    });
    const enamel=new T.MeshLambertMaterial({
      color:0x202326,emissive:0x090705
    });
    const tube=(r,length)=>new T.CylinderGeometry(r,r,length,16).rotateZ(Math.PI/2);
    // The picture plane is 143 mm in front of the wall.
    add(new T.BoxGeometry(.135,.122,.032),metal,-.125,.026);
    add(new T.CylinderGeometry(.014,.014,.435,12).rotateX(Math.PI/2),metal,.098,.026);
    add(tube(.051,width),enamel,.315);
    for(const side of [-1,1])
      add(tube(.055,.023),metal,.315,0,side*width*.5);
    const vertexShader=`
      varying vec2 tc;
      void main(){
        tc=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`;
    const lit=new T.ShaderMaterial({
      uniforms,vertexShader:vertexShader.replace("tc=uv;","tc=vec2(uv.x,1.-abs(normal.x));"),
      fragmentShader:`
        varying vec2 tc;
        void main(){
          float edge=tc.y*smoothstep(0.,.046,min(tc.x,1.-tc.x));
          gl_FragColor=vec4(vec3(1.,.795,.506)*(.014+edge*1.43),1.);
        }`
    });
    const lens=add(new T.BoxGeometry(width-.04,.019,.047),lit,.339,-.047);
    lens.rotation.x=.72;
    const wash=new T.ShaderMaterial({
      uniforms,vertexShader,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,
      fragmentShader:`
        varying vec2 tc;
        void main(){
          // The top of the mesh is level with the strip lens. Make the wall
          // light widen down its face, with a soft penumbra around the frame.
          float down=1.-tc.y;
          float edge=max(abs(tc.x-.5)-.115,0.);
          float cone=.063+.27*down;
          float pool=exp(-1.45*edge*edge/(cone*cone)-down*2.1);
          float fade=smoothstep(.005,.105,down)*smoothstep(.0,.22,tc.y)
                    *smoothstep(.0,.16,min(tc.x,1.-tc.x));
          gl_FragColor=vec4(.95,.675,.36,pool*fade*.084);
        }`
    });
    // Behind the molded frame, ahead of the plaster. Depth occlusion preserves the art.
    add(new T.PlaneGeometry(size.x+1.13,2.39),wash,-.103,-1.216);
    const glow=new T.ShaderMaterial({
      uniforms,vertexShader,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,
      fragmentShader:`
        varying vec2 tc;
        void main(){
          vec2 p=abs(tc-.5);
          float d=max(0.,p.x-.295);
          float a=exp(-d*d*285.-p.y*p.y*35.)*smoothstep(0.,.14,.5-p.x);
          gl_FragColor=vec4(1.,.715,.402,a*.063);
        }`
    });
    add(new T.PlaneGeometry(width*1.42,.21),glow,.365,-.047);
  }

  // 왼쪽 벽 그림 네 점의 그림등. 그리기 두 번으로 끝나게 한 덩어리로 만든다
  function sideLamps69(){
    const N=-13.575,body=[],lens=[];
    for(const [x,w] of [[8.60,1.08],[11.265,1.83],[13.935,1.55],[16.6,1.62]]){
      const L=Math.min(.87,w*.62);
      body.push(new T.BoxGeometry(.135,.10,.03).translate(x,2.705,N+.10),
        new T.CylinderGeometry(.013,.013,.24,10).rotateX(Math.PI/2).translate(x,2.705,N+.20),
        new T.CylinderGeometry(.045,.045,L,14).rotateZ(Math.PI/2).translate(x,2.70,N+.33));
      lens.push(new T.BoxGeometry(L-.04,.018,.044).rotateX(.72).translate(x,2.656,N+.348));
    }
    const join=list=>{
      const g=new T.BufferGeometry(),q=list.map(a=>a.toNonIndexed());
      for(const [k,n] of [['position',3],['normal',3],['uv',2]]){
        const a=new Float32Array(q.reduce((s,b)=>s+b.attributes[k].array.length,0));let o=0;
        for(const b of q){a.set(b.attributes[k].array,o);o+=b.attributes[k].array.length}
        g.setAttribute(k,new T.BufferAttribute(a,n));
      }
      return g};
    const put=(name,list,material)=>{const m=new T.Mesh(join(list),material);m.name=name;m.raycast=()=>{};m.userData.noscan=true;scene.add(m)};
    put('R_sideLamp_body',body,new T.MeshLambertMaterial({color:0x3a2c20,emissive:0x100b07}));
    put('R_sideLamp_lens',lens,new T.ShaderMaterial({
      vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'void main(){gl_FragColor=vec4(vec3(1.,.795,.506)*1.18,1.);}'}));
  }

  async function mount(i) {
    await W4.nextSlice();
    const texture = await loader.loadAsync(await W4.image(items[i].media.img + "-800.webp"));
    texture.colorSpace = T.SRGBColorSpace;

    const matrix = new T.Matrix4();
    const position = new T.Vector3();
    const rotation = new T.Quaternion();
    const size = new T.Vector3();
    insert.getMatrixAt(i, matrix);
    insert.updateWorldMatrix(true, false);
    matrix.premultiply(insert.matrixWorld);
    matrix.decompose(position, rotation, size);

    const width = texture.image.naturalWidth;
    const height = texture.image.naturalHeight;
    const scale = Math.min(size.x / width, size.y / height);
    const material = new T.MeshLambertMaterial({map: texture});
    material.onBeforeCompile = shader => {
      const anchor = "#include <opaque_fragment>";
      // Board, wardrobe, creature, plan. The linear-light 90th percentiles
      // of their actual -800 textures are .093, .677, .698 and 1.0.
      // Fixed per-image gains make ambient brightness independent of framing.
      shader.uniforms.paperGain13={value:[1.74,.55,.545,.390][i]};
      shader.uniforms.lampPaper12={value:new T.Vector4(
        width*scale,height*scale,2.463-position.y,(Math.min(.87,size.x*.62)-.04)*.5
      )};
      shader.fragmentShader=paperLight12+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace(anchor,`
        // Keep blacks and the paper's reflectance. The hand torch may add a
        // small glancing contribution, without drowning the stationary fixtures.
        vec3 light12=paperIrradiance12(vMapUv);
        // Match light paper, keep the drawings legible, and lift the dark
        // storyboard while rolling off its sparse bright lettering.
        vec3 ink13=diffuseColor.rgb;
        float lum13=dot(ink13,vec3(.2126,.7152,.0722));
        float gain13=paperGain13-max(0.,paperGain13-.79)*smoothstep(.10,.76,lum13);
        vec3 torch13=min(outgoingLight*.095,.029*ink13);
        outgoingLight=(light12*ink13+torch13)*gain13;
        ${anchor}`);
    };
    material.customProgramCacheKey = () => "r-exhibit-paper-13";

    const mesh = new T.Mesh(new T.PlaneGeometry(width * scale, height * scale), material);
    mesh.name = `R_exhibit_${i}`;
    mesh.userData.exhibitIndex = i;
    mesh.position.copy(position);
    mesh.quaternion.copy(rotation);
    mesh.translateZ(size.z / 2 + .003);
    mesh.receiveShadow = true;
    try {
      mesh.updateMatrixWorld(true);
      await texture.image.decode?.().catch(()=>{});
      await W4.beforeUpload4?.();
      world?.renderer?.initTexture(texture);
      await world?.prepareLate295?.(mesh);
      pictureLight1222(mesh,position,size,i);
      if(!i)sideLamps69();
      scene.add(mesh);
      mesh.updateMatrixWorld(true);
      const w311 = width*scale;
      const h311 = height*scale;
      const edge311 = new T.Mesh(
        new T.PlaneGeometry(w311,h311),
        new T.ShaderMaterial({
          transparent:true,
          depthWrite:false,
          blending:T.AdditiveBlending,
          polygonOffset:true,
          polygonOffsetFactor:-1,
          polygonOffsetUnits:-1,
          uniforms:{size311:{value:new T.Vector2(w311,h311)}},
          vertexShader:`
            varying vec2 uv311;
            void main(){
              uv311=uv;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
          fragmentShader:`
            varying vec2 uv311;
            uniform vec2 size311;
            void main(){
              vec2 d=min(uv311,1.-uv311)*size311;
              float a=min(d.x,d.y);
              float f=.73*exp(-a*320.)+.21*exp(-a*64.);
              gl_FragColor=vec4(.10,.77,.42,f);
              #include <colorspace_fragment>
            }`
        })
      );
      edge311.position.z=.001;
      edge311.visible=false;
      edge311.raycast=()=>{};
      edge311.renderOrder=3;
      mesh.add(edge311);
      edges311[i]=edge311;
      prints[i] = mesh;
    } catch (error) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
      texture.dispose();
      throw error;
    }
  }

  // 캡처는 실제 카메라 투영과 실제 장면의 첫 교차 대상을 함께 사용한다.
  if (location.search === "?capture") {
    window.dioramaCapture.exhibits = () => prints.map((mesh, i) => {
      if (!mesh) return null;
      const ndc = mesh.getWorldPosition(new T.Vector3()).project(camera);
      ray.setFromCamera(new T.Vector2(ndc.x, ndc.y), camera);
      const hit = ray.intersectObjects(scene.children, true)[0];
      return {
        i, visible: hit?.object === mesh && Math.abs(ndc.x) < 1 &&
          Math.abs(ndc.y) < 1 && Math.abs(ndc.z) < 1,
        x: (ndc.x + 1) * canvas.clientWidth / 2,
        y: (1 - ndc.y) * canvas.clientHeight / 2
      };
    });
  }

  return async () => {
    const results = await Promise.allSettled(items.map((_, i) => {
      if (prints[i]) return;
      pending[i] ??= mount(i).finally(() => { pending[i] = null; });
      return pending[i];
    }));
    const failed = results.filter(r => r.status === "rejected");
    for (const r of failed) console.error(r.reason);
    const complete = prints.every(Boolean);
    if (inside()) {
      const help = document.getElementById("help");
      const message = complete ? "액자 클릭 확대" : "일부 전시 자료 로드 오류";
      if (!help.textContent.includes(message)) help.textContent += " · " + message;
    }
    return complete;
  };
}

function enter(T, scene, camera, keys, next, world) {
  gallery ??= install(T, scene, camera, keys, next, world);
  return gallery();
}

return {enter};
})();
