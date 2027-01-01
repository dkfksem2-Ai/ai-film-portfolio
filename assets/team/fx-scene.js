/*!
 * fx-scene.js — 팀 페이지 첫 화면
 * 마우스를 따라 화면 전체가 깊이별로 움직이고(시차), 커서가 도윤의 손전등이 되어 공포 장면에 빛을 비춘다.
 * 빛줄기 안에서만 먼지 입자와 안개가 보인다. 누르고 있으면 렌즈 두 개 안쪽만 같은 자리의 현실 MR 체험관이 보인다.
 * v7: 제목을 셰이더 안에 그린다(손전등이 닿아야 읽힘 · 줄 떨림 · 흘러내림 · 간판 깜빡임). pov 모드 = 헤드셋을 벗은 1인칭 시점. 먼지는 fx-motes.js로 옮김.
 * v6: 감시 카메라 여러 대(cams)를 오가며 본다. 카메라를 바꿀 때 TV 잡음이 화면을 찢고, 화면 전체에 CCTV 주사선·흔들림이 깔린다.
 * 이미지: 카메라마다 공포 / 현실 각 1장 + 깊이 지도(Depth Anything V2로 생성). 첫 카메라를 먼저 읽고 나머지는 뒤에서 읽는다.
 */
(function () {
  'use strict';

  const VS = `attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
  const FS = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uDark, uLit, uDD, uDL, uTitle;
  uniform vec2 uRes, uImg, uMouse, uPar, uLensC, uPan, uDisO;
  uniform vec4 uTR;
  uniform float uTime, uLensR, uOn, uBeamR, uFlick, uStatic, uTOn, uPov, uZoom, uDis, uHolo;

  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n));}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}

  vec2 cover(vec2 uv, float zoom){
    float ca=uRes.x/uRes.y, ia=uImg.x/uImg.y; vec2 s=vec2(1.);
    if(ca>ia) s.y=ia/ca; else s.x=ca/ia;
    return (uv-.5)*s/zoom+.5;
  }
  // 깊이 지도로 시차: 가까운 것은 많이, 먼 것은 적게 움직인다(고정점 반복으로 번짐을 줄임)
  vec2 par(sampler2D dep, vec2 uv){
    vec2 p=uv;
    for(int i=0;i<5;i++){ float d=texture2D(dep,p).r; p=mix(p, uv+uPar*(d-.42), .72); }
    return p;
  }

  void main(){
    vec2 frag=vUv*uRes;
    vec2 uv=cover(vUv,uZoom)+uPan;
    // 카메라 전환 잡음: 줄 단위로 화면이 찢어진다
    float row=floor(frag.y/(3.+uStatic*9.));
    uv.x+=uStatic*(h21(vec2(row,floor(uTime*24.)))-.5)*.09+uStatic*.012*sin(frag.y*.045+uTime*50.);
    vec2 uvD=par(uDD,uv), uvL=par(uDL,uv);
    vec3 albedo=texture2D(uDark,uvD).rgb;
    float dep=texture2D(uDD,uvD).r;

    // 깊이로 표면 기울기 → 손전등이 닿는 면만 밝게
    vec2 e=vec2(1.5)/uImg;
    float dx=texture2D(uDD,uvD+vec2(e.x,0.)).r-texture2D(uDD,uvD-vec2(e.x,0.)).r;
    float dy=texture2D(uDD,uvD+vec2(0.,e.y)).r-texture2D(uDD,uvD-vec2(0.,e.y)).r;
    vec3 n=normalize(vec3(-dx*28.,-dy*28.,1.));

    vec2 m=uMouse*uRes;
    vec2 q=(frag-m)/uBeamR;
    q.y*=1.18;
    float r2=dot(q,q);
    float spot=exp(-r2*3.0)+.75*exp(-r2*12.);           // 넓은 빛 + 밝은 중심
    spot*=uOn*uFlick;
    vec3 L=normalize(vec3(-q*.55,1.));
    float diff=clamp(dot(n,L)*.85+.15,0.,1.);
    float atten=mix(.42,1.25,pow(dep,1.3));              // 가까운 것일수록 더 밝게

    vec3 moon=vec3(.14,.165,.215)*mix(1.,3.3,uHolo);          // 직접 비춰 보기: 손전등 밖도 방의 윤곽은 읽히게
    vec3 warm=vec3(1.,.91,.76);
    float lum=dot(albedo,vec3(.299,.587,.114));
    float floorMask=smoothstep(.55,.9,dep);                      // 가까운 바닥
    float spec=pow(lum,2.2)*floorMask*spot*.9;                   // 젖은 바닥 반사
    vec3 col=albedo*moon + albedo*warm*spot*atten*diff*2.7 + warm*spec*.4;
    if(uPov>.5){ col=albedo*(.38+.3*diff)+vec3(.02,.04,.07); spot=0.; }

    // 화면 오른쪽 아래(손전등을 든 손)에서 커서로 뻗는 빛줄기
    vec2 O=vec2(uRes.x*.86,-uRes.y*.18);
    vec2 OT=m-O; float len=max(length(OT),1.);
    float t=clamp(dot(frag-O,OT)/(len*len),0.,1.25);
    float dist=length(frag-(O+OT*t));
    float rad=mix(uBeamR*.05,uBeamR*.95,clamp(t,0.,1.));
    float fog=fbm(frag/240.+vec2(uTime*.04,-uTime*.025));
    float shaft=smoothstep(rad,rad*.15,dist)*smoothstep(0.,.25,t)*(1.-smoothstep(1.,1.25,t));
    shaft*=uOn*uFlick*(1.-uPov);
    col+=warm*shaft*(.06+.14*fog);
    col+=warm*spot*.06*(.3+fog);

    col=col/(1.+col*mix(.32,.12,uPov));

    // 제목: 손전등이 닿아야 읽히고, 줄마다 떨리며, 아래로 핏물이 흘러내린다
    if(uTOn>0.){
      vec2 tp=(vUv-uTR.xy)/uTR.zw;
      if(tp.x>0.&&tp.x<1.&&tp.y>0.&&tp.y<1.){
        float trow=floor(tp.y*70.);
        float jit=(h21(vec2(trow,floor(uTime*5.)))-.5)*.0018+uStatic*(h21(vec2(trow,uTime))-.5)*.06;
        jit+=step(.992,h21(vec2(floor(uTime*4.),trow*.13)))*.008;
        vec2 tq=tp+vec2(jit,0.);
        vec4 T=texture2D(uTitle,tq);
        float ghost=texture2D(uTitle,tq+vec2(.004+.01*uStatic,.0015)).r;
        float shadow=texture2D(uTitle,tq+vec2(-.004,.012)).r;
        // 흘러내림: 위쪽 글자에서 아래로 번진다(텍스처 y는 위가 1)
        float cx=floor(tp.x*220.);
        float L=pow(h21(vec2(cx,7.)),5.)*.42*(.75+.25*sin(uTime*.35+cx));
        float drip=0.;
        for(int k=1;k<9;k++){ float d=L*float(k)/8.; drip=max(drip,texture2D(uTitle,tq+vec2(0.,d)).r*(1.-float(k)/9.)*step(.5,h21(vec2(cx,3.)))); }
        drip*=smoothstep(.0,.08,L);
        float grit=fbm(tp*vec2(70.,22.));
        float lit=clamp(exp(-r2*1.6)*uOn*uFlick*1.25,0.,1.2);
        vec3 bone=vec3(.93,.88,.79)*(.5+.18*grit)*(.72+.95*lit);
        bone*=1.-.45*step(.78,h21(floor(tp*vec2(900.,300.))));
        vec3 blood=vec3(.52,.05,.04)*(.45+.9*lit);
        col*=1.-shadow*.55;
        col=mix(col,blood*1.2,clamp(ghost-T.r,0.,1.)*.55);
        col=mix(col,blood,drip*(1.-T.r));
        col=mix(col,bone,T.r);
        // 간판(해바라기 유치원): 바랜 해바라기색, 끊기듯 깜빡인다
        float sf=step(.07,h21(vec2(floor(uTime*9.),5.)));
        sf*=.75+.25*sin(uTime*31.);
        float glow=texture2D(uTitle,tq+vec2(.0,.0)).g;
        float halo=(texture2D(uTitle,tq+vec2(.004,0.)).g+texture2D(uTitle,tq-vec2(.004,0.)).g+texture2D(uTitle,tq+vec2(0.,.008)).g+texture2D(uTitle,tq-vec2(0.,.008)).g)*.25;
        vec3 sun=vec3(.95,.72,.2)*(.55+.35*grit);
        col+=sun*halo*.35*sf;
        col=mix(col,sun*(.6+.5*sf),glow);
      }
    }

    // 렌즈: 두 개의 타원 안쪽만 현실
    float lens=0.;
    if(uLensR>1.&&uPov<.5){
      vec2 lp=(frag-uLensC);
      float w=uLensR, hgt=uLensR*.82;
      vec2 a=(lp-vec2(-w*.6,0.))/vec2(w,hgt), b=(lp-vec2(w*.6,0.))/vec2(w,hgt);
      float da=length(a), db=length(b), dmin=min(da,db);
      vec2 nr=da<db?a:b;                                       // 가까운 렌즈의 중심에서 바깥으로
      lens=smoothstep(1.,.965,dmin);
      vec3 real;
      float bend=smoothstep(.55,1.,dmin); bend*=bend*smoothstep(0.,.34,abs(da-db));          // 유리 가장자리로 갈수록 상이 휘고 색이 갈라진다
      vec2 rf=-nr*bend*.030, ca=(lp/uRes)*.006+nr*bend*.0075;
      real.r=texture2D(uLit,uvL+rf+ca).r; real.g=texture2D(uLit,uvL+rf).g; real.b=texture2D(uLit,uvL+rf-ca).b;
      float scan=.96+.04*sin(frag.y*1.6+uTime*6.);
      real*=scan*(1.-.62*smoothstep(.70,1.,dmin));             // 안쪽 그늘
      float seam=smoothstep(.10,0.,abs(da-db))*smoothstep(.45,.8,dmin); real*=1.-.16*seam;
      // 렌즈 밖: 하우징의 어두운 고무 테와 새어 나온 빛
      float cup=smoothstep(1.17,1.10,dmin)*smoothstep(.985,1.01,dmin);
      float leak=exp(-max(dmin-1.12,0.)*7.)*step(1.,dmin);
      vec3 edge=texture2D(uLit,uvL-nr*.05).rgb;
      col+=edge*leak*.30*(.6+.4*fbm(frag/90.+uTime*.05));
      float ridge=.5+.5*sin(atan(nr.y,nr.x)*150.);
      col=mix(col,vec3(.018,.019,.022)+vec3(.05)*ridge*smoothstep(1.03,1.15,dmin)+edge*.10*smoothstep(1.06,1.,dmin),cup*.94);
      col=mix(col,real,lens);
      // 빛나는 유리 테: 위쪽이 밝고, 아주 얇은 색 띠
      float hi=.35+.65*smoothstep(-.9,.9,nr.y)+.25*sin(atan(nr.y,nr.x)*3.+uTime*.7);
      float rim=smoothstep(.945,.985,dmin)*smoothstep(1.02,.995,dmin);
      col+=vec3(.95,.93,.88)*rim*hi*.95;
      col+=vec3(.35,.75,1.)*smoothstep(.90,.945,dmin)*smoothstep(.975,.945,dmin)*.22+vec3(1.,.45,.25)*smoothstep(1.,1.015,dmin)*smoothstep(1.04,1.015,dmin)*.20;
      float gl1=smoothstep(.10,0.,abs(length((nr-vec2(-.18,.22))*vec2(1.,1.05))-.70))*smoothstep(.25,.75,nr.y-nr.x*.6);
      col+=vec3(.8,.9,1.)*gl1*lens*.10;                        // 유리에 스치는 반사
    }

    // 홀로그램 전환(Quest 패스스루처럼): 누른 지점에서 가상 세계가 파란 복셀 가장자리로 부서지며 현실이 드러난다
    float realAmt=0.;
    if(uHolo>.5){
      vec3 realc=texture2D(uLit,uvL).rgb*1.04;
      float asp=uRes.x/uRes.y;
      vec2 dv=(vUv-uDisO)*vec2(asp,1.);
      float dd=length(dv);
      float bs=7.+6.*step(.5,h21(floor(frag/90.)));
      vec2 cell=floor(frag/bs);
      float nz=h21(cell)*.06+fbm(vUv*3.5+vec2(uTime*.06,0.))*.18;
      float R=uDis*2.5-.14;
      float ed=R-(dd+nz);
      float rev=step(0.,ed);
      float band=1.-smoothstep(0.,.045,abs(ed));
      vec2 px=1.3/uImg;
      float l0=dot(texture2D(uLit,uvL+vec2(px.x,0.)).rgb,vec3(.333)), l1=dot(texture2D(uLit,uvL-vec2(px.x,0.)).rgb,vec3(.333));
      float l2=dot(texture2D(uLit,uvL+vec2(0.,px.y)).rgb,vec3(.333)), l3=dot(texture2D(uLit,uvL-vec2(0.,px.y)).rgb,vec3(.333));
      float edg=clamp((abs(l0-l1)+abs(l2-l3))*6.-.08,0.,1.);
      float trail=rev*(1.-smoothstep(0.,.38,ed));
      vec3 cyan=vec3(.26,.7,1.);
      col=mix(col,realc,rev);
      col+=cyan*edg*trail*1.6;
      float spark=step(.8,h21(cell+floor(uTime*20.)))*band;
      float ang=atan(dv.y,dv.x);
      vec3 iri=.5+.5*cos(6.2832*(ang*.16+uTime*.08+vec3(0.,.33,.67)));
      col+=cyan*band*1.7+vec3(.85,.97,1.)*spark*2.+iri*band*.4;
      float near=smoothstep(.3,0.,-ed)*(1.-rev);
      float grid=max(step(.86,fract(frag.x/8.)),step(.86,fract(frag.y/8.)));
      col+=cyan*grid*near*.32+cyan*near*.08;
      realAmt=rev;
    }

    // CCTV: 채도를 조금 빼고, 흐르는 띠 · 주사선 · 잡음
    float lc=dot(col,vec3(.299,.587,.114)); col=mix(col,vec3(lc),.2*(1.-uPov)*(1.-realAmt));
    float rb=fract(vUv.y*.55-uTime*.06); col*=1.-.06*smoothstep(0.,.03,rb)*(1.-smoothstep(.03,.09,rb));
    col*=1.-(.05-.035*realAmt)*(.5-.5*sin(frag.y*3.14159));
    float sn=h21(floor(frag*.5)+fract(uTime*37.)*vec2(97.,13.));
    col=mix(col,vec3(sn*.85),uStatic*.82);
    vec2 v=vUv-.5; col*=1.-dot(v,v)*mix(.95,.55,uPov);
    col+= (h21(frag+fract(uTime)*100.)-.5)*.04;
    gl_FragColor=vec4(col,1.);
  }`;

  function HorrorScene(canvas, cfg) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    let p;
    try { p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); }
    catch (e) { return null; }
    gl.useProgram(p);
    const U = {}; ['uDark', 'uLit', 'uDD', 'uDL', 'uRes', 'uImg', 'uMouse', 'uPar', 'uLensC', 'uTime', 'uLensR', 'uOn', 'uBeamR', 'uFlick', 'uStatic', 'uTitle', 'uTR', 'uTOn', 'uPov', 'uZoom', 'uPan', 'uDis', 'uDisO', 'uHolo'].forEach(k => U[k] = gl.getUniformLocation(p, k));
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);

    // 파일을 더블클릭해 연 경우(file://) 브라우저가 옆 그림을 WebGL에 못 쓰게 막는다. 그때만 같은 그림을 담은 js를 읽는다.
    function source(url) {
      if (location.protocol !== 'file:') return Promise.resolve(url);
      const name = url.split('/').pop(), box = window.__localPic = window.__localPic || {};
      if (box[name]) return Promise.resolve(box[name]);
      return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/team/local/' + name + '.js'; s.onload = () => box[name] ? ok(box[name]) : no(Error(name)); s.onerror = no; document.head.append(s); });
    }
    function tex(unit, url) {
      return source(url).then(u => load(unit, u));
    }
    function load(unit, url) {
      return new Promise((res, rej) => {
        const im = new Image(); im.decoding = 'async';
        im.onload = () => { try {
          gl.activeTexture(gl.TEXTURE0 + 7); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); im._t = t;
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          res(im); } catch (e) { rej(e); }   // 막히면 조용히 검은 화면으로 남지 않고 정지 화면으로 넘어간다
        };
        im.onerror = rej; im.src = url;
      });
    }

    const cams = cfg.cams && cfg.cams.length ? cfg.cams : [{ dark: cfg.dark, lit: cfg.lit, darkDepth: cfg.darkDepth, litDepth: cfg.litDepth }];
    const loaded = []; let cur = 0, want = 0, swT = -1, swapped = true, selection = 0;
    function loadCam(i) {
      if (!loaded[i]) loaded[i] = Promise.all([tex(0, cams[i].dark), tex(1, cams[i].lit), tex(2, cams[i].darkDepth), tex(3, cams[i].litDepth)]);
      return loaded[i];
    }
    function bindCam(ims) {
      ims.forEach((im, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, im._t); });
      imgSize = [ims[0].naturalWidth, ims[0].naturalHeight];
    }
    let titleTex = null, titleVer = -1;
    function syncTitle() {
      if (!cfg.title) { gl.uniform1f(U.uTOn, 0); return; }
      const T = cfg.title(); if (!T || !T.canvas) { gl.uniform1f(U.uTOn, 0); return; }
      if (T.ver !== titleVer) {
        titleVer = T.ver; if (!titleTex) titleTex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, titleTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T.canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(U.uTitle, 4);
      }
      gl.uniform4f(U.uTR, T.rect[0], T.rect[1], T.rect[2], T.rect[3]); gl.uniform1f(U.uTOn, 1);
    }
    let lastT = performance.now(), dtS = 0;
    function setReal(on, x, y) { st.disT = on ? 1 : 0; if (x != null) { st.disX = x; st.disY = y; } }
    const st = { dis: 0, disT: 0, disX: .5, disY: .5, real: false, mx: .62, my: .45, tx: .62, ty: .45, lr: 0, tlr: 0, lcx: 0, lcy: 0, down: false, inside: false, touch: false, on: 0, t0: performance.now(), auto: false, visible: true, running: false, ready: false };
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, matchMedia('(pointer:coarse),(max-width:760px)').matches ? 1.25 : 1.5), raf = 0, imgSize = [1920, 1080];
    const host = cfg.host || canvas.parentElement;

    let cw0 = 0, ch0 = 0, cdirty = true;   // v9: 크기는 바뀔 때만 잰다(매 장면 강제 레이아웃 방지)
    function measureC() { const r = canvas.getBoundingClientRect(); cw0 = r.width; ch0 = r.height; cdirty = true; }
    measureC(); if ('ResizeObserver' in window) new ResizeObserver(measureC).observe(canvas); else addEventListener('resize', measureC);
    function resize() { if (!cdirty) return; cdirty = false; const r = { width: cw0, height: ch0 }; const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); } }
    function pos(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    host.addEventListener('pointermove', e => { if (cfg.enabled && !cfg.enabled()) return; const [x, y] = pos(e); if (e.pointerType === 'mouse') { st.tx = x; st.ty = 1 - y; st.auto = false; st.inside = true; } else if (st.down) { st.tx = x; st.ty = 1 - y; } });
    host.addEventListener('pointerleave', () => { clearTimeout(holdT); st.inside = false; st.down = false; st.tlr = 0; });
    let holdT = 0;
    host.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || (cfg.enabled && !cfg.enabled()) || e.target.closest('button,a')) return;
      const [x, y] = pos(e); st.touch = e.pointerType !== 'mouse';
      if (st.touch) { clearTimeout(holdT); holdT = setTimeout(() => { st.down = true; st.tx = x; st.ty = 1 - y; st.auto = false; }, 220); }
      else { st.down = true; }
    });
    const up = () => { clearTimeout(holdT); st.down = false; if (st.touch) setTimeout(() => { st.auto = true; }, 1200); };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    if (matchMedia('(hover: none)').matches) st.auto = true;

    function lensBase() { return Math.max(70, Math.min(170, (W / dpr) * .085)); }
    const lerp = (a, b, k) => a + (b - a) * k;

    function frame(now) {
      raf = 0; if (!st.running) return;
      resize();
      const t = (now - st.t0) / 1000; dtS = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
      if (st.auto || (cfg.pov && !st.inside)) { st.tx = .5 + Math.sin(t * .23) * (cfg.pov ? .42 : .28) + Math.sin(t * .51) * .06; st.ty = .48 + Math.sin(t * .31 + 1.3) * .2; }
      st.mx = lerp(st.mx, st.tx, .09); st.my = lerp(st.my, st.ty, .09);
      st.tlr = (cfg.lensEnabled() && st.down) ? lensBase() * (st.touch ? 1.15 : 1.35) * dpr : 0;
      st.lr = lerp(st.lr, st.tlr, .14); if (st.lr < .6 && st.tlr === 0) st.lr = 0;
      st.lcx = lerp(st.lcx || st.mx * W, st.mx * W, .25); st.lcy = lerp(st.lcy || st.my * H, st.my * H, .25);
      st.on = Math.min(1, st.on + .02);
      // 켜질 때 손전등이 몇 번 깜빡인다
      const fl = t < 1.4 ? (t < .18 ? 0 : t < .26 ? .9 : t < .34 ? .1 : t < .5 ? 1 : t < .56 ? .25 : 1) : (Math.random() < .004 ? .55 : 1);
      gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uImg, imgSize[0], imgSize[1]);
      gl.uniform2f(U.uMouse, st.mx, st.my);
      const pov = !!cfg.pov;
      if (pov) {   // 1인칭: 고개를 좌우로 돌리듯 크게 움직이고, 걸음처럼 살짝 흔들린다
        gl.uniform2f(U.uPar, (st.mx - .5) * -.17, (st.my - .5) * -.07);
        gl.uniform2f(U.uPan, (st.mx - .5) * .13, (st.my - .5) * .05 + Math.sin(t * 1.7) * .0035);
        gl.uniform1f(U.uZoom, 1.32); gl.uniform1f(U.uPov, 1);
      } else {
        gl.uniform2f(U.uPar, (st.mx - .5) * -.075, (st.my - .5) * -.045);
        gl.uniform2f(U.uPan, 0, 0); gl.uniform1f(U.uZoom, 1.13); gl.uniform1f(U.uPov, 0);
      }
      syncTitle();
      // 홀로그램 전환 진행(0 = 가상, 1 = 현실). 1.5초에 걸쳐 퍼진다
      if (cfg.holo) {
        const sp = dtS / 1.5; st.dis += Math.max(-sp, Math.min(sp, st.disT - st.dis));
        gl.uniform1f(U.uHolo, 1); gl.uniform1f(U.uDis, st.dis); gl.uniform2f(U.uDisO, st.disX, st.disY);
        if (st.dis >= .999 && st.disT === 1) st.real = true; else if (st.dis <= .001) st.real = false;
      } else gl.uniform1f(U.uHolo, 0);
      gl.uniform2f(U.uLensC, st.lcx, st.lcy); gl.uniform1f(U.uLensR, st.lr);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uOn, cfg.lightOn() ? st.on : 0); gl.uniform1f(U.uFlick, fl);
      // 전환: 잡음이 차오르는 동안(0.2초) 카메라를 바꾸고, 0.4초 동안 걷힌다
      let stat = 0;
      if (swT >= 0) { const k = (now - swT) / 1000; if (k < .2) stat = k / .2; else { if (!swapped) { swapped = true; loaded[want].then(bindCam); cur = want; if (cfg.onSwitch) cfg.onSwitch(cur); } stat = Math.max(0, 1 - (k - .2) / .4); if (k > .6) swT = -1; } }
      else if (!cfg.pov && Math.random() < .003) stat = .18;
      gl.uniform1f(U.uStatic, stat);
      gl.uniform1f(U.uBeamR, cfg.beam ? Math.max(150*dpr, Math.min(W,H)*cfg.beam) : Math.max(260, Math.min(W, H) * .42) * (W > H ? 1 : 1.2));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (cfg.onFrame) cfg.onFrame(st);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (document.hidden || st.running || !st.visible || !st.ready || (cfg.enabled && !cfg.enabled())) return; st.running = true; raf = requestAnimationFrame(frame); }
    function stop() { st.running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    const ready = loadCam(0).then(ims => {
      bindCam(ims);
      gl.uniform1i(U.uDark, 0); gl.uniform1i(U.uLit, 1); gl.uniform1i(U.uDD, 2); gl.uniform1i(U.uDL, 3);
      st.ready = true; start();
      // 나머지 카메라는 차례로 미리 읽어 둔다
      setTimeout(() => cams.slice(1).reduce((p, c, k) => p.then(() => loadCam(k + 1)).catch(() => {}), Promise.resolve()), 3000);   // v11: 첫 화면이 뜬 다음에
      return true;
    });
    function setCam(i) {
      i = ((i % cams.length) + cams.length) % cams.length;
      const request = ++selection;
      if (i === cur) { want = i; swT = -1; swapped = true; return; }
      if (i === want && swT >= 0) return;
      loadCam(i).then(() => {
        if (request !== selection) return;
        want = i; swapped = false; swT = performance.now();
      }).catch(() => {});
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { st.visible = es[0].isIntersecting; st.visible ? start() : stop(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    return { ready, start, stop, state: st, setReal, setCam, get cam() { return cur; }, count: cams.length, retitle: () => { titleVer = -1; } };
  }

  window.HorrorScene = HorrorScene;
})();
