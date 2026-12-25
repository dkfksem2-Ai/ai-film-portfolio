/* 혼자, AI로. (2026-12-25)
   '혼자,'는 한강변에 선 건물이다. 창에 불이 하나씩 켜지고, 다 켜지면 수면에 비친 글자가 'AI로.'로 읽힌다.
   글자의 바닥은 배경 한강 그림의 수면과 같은 높이(home-descent.js가 알려 준다). */
(() => {
  'use strict';
  const sec = document.querySelector('.alone'); if (!sec) return;
  const pin = sec.querySelector('.alone-pin'), cv = sec.querySelector('canvas'), jobs = [...sec.querySelectorAll('.alone-jobs li')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) { sec.classList.add('plain'); return; }
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const FS = `precision highp float;uniform vec2 R;uniform float wl,t,u1,u2,u3,cell,D;uniform sampler2D T;uniform vec4 A,B;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float tx(vec4 q,vec2 p,float top,float b){vec2 u=(p-q.xy)/q.zw;if(u.x<-.06||u.x>1.06||u.y<(top>.5?.0:-.2)||u.y>(top>.5?1.12:1.))return 0.;return texture2D(T,vec2(u.x,(top+u.y)*.5),b)[0];}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec3 c=vec3(0.);float a=0.;
 if(p.y<wl){
  float m=tx(A,p,0.,0.);vec2 g=vec2(cell,cell*.74),q=(p-vec2(A.x,wl))/g,id=floor(q),f=fract(q);
  float fl=mod(-id.y,1e4),w=smoothstep(.10,.17,f.x)*(1.-smoothstep(.83,.90,f.x))*smoothstep(.16,.25,f.y)*(1.-smoothstep(.80,.89,f.y));w*=1.-.35*smoothstep(.46,.485,f.x)*(1.-smoothstep(.515,.54,f.x));
  float up=clamp((wl-p.y)/(A.w*.92),0.,1.);
  float h=h2(id+7.3),o=clamp(h*.80+.20*(1.-fl/16.)*h2(id.yy+2.),0.,1.),on=smoothstep(o*.94,o*.94+.045,u1);on*=1.-.5*step(.985,h2(id+floor(t*1.7)))*(1.-u3);
  vec3 lamp=mix(vec3(1.,.74,.42),vec3(1.,.95,.84),step(.52,h2(id+1.7)));lamp=mix(lamp,mix(vec3(1.,.80,.50),vec3(1.,.965,.86),up),u3*.72);lamp*=mix(.80,.93,u3)+mix(.20,.10,u3)*h2(id+4.);
  vec3 body=mix(vec3(.050,.062,.125),vec3(.105,.105,.190),up);body=mix(body,mix(vec3(.93,.55,.26),vec3(.97,.77,.50),up),u3*.86);
  vec3 k=mix(body,lamp,w*on);k=mix(k,mix(vec3(.02,.03,.07),k,.2),w*(1.-on)*.55);
  float e=m-tx(A,p+vec2(1.6,1.6),0.,0.);k+=max(e,0.)*vec3(.55,.62,.85)*(.55-.3*u3);
  float gw=tx(A,p+vec2(0.,-2.),0.,5.2)*.55+tx(A,p,0.,3.6)*.35;
  c=k*m;a=m*.97;c+=(1.-m)*vec3(1.,.62,.30)*gw*u1*u1*(.50+.35*u3);a=max(a,(1.-m)*gw*u1*.34);
 }else{
  float d=(p.y-wl)/(R.y/D-wl),y=p.y-wl;
  float am=.9+d*9.;float rx=(n2(vec2(p.x*.010,y*.115-t*1.35))-.5)*am*2.+sin(y*.34-t*3.1)*am*.22,ry=(n2(vec2(p.x*.02+9.,y*.06-t*.8))-.5)*am*.7;
  float b=tx(B,p+vec2(rx,ry),1.,.6),bw=tx(B,p+vec2(rx*1.6,ry),1.,4.6);
  float glit=.62+.62*n2(vec2(p.x*.035,y*.42-t*1.9)),gap=smoothstep(.10,.34,n2(vec2(p.x*.006+3.,y*.26-t*1.15)));
  vec3 col=mix(vec3(1.,.86,.60),vec3(1.,.60,.52),smoothstep(.0,.55,d));col=mix(col,vec3(.78,.62,1.),smoothstep(.45,1.,d));
  float k=b*mix(.70,1.,gap)*glit*u2;c=col*k*1.12;a=clamp(k*.96,0.,1.);
  c+=col*bw*u2*.34;a=max(a,bw*u2*.18);
  // 혼자, 의 불빛이 물에 길게 떨어진다
  float ref=tx(A,vec2(p.x+rx*1.5,wl-y*1.15),0.,4.2)*exp(-d*1.6);c+=vec3(1.,.66,.34)*ref*u1*.16*glit;
 }
 gl_FragColor=vec4(min(c,vec3(1.)),clamp(a,0.,1.));}`;
  const sh = (y, x) => { const o = gl.createShader(y); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}, set = (k, ...v) => { U[k] ??= gl.getUniformLocation(pg, k); gl['uniform' + v.length + 'f'](U[k], ...v); };
  /* 글자 두 장을 2048×2048 한 장에: 위 절반 '혼자,' 아래 절반 'AI로.' */
  const S = 2048, X = [0, 0]; let ready = false;
  function type() {
    const k = document.createElement('canvas'); k.width = k.height = S; const x = k.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    ['혼자,', 'AI로.'].forEach((s, i) => { x.font = '700px "Han Blk"'; const m = x.measureText(s), f = 700 * Math.min((S - 160) / m.width, 880 / (m.actualBoundingBoxAscent + 4)); x.font = `${f}px "Han Blk"`; const q = x.measureText(s); X[i] = (q.width + 0) / (q.actualBoundingBoxAscent); x.save(); x.beginPath(); x.rect(0, i * S / 2, S, S / 2); x.clip(); const base = i * S / 2 + (i ? 60 + q.actualBoundingBoxAscent : S / 2 - 8 - (i ? 0 : 0)); x.fillText(s, 80, i ? base : S / 2 - 1); type['a' + i] = q.actualBoundingBoxAscent; type['w' + i] = q.width; x.restore(); });
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, k); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    ready = true; size();
  }
  let W = 1, H = 1, D = 1, wl = 0, u = -9, vis = false, raf = 0, last = 0, q = 1, slow = 0, t = 0;
  function size() { W = pin.clientWidth; H = pin.clientHeight; D = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (W * H))) * q; cv.width = Math.round(W * D); cv.height = Math.round(H * D); gl.viewport(0, 0, cv.width, cv.height); kick(); }
  function draw() {
    if (!ready) return; const off = cv.getBoundingClientRect().top, y = wl - off, tall = W < 760;
    const h1 = tall ? Math.min(H * .30, W * .40) : Math.min(H * .47, W * .245), h2 = (H * .30) * (tall ? .46 : .66), x0 = tall ? 20 : Math.max(28, W * .056);
    // 텍스처의 반 장(2048×1024)이 화면에서 차지할 크기
    const k1 = Math.min(h1 / type.a0, (W - 2 * x0) / type.w0), k2 = h2 / type.a1, sx = tall ? 1 : 1.12;
    set('R', cv.width, cv.height); set('D', D); set('wl', y); set('t', t);
    set('A', x0 - 80 * k1, y - (S / 2 - 1) * k1, S * k1, S / 2 * k1); set('B', x0 - 80 * k2 * sx + 4, y + H * .022 - 60 * k2, S * k2 * sx, S / 2 * k2);
    set('cell', Math.max(7, k1 * type.a0 / 27)); set('u1', clamp((u + .42) / .95)); set('u2', ss(.18, .62, u)); set('u3', ss(.40, .74, u));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const lit = clamp((u + .30) / .80) * jobs.length; jobs.forEach((e, i) => e.classList.toggle('lit', lit > i + .5)); pin.classList.toggle('done', u > .46);
  }
  function tick(n) { raf = 0; const dt = Math.min(.1, (n - last) / 1000 || .016); last = n; if (!calm) t += dt; draw(); if (vis && !calm && !document.hidden) { slow = dt > .034 && dt < .1 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && q > .5) { q *= .8; slow = 0; size(); } raf = requestAnimationFrame(tick); } }
  const kick = () => { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; kick(); }).observe(sec); addEventListener('resize', size); document.addEventListener('visibilitychange', kick);
  window.PfAlone = { set(a, b) { wl = a; u = b; if (calm && vis) kick(); }, draw(a, b, c) { wl = a; u = b; t = c ?? t; draw(); } };
  document.fonts.load('700px "Han Blk"', '혼자AI로,.').then(type, type);
})();
