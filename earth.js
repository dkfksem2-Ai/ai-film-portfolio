window.PFEarth = async function (canvas, still, rush) {
  'use strict';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl2');
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  const DIR = 'start/assets/intro/', small = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096, V = '?v=1231c';
  const local = location.protocol === 'file:'; if (local && !window.EARTH_LOCAL) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + 'earth-local.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const url = n => local ? window.EARTH_LOCAL[n] : DIR + n + (small && n.slice(0, 6) !== 'sky-up' ? '-m' : '') + '.webp' + V;
  const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = url(n); }).then(i => i.decode ? i.decode().then(() => i, () => i) : i);
  // 그림은 화면을 그리는 줄기 밖에서 푼다(createImageBitmap)
  const pic = async n => { if (window.createImageBitmap) try { const r = await fetch(url(n)); if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch {} return img(n); };
  const HEAD = '#version 300 es\nprecision highp float;\n', VS = HEAD + 'layout(location=0)in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
  /* ---------- 지구 ---------- */
  const FS = HEAD + `uniform vec2 R;uniform vec4 M;uniform vec3 S;uniform mat3 E;uniform float qc,t,v,has,dy,hs,ex,st;uniform vec4 Tl,Ls;uniform vec3 Sn;uniform vec2 Hs,St;uniform sampler2D uD,uM,uK,uL,uA,uS,uB,uC,uR,uP,uQ,uN,uW,uT;uniform float lv,tp,nd;uniform vec2 cf;uniform sampler2D uV,uY;out vec4 o;
    const float FV=1.111,HR=.0042;const vec3 TR=vec3(.046,.108,.265),TO=vec3(.022,.042,.003);const float TM=.016;
    ${NOISE}
    // 지구 그림에서 읽기: 경도 35~260 · 위도 85~-60만 담겨 있다
    vec2 geo(vec3 n){float la=asin(clamp(n.y,-1.,1.)),lo=atan(n.x,n.z);float L=lo*57.29578;L=mod(L-35.+360.,360.)+35.;float x=(L-35.)/225.;if(x>1.)x=1.-(x-1.)/.6;return vec2(x,(85.-la*57.29578)/145.02);} // 담지 않은 반대편은 접어서 이어 준다
    // 구름: 온 지구는 성긴 그림, 동아시아 · 서태평양(경도 85~175 · 위도 0~60)은 위성 사진. lv: 방금 받은 위성 구름으로 바뀐 정도
    float cw_(vec2 u){vec2 q=vec2((u.x*225.-50.)/90.,(u.y*145.02-25.)/60.),e=min(q,1.-q);return smoothstep(0.,.13,min(e.x,e.y));}
    /*cl*/float cl(vec2 u){vec2 q=vec2((u.x*225.-50.)/90.,(u.y*145.02-25.)/60.);float a=texture(uM,vec2(u.x,.5+u.y*.5)).r*smoothstep(.055,.17,u.y),b=0.;if(lv<1.)b=texture(uN,q).r;if(lv>0.){float z=texture(uW,q).r;if(cf.y>0.){vec2 qc=clamp(q,0.,1.)*vec2(18.,12.),m=(texture(uT,vec2((qc.x+.5)/19.,(qc.y+13.5)/26.)).rg*255.-128.)/127.*vec2(2.,2.)/vec2(90.,60.);float f0=fract(cf.x),f1=fract(cf.x+.5),w=abs(f0*2.-1.);z=mix(texture(uW,q-m*(f0-.5)*cf.y).r,texture(uW,q-m*(f1-.5)*cf.y).r,w);}b=mix(b,z,lv);}return mix(a,b,cw_(u));}
    // 기온의 빛깔(°C)과 바람: 5도 간격 관측 예보를 부드럽게 잇는다
    vec3 heat(float T){vec3 c=vec3(.44,.24,.56);c=mix(c,vec3(.68,.46,.74),smoothstep(-34.,-22.,T));c=mix(c,vec3(.60,.82,.86),smoothstep(-21.,-12.,T));c=mix(c,vec3(.33,.53,.80),smoothstep(-12.,-4.,T));c=mix(c,vec3(.25,.56,.55),smoothstep(-3.,2.,T));c=mix(c,vec3(.36,.60,.24),smoothstep(2.,9.,T));c=mix(c,vec3(.84,.74,.18),smoothstep(9.,17.,T));c=mix(c,vec3(.95,.56,.14),smoothstep(17.,24.,T));return mix(c,vec3(.82,.24,.17),smoothstep(24.,34.,T));}
    vec4 wx(vec2 u){vec2 q=clamp(vec2((u.x*225.-50.)/90.,(u.y*145.02-25.)/60.),0.,1.)*vec2(18.,12.),i=floor(q),f=q-i;f=f*f*(3.-2.*f);return texture(uT,(i+f+.5)/vec2(19.,26.));}
    // 땅의 불빛: 서울 한복판에서 잰 거리(km)만으로 읽는다. 구면에서 보든 하늘에서 비스듬히 보든 같은 그림이 나온다
    // 불빛 색 맞추기: 어두운 땅은 그대로, 밝은 곳만 호박색 → 흰색의 한 줄로
    vec3 lamp(vec3 c){float L=dot(c,vec3(.36,.48,.16));return mix(c,mix(vec3(1.32,.94,.52),vec3(1.10,1.,.86),smoothstep(.25,.85,L))*L,.78*smoothstep(.10,.30,L));}
    // 가장자리: 네모가 아니라 가운데에서 멀어질수록 번지듯 사라지는 둥근 모양
    float soft(vec2 q,float a,float b,float n){vec2 d=abs(q-.5)*2.;return 1.-smoothstep(a,b,pow(d.x*d.x*d.x+d.y*d.y*d.y,.3333)+n*smoothstep(.40,.75,max(d.x,d.y)));}
    vec3 town(vec2 w,float Rd,out float in_){vec2 k_=w+vec2(1.00,4.00),q=vec2((5.074+k_.x/88.27)/11.378,(1.855-k_.y/110.95)/6.4);in_=soft(q,.42,1.,(n2(w*.013+7.)-.5)*.34+(n2(w*.05)-.5)*.16);vec3 kn=lamp(texture(uK,clamp(q,.002,.998)).rgb);float r_=Rd/R.y,ed=r_<8.?0.:n2(w*(r_<40.?.05:r_<110.?.16:.5))-.5;
      // 한반도(700km) → 중부(330km) → 수도권(112km) → 서울 한복판(38km)
      {vec2 z=vec2(w.x+0.00,-w.y-0.00)/vec2(330.000,185.625)+.5;float s=smoothstep(8.0,20.0,r_)*soft(z,.50,1.,.30*ed+.22*(n2(z*5.+3.)-.5));if(s>0.)kn=mix(kn,lamp(texture(uB,clamp(z,.002,.998)).rgb),s);}
      {vec2 z=vec2(w.x+0.00,-w.y-0.00)/vec2(112.000,63.000)+.5;float s=smoothstep(25.0,56.0,r_)*soft(z,.50,1.,.30*ed+.22*(n2(z*5.+3.)-.5));if(s>0.)kn=mix(kn,lamp(texture(uL,clamp(z,.002,.998)).rgb),s);}
      {vec2 z=vec2(w.x+0.00,-w.y-0.00)/vec2(37.971,21.359)+.5;float s=smoothstep(78.0,165.0,r_)*soft(z,.50,1.,.30*ed+.22*(n2(z*5.+3.)-.5));if(s>0.)kn=mix(kn,lamp(texture(uC,clamp(z,.002,.998)).rgb),s);}
      return pow(kn,vec3(2.1))*mix(1.45,1.9,smoothstep(6.,60.,r_));}
    vec3 glow(float v){return vec3(1.,.47,.16)*v*.75+vec3(1.,.74,.42)*v*v*1.0+vec3(1.,.93,.82)*v*v*v*.9;} // 도시의 빛: 외곽은 짙은 호박색, 한복판은 희다
    // 대기: 그 자리에서 해 쪽으로 지나온 공기의 양(높이 척도 단위). 해가 땅 아래로 가면 지구 그림자가 된다
    float ch(float r,float mu){float c=sqrt(1.5708*r/HR),a=abs(mu),f=c/((c-1.)*a+1.),ro=exp((1.-r)/HR);if(mu>=0.)return ro*f;float r0=r*sqrt(max(0.,1.-mu*mu));return min(2.*c*exp(min((1.-r0)/HR,8.))-ro*f,900.);}
    vec3 sunAt(float r,float mu){return exp(-(TR+TO+TM)*ch(r,mu));}
    vec3 scat(float c){float g=.80;return TR*.0597*(1.+c*c)*1.25+TM*.0796*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.9;}
    vec3 stars(vec2 p){vec3 c=vec3(0.);for(int i=0;i<4;i++){float z=i==0?9.:i==1?21.:i==2?44.:86.;vec2 q=p*z+float(i)*17.3,g=floor(q),d=fract(q)-.5;float r=h1(g+float(i)*3.1);if(r<(i==0?.90:i==1?.84:.78))continue;vec2 e=d-(vec2(h1(g+4.7),h1(g+9.2))-.5)*.7;float px=R.y/z,h_=h1(g+6.),s=dot(e,e)*px*px*(i==0?.50:.95);c+=mix(vec3(.70,.82,1.),vec3(1.,.84,.66),h1(g+1.3))*exp(-s)*(i==0?.35+1.3*h_*h_:.05+1.5*pow(h_,9.))*(.86+.14*sin(t*(1.+2.*r)+h_*40.));}return c;}
    void main(){vec2 fc=gl_FragCoord.xy;float al=1.;
      // 구멍 너머로 볼 때: 가운데는 제 크기, 가장자리로 갈수록 온 하늘이 말려 들어온다
      if(Ls.w>0.){vec2 d=fc-Ls.xy;float r=length(d)/Ls.z;if(r>1.02){o=vec4(0.,0.,0.,1.);return;}r=min(r,.999);fc=Ls.xy+d*mix(1.,1./sqrt(max(1.-r*r*.985,.01)),Ls.w);}
      vec2 p=(fc-.5*R)/R.y;vec3 c=vec3(0.);float Rd=M.z,G=M.w;vec2 e=(fc-M.xy)/Rd;float r2=dot(e,e),r=sqrt(r2),px=1.5/Rd,tm=qc/sqrt(1.-qc*qc);
      vec3 D=normalize(vec3(e*tm,-1.));
      if(r>1.-px&&Tl.w<.99){c=vec3(.0006,.0010,.0030);c+=stars(p)*st;
        // 은하수: 아주 옅은 띠
        float mw=dot(p,vec2(-.50,.866))-.30;c+=exp(-mw*mw*26.)*vec3(.0075,.0078,.0125)*(.25+1.5*pow(fbm(p*3.1+4.),2.2))*st;}
      if(Tl.w<.99){
      // 지구 가장자리를 스치는 공기. 스치는 점 둘레를 다섯 자리로 나눠 더한다. 가장자리 안쪽에서도 곧장 끊지 않고 잦아들게 해, 하늘과 땅이 한 겹의 빛으로 이어진다
      float sun_=dot(D,S),ws=.0030+px*1.3;vec3 rim=vec3(0.);
      if(r>.935&&r<1.35){float rb=max(r,1.),T=rb*rb*tm*tm,b=rb*sqrt((1.+tm*tm)/(1.+T)),r0=exp((1.-max(b,1.))/HR),L=sqrt(6.2832*max(b,1.)/HR)*r0;if(r0>.0004){vec3 D1=normalize(vec3(e/max(r,.001)*rb*tm,-1.));
          vec3 P=qc>.015?normalize(vec3(0.,0.,1.)-D1*D1.z):vec3(e/max(r,.001),0.),I=vec3(0.),ph=scat(dot(D1,S));float w_=sqrt(b*HR);
          for(int j=0;j<5;j++){float x=j==0?-2.857:j==1?-1.3556:j==2?0.:j==3?1.3556:2.857,w=j==0||j==4?.0113:j==2?.5333:.2221,cd=j==0?.005:j==1?.12:j==2?.5:j==3?.88:.995;vec3 q=P*max(b,1.)+D1*x*w_;float l=length(q);I+=w*sunAt(l,dot(q,S)/l)*exp(-(TR+TO+TM)*L*cd);}
          float d_=max(1.-r,0.),nl=dot(P,S),in_=mix(.30,.62,smoothstep(.10,-.10,nl));c*=mix(vec3(1.),exp(-(TR+TO+TM)*L),smoothstep(1.-ws,1.+ws,r));
          rim=I*L*ph*9.5*mix(.34,1.,smoothstep(-.90,-.35,S.z))*(r>1.?1.:in_*exp(-d_/.0085)+(1.-in_)*exp(-d_*d_/(ws*ws*.5)))+I*L*ph*vec3(1.1,.62,.40)*.30*mix(.34,1.,smoothstep(-.90,-.35,S.z))*exp(-d_/.030)*smoothstep(1.,.985,r);
          rim=rim/(1.+max(rim.r,max(rim.g,rim.b))*.16);}} // 너무 밝은 자리는 흰 띠로 뭉치지 않게 눅인다
      // 땅
      if(r<1.+ws){float T=min(r2,1.)*tm*tm,k_=sqrt(max(0.,1.-min(r2,1.)));vec3 n;n.xy=e/max(1.,r+.0001)*(1.-qc*k_)/((1.+T)*sqrt(1.-qc*qc));n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 Vw=normalize(vec3(-n.xy*qc,1.-n.z*qc)),g=E*n,Sg=E*S;vec2 u=geo(g);float nl=dot(n,S),mv=max(dot(n,Vw),0.);
          // 해가 땅에 닿을 때의 빛깔: 낮은 해일수록 공기를 많이 지나 붉다
          vec3 SL=pow(sunAt(1.,nl),vec3(1.25,1.55,1.75))*1.18;
          // 색과 높이: 멀리는 지구 전체 그림, 한반도 둘레는 더 촘촘한 그림
          vec2 a=vec2((mod(atan(g.x,g.z)*57.29578+360.,360.)-104.)/46.,(54.-asin(clamp(g.y,-1.,1.))*57.29578)/36.),ea=min(a,1.-a);float ia=smoothstep(.0,.10,min(ea.x,ea.y));a=clamp(a,.0,1.);
          vec3 day=mix(texture(uD,u).rgb,texture(uP,a).rgb,ia);if(nd>0.){vec2 z=vec2((u.x*225.-82.33)/21.34,(u.y*145.02-42.7)/10.6),e_=min(z,1.-z);float w_=smoothstep(0.,.06,min(e_.x,e_.y))*nd;if(w_>0.)day=mix(day,texture(uV,z).rgb,w_);}day=pow(day,vec3(2.2));
          float ld,hx,hy;{float mg=max(0.,log2(521./G)),ma=max(0.,log2(2870./G));vec2 s0=vec2(1./2048.,1./1320.)*exp2(mg),s1=vec2(1./2304.,1./1804.)*exp2(ma);
            #define HG(q_) textureLod(uR,vec2((q_).x,clamp((q_).y,.001,.999)*.5),mg).r
            #define HA(q_) textureLod(uQ,vec2((q_).x,clamp((q_).y,.001,.999)*.5),ma).r
            vec2 d0=vec2(0.),d1=vec2(0.);if(ia<.999)d0=vec2(HG(u+vec2(s0.x,0.))-HG(u-vec2(s0.x,0.)),HG(u-vec2(0.,s0.y))-HG(u+vec2(0.,s0.y)))/exp2(mg)*vec2(.0091,.0084);if(ia>.001)d1=vec2(HA(a+vec2(s1.x,0.))-HA(a-vec2(s1.x,0.)),HA(a-vec2(0.,s1.y))-HA(a+vec2(0.,s1.y)))/exp2(ma)*vec2(.0500,.0500);
            // 한 화소에 높이가 얼마나 바뀌는가 → 기울기(높이는 눈에 보이게 키운다)
            d0*=230.;d1*=62.;hx=mix(d0.x,d1.x,ia);hy=mix(d0.y,d1.y,ia);
            ld=mix(texture(uR,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).r,texture(uQ,vec2(a.x,.5+clamp(a.y,.002,.998)*.5)).r,ia);ld=smoothstep(.25,.75,ld);}
          vec3 Et=normalize(vec3(g.z,0.,-g.x)),Nt=cross(g,Et),gn=normalize(g-(Et*hx+Nt*hy)*ld*smoothstep(.10,.45,mv));float wt=1.-ld;
          float cd=cl(u),nc_=0.;if(nd>0.&&dy>0.){nc_=smoothstep(2.05,3.6,G/R.y)*dy*nd;vec2 z=mat2(.83,.56,-.56,.83)*vec2(u.x*225.-92.,-u.y*145.02*1.25+59.5)/13.+vec2(.52,.60);float a0=texture(uY,z*vec2(1.,1.42)).r,a1=texture(uY,z*vec2(2.7,3.8)+.3).r,k0=smoothstep(.02,.45,textureLod(uW,clamp(vec2((u.x*225.-50.)/90.,(u.y*145.02-25.)/60.),0.,1.),3.).r*lv+.22);cd=mix(cd,clamp(a0*1.02+(a1-.35)*.30*smoothstep(.05,.5,a0),0.,1.)*k0,nc_);}
          if(g.y>.90){vec2 q=g.xz*9.;float pm=smoothstep(.925,.972,g.y+.030*(fbm(q*.9+2.)-.5)*2.),old=smoothstep(.982,.992,g.y),a_=max(pm*wt,old);if(a_>.001){float f1=fbm(q*2.1+5.),cr=pow(1.-abs(2.*fbm(q*1.7+f1*.6+9.)-1.),16.)+.55*pow(1.-abs(2.*fbm(q*4.3+3.)-1.),18.);vec3 ic=mix(vec3(.30,.37,.45),vec3(.60,.66,.72),smoothstep(.25,.75,f1))*(1.-.62*clamp(cr,0.,1.));day=mix(day,ic,a_);wt*=1.-a_;}cd=max(cd*(1.-old),pm*smoothstep(.50,.80,fbm(q*.62+vec2(t*.002,4.)))*.55);}
          // 구름: 그림의 굵은 결에 잔결을 새기고, 해 쪽과 반대쪽의 두께 차이로 부피를 준다. 그림자는 해가 낮을수록 길다
          vec3 ts=Sg-g*nl;float tl=length(ts);ts/=max(tl,.05);float lz=smoothstep(700.,2600.,G);vec2 cu=u*vec2(225.,145.)+vec2(t*.03,0.);
          float rw_=cw_(u);lz=mix(lz,smoothstep(2600.,6400.,G),rw_);float dn=.5,dt=.5;if(lz>.01){dn=fbm(cu*.62+2.7*vec2(n2(cu*.31),n2(cu*.31+9.)));dt=fbm(cu*2.3+dn*2.);}
          float c0=cd,dl=mix(.0045,.0032,rw_),c1=cl(geo(normalize(g+ts*dl))),shl=min(.0034/max(nl,.055),.05),sh=cl(geo(normalize(g+ts*shl)));
          float ed=c0*(1.-c0)*4.;cd=clamp(c0+(dn-.5)*(.95*ed)*lz+(dt-.5)*.62*ed*lz,0.,1.);cd=mix(smoothstep(.10,.92,cd),smoothstep(.05,.98,cd),rw_);sh=smoothstep(.12,.85,sh);
          float bump_=(c0-c1)*mix(2.6,2.1,rw_)+(dt-.5)*.55*lz;
          // 낮: 땅
          float nb_=dot(gn,Sg),df=max(mix(nb_,nl,.25),0.);vec3 alb=mix(day*1.30,day*.42+vec3(.0008,.0030,.0085),wt);
          vec3 sky_=vec3(.20,.40,1.)*.16*smoothstep(-.12,.35,nl)+vec3(.42,.34,.58)*.020*smoothstep(-.20,-.02,nl)*smoothstep(.14,.0,nl);
          vec3 s=alb*(SL*df*4.3*(1.-sh*.62)+sky_*1.5);
          // 바다의 반짝임: 넓게 번지는 빛과 가운데의 강한 빛
          vec3 H=normalize(S+Vw);float nh=max(dot(n,H),0.),fr_=.02+.98*pow(1.-max(dot(H,Vw),0.),5.);s+=wt*SL*smoothstep(0.,.05,nl)*(pow(nh,420.)*5.+pow(nh,60.)*.85+pow(nh,12.)*.075)*(.35+6.*fr_)*(1.-sh*.8)*(.80+.40*n2(cu*5.));
          // 구름 겉면
          float cw=clamp(nl*mix(.92,.40+.52*c0,rw_)+.06+bump_*(.30+.70*smoothstep(.75,.05,nl))*smoothstep(-.05,.12,nl),0.,1.2);vec3 CL=pow(sunAt(1.0022,nl),vec3(1.2,1.5,1.7))*1.15;s=mix(s,vec3(.62,.64,.67)*(CL*cw*mix(3.9,3.2,rw_)+sky_*2.1),cd*mix(.96,.93,rw_));
          // 밤: 달빛에 드러난 땅과 구름, 도시의 빛
          float nt=1.-smoothstep(-.17,.02,nl),near=has*smoothstep(1500.,4200.,G);vec3 kn=vec3(0.);
          if(near>0.&&nt>0.){float a_=(g.x*-0.6016059-g.z*0.7987930)/max(.05,g.x*0.7987930+g.z*-0.6016059),b_=g.y*0.7928750-sqrt(max(0.,1.-g.y*g.y))*0.6093843;vec2 w=vec2(a_*(1.-a_*a_/3.),b_*(1.+b_*b_/6.))*57.29578*vec2(88.27,110.95);float in_;kn=town(w,G,in_);near*=in_;}
          float cn=cd*(1.-smoothstep(2600.,9000.,G)*(1.-dy));if(nt>.001){float mr=max(0.,log2(815./G)),li=textureLod(uM,vec2(u.x,u.y*.5),mr+smoothstep(900.,4000.,G)*1.2).r;li=li*li*.95;float ha=0.;
            vec2 qa=vec2((mod(atan(g.x,g.z)*57.29578+360.,360.)-92.)/64.,(52.-asin(clamp(g.y,-1.,1.))*57.29578)/48.),eb=min(qa,1.-qa);float ib=smoothstep(0.,.06,min(eb.x,eb.y));
            if(ib>0.){float ma=max(0.,log2(1880./G)),a0=textureLod(uA,qa,ma).r,a1=textureLod(uA,qa,ma+2.6).r,a2=textureLod(uA,qa,ma+4.4).r;ha=(a1*a1*.50+a2*a2*.42)*ib;li=mix(li,a0*a0*1.35,ib);}
            float tw_=1.+.05*sin(t*1.7+u.x*900.+u.y*500.),ml=max(dot(gn,normalize(E*vec3(.38,.52,.76))),0.),mc=clamp(ml+bump_*mix(.45,.16,rw_),0.,1.);
            vec3 nb=(vec3(.0009,.0024,.0070)*(.4+wt)+dot(day,vec3(.3,.5,.2))*vec3(.024,.036,.060))*(.30+1.0*ml);{float mh=max(dot(n,normalize(vec3(.38,.52,.76)+Vw)),0.);nb+=wt*vec3(.0065,.0105,.0190)*(pow(mh,260.)*1.6+pow(mh,34.)*.55)*(.75+.5*n2(cu*5.));}nb=mix(nb,vec3(.0190,.0275,.0480)*(.10+1.25*mc*mc)*(.45+.85*cn),clamp(cn*1.1,0.,.95)*mix(1.,.62,rw_));
            li*=mix(1.,.42,smoothstep(1.6,6.,G/R.y)*has);s+=nt*ex*((1.-near)*(1.-smoothstep(4.5,11.,G/R.y)*has)*(glow(li)*tw_*(1.-cn*.74)*2.3+vec3(1.,.56,.24)*ha*(.10+.40*cn))+nb*mix(1.,.45,smoothstep(5.,18.,G/R.y)*has));
            // 번개: 지금 위성에 두꺼운 구름이 넓게 찍힌 곳에서만 친다(77차). 구름의 결을 따라 속에서 밝아진다
            if(cd>.30&&G<9000.){vec2 lq=u*vec2(34.,25.),lc=floor(lq),lf=fract(lq)-.5,uc=(lc+.5)/vec2(34.,25.),jt_=vec2(h1(lc+3.),h1(lc+8.))-.5;float lt=t*.8+h1(lc)*31.,id=h1(lc+floor(lt)*.37);if(id>.90){float th=min(min(cl(uc+vec2(.006,0.)),cl(uc-vec2(.006,0.))),min(cl(uc+vec2(0.,.008)),cl(uc-vec2(0.,.008))));th=smoothstep(.62,.86,th);if(th>0.){float ft=fract(lt),fl=exp(-ft*11.)*step(.30,fract(ft*17.))+.7*exp(-abs(ft-.22)*40.);vec2 e_=lf-jt_*.4;s+=nt*fl*th*smoothstep(.30,.75,cd)*vec3(.55,.68,1.)*(exp(-dot(e_,e_)*22.)*1.15+exp(-dot(e_,e_)*150.)*1.6)*(.45+1.1*dt)*smoothstep(9000.,4000.,G);}}}}
          s+=near*nt*kn*ex;
          if(tp>.002){vec4 q=wx(u);float hm=mix(textureLod(uR,vec2(u.x,clamp(u.y,.001,.999)*.5),0.).r,textureLod(uQ,vec2(a.x,clamp(a.y,.001,.999)*.5),0.).r,ia),T_=q.r*95.-50.-hm*hm*6400.*.0062*ld;vec2 wv=(q.gb-.5)*80.;vec3 K=heat(T_);
            K*=.80+.34*clamp(dot(gn,normalize(E*vec3(-.45,.55,.70))),0.,1.);
            float cs=ld*(1.-ld)*4.;K*=1.-.42*cs; // 해안선
            // 바람: 칸마다 짧은 획 하나가 바람을 따라 흐른다
            float ws_=0.;vec2 gg=vec2(u.x*225.,-u.y*145.02);for(int i=0;i<2;i++){vec2 p_=gg*vec2(.80,1.)/1.9+float(i)*vec2(.5,.37),ce=floor(p_),f_=fract(p_)-.5;float h_=h1(ce+float(i)*11.);vec4 z=wx(vec2((ce.x+.5-float(i)*.5)*1.9/.80/225.,-(ce.y+.5-float(i)*.37)*1.9/145.02));vec2 v_=(z.gb-.5)*80.;float sp=length(v_);if(sp<.5)continue;v_/=sp;float ph_=fract(t*(.22+.018*sp)+h_),L_=.14+.016*min(sp,20.);vec2 c_=v_*(ph_-.5)*.62;vec2 e_=f_-c_;float al_=dot(e_,v_),pe=dot(e_,vec2(-v_.y,v_.x));ws_+=smoothstep(L_,0.,abs(al_))*exp(-pe*pe*G*G*.0011)*sin(ph_*3.1416)*smoothstep(-L_,L_,al_);}
            K+=ws_*.62*smoothstep(500.,1000.,G);K=clamp(K,0.,1.);s=mix(s,pow(K,vec3(2.05))*.92,tp*.94*smoothstep(0.,.16,cw_(u))*smoothstep(.02,.20,mv));}
          // 땅과 눈 사이의 공기: 멀수록 푸르게 잠기고, 해가 낮은 쪽은 붉게 물든다
          float f=ch(1.,mv);vec3 I=vec3(0.),ph=scat(sun_);for(int j=0;j<2;j++){float x=j==0?.586:3.414,w=j==0?.8536:.1464,l=1.+x*HR;vec3 q=normalize(n+Vw*x*HR/max(mv,.07));I+=w*sunAt(l,dot(q,S))*exp(-(TR+TO+TM)*f*exp(-x));}
          float fa=mix(1.,.0,smoothstep(3.,12.,G/R.y));s=s*exp(-(TR*.55+TO*.6+TM)*f*fa*(1.-.6*tp))+I*f*ph*mix(9.5,4.0,smoothstep(.10,.70,mv))*fa*(1.-.62*tp);
          c=mix(c,s,1.-smoothstep(1.-ws,1.+ws,r));}
      c+=rim;
        // 해: 원반 + 렌즈에 번지는 빛(점확산) + 조리개에서 갈라지는 가는 빛살 + 희미한 렌즈 반사. 지구가 원반을 반쯤 가린다
        if(Sn.z>.003){vec2 q=(fc-Sn.xy)/R.y;float ds=length(q),an=atan(q.y,q.x),a=smoothstep(1.-px*2.,1.+px*2.,r),sv=Sn.z;
          vec3 g_=vec3(1.,.97,.92)*(exp(-ds*ds*7400.)*7.*a+exp(-ds*ds*1500.)*1.1*(.25+.75*a))+vec3(1.,.86,.66)*(exp(-ds*24.)*.62*(.40+.60*a)+.0050/(ds*ds*9.+.024)*(.22+.78*a))+vec3(1.,.74,.54)*exp(-ds*6.)*.028*(.3+.7*a);
          float sp=0.;for(int i=0;i<4;i++){float b_=.38+float(i)*.7854,x_=abs(q.x*cos(b_)+q.y*sin(b_)),y_=abs(-q.x*sin(b_)+q.y*cos(b_)),L_=i==0?6.2:i==2?8.5:15.;sp+=exp(-y_*(560.+x_*2600.))*exp(-x_*L_)*(i==0?.95:i==2?.70:.42);}
          float fi=0.;for(int k_=0;k_<2;k_++){float n_=k_==0?53.:131.,f_=(an/6.28318+.5)*n_,id=floor(f_),h_=h1(vec2(id,float(k_)*7.+3.)),wv=.5-abs(fract(f_)-.5);fi+=pow(clamp(wv*2.,0.,1.),5.)*step(.52,h_)*h_*exp(-ds*mix(30.,11.,h1(vec2(id,9.))))*(k_==0?.50:.34);}
          vec3 sc=mix(vec3(1.,.96,.88),vec3(1.,.66,.36),smoothstep(.02,.30,ds));g_+=sc*(sp+fi*smoothstep(.004,.03,ds))*(.40+.60*a);
          // 무지개 테는 아주 옅게
          float hr=(ds-.205)/.020;g_+=(.5+.5*cos(6.28318*(vec3(0.,.33,.67)+hr*.33)))*exp(-hr*hr)*.007;
          vec2 ax=(.5*R-Sn.xy)/R.y;for(int i=0;i<4;i++){float f=float(i),k_=i==0?.52:i==1?.86:i==2?1.36:1.92,z_=i==0?.016:i==1?.034:i==2?.011:.060;float l=length(q-ax*k_)/z_;g_+=mix(vec3(.45,.75,1.),vec3(1.,.62,.38),fract(f*.37+.2))*(1.-smoothstep(.82,1.,l))*(.35+.65*smoothstep(.2,1.,l))*.0040;}
          c+=g_*sv;}}
      // 낮(클래식): 해가 든 서울로 내려가며 위성 사진의 구름 세 겹을 차례로 뚫는다(77차). 마지막에는 흰 구름이 화면을 덮는다
      if(dy>0.&&v>0.&&Rd>.5){vec2 w=(fc-M.xy)/R.y;float in_=smoothstep(1.0,.94,length(fc-M.xy)/Rd);if(nd>0.)for(int i=0;i<3;i++){float f=float(i),ph=clamp((v-(.16+.17*f))/.44,0.,1.);if(ph<=0.||ph>=1.)continue;float sc=.36*pow(1.08-ph,1.25);vec2 rt=vec2(cos(f*2.1),sin(f*2.1)),q=vec2(w.x*rt.x-w.y*rt.y,w.x*rt.y+w.y*rt.x)*sc*vec2(1.,1.42)+vec2(.22+.31*f,.36+.27*f);
          float lb=mix(3.4,1.2,ph),d0=textureLod(uY,q,lb).r,d1=fbm(w*sc*46.+f*7.),d=clamp(d0+(d1-.5)*.55*smoothstep(.02,.4,d0),0.,1.),e=textureLod(uY,q+vec2(.0060,-.0080),lb+1.).r,al_=smoothstep(.16,.86,d)*smoothstep(.06,.52,ph)*smoothstep(1.,.78,ph);vec3 cc=mix(vec3(.56,.66,.82),vec3(1.75,1.70,1.60),clamp(.62+(d-e)*1.3+(d1-.5)*.45,0.,1.));c=mix(c,1.-(1.-clamp(c,0.,1.))*(1.-clamp(cc,0.,1.)),al_*.94*in_);}
        {float vw=smoothstep(.70,.95,v),n_=fbm(w*2.6+3.1);vw=clamp(vw*2.2-(1.-n_)*1.35*(1.-vw)-.12*(1.-vw),0.,1.);vw=vw*(2.-vw);c=mix(c,vec3(1.99,1.94,1.80),vw);}al=1.;}
      if(dy<.5&&v>0.&&Tl.w>.003){float cp=cos(Tl.x),sp=sin(Tl.x);vec3 F=vec3(0.,sp,-cp),U_=vec3(0.,cp,sp),d=normalize(vec3(p.x*FV,0.,0.)+U_*p.y*FV+F);
        vec3 k_=vec3(0.);float dz=-d.z,hz=smoothstep(.16,.0,dz);
        if(dz>.004){float tt=Tl.y/dz;vec2 w=vec2(d.xy*tt)+vec2(0.,Tl.z);float in_;k_=town(w,R.y*6371./(tt*FV),in_);k_*=exp(-max(0.,tt-Tl.y*1.3)*.020);}
        vec3 lo_=mix(vec3(.010,.012,.020),vec3(.135,.090,.165),St.x),hi_=mix(vec3(.050,.052,.072),vec3(.60,.395,.42),St.x);
        for(int i=0;i<2;i++){float hc=i==0?4.6:6.1;float up_=Tl.y-hc;if(up_<=.03||dz<.004)continue;float tt=up_/dz;vec2 w=vec2(d.xy*tt)+vec2(0.,Tl.z),q=w/(i==2?30.:i==1?4.1:3.3)*vec2(1.,.86)+float(i)*7.7+vec2(t*.006,0.);float fr_=smoothstep(26.,120.,tt),b=fbm(q),hi=fbm(q*3.7+3.)*(1.-fr_)+.5*fr_,e_=fbm(q+vec2(.03,.13)),cv=i==2?.60:mix(.70,.26,St.y),dd=smoothstep(cv,cv+mix(.20,.30,St.y),b+.34*(hi-.5));dd=mix(dd,i==2?.0:mix(.12,1.,St.y),fr_)*(i==2?1.:smoothstep(80.,30.,Tl.y));
          float li_=clamp((b-e_)*2.6+.42+.75*(b-.5)+.55*(hi-.5),0.,1.);li_=mix(li_,.52,smoothstep(30.,130.,tt)*.85);vec3 cc=mix(lo_,hi_,li_)+k_*.30*(1.-li_);k_=mix(k_,cc,dd*(i==2?.50*smoothstep(60.,34.,Tl.y):.95)*smoothstep(.03,i==2?9.:.8,up_));}
        k_=mix(k_,mix(lo_,hi_,.52),hz*mix(.55,1.,St.y));if(dz<.004)k_=mix(lo_,hi_,.52);
        if(hs>.5){float cf=cos(Sn.x),sf=sin(Sn.x);vec3 Ff=vec3(0.,sf,-cf),Uf=vec3(0.,cf,sf);float fd=dot(d,Ff);if(fd>.12){vec2 q=vec2(d.x,dot(d,Uf))/fd/FV;float A_=R.x/R.y,ia=Hs.x;vec2 uv=A_>ia?vec2(q.x/A_,q.y*ia/A_):vec2(q.x/ia,q.y);uv=vec2(uv.x+.5,.5-uv.y);float b0=mix(-.16,-.54,Hs.y),m_=smoothstep(b0-.22,b0,q.y+.10*(fbm(q*3.1+3.)-.5)*(1.-Hs.y))*smoothstep(.12,.3,fd);if(m_>0.){vec3 h_=texture(uS,uv).rgb;k_=mix(k_,-log(1.-min(pow(h_,vec3(2.05)),vec3(.994)))/1.28,m_);}}}
        c=mix(c,k_,Tl.w);al=max(al,Tl.w);al=1.;}
      c=1.-exp(-c*1.28);c=pow(c,vec3(1./2.05));c+=(h1(fc)-.5)*.010;c=clamp(c,0.,1.);o=vec4(c,1.);}`;
  /* ---------- 은하 위를 나는 장면 ---------- 원반 좌표: x 긴 쪽(사진의 왼쪽이 +), y 보는 사람 쪽, z 위. 반지름 1 */
  const FL = HEAD + `uniform vec2 R,Of;uniform vec3 O,V;uniform mat3 B;uniform float f,t,ex,al,gn,hz,sk,pz;uniform vec2 sh;uniform vec4 Sn;uniform float cz;uniform sampler2D uG,uH;out vec4 o;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec2 uvg(vec2 p){return vec2(.5-p.x*.5,.5+p.y*.5);}
  vec3 raw(vec2 p,float l){vec2 u=uvg(p);vec3 c=textureLod(uG,u,l).rgb;if(cz>0.&&l<3.5){vec2 q=(u-vec2(.22143,.235))/vec2(.28411,.51931),e=min(q,1.-q);float w=smoothstep(.02,.12,min(e.x,e.y))*cz;if(w>0.)c=mix(c,textureLod(uH,q,max(l+1.14,0.)).rgb,w);}return c;}
  vec3 tx(vec2 p,float l){vec3 c=raw(p,l);return c*c*1.12+c*.02;}
  float lum(vec3 c){return dot(c,vec3(.35,.45,.2));}
  // 먼지는 별빛보다 앞에 떠 있다: 둘레보다 어두운 만큼을 높이로 본다
  float dst(vec2 p,float l){float a=lum(raw(p,max(l+1.2,2.6))),b=lum(textureLod(uG,uvg(p),7.).rgb);return clamp(1.-a/max(b,.03),0.,.75)*smoothstep(.03,.14,b);}
  vec3 sky(vec3 d){vec2 q=vec2(atan(d.x,-d.y),d.z)*1.;vec3 c=vec3(.0010,.0013,.0024);for(int i=0;i<3;i++){float z=i==0?15.:i==1?46.:120.;vec2 p=q*z+float(i)*9.7,g=floor(p),e=fract(p)-.5;float r=h1(g+float(i)*3.1);if(r<(i==0?.93:i==1?.86:.74))continue;e-=(vec2(h1(g+4.7),h1(g+9.2))-.5)*.7;float px=R.y*f*.5/z,h=h1(g+6.);c+=mix(vec3(.72,.83,1.),vec3(1.,.82,.62),h1(g+1.3))*(exp(-dot(e,e)*px*px*1.5)*(i==0?.10+1.6*pow(h,5.):.035+.75*pow(h,9.))+(i==0?exp(-dot(e,e)*px*px*.10)*.05*pow(h,6.):0.));}return c;}
  void main(){vec2 p=((gl_FragCoord.xy+Of)*2.-R)/R.y-sh;vec3 d=normalize(B*vec3(p,f)),c=vec3(0.);float pw=2./(R.y*f);
    float hit=d.z<-1e-4?-O.z/d.z:1e3;vec3 S=sky(d)*sk;float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec3 g=vec3(0.);float ga=0.;
    if(hit<90.){vec2 P=O.xy+d.xy*hit;float r=length(P);if(r<1.04){float se=max(-d.z,.02),l=clamp(log2(hit*pw/4.88e-4*pow(1./se,.45))-.35-1.5*(1.-gn)*step(4.,hit),cz>0.?-1.14:0.,7.);
        // 돋을새김: 먼지 띠가 떠서 뒤를 가린다
        float H=mix(.006,.024,smoothstep(.25,1.6,hit));vec2 Q=P;if(hit<2.4){vec2 st=-d.xy/d.z*H;Q=P-st*0.;float z=H;vec2 q=P+d.xy/d.z*H;const int N=9;vec2 dq=-d.xy/d.z*(H/float(N));float pd=0.,pzv=H;for(int i=0;i<N;i++){float k=dst(q,l)*H*1.25;if(k>z){float a=k-z,b=pzv-pd;q-=dq*a/max(a+b,1e-5);break;}pd=k;pzv=z;q+=dq;z-=H/float(N);}Q=mix(q,P,smoothstep(1.4,2.4,hit));}
        // 빠를수록 땅이 길게 번진다
        vec2 vm=(V.xy-d.xy/d.z*V.z);vec3 A=vec3(0.);for(int i=0;i<5;i++)A+=tx(Q+vm*((float(i)+jt)/5.-.5),l);g=A*.2;float L=lum(g),lb=lum(tx(Q,5.));
        // 멀리서는 안개처럼 뭉친 별빛이 가까이 가면 알알이 갈라진다
        float w=hit*pw,oc=-log2(w*2.6),fo=floor(oc),fr=oc-fo;vec3 G=vec3(0.);float sE=max(se,.10);for(int i=0;i<2;i++){float F=exp2(fo+float(i));vec2 q=vec2(Q.x,Q.y*mix(1.,sE,.55))*F,ce=floor(q),e=fract(q)-.5;float r0=h1(ce+fo*3.+float(i)*3.),h=h1(ce+7.7);e-=(vec2(h1(ce+3.1),h1(ce+5.9))-.5)*.6;float a=(i==0?1.-fr:fr);G+=mix(vec3(.62,.78,1.),vec3(1.,.80,.56),step(.38,h1(ce+1.9)))*step(.52,r0)*exp(-dot(e,e)*16.)*(.25+4.5*pow(h,7.))*a;}
        g*=1.+(G-.10)*gn*smoothstep(3.2,.5,hit)*smoothstep(.0,.05,lb)*1.5;g+=G*gn*lb*.22*smoothstep(2.4,.4,hit);
        ga=smoothstep(1.04,.80,r);}}
    // 원반의 두께: 별빛 안개가 앞에 겹겹이 쌓인다
    float lz=log2(max(length(O),.12)/.12)*.62;vec3 F_=vec3(0.);float pt=0.,Tt=1.;for(int i=0;i<8;i++){float s=.035*exp2(float(i)*(.55+.13*lz)+jt*.35)*exp2(lz);if(s>min(hit,8.))s=min(hit,8.);float ds=s-pt;if(ds<=0.)break;vec3 q=O+d*(pt+ds*.5);pt=s;float r=length(q.xy);if(r<1.1){float de=exp(-abs(q.z)/(.028+.05*exp(-r*r*22.)));vec3 fc=tx(q.xy,5.5);F_+=fc/(1.+lum(fc)*2.2)*de*ds;}}
    c=g*ga+F_*hz;
    // 한가운데의 둥근 별 무리
    vec3 k=vec3(1.,1.,1.45);vec3 oo=O*k,dd=d*k;float tb=max(-dot(oo,dd)/dot(dd,dd),0.),b2=dot(oo+dd*tb,oo+dd*tb);{float v=mix(1.,.45,smoothstep(hit*.9,hit*1.3,tb)),q=b2+.0075;c+=(vec3(1.,.80,.54)*.000052/(q*q)+vec3(1.,.93,.82)*.00022/(b2+.0004)*exp(-b2*60.))*v*mix(.42,1.,gn);}
    c+=S*(1.-ga*smoothstep(0.,.02,lum(g))*.96)*exp(-lum(F_)*3.);
    // 하늘 안쪽의 해
    if(Sn.w>0.){vec2 e=(gl_FragCoord.xy-Sn.xy)/R.y;float r=length(e);c+=(vec3(1.,.93,.80)*(.0000045/(r*r+.0000022))+vec3(1.,.82,.58)*.00055/(r+.012))*Sn.w*Sn.z;}
    c*=ex;c=1.-exp(-c*1.55);c=pow(c,vec3(1./2.05));c+=(jt-.5)*.010;c=clamp(c,0.,1.)*al;o=vec4(c,max(c.r,max(c.g,c.b)));if(pz>.5)o.a=al;}`;
  const SV = HEAD + `layout(location=0)in vec2 a;uniform vec2 R,sh;uniform vec3 O,V,T0;uniform mat3 B;uniform float f,al,P;out vec2 q;out vec3 c;out float k;
  float h(float n){return fract(sin(n*91.3458)*47453.5453);}
  void main(){float i=float(gl_InstanceID)+1.;float rr=exp(mix(-5.6,1.5,h(i))),ph=h(i+.37)*6.28318,z=h(i+.71)*2.-1.;z*=mix(1.,.30,smoothstep(.15,1.2,rr));vec3 W=T0+rr*vec3(sqrt(max(0.,1.-z*z))*vec2(cos(ph),sin(ph)),z);
    vec3 w=W-O,v=w*B,v0=(w-V)*B;float b0=h(i+.13),br=pow(b0,14.);gl_Position=vec4(9.);c=vec3(0.);q=vec2(0.);k=0.;float dl=length(O-T0);if(v.z<dl*.02||v0.z<dl*.02)return;
    vec2 e=v.xy/v.z*f+sh,e0=v0.xy/v0.z*f+sh,d=(e-e0)*R.y*.5;float L=min(length(d),R.y*.10),nr=clamp(dl*.42/v.z,.35,3.4),rd=P*(.80+2.4*br+.45*nr*b0*b0)*2.1;vec2 n=L>.01?normalize(d):vec2(1.,0.),m=vec2(-n.y,n.x);
    vec2 pos=e*R.y*.5-n*L*(.5-a.x*.5)+n*a.x*rd+m*a.y*rd;gl_Position=vec4(pos*2./R,0.,1.);q=a;
    float fd=smoothstep(dl*.02,dl*.12,v.z)*smoothstep(dl*9.,dl*2.,v.z)*smoothstep(dl*.16,dl*.60,rr);k=br*fd*al;c=mix(vec3(.62,.78,1.),vec3(1.,.78,.52),smoothstep(.35,.75,h(i+.55)))*(.07+.34*b0*b0+1.7*br)*fd*al*(rd*1.6/(rd*1.6+L*.6));}`, SF = HEAD + `in vec2 q;in vec3 c;in float k;out vec4 o;void main(){float d=dot(q,q);if(d>1.)discard;vec3 z=c*(exp(-d*16.)*1.5+exp(-d*4.)*.16*(1.-d))+vec3(exp(-d*30.)*.5*k);o=vec4(z,max(z.r,max(z.g,z.b)));}`;
  /* 떠나온 성운: 누르는 순간의 하늘 한 장(uF)이 다가와 가운데부터 갈라지며 뒤로 흘러간다 */
  const FR = HEAD + `uniform vec2 R,C,C0;uniform float zo,sp,t,al,op;uniform sampler2D uF;out vec4 o;
    ${NOISE}
    vec3 sky(vec2 d,float lod){return textureLod(uF,(C0+d*R.y)/R,lod).rgb;}
    void main(){vec2 fc=gl_FragCoord.xy,d=(fc-C)/R.y;float r=length(d),j_=h1(fc+fract(t))-.5,W=0.;vec3 c=vec3(0.);const float SP=2.3;float l=floor(zo),f=zo-l;
      for(int i=0;i<7;i++){float s=(float(i)+j_)/7.,k_=exp2(-s*sp*.55),w=1.-.35*s,a0=exp2(-f*SP),a1=exp2((1.-f)*SP);vec3 A=sky(d*a0*k_,sp*.6);float nx=smoothstep(.10,1.,f*1.25-r*.32);if(nx>0.&&zo>.02)A=mix(A,sky(d*a1*k_*(1.+.1*s)*.5+vec2(.21,-.13)*nx,sp*.7),nx);c+=A*w;W+=w;}
      c/=W;c=c*c*1.02;float m=op<=0.?1.:smoothstep(op-.55,op+.30,r+.10*(fbm(d*3.+7.)-.5));c*=m*m;c=1.-exp(-c*1.25);c=pow(c,vec3(1./2.));c+=(h1(fc+.7)-.5)*.010;o=vec4(clamp(c,0.,1.),1.)*al;}`;
  /* 속도: 지금 다가가는 빠르기만큼 화면이 소실점에서 바깥으로 번지고, 빨강과 파랑이 서로 다른 만큼 밀린다(77차) */
  const FB = HEAD + `uniform vec2 R,C;uniform float bl,ca,sw;uniform sampler2D uX;out vec4 o;
    float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec2 fc=gl_FragCoord.xy,d=(fc-C)/R.y;float r=length(d),j=h1(fc)-.5,w=smoothstep(.02,.62,r);vec4 A=vec4(0.);float W=0.;const int N=14;
      for(int i=0;i<N;i++){float u=(float(i)+.5+j)/float(N)-.5,g=1.-.55*abs(u)*2.,k=u*bl*w,a=u*sw*w;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 e=m*d,q=(C+e*R.y*exp(k))/R;vec4 c=texture(uX,q);float z=ca*w*r;
        c.r=texture(uX,(C+e*R.y*exp(k+z))/R).r;c.b=texture(uX,(C+e*R.y*exp(k-z))/R).b;A+=c*g;W+=g;}
      A/=W;A.a=max(A.a,max(A.r,max(A.g,A.b))*step(.001,A.a));o=A;}`;
  /* ---------- 방금 찍은 위성 구름 ---------- 적외선(찬 구름 꼭대기) + 낮이면 가시광. 땅 기온보다 차가운 만큼이 구름이다 */
  const FW = HEAD + `uniform vec2 R;uniform vec3 S;uniform float hv;uniform sampler2D uI,uJ,uT,uR;out vec4 o;
    vec4 wx(vec2 q){q*=vec2(18.,12.);vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return texture(uT,(i+f+.5)/vec2(19.,26.));}
    void main(){vec2 q=gl_FragCoord.xy/R;vec3 c=texture(uI,q).rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.01),gr=dot(c,vec3(.333))*255.,Tb=81.-.56*gr;float Tc=c.b>c.r*1.1&&c.b>=c.g*.75?mix(-50.,-33.,smoothstep(.0,.95,c.g)):c.g>c.r*1.15?-58.:-68.;Tb=mix(Tb,Tc,smoothstep(.12,.30,sa));
      float lo=radians(85.+q.x*90.),la=radians(60.-q.y*60.);vec2 u=vec2((85.+q.x*90.-35.)/225.,(85.-(60.-q.y*60.))/145.02);float ld=smoothstep(.3,.7,texture(uR,vec2(u.x,.5+u.y*.5)).r),Ts=wx(q).r*95.-50.;
      float a=pow(clamp((Ts-Tb-7.)/40.,0.,1.),.90);
      if(hv>0.){vec3 n=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));float cz=dot(n,S),v=texture(uJ,q).r/pow(max(cz,.16),.72);float av=clamp((v-(.085+.13*ld))/.74,0.,1.)*smoothstep(.08,.26,cz)*mix(1.,smoothstep(-8.,1.,Ts),ld)*hv;float dy=smoothstep(.08,.26,cz)*hv*mix(1.,smoothstep(-8.,1.,Ts),ld);a=mix(a,clamp(av*.92+a*.26,0.,1.),dy);}
      o=vec4(clamp(a,0.,1.),0.,0.,1.);}`;
  // 셰이더는 맡겨 두고, 다 됐다고 할 때까지 묻지 않는다. 바로 물으면 짜는 동안 화면이 멈춘다
  const PAR = gl.getExtension('KHR_parallel_shader_compile'), nap = ms => new Promise(r => setTimeout(r, ms));
  const build = async (vs, fs) => { const p = gl.createProgram(), xs = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([ty, s]) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.linkProgram(p); if (PAR) for (let n = 0; n < 900 && !gl.getProgramParameter(p, PAR.COMPLETION_STATUS_KHR) && !gl.isContextLost(); n++) await nap(16); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(xs.map(x => gl.getShaderInfoLog(x)).join() || gl.getProgramInfoLog(p) || 'link'); return p; };
  const names = p => new Proxy({}, { get: (c, n) => n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)) });
  const im = {}, sm0 = {}, T_ = {};
  // 은하 비행부터 준비한다(평소의 작은 은하도 이것으로 그린다). 지구는 뒤에서 만들고, 다 되면 ok가 켜진다
  const [pl, ps, pr, pb] = await Promise.all([build(VS, FL), build(SV, SF), build(VS, FR), build(VS, FB)]), UL = names(pl), US = names(ps), UR = names(pr), UX = names(pb); let fbT = null, fbF = null, fbw = 0, fbh = 0, ds0 = 0, vr = 0, idle0 = 0, lent = 0, zg = 0, zv = 0, eb = 0; let prog = 0, U = null, pw = 0, UW = null;
  // 큰 그림은 한 번에 올리지 않고 한 화면에 한 조각씩(약 2MB) 올린다. rush: 다른 화면에서 돌아와 가려진 채 기다릴 때는 한꺼번에
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), line = []; let busy = 0, was = 0;
  const next = t => { const n = was && t - was > 28 ? 3 : 1; was = t; for (let i = 0; i < n && busy; i++) step(); if (busy) requestAnimationFrame(next); else was = 0; }; // 화면이 느린 컴퓨터에서는 한 번에 세 조각까지
  const step = () => { if (lost || gl.isContextLost()) { line.length = busy = 0; return; }
    const j = line[0], T2 = gl.TEXTURE_2D, w = j.i.width, h = j.i.height, g = j.n === 'mix' || j.n === 'asia' || j.n === 'rel' || j.n === 'ar' || j.n === 'cld'; gl.activeTexture(gl.TEXTURE0 + j.u);
    if (!j.t) { j.t = gl.createTexture(); gl.bindTexture(T2, j.t); gl.texStorage2D(T2, 1 + Math.floor(Math.log2(Math.max(w, h))), g ? gl.R8 : gl.RGBA8, w, h); if (an) gl.texParameterf(T2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, j.wrap], [gl.TEXTURE_WRAP_T, j.wrap]]) gl.texParameteri(T2, k, v); }
    if (j.y < h) { const n = Math.min(h - j.y, rush ? h : Math.max(64, Math.floor(5.2e5 / w))); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, j.y); gl.texSubImage2D(T2, 0, 0, j.y, w, n, g ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, j.i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); j.y += n; }
    else { gl.generateMipmap(T2); im[j.n] = 1; T_[j.n] = j.t; j.i.close?.(); line.shift(); j.ok(); }
    busy = line.length; if (busy && rush) step(); };
  const up = (n, i, u, wrap = gl.CLAMP_TO_EDGE) => new Promise(ok => { line.push({ n, i, u, wrap, ok, y: 0 }); if (!busy) { busy = 1; rush ? step() : requestAnimationFrame(next); } });
  gl.useProgram(pl); gl.uniform1i(UL.uG, 0); gl.uniform1i(UL.uH, 5); gl.useProgram(pr); gl.uniform1i(UR.uF, 1); // 1번은 떠나올 때만 하늘 한 장으로 쓴다
  const eartH = build(VS, FS).then(p => { U = names(p); gl.useProgram(p); [['uN', 14], ['uW', 15], ['uT', 1], ['uD', 12], ['uM', 2], ['uK', 3], ['uL', 4], ['uA', 6], ['uS', 7], ['uB', 8], ['uC', 9], ['uR', 10], ['uP', 11], ['uQ', 13], ['uV', 5], ['uY', 0]].forEach(([n, u]) => gl.uniform1i(U[n], u)); prog = p; });
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  await up('gal', await pic('gal78'), 0);
  // 지구 그림은 은하가 뜬 뒤에 받는다. 누르기 전에 다 올라가 있도록
  const ready = Promise.all([['earth-day', 'day', 12], ['earth-mix', 'mix', 2], ['asia-night', 'asia', 6], ['earth-rel', 'rel', 10], ['asia-day', 'ad', 11], ['asia-rel', 'ar', 13], ['asia-cloud', 'cld', 14]].map(([f, n, u]) => pic(f).then(i => up(n, i, u))).concat(eartH));
  // 서울까지 내려가는 데 쓰는 그림은 은하가 다 뜨고 한가할 때 받아 둔다(누른 뒤에 받으면 다가가는 도중에 걸린다)
  let near = null, fogP = null; const skyA = 16 / 9, fog = () => (window.PFSky ? Promise.resolve() : new Promise((r, x) => { const s = document.createElement('script'); s.src = 'night-sky.js?v=0101b'; s.onload = r; s.onerror = x; document.head.append(s); })).then(() => { fogP = PFSky.mist(gl); }); const dayNear = () => im.dn || (im.dn = Promise.all([pic('kr-day').then(i => put('krd', i)), pic('cloud-real').then(i => put('cr', i, gl.MIRRORED_REPEAT, 1))]).then(() => { im.nd = 1; }).catch(() => {})), put = (n, i, wrap = gl.CLAMP_TO_EDGE, one = 0) => new Promise(ok => { const T2 = gl.TEXTURE_2D, w = i.width, h = i.height; let y = 0, t = 0; const go = () => { if (lost) return; gl.activeTexture(gl.TEXTURE0 + 5); const was_ = gl.getParameter(gl.TEXTURE_BINDING_2D); if (!t) { t = gl.createTexture(); gl.bindTexture(T2, t); gl.texStorage2D(T2, 1 + Math.floor(Math.log2(Math.max(w, h))), one ? gl.R8 : gl.RGBA8, w, h); if (an) gl.texParameterf(T2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(T2, k, v); } else gl.bindTexture(T2, t);
    if (y < h) { const m = Math.min(h - y, rush ? h : Math.max(48, Math.floor(5.2e5 / w))); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(T2, 0, 0, y, w, m, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); y += m; gl.bindTexture(T2, was_); rush ? go() : requestAnimationFrame(go); } else { gl.generateMipmap(T2); gl.bindTexture(T2, was_); T_[n] = t; i.close?.(); ok(); } }; go(); }), closer = () => near || (near = Promise.all([dayNear(), pic('sat-kr').then(i => up('kr', i, 3)), pic('sat-mid').then(i => up('mid', i, 8)), pic('sat-cap').then(i => up('se', i, 4)), pic('sat-seoul').then(i => up('ctr', i, 9)), fog()]).catch(() => {}));
  /* 누르는 순간의 하늘을 한 장 뜬다. 같은 그림판을 다시 쓰므로 크기가 바뀔 때만 새로 만든다 */
  let sk = null, skw = 0, skh = 0;
  const snap = src => { if (lost) return; const w = src.width, h = src.height; gl.activeTexture(gl.TEXTURE1); if (!sk || w !== skw || h !== skh) { if (sk) gl.deleteTexture(sk); sk = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sk); gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, skw = w, skh = h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.bindTexture(gl.TEXTURE_2D, sk);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); im.sky0 = 1; } catch (e) { console.warn(e); } gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };
  let warm = 0, dry = 0;
  const cl = x => Math.max(0, Math.min(1, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;
  const dot = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2], nz = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* 비행 길: [s, 보는 곳 x y z, 거리, 올려다본 각, 도는 각, 기울기, 세로 화각]. 긴 화각으로 멀리서 찍은 사진처럼 다가가다 나선팔 속 별 하나(HOME)로 파고든다 */
  const PATH = [
    [0.00,  .00,  .00, .000, 6.60, 50,   0, 16, 24],
    [0.22,  .00,  .00, .000, 3.90, 50,   1, 16, 24],
    [0.42,  .10,  .00, .000, 2.20, 46,   3, 13, 24],
    [0.58,  .27,  .03, .000, 1.12, 40,   6,  5, 24],
    [0.72,  .395, .08, .000,  .50, 34,  10, -8, 24],
    [0.86,  .462, .115, .000, .17, 30,  14, -20, 26],
    [1.00,  .475, .12, .000,  .030, 28,  16, -28, 30]];
  const SPIN = 30, CLOUD = 600; // 자전 30배속 · 위성 구름 600배속(1초에 10분)
  const HOME = [.475, .12, 0], FOV0 = 1 / Math.tan(12 * D);
  const camAt = (s, d0, tall, dr) => { const K = PATH, n = K.length; let i = 0; while (i < n - 2 && s > K[i + 1][0]) i++;
    const L = (r, m) => r.map((v, j) => j === 4 ? Math.log(m === 0 ? d0 : v * (tall ? m < 3 ? 1.55 : m < 4 ? 1.25 : 1 : 1)) : j === 7 && tall ? v + (m < 3 ? 24 : m < 4 ? 14 : 0) : tall && (j === 1 || j === 2) ? mix(v, HOME[j - 1], [0, 0, .45, .78, .88, 1, 1][m]) : v), ia = Math.max(0, i - 1), id = Math.min(n - 1, i + 2), a = L(K[ia], ia), b = L(K[i], i), c = L(K[i + 1], i + 1), d = L(K[id], id), h = c[0] - b[0], u = cl((s - b[0]) / h), u2 = u * u, u3 = u2 * u;
    const p = b.map((_, j) => { if (!j) return s; const m0 = (c[j] - a[j]) / Math.max(1e-6, c[0] - a[0]) * h, m1 = (d[j] - b[j]) / Math.max(1e-6, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * b[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[j] + (u3 - u2) * m1; });
    const e = p[5] * D, z = (p[6] + dr) * D, dist = Math.exp(p[4]), w = [Math.sin(z) * Math.cos(e), Math.cos(z) * Math.cos(e), Math.sin(e)], O = [0, 1, 2].map(i => p[1 + i] + w[i] * dist), F = w.map(v => -v), r0 = nz(cross(F, [0, 0, 1])), u0 = cross(r0, F), g = p[7] * D, co = Math.cos(g), si = Math.sin(g), r = r0.map((x, i) => x * co + u0[i] * si), up_ = u0.map((x, i) => x * co - r0[i] * si);
    return { O, B: [...r, ...up_, ...F], f: 1 / Math.tan(p[8] * D / 2), d: dist }; };
  const geoV = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  /* 카메라: 서울을 화면의 정한 자리에, 북쪽을 정한 방향으로 못 박아 둔다. e = 지구 원반 위의 자리(가장자리가 1), qc = 1/거리 */
  const SEOUL = geoV(126.985 * D, 37.545 * D), NO = nz([-SEOUL[1] * SEOUL[0], 1 - SEOUL[1] * SEOUL[1], -SEOUL[1] * SEOUL[2]]), EA = cross(NO, SEOUL);
  const onBall = (e, q) => { const r2 = e[0] * e[0] + e[1] * e[1], T = r2 * q * q / (1 - q * q), f = (1 - q * Math.sqrt(Math.max(0, 1 - r2))) / ((1 + T) * Math.sqrt(1 - q * q)), x = e[0] * f, y = e[1] * f; return [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))]; };
  let turn = 0, cloudT = 0, T0 = 0, hold = 0, lastT = 0, live = 0, liveOn = 0, heat = 0, heatOn = 0, lx = '', big = null, bw = 0, W = 0, H = 0, px = 0, py = 0, dpr = 1, seoul = [0, 0, 0], q = 1, seen = 0, slow = 0, sunP = null;
  /* 느린 기기에서는 스스로 해상도를 낮춘다. 어쩌다 한 번 멈칫한 것으로는 낮추지 않고, 2초 넘게 매끄러우면 되돌린다(되돌렸다가 다시 느려지면 그 아래에 머문다)
     12/31: 짧은 멈춤 두 번 뒤에 지구가 62%로 낮아진 채 남아 흐려지던 것을 고침 */
  let good = 0, cap = 1, rise = 0; const pace = k => { const n = performance.now(), d = n - seen, lo = k < 1 ? .3 : d > 260 ? .42 : .62; seen = n; if (k === 1 && q < lo) { q = lo; slow = -20; big = null; return; } // 도착한 뒤에는 선명함이 먼저다
    if (d > 1600 || document.hidden) { good = 0; return; } good = d < 24 ? good + 1 : 0; slow = d > 37 ? slow + (d > 110 ? 2 : 1) : Math.max(0, slow - (d < 24 ? .5 : .2));
    if (slow > 7 && q > (d > 110 ? lo : Math.max(lo, .55))) { q = Math.max(lo, q * (d > 110 ? .6 : .78)); if (n - rise < 6000) cap = q; slow = good = 0; big = null; }
    else if (k === 1 && good > 130 && q < cap) { q = Math.min(cap, q * 1.4); rise = n; slow = good = 0; big = null; } };
  /* at: 은하가 놓일 자리 [x, y](화면 비율) · k: 다가간 정도(0..1) · size: 멀리 있을 때의 크기 배수 · hour: 서울의 시각(12~24) · v: 서울로 내려간 정도 · day: 클래식으로 내려가는가 · back: 은하로 돌아가는 중 */
  function draw(now, k, at, mx = 0, my = 0, size = 1, hour = 21.5, v = 0, day = 0, back = 0) {
    if (lost) return; const full = k > 0, w = innerWidth, h = innerHeight, tall = w / h < .88, low = h <= 480 || h <= 600 && w > 760, bx = Math.round(Math.min(w * .9, Math.max(150, h * .27) * size)), by = Math.round(bx * 1.0), tt = (still ? 0 : now) % 3600;
    if (full && !dry && k > .001) pace(k); if (k > .30 && !dry) closer();
    if (!dry && (full !== big || w !== W || h !== H || !full && bw !== bx)) { big = full; W = w; H = h; bw = bx; dpr = full ? Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3.7e6 / (w * h))) * q : Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)); canvas.width = Math.round((full ? w : bx) * dpr); canvas.height = Math.round((full ? h : by) * dpr); Object.assign(canvas.style, full ? { left: 0, top: 0, width: w + 'px', height: h + 'px' } : { left: 0, top: 0, width: bx + 'px', height: by + 'px' }); }
    const P = dry ? 160 / w : dpr, gR = bx * .5, asp = w / h, d0 = FOV0 * h / 2 / (gR * .90), dt = Math.min(.1, Math.max(0, now - lastT)); lastT = now; gl.viewport(0, 0, dry ? 160 : canvas.width, dry ? Math.round(160 * h / w) : canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    const earthOn = prog && im.day && im.mix && im.asia && im.rel && im.ad && im.ar && im.cld;
    /* 빠르게 움직이는 동안에는 다른 판에 먼저 그리고(begin), 빠르기만큼 번지게 해서 화면에 옮긴다(finish) */
    const back5 = () => { gl.activeTexture(gl.TEXTURE0 + 5); gl.bindTexture(gl.TEXTURE_2D, (lent ? T_.krd : T_.gal2) || null); };
    const begin = () => { const cw = canvas.width, ch = canvas.height; gl.activeTexture(gl.TEXTURE0 + 5);
      if (!fbT || fbw !== cw || fbh !== ch) { if (fbT) { gl.deleteTexture(fbT); gl.deleteFramebuffer(fbF); } fbT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, fbT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, fbw = cw, fbh = ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); fbF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbT, 0); }
      back5(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbF); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
    const finish = (bl, x, y, ca, sw, solid) => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0 + 5); gl.bindTexture(gl.TEXTURE_2D, fbT); gl.useProgram(pb); gl.uniform1i(UX.uX, 5); gl.uniform2f(UX.R, canvas.width, canvas.height); gl.uniform2f(UX.C, x, y); gl.uniform1f(UX.bl, bl); gl.uniform1f(UX.ca, ca); gl.uniform1f(UX.sw, sw); if (solid) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); back5(); };
    if (lent && !(k >= 1)) { lent = 0; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T_.gal); back5(); }
    /* 은하 한 장: s 비행 길의 자리, st 별들, o: 옵션 */
    const galaxy = (s, o) => { const a = camAt(s, d0, tall, o.dr || 0), e = camAt(Math.max(0, s - o.v), d0, tall, o.dr || 0), V_ = a.O.map((x, j) => e.O[j] - x), all = (u) => { gl.uniform2f(u.R, w * P, h * P); gl.uniform3f(u.O, ...a.O); gl.uniform3f(u.V, ...V_); gl.uniformMatrix3fv(u.B, false, a.B); gl.uniform1f(u.f, a.f); gl.uniform2f(u.sh, ...o.sh); };
      gl.useProgram(pl); all(UL); gl.uniform2f(UL.Of, ...(o.of || [0, 0])); gl.uniform1f(UL.t, tt); gl.uniform1f(UL.ex, o.ex); gl.uniform1f(UL.al, o.al ?? 1); gl.uniform1f(UL.gn, o.gn); gl.uniform1f(UL.hz, o.hz); gl.uniform1f(UL.sk, o.sk); gl.uniform1f(UL.pz, o.pz); gl.uniform1f(UL.cz, 0);
      const v = HOME.map((x, j) => x - a.O[j]), z = [0, 1, 2].map(j => v[0] * a.B[j * 3] + v[1] * a.B[j * 3 + 1] + v[2] * a.B[j * 3 + 2]), sx = ((z[0] / z[2] * a.f + o.sh[0]) * h + w) / 2 * P, sy = ((z[1] / z[2] * a.f + o.sh[1]) * h + h) / 2 * P; gl.uniform4f(UL.Sn, sx, sy, o.sun || 0, o.sun ? 1 : 0);
      const bl = dry ? 0 : o.bl || 0; if (bl > .0015) begin(bl);
      if (o.pz > .5) gl.disable(gl.BLEND); else { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (o.st > .003) { gl.useProgram(ps); all(US); gl.uniform3f(US.T0, ...HOME); gl.uniform1f(US.al, o.st); gl.uniform1f(US.P, P * Math.max(.75, h / 900)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, small ? 2600 : 6500); } gl.disable(gl.BLEND);
      if (bl > .0015) finish(bl, sx, sy, o.ca || 0, o.sw || 0, o.pz > .5); };
    const at0 = [(at[0] * 2 - 1) * asp, 1 - at[1] * 2];
    if (!full) { hold = 0; const L_ = `translate3d(${(at[0] * w - bx / 2).toFixed(2)}px,${(at[1] * h - by / 2).toFixed(2)}px,0)`; if (L_ !== lx) { lx = L_; canvas.style.transform = L_; }
      if (!warm && earthOn && im.ctr) { warm = 1; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 4, 4); gl.useProgram(prog); gl.uniform2f(U.R, w * P, h * P); gl.uniform4f(U.M, 0, 0, 900, 900); gl.uniform1f(U.qc, .5); gl.uniform3f(U.S, 0, 0, 1); gl.uniformMatrix3fv(U.E, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.uniform1f(U.st, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(pr); gl.uniform2f(UR.R, w * P, h * P); gl.uniform1f(UR.al, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(ps); gl.uniform1f(US.al, 0); gl.enable(gl.BLEND); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); }
      galaxy(0, { v: 0, sh: at0, of: [(at[0] * w - bx / 2) * P, (h - (at[1] * h + by / 2)) * P], ex: 2.1, gn: 0, hz: .16, sk: 0, pz: 0, st: 0, dr: idle0 = still ? 0 : idle0 + dt * .9 }); ds0 = 0; vr = 0; return; }
    if (lx && !dry) { lx = ''; canvas.style.transform = ''; }
    px += (mx - px) * .05; py += (my - py) * .05;
    /* 시간표(k): 0~.20 성운을 빠져나온다 → .10~.60 은하 위를 난다(지구가 덜 됐으면 .60에서 계속 난다) → .60~.80 별 하나로 파고든다 → .70~1 그 별이 태양이 되고 지구가 떠오른다 */
    const e_ = sm(.67, 1, k), ea = sm(.655, .765, k), fv = day ? sm(0, .9, v) : sm(0, .26, v), u = day ? v : v / .56; let SP = [w * (tall ? .5 : .497), h * (tall ? .10 : .185)];
    if (live !== liveOn) live = still ? liveOn : live + Math.sign(liveOn - live) * Math.min(Math.abs(liveOn - live), dt / 2.4); if (heat !== heatOn) heat = still ? heatOn : heat + Math.sign(heatOn - heat) * Math.min(Math.abs(heatOn - heat), dt / .55);
    const drawEarth = () => {
      const rF = tall ? Math.min(w * 1.03, h * .50) : low ? h * 1.02 : h * 1.10, q0 = 1 / 1.9, qs = q0 * (1 - fv), eS = tall ? [-.06, .50] : [-.27, .60], P0 = tall ? [w * .56, h * .352] : [w * (low ? .74 : .715), h * .515];
      const fall = day ? .68 * Math.pow(v, 1.9) : cl((u - .04) / .96), tm = q => Math.sqrt(1 - q * q), gk = q => tm(q) / (1 - q); // 가장자리 반지름 → 땅의 축척(가운데에서)
      const G0 = rF * gk(q0), Rk = rF * mix(1.10, 1, e_), G = v > 0 ? G0 * Math.exp(Math.log(531 * h / G0) * (fall * fall * (2.25 - 1.25 * fall))) : Rk * gk(qs), Rd = v > 0 ? G / gk(qs) : Rk;
      const es = [eS[0] * (1 - fv), eS[1] * (1 - fv)], n0 = onBall(es, qs), no = mix(62 + 5 * Math.sin(now * .031) * (still ? 0 : 1) * .4, 90, fv) * D, u0 = [Math.cos(no), Math.sin(no), 0], un = nz([0, 1, 2].map(i => u0[i] - n0[i] * dot(u0, n0))), rn = cross(un, n0);
      // 떠오르는 동안 지구가 조금 돌아 서울이 제자리로 온다. 멈춘 뒤에는 카메라가 아주 천천히 흔들린다
      if (!still && k >= 1 && !v && !dry) { turn += dt * 15.041 / 3600 * SPIN; cloudT += dt * CLOUD / 3600; } const lean = 9 * Math.tanh(turn / 9) * (1 - fv), sw = ((1 - e_) * -20 - lean + px * 1.1 * (1 - fv)) * D, sl = (py * .9 * (1 - fv) + (1 - e_) * 6) * D, rot = g => { const c = Math.cos(sw), s = Math.sin(sw), x = [g[0] * c + g[2] * s, g[1], -g[0] * s + g[2] * c]; return x; };
      const col = [0, 1, 2].map(i => [0, 1, 2].map(j => SEOUL[j] * n0[i] + NO[j] * un[i] + EA[j] * rn[i]).slice()).map(rot), ax = col[0], ay = col[1], Z = col[2]; // 화면(x · y · z) → 지구(x: 경도 90, y: 북극, z: 경도 0)
      const ps = [mix(P0[0] + (1 - e_) * w * (tall ? .10 : .16) - px * 9 * e_, w * .5, fv), mix(P0[1] + (1 - e_) * h * (tall ? .62 : .95) - py * 7 * e_ + sl * 40, h * .5, fv)], ex_ = ps[0] - es[0] * Rd, ey_ = ps[1] + es[1] * Rd;
      // 해: 서울의 시각에서 나온다(봄날의 해길. 세로 화면은 해가 화면 안에 걸리도록 조금 북쪽 길). 화면에서의 자리도 같은 방향에서 나온다
      const eg = edge(), hr = mix(hour + lean / 15, day ? 12.6 : Math.max(eg, hour), sm(0, day ? .5 : .24, v)), Sg = geoV((21 - hr) * 15 * D, (tall ? 6 : 0) * D); let S = [dot(ax, Sg), dot(ay, Sg), dot(Z, Sg)]; const tq = Math.max(qs, .02) / tm(Math.max(qs, .02));
      if (e_ < 1 && !v && hour > 19) { const g = restSun(hour); if (g) { SP = g; const X = (g[0] - ex_) / Rd * tq, Y = (ey_ - g[1]) / Rd * tq; S = nz([X, Y, -1]); } } // 떠오르는 동안에도 해는 화면의 그 자리에 있고, 지구가 그 아래로 올라온다
      if (!day && hour > 19 && S[2] < -.02) { const f = 1 / -S[2] / tq, x = S[0] * f, y = S[1] * f, l = Math.hypot(x, y); if (l < 1.0035) S = nz([x * 1.0035 / l * tq, y * 1.0035 / l * tq, -1]); } // 밤이 깊어도 해는 지구 끝에 걸려 있다
      let sx = 0, sy = 0, sv = 0; if (S[2] < -.02) { const f = 1 / -S[2] / tq; sx = S[0] * f; sy = S[1] * f; const l = Math.hypot(sx, sy); sv = sm(.985, 1.012, l) * (1 - sm(3.2, 5.2, l)) * (1 - fv); } sunP = sv > .01 ? [ex_ + sx * Rd, ey_ - sy * Rd] : null;
      const el = Math.asin(cl((dot(SEOUL, Sg) + 1) / 2) * 2 - 1) / D, dark = sm(6, -16, el); // 서울에서 본 해의 높이
      const PF = 1.80, q1 = cl((v - .47) / .49), pe = day || fogP ? 0 : q1 * q1 * q1 * (q1 * (6 * q1 - 15) + 10), VH = h / Math.max(G, 1e-6) * 6371, Tz = day || v <= 0 ? 0 : sm(110, 52, VH), hk = VH / 1.111;
      { const zr = v > 0 && !dry && zg && dt > .001 ? Math.min(6, Math.abs(Math.log(G / zg)) / dt) : 0; zg = v > 0 ? G : 0; zv += (zr - zv) * (1 - Math.exp(-dt * 9)); const bl = still || !v || dry ? 0 : Math.min(.030, zv * .010) * (day ? 1 - sm(.80, .97, v) : 1 - sm(.36, .50, v)); if (bl > .002) begin(bl); eb = bl; }
      if (im.nd) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T_.cr); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, T_.krd); lent = 1; }
      gl.useProgram(prog); gl.uniform1f(U.nd, im.nd ? 1 : 0); gl.uniform2f(U.R, w * P, h * P); gl.uniform4f(U.M, ex_ * P, (h - ey_) * P, earthOn ? Rd * P : .01, earthOn ? G * P : 1); gl.uniform1f(U.qc, qs); gl.uniform3f(U.S, ...S); gl.uniformMatrix3fv(U.E, false, [...ax, ...ay, ...Z]);
      if (Tz > .003) gl.uniform3f(U.Sn, PF, 0, 0); else gl.uniform3f(U.Sn, (ex_ + sx * Rd) * P, (h - ey_ + sy * Rd) * P, sv); gl.uniform4f(U.Tl, pe * PF, hk, 26 * Math.pow(sm(.42, 1, v), 1.4), Tz); gl.uniform2f(U.Hs, skyA, sm(.62, 1, pe)); gl.uniform2f(U.St, sm(.57, .78, v), sm(.45, .67, v));
      gl.uniform4f(U.Ls, 0, 0, 1, 0); gl.uniform1f(U.lv, im.live ? live : 0); gl.uniform2f(U.cf, cloudT / 1.6 + .5, im.live && im.mot && !still ? 1.6 : 0); gl.uniform1f(U.tp, im.wx ? heat * (1 - sm(0, .12, v)) : 0); gl.activeTexture(gl.TEXTURE1); if (im.wx) gl.bindTexture(gl.TEXTURE_2D, im.wx); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, ea); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.uniform1f(U.dy, day); gl.uniform1f(U.hs, im.sky ? 1 : 0); gl.uniform1f(U.v, v); gl.uniform1f(U.has, im.kr && im.mid && im.se && im.ctr ? 1 : 0); gl.uniform1f(U.t, tt); gl.uniform1f(U.ex, mix(.55, 1.12, dark)); gl.uniform1f(U.st, mix(.16, 1.05, dark) + .75 * sm(-34, -41, el)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (eb > .002) finish(eb, w * .5 * P, h * .5 * P, eb * .18, 0, 1);
      const gS = geoV(126.98 * D, 37.57 * D), vS = [dot(ax, gS), dot(ay, gS), dot(Z, gS)], pf_ = qs > .001 ? tm(qs) / (1 - vS[2] * qs) : 1; seoul = [ex_ + vS[0] * pf_ * Rd, ey_ - vS[1] * pf_ * Rd, vS[2]];
    }
    if (k === 1 && sk && !dry) { gl.deleteTexture(sk); sk = null; } // 도착하면 떠 둔 하늘은 버린다(돌아갈 때 새로 뜬다)
    if (ea < 1 || !earthOn) { // 은하 비행
      if (k > .59 && !earthOn) hold += dt; const x = cl(k / .80), s = Math.min(1, (x < .10 ? x * x * 5 : x - .05) / .95), rs = !v && hour > 19 && restSun(hour); if (rs) SP = rs;
      const shE = [(SP[0] / w * 2 - 1) * asp, 1 - SP[1] / h * 2], a0 = 1 - sm(0, .26, s), a1 = sm(.46, .79, s), sh = [at0[0] * a0 + shE[0] * a1, at0[1] * a0 + shE[1] * a1], fz = Math.pow(1 - sm(.72, .93, s), 1.7), nb = 1 - sm(.12, .215, k), sp = sm(.02, .16, k);
      if (nb > 0) { gl.disable(gl.BLEND); gl.useProgram(pr); gl.uniform2f(UR.R, w * P, h * P); gl.uniform2f(UR.C, (sh[0] * h + w) / 2 * P, (sh[1] * h + h) / 2 * P); gl.uniform2f(UR.C0, at[0] * w * P, (h - at[1] * h) * P); gl.uniform1f(UR.zo, 1.9 * Math.pow(cl(k / .21), 1.55)); gl.uniform1f(UR.sp, sp * .30); gl.uniform1f(UR.t, tt); gl.uniform1f(UR.op, 2.1 * sm(.02, .20, k) * (k > .02 ? 1 : 0)); gl.uniform1f(UR.al, back ? sm(0, .05, k) : 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      // 다가가는 빠르기(초당 몇 배)를 실제 시간으로 잰다. 한 장의 노출은 0.09초
      const ld = Math.log(camAt(s, d0, tall, 0).d), sp_ = ds0 && dt > .001 ? Math.min(3.2, Math.abs(ds0 - ld) / dt) : 0; ds0 = ld; vr += (sp_ - vr) * (1 - Math.exp(-dt * 9)); const bl = still ? 0 : Math.min(.030, vr * .016 * sm(.03, .14, s) * (1 - sm(.93, 1, s)));
      galaxy(s, { v: .0006, sh, ex: mix(2.1, 1.25, Math.pow(sm(0, .22, s), .6)) * fz + .0001, gn: sm(.10, .40, s), hz: mix(.16, .42, sm(0, .3, s)), sk: sm(.05, .20, k) / Math.max(fz, .02) * (fz > .02 ? 1 : 1), pz: nb > 0 ? 0 : 1, st: sm(.14, .36, s), sun: Math.pow(cl((s - .42) / .50), 3) * 11 / Math.max(fz, .012), dr: idle0 + hold * 1.6 + (still ? 0 : px * 1.2 + 64 * (1 - Math.pow(1 - s, 1.7))), bl, ca: bl * .16, sw: bl * .34 });
    }
    const fa = fogP && !day && v > 0 && !dry ? sm(.415, .575, v) : 0; if (fa >= 1) { fogP.draw(canvas.width, canvas.height, 1); return; }
    if (ea > 0 && earthOn) drawEarth();
    if (fa > 0) fogP.draw(canvas.width, canvas.height, fa);
  }
  /* 가만히 있을 때의 해 자리(화면). hour마다 한 번만 센다 */
  let rk = '', rv = null; const pose = hour => { const w = innerWidth, h = innerHeight, tall = w / h < .88, low = h <= 480 || h <= 600 && w > 760, rF = tall ? Math.min(w * 1.03, h * .50) : low ? h * 1.02 : h * 1.10, q0 = 1 / 1.9, eS = tall ? [-.06, .50] : [-.27, .60], P0 = tall ? [w * .56, h * .352] : [w * (low ? .74 : .715), h * .515], n0 = onBall(eS, q0), no = 62 * D, u0 = [Math.cos(no), Math.sin(no), 0], un = nz([0, 1, 2].map(i => u0[i] - n0[i] * dot(u0, n0))), rn = cross(un, n0), [ax, ay, Z] = [0, 1, 2].map(i => [0, 1, 2].map(j => SEOUL[j] * n0[i] + NO[j] * un[i] + EA[j] * rn[i])), Sg = geoV((21 - hour) * 15 * D, (tall ? 6 : 0) * D), S = [dot(ax, Sg), dot(ay, Sg), dot(Z, Sg)]; if (S[2] > -.02) return null; const f = 1 / -S[2] / (q0 / Math.sqrt(1 - q0 * q0)), x = S[0] * f, y = S[1] * f; return [P0[0] - eS[0] * rF + x * rF, P0[1] + eS[1] * rF - y * rF, Math.hypot(x, y)]; };
  const restSun = hour => { const k = hour.toFixed(2) + innerWidth + 'x' + innerHeight; if (k !== rk) { rk = k; rv = pose(hour); } return rv; };
  /* 해가 지구 끝에 반쯤 걸리는 시각(서울). 화면 비율마다 다르다 */
  let ek = '', ev = 21.4; const edge = () => { const k = innerWidth + 'x' + innerHeight; if (k !== ek) { ek = k; let a = 18, b = 24; for (let h = 18; h < 24; h += .1) { const g = pose(h); if (g && g[2] > 1) a = h; } b = a + .1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2, g = pose(m); g && g[2] > 1.0012 ? a = m : b = m; } ev = a; } return ev; };
  /* 방금 받은 위성 구름(적외선 · 가시광)과 5도 간격 기온 · 바람을 받아 구름 그림 한 장으로 바꾼다 */
  const tex = (u, src, w, h, fmt, wrap) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); if (src instanceof Uint8Array || !src) gl.texImage2D(gl.TEXTURE_2D, 0, fmt === gl.RED ? gl.R8 : gl.RGBA8, w, h, 0, fmt, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  let mot = null; const weather = async ({ ir, vis, grid, sun, flow }) => { if (flow) { mot = flow; im.mot = 1; } if (!grid) { grid = im.g0; if (!grid) return; } im.g0 = grid; await ready; if (lost) return; if (!pw) { const p = await build(VS, FW); UW = names(p); gl.useProgram(p); gl.uniform1i(UW.uI, 5); gl.uniform1i(UW.uJ, 9); gl.uniform1i(UW.uT, 1); gl.uniform1i(UW.uR, 10); pw = p; }
    const old = im.wx; { const g2 = new Uint8Array(19 * 26 * 4).fill(128); g2.set(grid); if (mot) g2.set(mot, 19 * 13 * 4); im.wx = tex(1, g2, 19, 26, gl.RGBA); } if (old) gl.deleteTexture(old); if (!ir) return;
    const keep = [5, 9].map(u => { gl.activeTexture(gl.TEXTURE0 + u); return gl.getParameter(gl.TEXTURE_BINDING_2D); }), a = tex(5, ir), b_ = vis ? tex(9, vis) : null, W_ = small ? 1024 : 2048, H_ = Math.round(W_ * 2 / 3), o = tex(15, null, W_, H_, gl.RED), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o, 0);
    const good = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (good) { gl.disable(gl.BLEND); gl.viewport(0, 0, W_, H_); gl.useProgram(pw); gl.uniform2f(UW.R, W_, H_); gl.uniform3f(UW.S, ...sun); gl.uniform1f(UW.hv, vis ? 1 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(a); if (b_) gl.deleteTexture(b_); [5, 9].forEach((u, i) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, keep[i]); }); if (!good) { gl.deleteTexture(o); return; }
    gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, o); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); if (im.live) gl.deleteTexture(im.live); im.live = o; liveOn = 1; };
  
  const drill = async stop => { await closer(); const f = gl.createFramebuffer(), r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 160, 400);
    for (const [k, v, d] of [[.05, 0, 0], [.18, 0, 0], [.40, 0, 0], [.62, 0, 0], [.74, 0, 0], [.90, 0, 0], [1, 0, 0], [1, .2, 0], [1, .6, 0], [1, .95, 0], [1, .5, 1]]) { await new Promise(ok => (window.requestIdleCallback || (g => setTimeout(g, 90)))(ok, { timeout: 500 })); if (lost || stop()) break; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r); dry = 1; const o = [px, py, lastT, hold]; try { draw(lastT, k, [.5, .5], 0, 0, 1, edge(), v, d); } finally { dry = 0; [px, py, lastT, hold] = o; gl.bindFramebuffer(gl.FRAMEBUFFER, null); } }
    gl.deleteFramebuffer(f); gl.deleteRenderbuffer(r); };
  return { draw, ready, closer, drill, snap, edge, weather, get ok() { return !!(prog && im.day && im.mix && im.asia && im.rel && im.ad && im.ar && im.cld); }, set heat(v) { heatOn = v ? 1 : 0; }, get live() { return !!im.live; }, get lost() { return lost; }, get seoul() { return seoul; }, get sun() { return sunP; }, get spin() { return 9 * Math.tanh(turn / 9); }, full() { q = 1; slow = -1e9; big = null; } };
};
