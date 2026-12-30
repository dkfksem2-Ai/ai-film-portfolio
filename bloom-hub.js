
(()=>{
'use strict';
const stage=document.querySelector('#flw'),cv=stage.querySelector('canvas'),hint=document.querySelector('#tip'),root_=document.body,quiet=matchMedia('(prefers-reduced-motion:reduce)');
const none=()=>{stage.classList.add('still');hint.hidden=true};if(!window.THREE){none();return}
const T=THREE, PI=Math.PI,ta=PI*2,s=Math.sin,c=Math.cos,V=T.Vector3;
let seed=383183;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let gl;
try{gl=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch{none();return}
const phone=matchMedia('(max-width:760px),(pointer:coarse)').matches;let on=false,Q=1,slow_=0;const live=()=>on&&!document.hidden;
gl.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,35),root=new T.Group(),flower=new T.Group();
cam.position.z=7.9;cam.updateMatrixWorld();scene.add(root);root.add(flower);
const tm={value:0},heat={value:0},touch=new T.Vector3(),leaves=[],flying=[],marks=[];
const vert=`
uniform vec4 scars[6];uniform float clock;
varying vec2 st;
varying vec3 nor,wp,lc;
void main(){
 st=uv;lc=position;nor=normalize(normalMatrix*normal);
 vec3 pos=position;
 for(int j=0;j<6;j++){
   if(scars[j].w<0.)continue;
   float age=clock-scars[j].w;
   float rad=(.025+.295*(1.-exp(-age*2.35)))*(1.-smoothstep(2.35,4.8,age));
   float curl=(1.-smoothstep(.0,.135,abs(distance(position,scars[j].xyz)-rad)))*min(1.,rad*6.);
   pos+=normal*.041*curl;
 }
 wp=(modelMatrix*vec4(pos,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const frag=`
varying vec2 st;
varying vec3 nor,wp,lc;
uniform float clock,sd,loose,bias;
uniform vec4 scars[6];uniform vec3 contact;uniform float energy;
float hash(vec2 x){vec3 p=fract(vec3(x.xyx)*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){
 vec3 eye=normalize(vec3(0.,0.,7.9)-wp);
 vec3 N=normalize(nor); if(dot(N,eye)<0.) N=-N;
 vec3 L=normalize(vec3(.85,1.,-.24)),H=normalize(L+eye);
 float v=st.y,x=st.x*2.-1.;
 float q=x+.024*sin(5.*v+sd+4.*x)+.012*sin(x*16.+v*4.+sd);
 vec2 grain=vec2(q*79.+sd,v*3.);
 float strand=noise(grain)+.5*noise(grain*2.7)+.22*noise(grain*5.3);
 float rib=pow(max(.0,.5+.5*cos(29.*q+sd+.66*sin(2.7*v+sd))),6.);
 float vein=(strand-.86)*.114+.019*rib+.052*(noise(vec2(q*396.,v*74.))-.5);
 float rim=1.-smoothstep(.0,.009,min(min(st.x,1.-st.x),1.-v));
 float tooth=noise(st*vec2(130.,48.)+sd);
 float fil=.92+vein*.88+.062*(tooth-.5)+.06*(noise(st*vec2(23.,14.))-.55);
 float scatter=.37+.63*abs(dot(L,N));
 float spec=pow(max(dot(N,H),.0),16.);
 float high=smoothstep(-.95,1.4,wp.y*.52+wp.x*.92+.34-.32*wp.z);
 float cup=smoothstep(.01,.68,v+.04*strand);
 float litSide=clamp(.11+.7*high+.28*dot(L,N)+.18*abs(dot(N,L))+.16*cup-.11*wp.z,.06,1.18);
 float l=litSide*(.76+.185*scatter)*bias;
 vec3 base=mix(vec3(.38,.268,.021),vec3(.97,.734,.379),smoothstep(.04,.43,v+.087*(strand-.87)));
 base=mix(base,vec3(1.,.906,.731),smoothstep(.25,.84,v+.06*strand-.05*rib));
 float graz=pow(1.-max(dot(eye,N),0.),2.);
 vec3 col=base*fil*l+vec3(.021,.016,.012);
 col+=vec3(1.,.79,.483)*(spec*.105+graz*.081+rim*(.12+.33*high))*(.12+.88*cup);
 col+=vec3(.032,.026,.022)*(.32+.68*cup);
 if(loose>.5)col=base*fil*clamp(.66+.15*dot(N,L)+.27*high-.11*wp.z,.26,1.13)+rim*.13;
 col+=vec3(1.,.43,.09)*energy*.36*exp(-length(wp-contact)*5.);
 // The reaction front travels over the deformed sheet, not a screen-space disc.
 float m=10.,hot=0.,source=0.;
 for(int i=0;i<6;i++){
  vec4 burn=scars[i];if(burn.w<0.)continue;
  float age=clock-burn.w;
  float r=(.025+.295*(1.-exp(-age*2.35)))*(1.-smoothstep(2.35,4.8,age));
  float f=distance(lc,burn.xyz)-r;
  if(f<m){m=f;hot=1.-smoothstep(.85,2.62,age);}
 }
 if(m<.65){
   vec2 tex=vec2(lc.x+.32*lc.z,lc.y-.27*lc.z);
   float fractal=noise(tex*10.)+.49*noise(tex*25.)+.31*noise(tex*68.)+.15*noise(tex*145.);
   float front=m+.118*(fractal-.96)+.013*(strand-.85);
   float ash=1.-smoothstep(-.017,.082,front);
   if(front<-.035)discard;
   vec3 charred=mix(vec3(.058,.029,.021),vec3(.275,.11,.038),tooth*tooth);
   col=mix(col,charred,ash);
   source=hot*exp(-abs(front)*76.);float spark=hot*(.7+.55*noise(tex*59.+clock*4.));
   col+=spark*(vec3(1.,.285,.015)*exp(-abs(front)*41.)+vec3(1.,.89,.45)*1.58*exp(-abs(front)*122.));
 }
 gl_FragColor=vec4(col,1.-source*.48);
}`;
function petal(id,len,width,cup,tilt,loose=false){
 const seed1=rand()*ta,phase=rand()*ta,kink=rand()*.45-.12,crease=rand()*.27-.135;
 const geo=new T.PlaneGeometry(1,1,loose?25:phone?52:74,loose?22:phone?38:54),pos=geo.attributes.position;
 for(let j=0;j<pos.count;j++){
  let a=geo.attributes.uv.getX(j)*2-1,v=geo.attributes.uv.getY(j);
  let wav=.054*s(a*12+phase+v*5)+.027*s(23*a+seed1-v*7)+.011*s(42*a+v*4+phase)+.008*s(a*76+v*9);
  let w=width*Math.pow(Math.max(.0003,s(PI*v*.88)),.51)*(.23+1.04*v);
  let edge=(Math.pow(v,3)+.43*a*a*v);wav*=.66;
  let x=w*a+crease*v*v+.016*s(a*16+phase)*v;
  let y=len*v+wav*edge*.83+.052*s(a*5+seed1)*v*v-.225*a*a*v*v*v;
  let z=cup*(.9*v+.38*s(v*PI))-kink*v**4+.086*a*a*v+tilt*x*v+.033*s(a*5.2+v*1.8+phase)*v+wav*(.48*v+1.14*edge)+.092*s(v*8+phase)*v;
  z+=.003*s(a*44+v*1.6+phase)*v;
  z*=.97;
  pos.setXYZ(j,x,y,z);
 }
 geo.computeVertexNormals();
 const holes=Array.from({length:6},()=>new T.Vector4(0,0,0,-5));
 let mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:tm,energy:heat,contact:{value:touch},sd:{value:seed1},loose:{value:+loose},bias:{value:.89+rand()*.22},scars:{value:holes}},vertexShader:vert,fragmentShader:frag});
 let m=new T.Mesh(geo,mat);m.userData={holes,idx:0,seed1,loose};leaves.push(m);return m;
}
const whorl=[
 // azimuth, length, breadth, cupping, torsion
 [-.44,1.57,.98,.88,.20],[-1.52,1.43,.93,.92,.12],[-2.83,1.35,1.07,.95,-.21],[-4.11,1.25,.94,.41,.19],[-5.32,1.68,.87,.31,-.08]
];
whorl.forEach(([a,l,w,cn,q],i)=>{
 const m=petal(i,l,w,cn,q);m.rotation.z=a;flower.add(m);
});
for(let i=0;i<7;i++){
 const m=petal(i,1.52,.89,.7,-.4,true);
 let sc=i<3?.28+.11*rand():.078+.145*rand();
 Object.assign(m.userData,{speed:i<3?.088:.111,phase:i<3?(i+.6)/3:(i-3+.24)/4,sc,base:rand()*1.35-.5,z:rand()*1.4-.55});
 m.scale.setScalar(sc);flying.push(m);scene.add(m);
}
function thread(pts,r,color,parent=flower){
 let geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,r,5,false);
 let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.68}));parent.add(mesh);return mesh
}
const stem=thread([new V(-.12,-3,-.4),new V(-.12,-1.85,-.3),new V(-.11,-.72,-.24),new V(-.035,-.03,-.046)],.034,0x52522D,root);
const pollen=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshStandardMaterial({color:0xffae37,roughness:.73,emissive:0x582305}),105);
const mat=new T.Object3D();
for (let i=0;i<105;i++){
 let a=ta*i*.61803,r=.06+.155*rand(),h=.27+.58*rand()*(1-r);
 let p=new V(r*c(a),r*s(a),h);
 thread([new V(.06*c(a),.06*s(a),.04),new V(.73*r*c(a),.73*r*s(a),.5*h),p],.003+rand()*.0033,i%3?0xffc144:0xffeaa1);
 mat.position.copy(p);mat.rotation.set(.55+rand(),a,a+.2);mat.scale.set(.012+rand()*.009,.025+.026*rand(),.014);mat.updateMatrix();
 pollen.setMatrixAt(i,mat.matrix);pollen.setColorAt(i,new T.Color().setScalar(.26+.9*rand()));
}
flower.add(pollen);
const core=new T.Mesh(new T.SphereGeometry(.11,32,22),new T.MeshStandardMaterial({color:0x89611a,roughness:.98}));
core.position.z=.296;flower.add(core);
const key=new T.DirectionalLight(0xffeed5,3.42);key.position.set(3,4,1);scene.add(key,new T.HemisphereLight(0xffe1c7,0x453439,1.77));
// Fine translucent hairs catch the rim light at the stem.
const hairs=[],v0=new V();
for(let i=0;i<380;i++){
 const u=.1+rand()*2.4,x=-.12+.082*Math.exp(-u*4),z=-.28+.24*Math.exp(-u*3),d=rand()>.5?1:-1;
 hairs.push(x+.024*d,-u,z,x+d*(.04+.035*rand()),-u-.037*rand(),z-.021);
}
let hairGeo=new T.BufferGeometry();hairGeo.setAttribute('position',new T.Float32BufferAttribute(hairs,3));
root.add(new T.LineSegments(hairGeo,new T.LineBasicMaterial({color:0xffdc8c,transparent:true,opacity:.16})));
// Heat from the actual visible edge feeds a pair of advected textures.
// R is fine flame, G is the warm diffuse halo. Displaced sampling lifts the plume.
const quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),quadGeo=new T.PlaneGeometry(2,2);
function plane(uniforms,fragmentShader){
 return new T.Mesh(quadGeo,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader}))
}
const full=new T.WebGLRenderTarget(2,2,{samples:gl.capabilities.isWebGL2?(phone?4:2):0});
let a=new T.WebGLRenderTarget(2,2,{depthBuffer:false}),b=a.clone();
const res={value:new T.Vector2(2,2)},stepTime={value:.016},sim={value:a.texture},plate={value:full.texture};
const noiseGL=`
 float hash(vec2 p){vec3 x=fract(p.xyx*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
`;
const ignite={value:0};const advect=plane({enabled:ignite,prev:sim,img:plate,clock:tm,res,dt:stepTime},`
 varying vec2 q;uniform sampler2D prev,img;uniform float clock,dt,enabled;uniform vec2 res;
 ${noiseGL}
 float fire(vec2 uv){
  vec4 p=texture2D(img,uv);
  return max(0.,1.-p.a)*smoothstep(.68,.885,p.r)*smoothstep(.11,.33,p.r-p.b);
 }
 void main(){
  vec2 dp=1./res, r=q*vec2(res.x/res.y,1.);
  float k=clock;
  vec2 p=r*14.-vec2(k*.38,k*2.5);
  float vort=noise(p)+.48*noise(p*2.25-vec2(.0,k*.8))+.26*noise(p*6.+k*.39)-.87;
  vec2 uv=q-vec2(.056+.26*vort+.031*sin(k*4.+q.y*46.),.245+.157*noise(p*2.))*dt;
  vec2 u=vec2(dp.x,0.),v=vec2(0.,dp.y);
  vec2 center=texture2D(prev,uv).rg;
  float s=enabled*(fire(q)+fire(q+u)+fire(q-u)+fire(q+v)+fire(q-v));
  float f=center.x*exp(-dt*(5.5+vort*4.2))+.49*s;
  vec2 l=dp*vec2(3.2,3.2);
  float haze=(texture2D(prev,uv+l).g+texture2D(prev,uv-l).g+texture2D(prev,uv+vec2(l.x,-l.y)).g+texture2D(prev,uv+vec2(-l.x,l.y)).g)*.25;
  haze=mix(center.g,haze,.73)*exp(-dt*3.95)+.071*f;
  gl_FragColor=vec4(f,haze,0.,1.);
 }`);
const composite=plane({img:plate,sim,res,clock:tm},`
 varying vec2 q;uniform sampler2D img,sim;uniform vec2 res;uniform float clock;
 ${noiseGL}
 void main(){
    vec4 p=texture2D(img,q);
    vec2 v=texture2D(sim,q).rg;
    float f=v.r,glow=v.g;
    float n=noise(q*vec2(135.,85.)-vec2(1.8,9.2)*clock);
    float flame=f*(.56+.68*n);
    vec3 col=p.rgb;
    float d=q.y-.41*q.x-.419;
    float band=exp(-d*d*60.)+.28*exp(-pow(abs(d+.114)*10.,2.));
    float shafts=band*smoothstep(.12,1.,q.x)*(.44+.33*noise(vec2(d*32.,clock*.13))+.21*noise(vec2(d*130.,clock*.24)));
    float beam=shafts*(1.-p.a*.9)*.31;
    col+=vec3(1.,.815,.56)*beam;
    col*=1.-.63*clamp(f*2.1+glow,0.,1.);
    col+=glow*vec3(.63,.249,.058)+flame*vec3(1.52,.76,.205)+smoothstep(.22,.66,flame)*vec3(.62,.63,.49);
    float alpha=clamp(p.a+beam+glow*.48+f,0.,1.);
    gl_FragColor=vec4(col,alpha);
 }`);
const embers=new T.Scene();
gl.autoClear=false;
function showFire(dt){
 gl.setRenderTarget(full);gl.clear();gl.render(scene,cam);
 ignite.value=damageAt>=0?Math.max(0,Math.min(1,2.6-(time-damageAt))):0;
 stepTime.value=Math.max(.009,dt);sim.value=a.texture;
 gl.setRenderTarget(b);gl.render(advect,quadCam);sim.value=b.texture;
 gl.setRenderTarget(null);gl.clear();gl.render(composite,quadCam);gl.render(embers,cam);
 [a,b]=[b,a];
}
// Buoyant sparks, wisps and wind-borne pollen
const count=720, motes=142,attrs=new Float32Array(count*3),data=new Float32Array(count*4),particles=[],pgeo=new T.BufferGeometry();
let jslot=motes;
pgeo.setAttribute('position',new T.BufferAttribute(attrs,3));pgeo.setAttribute('fx',new T.BufferAttribute(data,4));
const pixel={value:700};
const fx=new T.Points(pgeo,new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,uniforms:{clock:tm,size:pixel},
 vertexShader:`
 attribute vec4 fx; varying vec4 f;uniform float size;
 void main(){f=fx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,fx.y*size/gl_Position.w);}
 `,fragmentShader:`
 varying vec4 f;uniform float clock;
 float hash(vec2 p){vec3 x=fract(p.xyx*.1031);x+=dot(x,x.yzx+33.33);return fract((x.x+x.y)*x.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 void main(){
  vec2 p=gl_PointCoord*2.-1.;float a=f.x;vec3 col=vec3(1.);
  if(f.z<.5){
    float d=dot(p,p);a*=max(0.,1.-d)*(.2+.8*exp(-d*6.));col=vec3(1.,.77,.48);
  }else if(f.z<1.5){
    p.x-=p.y*.42;p.x*=2.6;
    a*=max(0.,1.-dot(p,p));col=mix(vec3(1.,.53,.11),vec3(1.,.91,.46),f.x);
  }else{
    vec2 uv=vec2(p.x,p.y+clock*3.2)+f.w;
    float v=noise(uv*2.8)+.5*noise(uv*6.9)+.32*noise(uv*13.);
    p.x+=.16*p.y+.29*(v-.91);
    float r=length(vec2(p.x*1.75,p.y))+.24*(.8-v);
    a*=max(0.,1.-r)*max(0.,1.-dot(gl_PointCoord*2.-1.,gl_PointCoord*2.-1.));
    col=vec3(1.,.20,.027)+vec3(.5,.59,.19)*pow(max(0.,1.-r),3.);
  }
  gl_FragColor=vec4(col,a);
 }`}));
fx.frustumCulled=false;fx.renderOrder=4;embers.add(fx);
for(let i=0;i<motes;i++){
 let x=rand()*7.6-3.8,y=rand()*4.9-2.45,z=rand()*2.75,sz=rand();
 particles[i]={x,y,z,phase:rand()*ta,life:rand()*.12+.044};
 data[4*i+1]=sz>.96?.128:.009+.037*rand();
}
const aim=new T.Vector2(-8,-8),ray=new T.Raycaster(),tmp=new T.Vector3();
let time=0,prev=0,hot=false,seen=false,damageAt=-1,burst=0,lastMark=null,scroll=0,activeKey=false,raf=0;
function ember(p,scale,spark){
 let i=jslot++;if(jslot===count)jslot=motes;
 let size=spark?.017+rand()*.05:.31+rand()*.45;
 particles[i]={x:p.x+(rand()-.5)*scale,y:p.y+(rand()-.5)*scale,z:p.z,phase:rand()*ta,age:0,life:(spark?.36:.23)+rand()*(spark?1.25:.41),vx:(rand()-.48)*.75,vy:.35+rand()*(spark?1.5:.66),size,spark};
}
function scorch(t,contact){
 const leaf=contact.object,u=leaf.userData,pos=leaf.worldToLocal(contact.point.clone());
 if(lastMark&&lastMark.leaf===leaf&&pos.distanceTo(lastMark.pos)<.106&&t-lastMark.start<1.74)return;
 if(t-damageAt<.049)return;
 const k=u.idx++%6;
 u.holes[k].set(pos.x,pos.y,pos.z,t);
 damageAt=t;lastMark={leaf,pos,start:t,k};marks.push(lastMark);
 if(marks.length>26)marks.shift();
}
function updateFire(t,dt){
 let hit=null;
 if(hot||activeKey){
   ray.setFromCamera(aim,cam);
   hit=ray.intersectObjects(leaves,false)[0];
   if(hit){scorch(t,hit);touch.copy(hit.point)}
 }
 if(!hit&&lastMark&&t-lastMark.start<.38)touch.copy(lastMark.leaf.localToWorld(tmp.copy(lastMark.pos)));
 heat.value+=((hit?.8:0)-heat.value)*(1-Math.exp(-dt*12));
 if(hit&&!seen){seen=true;hint.classList.add('tried')}
 for(let j=marks.length-1;j>=0;j--){
   let b=marks[j],age=t-b.start,leaf=b.leaf;
   if(age>2.2||leaf.userData.holes[b.k].w!==b.start){marks.splice(j,1);continue}
   let scale=leaf.scale.x;
   let density=(1-age/2.2)**2*Math.min(1,3.3/marks.length);
   for(let n=0,m=Math.floor(rand()+dt*297*density);n<m;n++){
    let a=rand()*ta,r=.025+.295*(1-Math.exp(-age*2.35));
    tmp.copy(b.pos);tmp.x+=c(a)*r;tmp.y+=s(a)*r;tmp.z+=.06;
    leaf.localToWorld(tmp);ember(tmp,.055*scale,rand()<.83);
   }
 }
 for(let i=0;i<count;i++){
   let p=particles[i];if(!p)continue;
   if(i<motes){
    attrs[i*3]=((p.x+3.8+t*p.life)%7.6)-3.8;
    attrs[i*3+1]=p.y+.23*s(t*.42+p.phase);attrs[i*3+2]=p.z;
    data[i*4]=(.22+.19*s(p.phase+t*1.42))*(data[i*4+1]>.09?.23:1.);
    continue;
   }
   p.age+=dt;let f=p.age/p.life;
   if(f>=1){particles[i]=null;data[i*4]=0;continue}
   p.x+=dt*(p.vx+.235+.24*s(p.phase+t*5.1+p.y*3.5)+.15*c(t*3.4+p.y*6.));
   p.y+=dt*(p.vy+.4*f);
   attrs.set([p.x,p.y,p.z],i*3);
   data.set([(p.spark?1.19:.13)*(1-f)**1.35,p.size*(1-.55*f),p.spark?1:2,p.phase],4*i);
 }
 pgeo.attributes.fx.needsUpdate=pgeo.attributes.position.needsUpdate=true;
}
function fit(){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 const dr=Math.min(1.65,devicePixelRatio||1,Math.sqrt((phone?620000:1440000)/(w*h)))*Q;
 gl.setPixelRatio(dr);gl.setSize(w,h,false);pixel.value=dr*h*1.56;
 cam.aspect=w/h;cam.updateProjectionMatrix();
 root.scale.setScalar(Math.min(.98,(phone?1.02:.91)*cam.aspect));
 full.setSize(cv.width,cv.height);res.value.set(Math.ceil(cv.width*.53),Math.ceil(cv.height*.53));
 a.setSize(res.value.x,res.value.y);b.setSize(res.value.x,res.value.y);
}
function move(e){
  const r=cv.getBoundingClientRect();
 aim.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);hot=true;activeKey=false;wake();
}
cv.addEventListener('pointermove',move);cv.addEventListener('pointerdown',move);
for(const ev of ['pointerleave','pointercancel','pointerup'])cv.addEventListener(ev,e=>{if(ev!=='pointerup'||e.pointerType!=='mouse')hot=false});
window.addEventListener('blur',()=>hot=false);
const stop=()=>{hot=false;activeKey=false;prev=0};
function wake(){if(!raf&&live())raf=requestAnimationFrame(draw)}
function draw(n){
 raf=0;if(!live()){stop();return}
 let dt=prev?Math.max(.001,Math.min(.089,(n-prev)/1000)):.016;prev=n;slow_=dt>.027?slow_+1:Math.max(0,slow_-.5);if(slow_>30&&Q>.45){slow_=-40;Q*=.78;fit()}time+=dt;tm.value=time;
 const slow=quiet.matches,t=slow?1.3:time,open=slow?1:1-Math.exp(-t*3.32);
 flower.rotation.set(-.65+.063*s(.61*t),.955+.162*s(.53*t),-.13+.06*s(t*.49)+.52*(1-open),'YXZ');
 flower.scale.setScalar(.96+.04*open);
 root.position.set(-.74*root.scale.x,-.27+.06*s(.74*t),0);
 root.rotation.z=.035*s(t*.63);
 for(let i=0;i<5;i++){
   const m=leaves[i];m.rotation.x=.059*s(.93*t+i)+.27*(1-open);m.rotation.y=.045*c(1.16*t+i*1.3);
 }
 for(const m of flying){
   const u=m.userData,f=(t*u.speed+u.phase)%1,k=u.seed1;
   m.position.set(-.19*root.scale.x+f*(2.33*cam.aspect+.55),.12+u.base*.59+1.34*f+.33*s(f*8+k)+.175*c(f*13+k),u.z+.33*s(6*f+k));
   m.scale.setScalar(Math.max(.0001,u.sc*root.scale.x*Math.min(1,f*7,(1-f)*7)));
   m.rotation.set(k+t*1.32,s(t*1.34+k)*1.41,t*1.19+1.9*k);
 }
 scene.updateMatrixWorld();updateFire(time,dt);showFire(dt);first();
 if(!slow||hot||activeKey||time-damageAt<5.2)wake();
}
function demo(){
 if(activeKey)return;
 activeKey=true;hot=false;
 const m=leaves[1];let target=new V().fromBufferAttribute(m.geometry.attributes.position,Math.floor(m.geometry.attributes.position.count*.36));
 aim.copy(m.localToWorld(target).project(cam));wake();setTimeout(()=>{activeKey=false},940);
}
hint.addEventListener('click',demo);let shown=false;const first=()=>{if(!shown){shown=true;stage.classList.add('live')}};
document.addEventListener('visibilitychange',()=>document.hidden?stop():wake());
// 다시 보일 때는 열리는 순간부터
window.PFBloom={run(v,again){on=!!v;if(!on){stop();return}if(again)time=0;fit();wake()},get on(){return on},burn:demo};
if(root_.classList.contains('s-map'))window.PFBloom.run(1);
let observer=new ResizeObserver(()=>{if(on){fit();wake()}});observer.observe(stage);
fit();wake();
})();
