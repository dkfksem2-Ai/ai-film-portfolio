
/* 서울의 기존 첫 프레임에서 출발하고 마지막은 A 안의 원래 투영과 일치시킨다.
   각 행은 시간, 세계 좌표 XYZ, 좌우/상하/롤 각도와 초점 거리(화면 너비 단위). */
const WaterRun = (()=>{
  const anchor=1450, length=9.6;
  function setup(pchip,tall,A,hy,zb){
    const b=anchor,wide=tall?.664:.590;
    const track=[
      [0,0,448,0,0,0,0,.883],
      [.49,0,437,0,4,tall?-25:-21,0,.846],
      [1.02,7,391,-17,37,tall?-39:-33,-1.2,.753],
      [1.5,39,324,-70,77,tall?-37:-29,-2,.717],
      [1.88,122,222,-162,93,tall?-24:-20,-1.6,.665],
      [2.23,262,106,-265,95,-12,-.2,.573],
      [2.57,452,20,-334,95,-4.2,1.1,.518],
      [2.90,640,5.4,-366,95,-1.6,1.7,.500],
      [3.17,782,3.7,-382,94,-1.7,.9,.488],
      [3.51,966,4.4,-387,94,-2.6,-.9,.490],
      [3.86,1150,9.5,-352,99,-2.4,-2.3,.508],
      [4.28,1334,62,-215,138,-8,-3.4,.54],
      [4.77,1435,146,-101,176,-11,-.4,.584],
      [5.23,b,tall?222:167,-82,180,tall?-17.5:-10.5,0,wide],
      [6.48,b,tall?211:152,-96,180,tall?-17.5:-9.6,0,wide],
      [7.08,b+(A.X-b)*.14,tall?188:139,-112,180,tall?-14.5:-8.6,0,tall?.65:.607],
      [7.83,A.X*.92+b*.08,hy+(tall?33:23),-324,180,-4.6,0,.679],
      [8.75,A.X,hy+1.4,-499,180,-.68,0,.70],
      [9.6,A.X,hy,zb-6,180,0,0,.70]
    ];
    const q=[1,2,3,4,5,6,7].map(col=>pchip(track,col));
    return function camera(t,wide){
      const rad=Math.PI/180;
      return {pos:[q[0](t),q[1](t),q[2](t)],rot:[q[3](t)*rad,q[4](t)*rad,q[5](t)*rad],f:q[6](t)*wide}
    }
  }
  const frag=`#version 300 es
precision highp float;
in vec2 u;
uniform sampler2D X;
uniform mat3 nowR,oldR;
uniform vec3 eye,dEye;
uniform vec2 viewport;
uniform float focal,prevF,strength,drop;
out vec4 o;
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  // Project back along the real camera path over a short exposure. Intersect the water
  // and the nearby deck separately; the distant skyline retains its silhouette.
  vec2 centered=(u-.5)*viewport;
  vec3 ray=transpose(nowR)*vec3(centered/focal,1.);
  float plane=eye.y/max(.0001,-ray.y);
  vec2 hit=eye.xz+ray.xz*plane;
  float wet=(1.-smoothstep(-221.,-163.,hit.y))*smoothstep(-1025.,-934.,hit.y)*step(ray.y,0.);
  float dist=mix(980.,min(plane,980.),wet);
  float span=(784.5-eye.x)/max(.0001,ray.x);
  vec3 at=eye+span*ray;
  if(span>0. && span<dist && at.y>10. && at.y<95. && abs(at.z+587.)<410.) {
    float w=(1.-smoothstep(2.,9.,abs(at.y-16.)))+1.-smoothstep(3.,30.,min(abs(at.z+401.),abs(at.z+774.)));
    dist=mix(dist,max(span,8.),clamp(w,0.,1.));
  }
  vec3 old=oldR*(ray*dist+dEye);
  vec2 dir=(prevF*old.xy/max(old.z,.01)-centered)/viewport;
  vec2 aspect=viewport/min(viewport.x,viewport.y);
  float radius=length((u-.5)*aspect);
  float gain=clamp(.18+1.08*smoothstep(.07,.69,radius),.18,1.);
  float s=length(dir*aspect);
  dir*=strength*gain*min(1.,.084/max(.00001,s));
  vec4 ref=texture(X,u);
  float lenPx=length(dir*viewport);
  if(lenPx<.48){o=ref;return;}
  vec3 total=vec3(0.);float a=0.,w=0.;
  float jitter=rand(gl_FragCoord.xy);
  for(int k=0;k<13;k++){
    float f=(float(k)+jitter)/13.-.47;
    vec2 uv=u+dir*f;
    vec4 px=textureLod(X,clamp(uv,vec2(.0005),vec2(.9995)),0.);
    float fall=1.-f*f*2.55;
    total+=px.rgb*px.rgb*fall;
    a+=px.a*fall;w+=fall;
  }
  vec3 col=sqrt(max(total/w,vec3(0.)));
  o=mix(ref,vec4(col,a/w),smoothstep(.4,3.0,lenPx)*mix(.64,.834,drop));
}`;
  const line=(rows,a,b)=>x=>{let i=0;while(i<rows.length-2&&rows[i+1][a]<x)i++;const p=rows[i],q=rows[i+1],u=Math.min(1,Math.max(0,(x-p[a])/(q[a]-p[a])));return p[b]+(q[b]-p[b])*u;};
  const keys=[[0,0],[.65,.103],[1.34,.21],[2.20,.314],[3.2,.353],[4.91,.475],[6.48,.545],[7.02,.62],[7.83,.775],[8.75,.928],[9.6,1]];
  const road=[[0,0],[.10,.70],[.19,1.50],[.245,2.08],[.295,2.62],[.35,3.05],[.405,3.46],[.435,3.82],[.465,4.30],[.51,4.98],[.57,6.48],[.64,7.02],[.78,7.83],[.92,8.75],[1,9.6]];
  const ease=line(road,0,1),flight=line(keys,0,1);
  // 꺾이는 자리에서 속도가 튀지 않게 앞뒤를 조금 섞는다
  const time=p=>{const e=.018,c=x=>Math.min(1,Math.max(0,x));return p<=0?0:p>=1?length:(ease(c(p-e))+ease(c(p+e))+2*ease(p))/4+(p<e||p>1-e?0:0);};
  const scan=t=>{const m=(a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};return .92*m(.76,1.39)*(1-m(1.81,2.45));};
  return {anchor,length,setup,frag,time,flight,scan}
})();
/* 한강의 점군을 본편의 입체 위에 직접 올린다. 측량선 단위는 미터. */
window.RiverScan = (() => {
  'use strict';
  const wrap = (frag, code, defs = '') =>
    frag.replace('void main()', 'void drawScene()') +
    '\nuniform float scan;\n' + defs +
    '\nvoid main(){drawScene(); if(scan>.0001){' + code + '}}';

  // 밝은 외벽과 도로등은 원래 위치에 둔다. 그 위에 두 종류의 은빛 표본을
  // 겹쳐, 멀어질 때 미세한 표본부터 잦아들게 한다.
  const field = `
float noiseCell(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float dotsAt(vec2 p,float size,float salt){
  vec2 v=p/size;
  vec2 fw=max(fwidth(v)*.78,vec2(.003));
  vec2 k=floor(v);
  float id=noiseCell(k+salt);
  vec2 delta=fract(v)-.5+(vec2(id,noiseCell(k.yx+4.9))-.5)*.62;
  vec2 e=delta/fw;
  float f=max(fw.x,fw.y);
  return (1.-smoothstep(.35,1.02,f))*(.11+.95*id*id)*exp(-dot(e,e)*1.48);
}
float ruleAt(float d){
  float f=max(fwidth(d),.0001);
  return (1.-smoothstep(.04,.32,f))*(1.-smoothstep(.0,1.15,abs(fract(d+.5)-.5)/f));
}
vec3 traceSurface(vec3 color,vec2 p,vec3 world,float rim,float type){
  float light=dot(color,vec3(.24,.62,.14));
  float rnd=noiseCell(floor(p*.65));
  float band=sin(world.x*.0024+world.z*.0047+world.y*.007);
  float a=smoothstep(.0,1.,scan+(band*.32+.17*(rnd-.5))*scan*(1.-scan)*3.);
  vec3 ice=vec3(.69,.85,1.);
  vec3 silver=vec3(.94,.975,1.);
  float sampleA=dotsAt(p,1.60,16.3);
  float sampleB=dotsAt(p,4.35,4.1);
  float sampleC=dotsAt(p,10.8,7.3);
  vec3 ink=vec3(.009,.023,.048);
  vec3 line=vec3(.28,.58,.84);
  vec3 cloud;
  if(type==1.){
    float edgeBank=min(abs(world.z+175.),abs(world.z+1000.));
    float strand=exp(-edgeBank*.050);
    float surf=sampleA*.42+sampleB*.63+sampleC*.8;
    float shore=(1.-smoothstep(0.,2.3,edgeBank/max(fwidth(world.z),.01)));
    float wave=p.y+sin(p.x*.006+p.y*.01)*8.+sin(p.x*.016)*2.;
    float current=ruleAt(wave/28.)*.074+ruleAt((p.x+sin(p.y*.007)*13.)/130.)*.049;
    cloud=ink+line*(current+.15*strand)+ice*(surf*(.12+1.8*light+.6*strand)+.55*shore+.22*light);
  } else {
    float street=type==2.?ruleAt(p.x/95.)+ruleAt(p.y/95.):0.;
    float dust=sampleA+sampleB*.92+sampleC*.72;
    float strength=type==2.?.31:(type==3.?.85:.59);
    float contour=1.-smoothstep(.06,1.23,rim);
    cloud=ink+ice*(light*.18+street*.094)+mix(ice,silver,light)*(
      dust*(strength+light*1.2+contour*.44)+contour*(.095+.27*rnd)
      +smoothstep(.36,.98,light)*.27);
  }
  return mix(color,min(cloud,vec3(1.)),a);
}
`;
  function surface(frag, type) {
    const term = {
      city: 'ec,w,min(min(ec.x,el.x-ec.x)/max(fwidth(ec.x),.001),min(ec.y,el.y-ec.y)/max(fwidth(ec.y),.001)),0.',
      water: 'w0.xz,w0,9.,1.',
      land: 'w.xz,w,9.,2.',
      bridge: 'vec2(w.x+w.y*.78,w.z+w.y*.68),w,9.,3.'
    }[type];
    return wrap(frag, 'o.rgb=traceSurface(o.rgb,' + term + ');', field);
  }
  const shade = (frag, kind) => wrap(frag,
    'float l=dot(o.rgb,vec3(.23,.67,.1));o.rgb=mix(o.rgb,' + ({
      sky: 'vec3(.006,.012,.028)*o.a+vec3(.046,.080,.14)*l',
      far: 'vec3(.008,.023,.046)*o.a+vec3(.14,.22,.32)*l',
      light: 'vec3(.38,.62,.86)*l',
      wire: 'vec3(.78,.91,1.)*l*1.7'
    })[kind] + ',smoothstep(.0,1.,scan));');

  // 건물의 옥상 모서리, 교각, 사장교 케이블과 물가에서 채집한 독립 3D 점.
  // 포인터에 접근한 일부는 원래 자리에서 들렸다가 가라앉는다.
  function create(gl, prog, H3, PJ, small) { // small: 휴대폰은 점을 절반만 뿌린다
    const vertex = H3 + PJ + `
layout(location=0) in vec4 a;
uniform float scan,t,dp;
uniform vec3 touch;
out vec3 color;
void main(){
  float id=fract(a.w), k=floor(a.w);
  vec3 pt=a.xyz;
  vec4 pos=pj(pt);
  vec2 px=(pos.xy/max(pos.w,.5)*vec2(.5,-.5)+.5)*S;
  vec2 delta=(px-touch.xy)/min(S.x,S.y);
  float r2=dot(delta,delta);
  float pull=touch.z*exp(-r2*66.);
  float lift=(.5+.5*sin(id*51.+t*1.65))*(.15+id);
  float breeze=scan*(1.-scan)*4.*mix(.1,1.,step(.37,id));
  float fly=lift*(breeze*.45+pull);
  pt.y+=fly*23.+.46;
  pt.x+=fly*(sin(id*34.+t)*3.1+3.);
  pt.z+=fly*cos(id*49.+t)*2.6;
  gl_Position=pj(pt);
  gl_Position.z-=.000002*gl_Position.w;
  float scale=clamp(940./max(pos.w,1.),.54,1.23);
  float energy=(k<.5?.64:(k<1.5?.44:.92));
  gl_PointSize=clamp(dp*(1.28+1.63*id+fly*1.4)*scale,1.2,5.);
  float pulse=.83+.17*sin(42.*id+t*2.2);
  color=mix(vec3(.48,.72,1.),vec3(.99,1.,1.),id)
     *scan*(.32+.74*id)*pulse*energy*(.84+.87*pull)*scale;
}`;
    const fragment = H3 + `
in vec3 color;
out vec4 o;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;
 o=vec4(color*(exp(-r*2.8)-.06081),0.);}
`;
    const P = prog(vertex,fragment);
    let city, banks;
    function make(list) {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(list),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);
      gl.bindVertexArray(null);
      return {vao,n:list.length/4};
    }
    let seed = 486;
    const random = () => (seed=seed*16807%2147483647)/2147483647;
    return {
      town(bytes) {
        const v=[],a=new Int16Array(bytes.buffer),b=new Uint16Array(bytes.buffer);
        for(let i=0;i<a.length;i+=8) {
          const x=a[i]/7,z=a[i+1]/7;
          if(x < -1750 || x > 3400 || z>1850) continue;
          const h=a[i+3]/32+b[i+6]/100,w=b[i+4]/100,d=b[i+5]/100;
          const yaw=a[i+2]/1e4,c=Math.cos(yaw),s=Math.sin(yaw);
          const n=Math.min(small?9:22,Math.ceil((w+d)/(small?13:5.8)));
          for(let j=0;j<n;j++){
            const dx=((j&1?random():j&2?0:1)-.5)*w;
            const dz=((j&1?(j&2?0:1):random())-.5)*d;
            v.push(x+c*dx-s*dz,h,z+s*dx+c*dz,random());
          }
        }
        city=make(v);
      },
      bank(V, cables) {
        const v=[];
        function line(a,i,j) {
          const x=a[i],y=a[i+1],z=a[i+2],dx=a[j]-x,dy=a[j+1]-y,dz=a[j+2]-z;
          const n=Math.ceil(Math.hypot(dx,dy,dz)/2.4);
          for(let k=0;k<n;k++){
            const u=(k+.3*random())/n;
            v.push(x+u*dx,y+u*dy,z+u*dz,2+random());
          }
        }
        for(let i=0;i<V.length;i+=32)for(let j=0;j<4;j++)line(V,i+8*j,i+8*((j+1)%4));
        for(let i=0;i<cables.length;i+=11)line(cables,i,i+4);
        for(const z of [-175,-1000])for(let i=0;i<(small?6000:13900);i++){
          const x=-1660+random()*4820;
          v.push(x,random()*.92,z+(z===-175?-1:1)*random()**3*31,1+random());
        }
        banks=make(v);
      },
      draw(north,south,u) {
        if (u.scan<.001) return;
        gl.enable(gl.DEPTH_TEST);gl.depthMask(false);
        gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
        for (const [p,cam] of [[city,north],[city,south],[banks,u]]) {
          if (!cam || !p) continue;
          gl.bindVertexArray(p.vao); P.use(cam); gl.drawArrays(gl.POINTS,0,p.n);
        }
        gl.bindVertexArray(null);
        gl.disable(gl.BLEND);gl.depthMask(true);
      }
    };
  }
  return {surface,shade,create};
})();
