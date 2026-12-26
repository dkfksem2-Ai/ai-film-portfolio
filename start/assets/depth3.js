
(function (root) {
  'use strict';
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*vec2(.5,-.5)+.5;gl_Position=vec4(a,0.,1.);}';
  const HEAD = 'precision highp float;varying vec2 v;uniform vec2 uShift;uniform float uSP,uS0,uS1,uOver;';
  const FS_ROOM = HEAD + 'uniform sampler2D uRoom,uDepth;' +
    'void main(){vec2 p=(v-.5)/uOver+.5;float s=mix(uS0,uS1,texture2D(uDepth,p).r);vec2 q=p-uShift*(s-uSP);' +
    's=mix(uS0,uS1,texture2D(uDepth,q).r);q=p-uShift*(s-uSP);gl_FragColor=vec4(texture2D(uRoom,q).rgb,1.);}';
  // 카드: 화면 점 p에 그려질 카드 화소 q를 찾는다. q + shift*(s(q)-sp) = p  (깊이 지도가 있으면 3번 되풀이)
  const FS_CARD = HEAD + 'uniform sampler2D uTex,uD;uniform vec4 uR;uniform vec3 uC;' +
    'float sd(vec2 u){return uC.x>.5?mix(uC.y,uC.z,texture2D(uD,clamp(u,0.,1.)).r):uC.y;}' +
    'void main(){vec2 p=(v-.5)/uOver+.5;vec2 u=(p-uR.xy)/uR.zw;float s=sd(u);' +
    'for(int i=0;i<3;i++){u=(p-uShift*(s-uSP)-uR.xy)/uR.zw;s=sd(u);}' +
    'u=(p-uShift*(s-uSP)-uR.xy)/uR.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;gl_FragColor=texture2D(uTex,u);}';
  // 별자리. uTwinkle의 BA는 가까운 별이 가진 위상(sin, cos)과 영향력이다. 별마다 다른 박자로 밝아졌다 잦아들고, 선은 느리게 숨 쉰다.
  const FS_STAR = HEAD + `uniform sampler2D uTex,uDepth,uTwinkle;uniform float uGain,uSky;uniform vec2 uSize;
    void main(){vec2 p=(v-.5)/uOver+.5;float s=mix(uS0,uS1,texture2D(uDepth,p).r);vec2 q=p-uShift*(s-uSP);
    vec3 c=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?vec3(0.):texture2D(uTex,q).rgb;
    if(uSky>0.){
      vec2 n=(texture2D(uTwinkle,q).ba*255.-128.)/127.;float near=min(1.,length(n));vec2 d=n/max(near,.02);
      vec2 d2=vec2(2.*d.x*d.y,d.y*d.y-d.x*d.x);
      float w=.56*(d.x*cos(uSky*1.37)+d.y*sin(uSky*1.37))+.44*(d2.x*cos(uSky*2.29)+d2.y*sin(uSky*2.29));
      vec2 g=q*uSize;float line=.5+.5*sin(g.x*.0061+g.y*.0043-uSky*.83+1.6*sin(g.y*.0052+uSky*.31));
      c*=mix(.70+.42*line,1.+.46*w,smoothstep(.0,.5,near));
    }
    gl_FragColor=vec4(c*uGain,1.);}`;
  // 별 하나하나의 빛 번짐과 가끔 튀는 십자 반짝임
  const VS_GLINT = `attribute vec4 aStar;attribute vec3 aCol;attribute vec3 aBeat;
    uniform vec2 uShift,uSize;uniform float uSP,uOver,uSky,uPx;varying vec3 vCol;varying vec3 vLit;
    void main(){vec2 p=aStar.xy/uSize+uShift*(aStar.z-uSP);gl_Position=vec4((p-.5)*uOver*vec2(2.,-2.),0.,1.);
    float node=step(.01,aStar.w);
    float glow=.5+.5*sin(uSky*aBeat.y+aBeat.x);
    float flash=pow(max(0.,sin(uSky*aBeat.y*.43+aBeat.z)),mix(26.,15.,aStar.w));
    vCol=aCol;vLit=vec3(glow,flash,node);gl_PointSize=uPx*mix(54.,mix(92.,250.,aStar.w*aStar.w),node);}`;
  const FS_GLINT = `precision highp float;varying vec3 vCol;varying vec3 vLit;
    void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float edge=(1.-r)*(1.-r);
    float core=exp(-r*r*(vLit.z>.5?190.:60.)),halo=exp(-r*r*13.);
    vec2 a=abs(p);float ray=exp(-a.x*62.-a.y*4.6)+exp(-a.y*62.-a.x*4.6);
    vec2 b=abs(vec2(p.x+p.y,p.x-p.y))*.7071;ray+=.34*(exp(-b.x*70.-b.y*9.)+exp(-b.y*70.-b.x*9.));
    vec3 c=vCol*halo*(.05+.24*vLit.x+.34*vLit.y)+mix(vCol,vec3(1.),.72)*core*(.20+.45*vLit.x+.8*vLit.y);
    c+=mix(vCol,vec3(1.),.5)*ray*(vLit.z>.5?.05*vLit.x+.95*vLit.y:.10*vLit.x+.55*vLit.y);
    gl_FragColor=vec4(min(vec3(1.),c*edge),1.);}`;

  // 4-6. 모양은 원래 별과 길 그림에서만 가져온다. 흐름 지도는 시간차만 준다.
  // RG는 뿌리부터의 누적 거리, BA는 가까운 마디가 가진 위상과 영향력이다.
  const FLOW = HEAD + `
    uniform vec3 uPhase;
    uniform vec2 uSize, uRoot;
    uniform float uMotion;
    uniform sampler2D uDepth, uStars;
    vec2 starUV() {
      vec2 p=(v-.5)/uOver+.5;
      float s=mix(uS0,uS1,texture2D(uDepth,p).r);
      return p-uShift*(s-uSP);
    }
    vec4 drift(vec4 map, float age) {
      float d=dot(map.rg,vec2(256.,1.)/257.);
      float start=.30*d;
      float front=smoothstep(start,start+.24,age);
      vec3 a=uPhase-d*vec3(8.75,13.1,5.23)+vec3(.35,1.86,-.96);
      vec3 s=sin(a);
      // 4-7. 뿌리에서 카드로 가는 밝은 결은 세 겹으로 흐른다. 정지 모드에서는 같은 색을 유지한다.
      float wave=.5+.5*dot(sin(uPhase-d*vec3(10.5,17.,5.2)+vec3(0.,1.3,4.)),vec3(.52,.30,.18));
      float breath=mix(.8,smoothstep(.20,.79,wave),uMotion);
      float width=dot(cos(a),vec3(.66,.23,.11));
      vec2 node=(map.ba*255.-128.)/127.;
      float spark=dot(node,vec2(.61*s.y+.39*cos(a.z),.61*cos(a.y)-.39*s.z));
      return vec4(front,breath,uMotion*width,uMotion*spark);
    }
    // 폭은 색 마스크의 감쇠 곡선만 바꾼다. 원화나 깊이의 표본 위치는 그대로이다.
    float scatter(float m, float core, vec4 f) {
      float radius=1.+(.10*f.y+.05*f.z)*(1.-core);
      float spread=pow(m,1./(radius*radius));
      float gain=mix(mix(.30,1.25,f.y),mix(.72,1.08,f.y),core)*(1.+.2*f.w);
      return min(1.,spread*gain);
    }
    // 번짐만 물결처럼 흔들린다. 선과 별의 심은 q에서 그대로 읽는다.
    vec2 ripple(vec2 q, vec2 size) {
      vec2 p=q*size;
      vec2 w=vec2(sin(p.y*.034+uPhase.x+1.7*sin(p.x*.019-uPhase.y)),
                  sin(p.x*.037-uPhase.y+1.5*sin(p.y*.022+uPhase.x)));
      return q+uMotion*7.5*w/size;
    }
    float strength(vec3 star) {
      return smoothstep(.29,.93,max(star.g,.88*max(star.r,star.b)));
    }
  `;
  // 반찬통과 틈GO는 원래 푸른 발광 무늬의 RGB 비율과 screen 합성을 유지한다.
  const FS_BLUE = FLOW + `
    uniform sampler2D uPath, uFlow;
    uniform float uLevel, uAge;
    void main(){
      vec2 q=starUV();
      float core=strength(texture2D(uStars,q).rgb);
      vec3 src=mix(texture2D(uPath,ripple(q,uSize)).rgb,texture2D(uPath,q).rgb,core);
      float m=max(src.r,max(src.g,src.b));
      if(m<=0.)discard;
      vec4 f=drift(texture2D(uFlow,q),uAge);
      // 푸른 길은 screen으로 더해지므로 번짐은 조금만 넓히고, 여린 후광은 눌러 흰 덩어리가 되지 않게 한다.
      float r=1.+(.09*f.y+.02*f.z)*(1.-core);
      float light=pow(m,1./(r*r))*mix(mix(.22,1.15,f.y),mix(.35,1.,f.y),core)*(1.+.2*f.w);
      light*=mix(smoothstep(.0,.42,m),1.,core);
      vec3 tone=mix(vec3(.46,.795,1.),vec3(1.),core*smoothstep(.55,1.,f.y));
      gl_FragColor=vec4(min(vec3(1.),src*(light/m)*tone)*uLevel*f.x,1.);
    }`;
  // 오른쪽 두 길은 겹치는 화소에서 색상각만 교차시킨다. 두 색을 더하지 않는다.
  const FS_TINT = FLOW + `
    uniform sampler2D uMonitor, uHeadset, uScene, uFlowM, uFlowH;
    uniform vec2 uLevels, uAge;
    uniform vec4 uBox;
    void main(){
      vec2 q=starUV();
      vec3 star=texture2D(uStars,q).rgb;
      float core=strength(star);
      vec2 qr=ripple(q,uSize);
      vec2 power=mix(vec2(texture2D(uMonitor,qr).r,texture2D(uHeadset,qr).r),
                     vec2(texture2D(uMonitor,q).r,texture2D(uHeadset,q).r),core);
      // 선에 붙은 가는 빛만 남긴다. 넓은 후광은 푸른 길과 같은 폭까지 눌러 띠처럼 보이지 않게 한다.
      vec2 raw=power;
      power=mix(power*smoothstep(vec2(.055),vec2(.97),power),power,core);
      if(dot(raw,uLevels)<=0.)discard;
      vec4 trackM=texture2D(uFlowM,q), trackH=texture2D(uFlowH,q);
      vec4 m=drift(trackM,uAge.x), h=drift(trackH,uAge.y);
      vec2 mask=vec2(scatter(power.x,core,m),scatter(power.y,core,h));
      // 밝은 마디 밖의 여린 후광은 색칠을 서서히 줄여 잔광 테두리를 없앤다.
      float nearRoot=1.-smoothstep(32.,143.,length(q*uSize-uRoot));
      vec2 cover=smoothstep(vec2(0.),vec2(.245),raw);
      vec2 endStar=smoothstep(vec2(.88),vec2(.983),vec2(trackM.r,trackH.r));
      vec2 veil=max(vec2(nearRoot),endStar)*(1.-core);
      cover=mix(cover,raw,veil);
      // 뿌리의 흰 심을 보존하고 기존 잔광의 어깨만 넓힌다. 첫 가지는 곧 본래 채도로 돌아온다.
      vec2 shoulder=nearRoot*(1.-smoothstep(vec2(.012),vec2(.084),vec2(trackM.r,trackH.r)));
      cover=mix(cover,raw*(1.36-.74*raw),shoulder);
      mask+=.64*shoulder*mask*(1.-mask);
      vec2 front=vec2(m.x,h.x);
      float lit=max(front.x*step(.003,uLevels.x),front.y*step(.003,uLevels.y));
      float shared=min(cover.x,cover.y);
      vec2 light=(cover*front+shared*(lit-front))*uLevels;
      float weight=light.x+light.y;
      if(weight<=0.)discard;
      float yellow=light.y/weight;
      float spread=mix(mask.x,mask.y,yellow);
      float path=mix(power.x,power.y,yellow);
      vec4 flow=mix(m,h,yellow);
      vec3 base=texture2D(uScene,(gl_FragCoord.xy-uBox.xy)/uBox.zw).rgb;
      float white=max(smoothstep(.926,.998,star.g),.74*smoothstep(.72,.964,star.b));
      float detail=max(star.g,.88*star.r);
      float sat=(.43+.40*smoothstep(.0,.69,path)-.38*detail*detail)*(1.-white);
      float hue=mix(23.,47.,yellow)+3.5*star.g;
      vec3 color=mix(vec3(1.),vec3(1.,hue/60.,0.),sat);
      float peak=max(base.r,max(.93*base.g,.76*base.b));
      float value=mix(peak,1.,spread);
      // 아주 밝은 심은 위쪽 여유를 두고 미세하게 숨 쉬게 한다.
      float cool=smoothstep(-.04,.025,star.b-star.r)*smoothstep(.62,.85,star.g);
      // 벽이 밝은 끝별에서도 둥근 색판이 남지 않게 가장자리로 갈수록 방의 밝기를 보존한다.
      float film=mix(veil.x,veil.y,yellow)*smoothstep(.38,.88,min(base.r,base.g));
      vec3 exposed=base+(1.-base)*color*spread;
      // 심만 색을 갈아 칠하고, 번짐은 푸른 길처럼 방 위에 빛으로 더한다(납작한 띠가 되지 않게).
      float body=smoothstep(.34,.90,core);
      vec3 pure=mix(vec3(1.,.40,.07),vec3(1.,.77,.16),yellow);
      float soft=mix(raw.x,raw.y,yellow);
      float lamp=(spread*mix(.55,1.,flow.y)+.32*soft*soft*flow.y)*(1.-.14*yellow*spread);
      vec3 glow=mix(base,pure*max(peak,.62),.55*min(1.,lamp));
      glow+=(1.-glow)*pure*lamp*.78;
      vec3 litColor=mix(glow,mix(color*value,exposed,.68*film),body);
      // 잦아든 곳은 원래 별자리 선이 비치고, 밝은 결이 지나는 곳은 심이 달아오른다.
      float crest=smoothstep(.62,1.,flow.y);
      float amount=mix(mix(.55,1.,flow.y),mix(.74,1.,flow.y),core)*(1.+.22*flow.w);
      // 심은 흰빛에 가깝게, 색은 그 가장자리에 얇게.
      vec3 hot=vec3(1.,mix(.90,.97,yellow),mix(.80,.84,yellow));
      litColor=mix(litColor,hot,core*core*mix(.30,.92,flow.y));
      litColor+=(1.-litColor)*color*spread*crest*(1.-core)*.25;
      amount=mix(1.,amount,body);
      gl_FragColor=vec4(mix(base,litColor,clamp(weight*amount,0.,1.)*(1.-cool)),1.);
    }`;

  // 그림 풀기와 크기 줄이기를 화면을 그리는 줄 밖(일꾼 스레드)에서 한다. 4K 그림 여섯 장을 줄이는 동안 스크롤이 멈추던 것
  let hand, seq = 0; const jobs = new Map();
  function bitmap(blob, options) {
    if (hand === undefined) try {
      hand = new Worker(URL.createObjectURL(new Blob(['onmessage=async e=>{const{i,b,o}=e.data;try{let m;const w=o.resizeWidth,h=o.resizeHeight;if(w&&self.OffscreenCanvas){const s=await createImageBitmap(b,{premultiplyAlpha:"premultiply",colorSpaceConversion:"none"}),c=new OffscreenCanvas(w,h),x=c.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality=w*2>s.width?"low":"high";x.drawImage(s,0,0,w,h);s.close();m=c.transferToImageBitmap()}else m=await createImageBitmap(b,o);postMessage({i,m},[m])}catch(x){postMessage({i})}}'], { type: 'text/javascript' })));
      hand.onmessage = e => { const j = jobs.get(e.data.i); jobs.delete(e.data.i); if (!j) return; e.data.m ? j[0](e.data.m) : j[1](Error('bitmap')); };
      hand.onerror = () => { hand = null; for (const [i, j] of jobs) j[2](); jobs.clear(); };
    } catch { hand = null; }
    if (!hand) return root.createImageBitmap(blob, options);
    return new Promise((ok, no) => { const i = ++seq; jobs.set(i, [ok, no, () => ok(root.createImageBitmap(blob, options))]); hand.postMessage({ i, b: blob, o: options }); });
  }
  // 한 장 올릴 때마다 화면이 한 번 그려지기를 기다린다
  const rest = () => new Promise(ok => { let done = false; const go = () => { if (!done) { done = true; ok(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 90); });

  function load(url) {
    return new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => no(Error('load ' + url.slice(0, 60))); im.src = url; });
  }
  function program(gl, fs, vs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs || VS], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }

  async function create(stage, man, resolve, opts) {
    opts = opts || {};
    const [W, H] = man.size, keys = Object.keys(man.paths), order = man.order || Object.keys(man.cards);
    const files = { room: man.room.file, depth: man.room.depth, star: man.constellation.file, starDepth: man.constellation.depth };
    for (const k of order) { files['card_' + k] = man.cards[k].file; if (man.cards[k].depth) files['cdepth_' + k] = man.cards[k].depth; }
    for (const k of keys) files['path_' + k] = man.paths[k].file;
    const names = Object.keys(files), imgs = {};
    (await Promise.all(names.map(n => load(resolve(files[n]))))).forEach((im, i) => { imgs[names[i]] = im; });
    const halt = () => opts.valid && !opts.valid(), breath = rest;
    // 그림을 풀고 크기를 맞추는 일은 뒤에서 미리 한다. 그래픽카드에는 한 장씩 나눠 올려 스크롤이 멈추지 않게 한다.
    const wide = () => Math.max(2, Math.min(imgs.room.naturalWidth, Math.round(stage.getBoundingClientRect().width * Math.min(root.devicePixelRatio || 1, 2))));
    const ratio = (n, w) => /depth/i.test(n) ? 1 : Math.min(1, w * man.overscan / (n === 'star' || n.startsWith('path_') ? imgs[n].naturalWidth : W));
    const made = {}, blob = u => fetch(u, { cache: 'force-cache' }).then(r => { if (!r.ok) throw 0; return r.blob(); });
    if (root.createImageBitmap) {
      const w = wide();
      await Promise.all(names.map(async n => {
        const im = imgs[n], k = ratio(n, w), tw = Math.max(1, Math.round(im.naturalWidth * k)), th = Math.max(1, Math.round(im.naturalHeight * k));
        try { made[n] = await bitmap(await blob(resolve(files[n])), Object.assign({ premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }, tw !== im.naturalWidth || th !== im.naturalHeight ? { resizeWidth: tw, resizeHeight: th, resizeQuality: 'high' } : {})); } catch { /* 못 만들면 아래에서 예전 방식으로 올린다 */ }
      }));
    }
    if (halt()) return null;                                    // 불러오는 사이에 호스트가 취소했으면 만들지 않음

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: !!opts.preserve });
    if (!gl) throw Error('WebGL unavailable');
    const room = program(gl, FS_ROOM), card = program(gl, FS_CARD), star = program(gl, FS_STAR);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE), tex = {}, scratch = document.createElement('canvas');

    // 화면 크기에 맞춰 미리 줄여서 올림 → 움직일 때 가는 무늬가 자글거리지 않음
    function upload(name, scale) {
      const im = imgs[name]; let src = im;
      const tw = Math.max(1, Math.min(maxTex, Math.round(im.naturalWidth * scale))), th = Math.max(1, Math.min(maxTex, Math.round(im.naturalHeight * scale)));
      const b = made[name]; delete made[name];
      if (b && b.width === tw && b.height === th) src = b;
      else if (tw !== im.naturalWidth || th !== im.naturalHeight) {
        scratch.width = tw; scratch.height = th;
        const c = scratch.getContext('2d'); c.clearRect(0, 0, tw, th); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(im, 0, 0, tw, th); src = scratch;
      }
      const t = tex[name] || (tex[name] = gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); b?.close?.();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    let cw = 0, ch = 0, texFor = 0, timer = 0;
    function retex() {
      texFor = cw;
      for (const n of names) upload(n, ratio(n, cw));
    }
    function fit() {
      const r = stage.getBoundingClientRect(), dpr = Math.min(root.devicePixelRatio || 1, 2);
      // Manifest coordinates may use a 2720-wide reference with 4K textures.
      const w = Math.max(2, Math.min(maxTex, imgs.room.naturalWidth, Math.round(r.width * dpr))), h = Math.max(2, Math.round(w * H / W));
      if (w === cw && h === ch) return;
      cw = canvas.width = w; ch = canvas.height = h; gl.viewport(0, 0, w, h);
      if (!texFor) retex();                                   // 처음 한 번은 바로
      else { clearTimeout(timer); timer = setTimeout(() => { if (texFor !== cw) { retex(); paint(); } }, 220); }   // 창 크기를 바꾸는 동안엔 미룸
    }
    const bind = (unit, name, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.uniform1i(loc, unit); };
    const glow = {}, age = {}, routes = {}, areas = {};
    const tint = program(gl, FS_TINT), blue = program(gl, FS_BLUE);
    const nodes = new Map(man.nodes.map(n => [n.id, [n.x,n.y]]));
    const origin = nodes.get('n78');
    const reduced = root.matchMedia('(prefers-reduced-motion: reduce)');
    const period = [2.31, 1.54, 3.38], phase = [0,0,0], turn = 2*Math.PI;
    function bounds(points) {
      const xs = points.map(n => n[0]), ys = points.map(n => n[1]), pad = 180;
      return {rect:[Math.min(...xs)-pad, Math.min(...ys)-pad,
        Math.max(...xs)-Math.min(...xs)+2*pad, Math.max(...ys)-Math.min(...ys)+2*pad]};
    }
    // 시작할 때 한 번, 4칸 간격으로 설계 좌표의 진행 거리만 계산한다.
    // 갈림점은 가까운 구간의 투영 거리를 가중 평균해 꺾이는 곳도 부드럽게 잇는다.
    function makeFlow(key, pts) {
      const w=Math.ceil(W/4), h=Math.ceil(H/4);
      const data=new Uint8Array(w*h*4), segments=[];
      let length=0;
      for(let j=1;j<pts.length;j++) {
        const [x,y]=pts[j-1], dx=pts[j][0]-x, dy=pts[j][1]-y;
        const L=Math.hypot(dx,dy);
        if (L>0) segments.push({x,y,dx,dy,L,inv:1/(L*L),start:length});
        length+=L;
      }
      const twinkles = pts.map(([x,y],j)=>{
        const phi = (x*.047 + y*.091 + j*2.4) % turn;
        return {x,y,s:Math.sin(phi),c:Math.cos(phi),r:j===0?42:24};
      });
      const [ax,ay,aw,ah]=areas[key].rect;
      for(let iy=Math.max(0,Math.floor(ay*h/H));iy<Math.min(h,(ay+ah)*h/H);iy++) {
        const y=(iy+.5)*H/h;
        for(let ix=Math.max(0,Math.floor(ax*w/W));ix<Math.min(w,(ax+aw)*w/W);ix++) {
          const x=(ix+.5)*W/w;
          let dist=0, sum=0, nx=0, ny=0;
          for(const a of segments){
            const rx=x-a.x, ry=y-a.y, t=Math.min(1,Math.max(0,(rx*a.dx+ry*a.dy)*a.inv));
            const u=rx-t*a.dx, v=ry-t*a.dy, e=1/(144+u*u+v*v), weight=e*e;
            dist+=weight*(a.start+t*a.L); sum+=weight;
          }
          for(const a of twinkles){
            const rx=x-a.x, ry=y-a.y, d=(rx*rx+ry*ry)/(a.r*a.r);
            if(d<1){const strength=(1-d)*(1-d);nx+=strength*a.s;ny+=strength*a.c;}
          }
          const code=Math.round(65535*dist/(sum*length)), i=(iy*w+ix)*4;
          data[i]=code>>8; data[i+1]=code&255;
          data[i+2]=Math.round(128+127*nx); data[i+3]=Math.round(128+127*ny);
        }
      }
      const t=tex['flow_'+key]=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    }
    // 처음 한 번: 한 장 올릴 때마다 숨을 돌린다
    const quit = () => { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; };
    texFor = 1; fit(); clearTimeout(timer); texFor = cw;
    for (const n of names) { upload(n, ratio(n, texFor)); await breath(); if (halt()) return quit(); }
    for (const k of keys) {
      await breath(); if (halt()) return quit();
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      glow[k]=age[k]=0;
      const route=routes[k]=man.paths[k].route || man.paths[k].nodes.map(id=>nodes.get(id));
      areas[k]=bounds(route);
      makeFlow(k,route);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    }
    const area=bounds([...routes.monitor,...routes.headset]);
    function movement(pr) {
      common(pr);
      gl.uniform3fv(pr.u.uPhase, phase);
      gl.uniform1f(pr.u.uMotion, reduced.matches?0:1);
      gl.uniform2f(pr.u.uSize, W, H);
      bind(1,'starDepth',pr.u.uDepth);
      bind(3,'star',pr.u.uStars);
    }
    function paintBlue(k) {
      gl.enable(gl.SCISSOR_TEST); scissor(areas[k]);
      movement(blue);
      bind(0,'path_'+k,blue.u.uPath); bind(2,'flow_'+k,blue.u.uFlow);
      gl.uniform1f(blue.u.uLevel,glow[k]); gl.uniform1f(blue.u.uAge,age[k]);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disable(gl.SCISSOR_TEST);
    }
    const sky = root.ROOM_STARS || [], glint = sky.length ? program(gl, FS_GLINT, VS_GLINT) : null;
    let skyTime = 0, painted = 0, dots = null;
    if (glint) {
      const w = Math.ceil(W / 4), h = Math.ceil(H / 4), sum = new Float32Array(w * h * 2), data = new Uint8Array(w * h * 4), rows = [];
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (const [x, y, s, size, r, g, b] of sky) {
        const phi = rnd() * turn, R = size ? 9 + 7 * size : 4, cx = x / 4, cy = y / 4;
        rows.push(x, y, s, size, r, g, b, phi, size ? .9 + 1.5 * rnd() : 1.2 + 2.4 * rnd(), rnd() * turn);
        for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(h - 1, cy + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(w - 1, cx + R); i++) {
          const d = ((i + .5 - cx) ** 2 + (j + .5 - cy) ** 2) / (R * R); if (d >= 1) continue;
          const k = 1 - d * d, o = (j * w + i) * 2; if (k > Math.hypot(sum[o], sum[o + 1])) { sum[o] = k * Math.sin(phi); sum[o + 1] = k * Math.cos(phi); }
        }
      }
      for (let i = 0; i < w * h; i++) { data[i * 4 + 2] = Math.round(128 + 127 * sum[i * 2]); data[i * 4 + 3] = Math.round(128 + 127 * sum[i * 2 + 1]); }
      const t = tex.twinkle = gl.createTexture(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      dots = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dots); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    }
    function paintGlints() {
      const u = glint.u, sh = shift(); gl.useProgram(glint.p); gl.bindBuffer(gl.ARRAY_BUFFER, dots);
      const at = [['aStar', 4, 0], ['aCol', 3, 16], ['aBeat', 3, 28]].map(([n, c, o]) => { const l = gl.getAttribLocation(glint.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 40, o); return l; });
      gl.uniform2f(u.uShift, sh[0], sh[1]); gl.uniform2f(u.uSize, W, H); gl.uniform1f(u.uSP, man.sp); gl.uniform1f(u.uOver, man.overscan); gl.uniform1f(u.uSky, skyTime); gl.uniform1f(u.uPx, cw / W);
      gl.drawArrays(gl.POINTS, 0, sky.length);
      at.forEach(l => { if (l) gl.disableVertexAttribArray(l); });
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    let boxWidth = 0, boxHeight = 0;
    function paintSelection() {
      // 선택 중에만 두 길과 번짐을 포함한 영역을 GPU 안에서 복사한다.
      const box = scissor(area);
      if (boxWidth !== box[2] || boxHeight !== box[3]) {
        boxWidth = box[2]; boxHeight = box[3];
        if (!tex.scene) tex.scene = gl.createTexture();
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex.scene);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, box[2], box[3], 0, gl.RGB, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      movement(tint);
      bind(4, 'scene', tint.u.uScene);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ...box);
      gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
      bind(0, 'path_monitor', tint.u.uMonitor); bind(2, 'path_headset', tint.u.uHeadset);
      bind(5, 'flow_monitor', tint.u.uFlowM); bind(6, 'flow_headset', tint.u.uFlowH);
      gl.uniform2fv(tint.u.uRoot, origin);
      gl.uniform2f(tint.u.uAge, age.monitor, age.headset);
      gl.uniform4fv(tint.u.uBox, box);
      gl.uniform2f(tint.u.uLevels, glow.monitor, glow.headset);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
    }
    let mx = 0, my = 0, tx = 0, ty = 0, hoverKey = null, raf = 0, last = 0, lost = false;
    const shift = () => [man.k * mx, man.k * man.ky * my * W / H];
    function common(pr) {
      const s = shift(); gl.useProgram(pr.p);
      gl.uniform2f(pr.u.uShift, s[0], s[1]); gl.uniform1f(pr.u.uSP, man.sp);
      gl.uniform1f(pr.u.uS0, man.sRange[0]); gl.uniform1f(pr.u.uS1, man.sRange[1]); gl.uniform1f(pr.u.uOver, man.overscan);
    }
    // 카드가 그려질 수 있는 화면 범위만 칠함(가위질): 정지 위치 + 최대 이동량
    function scissor(c) {
      const m = man.k * 1.3 * W + 3, o = man.overscan;
      const x0 = ((c.rect[0] - m) / W - .5) * o + .5, x1 = ((c.rect[0] + c.rect[2] + m) / W - .5) * o + .5;
      const y0 = ((c.rect[1] - m) / H - .5) * o + .5, y1 = ((c.rect[1] + c.rect[3] + m) / H - .5) * o + .5;
      const X0 = Math.max(0, Math.floor(x0 * cw)), X1 = Math.min(cw, Math.ceil(x1 * cw)), Y0 = Math.max(0, Math.floor(y0 * ch)), Y1 = Math.min(ch, Math.ceil(y1 * ch));
      const box = [X0, ch - Y1, Math.max(0, X1 - X0), Math.max(0, Y1 - Y0)];
      gl.scissor(...box); return box;
    }
    function paint() {
      if (lost || document.hidden || modal?.open || stage.hidden || !stage.clientWidth || !stage.clientHeight) return;
      fit();
      gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); common(room);
      bind(0, 'room', room.u.uRoom); bind(1, 'depth', room.u.uDepth);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);   // 알파를 미리 곱한 카드
      gl.enable(gl.SCISSOR_TEST); common(card);
      for (const k of order) {
        const c = man.cards[k]; scissor(c);
        bind(0, 'card_' + k, card.u.uTex); bind(1, c.depth ? 'cdepth_' + k : 'depth', card.u.uD);
        gl.uniform4f(card.u.uR, c.rect[0] / W, c.rect[1] / H, c.rect[2] / W, c.rect[3] / H);
        if (c.depth) gl.uniform3f(card.u.uC, 1, c.dRange[0], c.dRange[1]); else gl.uniform3f(card.u.uC, 0, c.s, c.s);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.SCISSOR_TEST);
      if (root.ROOM_LIVE) { if (api.onpaint) api.onpaint(api); return; }   // 별자리는 room_tree.js가 살아 있는 채로 그린다
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);                        // 별자리는 screen
      common(star); bind(1, 'starDepth', star.u.uDepth);
      bind(0, 'star', star.u.uTex); gl.uniform1f(star.u.uGain, 1); gl.uniform2f(star.u.uSize, W, H);
      const alive = glint && !reduced.matches; gl.uniform1f(star.u.uSky, alive ? skyTime + 1 : 0); if (glint) bind(2, 'twinkle', star.u.uTwinkle);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (glow.dish > .003) paintBlue('dish');
      if (glow.bag > .003) paintBlue('bag');
      if (glow.monitor > .003 || glow.headset > .003) paintSelection();
      if (alive) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.enable(gl.BLEND); paintGlints(); }
      if (api.onpaint) api.onpaint(api);
    }
    const modal=document.querySelector('dialog');
    function clearMotion() {
      cancelAnimationFrame(raf); raf=last=0;
      mx=my=tx=ty=0; hoverKey=null;
      for(const k of keys) {glow[k]=0;age[k]=0;}
    }
    function frame(t) {
      raf=0;
      if(root.ROOM_SLEEP&&painted){last=0;return} // 홈에서 방이 아직 보이지 않을 때는 쉰다
      if(lost||document.hidden||modal?.open||stage.hidden||!stage.clientWidth||!stage.clientHeight){
        clearMotion(); return;
      }
      const elapsed=last?Math.max(0,Math.min(200,t-last)):16;
      const dt=Math.min(50,elapsed); last=t;
      const still=reduced.matches, f=still?1:1-Math.exp(-dt/110), g=still?1:1-Math.exp(-dt/140);
      mx+=((still?0:tx)-mx)*f; my+=((still?0:ty)-my)*f;
      let busy=!still&&Math.hypot(tx-mx,ty-my)>.0006;
      if(!busy){mx=still?0:tx;my=still?0:ty;}
      for(const k of keys) {
        const goal=(k===hoverKey)?1:0;
        glow[k]+=(goal-glow[k])*g;
        if(Math.abs(goal-glow[k])>.004) busy=true; else glow[k]=goal;
        if(!glow[k]) age[k]=0;
        else if(goal) age[k]=still ? .54 : Math.min(.54,age[k]+elapsed*.001);
      }
      // 위상을 각각 한 바퀴 안에서 유지한다. 비활성 탭에서 흐른 시간은 합산하지 않는다.
      if(!still && (hoverKey||busy)) for(let i=0;i<3;i++) phase[i]=(phase[i]+turn*dt/(1000*period[i]))%turn;
      // 별은 아무것도 건드리지 않아도 계속 빛난다. 그때는 초당 40장 안팎이면 충분하다.
      const live=!still&&!!glint;
      if(live) skyTime=(skyTime+elapsed*.001)%3600;
      if(busy||live||(!still&&hoverKey)) raf=requestAnimationFrame(frame);
      else last=0;
      if(busy||hoverKey||!live||t-painted>22){painted=t;paint();}
    }
    const kick=()=>{if(!raf&&!lost&&!document.hidden&&!modal?.open)raf=requestAnimationFrame(frame)};
    function visibility(){
      if(document.hidden||modal?.open) clearMotion();
      else kick();
    }
    const dialogState=new MutationObserver(visibility);
    if(modal)dialogState.observe(modal,{attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',visibility);
    reduced.addEventListener('change',kick);
    const api = {
      canvas, manifest: man, onpaint: null,
      aim(a, b) { if(reduced.matches)return; tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); kick(); },
      hover(k) { hoverKey = k && glow.hasOwnProperty(k) ? k : null; kick(); },
      reset() { clearMotion(); paint(); },
      set(a, b) { mx = tx = a; my = ty = b; paint(); },          // 검수용: 즉시 이동
      // 판 좌표(x,y; man.size 기준)의 깊이 s인 점이 지금 화면(스테이지 px)에서 어디에 그려지는지
      project(x, y, s) {
        const r = stage.getBoundingClientRect(), sh = shift();
        const px = x / W + sh[0] * (s - man.sp), py = y / H + sh[1] * (s - man.sp);
        return [((px - .5) * man.overscan + .5) * r.width, ((py - .5) * man.overscan + .5) * r.height];
      },
      // 정지 위치 대비 이동량(px). DOM 카드·점·선을 같이 움직일 때 씀
      delta(x, y, s) { const r = stage.getBoundingClientRect(), p = api.project(x, y, s); return [p[0] - ((x / W - .5) * man.overscan + .5) * r.width, p[1] - ((y / H - .5) * man.overscan + .5) * r.height]; },
      rest(x, y) { const r = stage.getBoundingClientRect(); return [((x / W - .5) * man.overscan + .5) * r.width, ((y / H - .5) * man.overscan + .5) * r.height]; },
      repaint: paint,
      destroy() {
        document.removeEventListener('visibilitychange',visibility);
        reduced.removeEventListener('change',kick); dialogState.disconnect();
        lost = true; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); canvas.remove();
        if (!gl.isContextLost()) {
          Object.values(tex).forEach(t => gl.deleteTexture(t));
          gl.deleteProgram(blue.p); gl.deleteBuffer(buf); if (glint) { gl.deleteProgram(glint.p); gl.deleteBuffer(dots); } gl.deleteProgram(room.p); gl.deleteProgram(card.p); gl.deleteProgram(star.p); gl.deleteProgram(tint.p);
        }
      }
    };
    canvas.addEventListener('webglcontextlost', () => { lost = true; if (opts.onlost) opts.onlost(); });   // 잃으면 호스트가 정지 그림(still)으로 바꿈
    stage.prepend(canvas);
    const ro = new ResizeObserver(() => { paint(); kick(); }); ro.observe(stage);
    try { paint(); } catch (error) { api.destroy(); throw error; }
    return api;
  }
  root.RoomDepth = { create, bitmap, rest, version: '3.1' };
})(window);
