window.PFEarth = async function (canvas, still, rush) {
  'use strict';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl2');
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  const DIR = 'start/assets/intro/', small = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096, V = '?v=1231';
  const local = location.protocol === 'file:'; if (local && !window.EARTH_LOCAL) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + 'earth-local.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const url = n => local ? window.EARTH_LOCAL[n] : DIR + n + (small && n !== 'milky' && n.slice(0, 6) !== 'sky-up' ? '-m' : '') + '.webp' + V;
  const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = url(n); }).then(i => i.decode ? i.decode().then(() => i, () => i) : i);
  // 그림은 화면을 그리는 줄기 밖에서 푼다(createImageBitmap)
  const pic = async n => { if (window.createImageBitmap) try { const r = await fetch(url(n)); if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch {} return img(n); };
  const HEAD = '#version 300 es\nprecision highp float;\n', VS = HEAD + 'layout(location=0)in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
  /* ---------- 지구 ---------- */
  const FS = HEAD + `uniform vec2 R;uniform vec4 M;uniform vec3 S;uniform mat3 E;uniform float qc,t,v,has,dy,hs,ex,st;uniform vec4 Tl,Ls;uniform vec3 Sn;uniform vec2 Hs,St;uniform sampler2D uD,uM,uK,uL,uA,uS,uB,uC,uR,uP,uQ;out vec4 o;
    const float FV=1.111,HR=.0042;const vec3 TR=vec3(.046,.108,.265),TO=vec3(.022,.042,.003);const float TM=.016;
    ${NOISE}
    // 지구 그림에서 읽기: 경도 35~260 · 위도 85~-60만 담겨 있다
    vec2 geo(vec3 n){float la=asin(clamp(n.y,-1.,1.)),lo=atan(n.x,n.z);float L=lo*57.29578;L=mod(L-35.+360.,360.)+35.;float x=(L-35.)/225.;if(x>1.)x=1.-(x-1.)/.6;return vec2(x,(85.-la*57.29578)/145.02);} // 담지 않은 반대편은 접어서 이어 준다
    float cl(vec2 u){float f=smoothstep(.055,.17,u.y);u=vec2(fract(u.x+t*.00012),u.y);return texture(uM,vec2(u.x,.5+u.y*.5)).r*f;} // 극 둘레의 구름은 그림이 늘어나 고리가 되므로 옅게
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
      // 하늘 쪽: 지구 가장자리를 스치는 공기. 스치는 점 둘레를 다섯 자리로 나눠 더한다
      float sun_=dot(D,S);
      if(r>1.-px&&r<1.35){float T=r2*tm*tm,b=r*sqrt((1.+tm*tm)/(1.+T)),r0=exp((1.-max(b,1.))/HR),L=sqrt(6.2832*max(b,1.)/HR)*r0;if(r0>.0004){
          vec3 P=qc>.015?normalize(vec3(0.,0.,1.)-D*D.z):vec3(e/max(r,.001),0.),I=vec3(0.),ph=scat(sun_);float w_=sqrt(b*HR);
          for(int j=0;j<5;j++){float x=j==0?-2.857:j==1?-1.3556:j==2?0.:j==3?1.3556:2.857,w=j==0||j==4?.0113:j==2?.5333:.2221,cd=j==0?.005:j==1?.12:j==2?.5:j==3?.88:.995;vec3 q=P*max(b,1.)+D*x*w_;float l=length(q);I+=w*sunAt(l,dot(q,S)/l)*exp(-(TR+TO+TM)*L*cd);}
          float a=smoothstep(1.-px,1.+px,r);c=c*mix(vec3(1.),exp(-(TR+TO+TM)*L),a)+a*I*L*ph*9.5;
          float h=b-1.,nl=dot(P,S);c+=a*(vec3(.22,.40,.13)*exp(-pow((h-.0165)/.0030,2.))*.125+vec3(.46,.15,.07)*exp(-pow((h-.029)/.008,2.))*.034)*smoothstep(.02,-.34,nl)*ex;}} // 밤하늘빛(대기광): 초록 띠와 그 위의 붉은 기운
      // 땅
      if(r<1.+px){float T=min(r2,1.)*tm*tm,k_=sqrt(max(0.,1.-min(r2,1.)));vec3 n;n.xy=e/max(1.,r+.0001)*(1.-qc*k_)/((1.+T)*sqrt(1.-qc*qc));n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));vec3 Vw=normalize(vec3(-n.xy*qc,1.-n.z*qc)),g=E*n,Sg=E*S;vec2 u=geo(g);float nl=dot(n,S),mv=max(dot(n,Vw),0.);
          // 해가 땅에 닿을 때의 빛깔: 낮은 해일수록 공기를 많이 지나 붉다
          vec3 SL=pow(sunAt(1.,nl),vec3(1.25,1.55,1.75))*1.18;
          // 색과 높이: 멀리는 지구 전체 그림, 한반도 둘레는 더 촘촘한 그림
          vec2 a=vec2((mod(atan(g.x,g.z)*57.29578+360.,360.)-104.)/46.,(54.-asin(clamp(g.y,-1.,1.))*57.29578)/36.),ea=min(a,1.-a);float ia=smoothstep(.0,.10,min(ea.x,ea.y));a=clamp(a,.0,1.);
          vec3 day=mix(texture(uD,u).rgb,texture(uP,a).rgb,ia);day=pow(day,vec3(2.2));
          float ld,hx,hy;{float mg=max(0.,log2(521./G)),ma=max(0.,log2(2870./G));vec2 s0=vec2(1./2048.,1./1320.)*exp2(mg),s1=vec2(1./2304.,1./1804.)*exp2(ma);
            #define HG(q_) textureLod(uR,vec2((q_).x,clamp((q_).y,.001,.999)*.5),mg).r
            #define HA(q_) textureLod(uQ,vec2((q_).x,clamp((q_).y,.001,.999)*.5),ma).r
            vec2 d0=vec2(0.),d1=vec2(0.);if(ia<.999)d0=vec2(HG(u+vec2(s0.x,0.))-HG(u-vec2(s0.x,0.)),HG(u-vec2(0.,s0.y))-HG(u+vec2(0.,s0.y)))/exp2(mg)*vec2(.0091,.0084);if(ia>.001)d1=vec2(HA(a+vec2(s1.x,0.))-HA(a-vec2(s1.x,0.)),HA(a-vec2(0.,s1.y))-HA(a+vec2(0.,s1.y)))/exp2(ma)*vec2(.0500,.0500);
            // 한 화소에 높이가 얼마나 바뀌는가 → 기울기(높이는 눈에 보이게 키운다)
            d0*=230.;d1*=62.;hx=mix(d0.x,d1.x,ia);hy=mix(d0.y,d1.y,ia);
            ld=mix(texture(uR,vec2(u.x,.5+clamp(u.y,.002,.998)*.5)).r,texture(uQ,vec2(a.x,.5+clamp(a.y,.002,.998)*.5)).r,ia);ld=smoothstep(.25,.75,ld);}
          vec3 Et=normalize(vec3(g.z,0.,-g.x)),Nt=cross(g,Et),gn=normalize(g-(Et*hx+Nt*hy)*ld*smoothstep(.10,.45,mv));float wt=1.-ld;
          float cd=cl(u);
          if(g.y>.90){vec2 q=g.xz*9.;float pm=smoothstep(.925,.972,g.y+.030*(fbm(q*.9+2.)-.5)*2.),old=smoothstep(.982,.992,g.y),a_=max(pm*wt,old);if(a_>.001){float f1=fbm(q*2.1+5.),cr=pow(1.-abs(2.*fbm(q*1.7+f1*.6+9.)-1.),16.)+.55*pow(1.-abs(2.*fbm(q*4.3+3.)-1.),18.);vec3 ic=mix(vec3(.30,.37,.45),vec3(.60,.66,.72),smoothstep(.25,.75,f1))*(1.-.62*clamp(cr,0.,1.));day=mix(day,ic,a_);wt*=1.-a_;}cd=max(cd*(1.-old),pm*smoothstep(.50,.80,fbm(q*.62+vec2(t*.002,4.)))*.55);}
          // 구름: 그림의 굵은 결에 잔결을 새기고, 해 쪽과 반대쪽의 두께 차이로 부피를 준다. 그림자는 해가 낮을수록 길다
          vec3 ts=Sg-g*nl;float tl=length(ts);ts/=max(tl,.05);float lz=smoothstep(700.,2600.,G);vec2 cu=u*vec2(225.,145.)+vec2(t*.03,0.);
          float dn=fbm(cu*.62+2.7*vec2(n2(cu*.31),n2(cu*.31+9.))),dt=fbm(cu*2.3+dn*2.);
          float c0=cd,dl=.0045,c1=cl(geo(normalize(g+ts*dl))),shl=min(.0034/max(nl,.055),.05),sh=cl(geo(normalize(g+ts*shl)));
          float ed=c0*(1.-c0)*4.;cd=clamp(c0+(dn-.5)*(.95*ed)*lz+(dt-.5)*.62*ed*lz,0.,1.);cd=smoothstep(.10,.92,cd);sh=smoothstep(.12,.85,sh);
          float bump_=(c0-c1)*2.6+(dt-.5)*.55*lz;
          // 낮: 땅
          float nb_=dot(gn,Sg),df=max(mix(nb_,nl,.25),0.);vec3 alb=mix(day*1.30,day*.42+vec3(.0008,.0030,.0085),wt);
          vec3 sky_=vec3(.20,.40,1.)*.16*smoothstep(-.12,.35,nl)+vec3(.42,.34,.58)*.020*smoothstep(-.20,-.02,nl)*smoothstep(.14,.0,nl);
          vec3 s=alb*(SL*df*4.3*(1.-sh*.62)+sky_*1.5);
          // 바다의 반짝임: 넓게 번지는 빛과 가운데의 강한 빛
          vec3 H=normalize(S+Vw);float nh=max(dot(n,H),0.),fr_=.02+.98*pow(1.-max(dot(H,Vw),0.),5.);s+=wt*SL*smoothstep(0.,.05,nl)*(pow(nh,420.)*5.+pow(nh,60.)*.85+pow(nh,12.)*.075)*(.35+6.*fr_)*(1.-sh*.8)*(.80+.40*n2(cu*5.));
          // 구름 겉면
          float cw=clamp(nl*.92+.06+bump_*(.30+.70*smoothstep(.75,.05,nl))*smoothstep(-.05,.12,nl),0.,1.2);vec3 CL=pow(sunAt(1.0022,nl),vec3(1.2,1.5,1.7))*1.15;s=mix(s,vec3(.62,.64,.67)*(CL*cw*3.9+sky_*2.1),cd*.96);
          // 밤: 달빛에 드러난 땅과 구름, 도시의 빛
          float nt=1.-smoothstep(-.17,.02,nl),near=has*smoothstep(1500.,4200.,G);vec3 kn=vec3(0.);
          if(near>0.&&nt>0.){float a_=(g.x*-0.6016059-g.z*0.7987930)/max(.05,g.x*0.7987930+g.z*-0.6016059),b_=g.y*0.7928750-sqrt(max(0.,1.-g.y*g.y))*0.6093843;vec2 w=vec2(a_*(1.-a_*a_/3.),b_*(1.+b_*b_/6.))*57.29578*vec2(88.27,110.95);float in_;kn=town(w,G,in_);near*=in_;}
          float cn=cd*(1.-smoothstep(2600.,9000.,G)*(1.-dy));if(nt>.001){float mr=max(0.,log2(815./G)),li=textureLod(uM,vec2(u.x,u.y*.5),mr+smoothstep(900.,4000.,G)*1.2).r;li=li*li*.95;float ha=0.;
            vec2 qa=vec2((mod(atan(g.x,g.z)*57.29578+360.,360.)-92.)/64.,(52.-asin(clamp(g.y,-1.,1.))*57.29578)/48.),eb=min(qa,1.-qa);float ib=smoothstep(0.,.06,min(eb.x,eb.y));
            if(ib>0.){float ma=max(0.,log2(1880./G)),a0=textureLod(uA,qa,ma).r,a1=textureLod(uA,qa,ma+2.6).r,a2=textureLod(uA,qa,ma+4.4).r;ha=(a1*a1*.50+a2*a2*.42)*ib;li=mix(li,a0*a0*1.35,ib);}
            float tw_=1.+.05*sin(t*1.7+u.x*900.+u.y*500.),ml=max(dot(gn,normalize(E*vec3(.38,.52,.76))),0.),mc=clamp(ml+bump_*.45,0.,1.);
            vec3 nb=(vec3(.0009,.0024,.0070)*(.4+wt)+dot(day,vec3(.3,.5,.2))*vec3(.024,.036,.060))*(.30+1.0*ml);{float mh=max(dot(n,normalize(vec3(.38,.52,.76)+Vw)),0.);nb+=wt*vec3(.0065,.0105,.0190)*(pow(mh,260.)*1.6+pow(mh,34.)*.55)*(.75+.5*n2(cu*5.));}nb=mix(nb,vec3(.0190,.0275,.0480)*(.10+1.25*mc*mc)*(.45+.85*cn),clamp(cn*1.1,0.,.95));
            li*=mix(1.,.42,smoothstep(1.6,6.,G/R.y)*has);s+=nt*ex*((1.-near)*(1.-smoothstep(4.5,11.,G/R.y)*has)*(glow(li)*tw_*(1.-cn*.74)*2.3+vec3(1.,.56,.24)*ha*(.10+.40*cn))+nb*mix(1.,.45,smoothstep(5.,18.,G/R.y)*has));
            // 먼 바다 위의 번개: 구름 속이 이따금 파르스름하게 밝아진다
            vec2 lc=floor(u*vec2(26.,19.)),lf=fract(u*vec2(26.,19.))-.5;float lt=t*.9+h1(lc)*31.,lb=step(.955,h1(lc+floor(lt)*.37))*exp(-fract(lt)*9.)*step(.35,fract(fract(lt)*17.));s+=nt*lb*cn*vec3(.55,.66,1.)*exp(-dot(lf,lf)*16.)*.9*smoothstep(7000.,3000.,G);}
          s+=near*nt*kn*ex;
          // 땅과 눈 사이의 공기: 멀수록 푸르게 잠기고, 해가 낮은 쪽은 붉게 물든다
          float f=ch(1.,mv);vec3 I=vec3(0.),ph=scat(sun_);for(int j=0;j<2;j++){float x=j==0?.586:3.414,w=j==0?.8536:.1464,l=1.+x*HR;vec3 q=normalize(n+Vw*x*HR/max(mv,.07));I+=w*sunAt(l,dot(q,S))*exp(-(TR+TO+TM)*f*exp(-x));}
          float fa=mix(1.,.0,smoothstep(3.,12.,G/R.y));s=s*exp(-(TR*.55+TO*.6+TM)*f*fa)+I*f*ph*mix(9.5,4.0,smoothstep(.10,.70,mv))*fa;
          c=mix(c,s,1.-smoothstep(1.-px,1.+px,r));}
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
      // 낮(클래식): 해가 든 서울로 내려가면 흰 구름이 화면을 덮는다
      if(dy>0.&&v>0.&&Rd>.5){float VH=R.y/Rd*6371.;vec2 w=(fc-M.xy)/R.y;float f=smoothstep(.34,1.,v);for(int i=0;i<3;i++){float z=mix(i==0?2.6:i==1?4.4:7.5,i==0?.45:i==1?.9:1.7,pow(v,1.6));vec2 q=w*z+float(i)*5.3;float b=fbm(q),e_=fbm(q+vec2(.06,-.08)),d=smoothstep(mix(.78,.16,f),mix(.98,.46,f),b+.18*(fbm(q*4.)-.5));vec3 cc=mix(vec3(.62,.70,.82),vec3(1.7,1.62,1.48),clamp((b-e_)*4.+.55,0.,1.));c=mix(c,cc,d*smoothstep(.10,.42,v)*smoothstep(1.0,.94,length(fc-M.xy)/Rd));}c=mix(c,vec3(1.99,1.94,1.80),smoothstep(.70,.97,v));al=1.;}
      // 밤(콘텐츠): 서울의 불빛을 향해 떨어지다가 구름 위에서 몸을 일으키고, 고개를 들면 홈의 밤하늘이다. Tl = 고개 각 · 높이(km) · 앞으로 나아간 거리(km) · 켜짐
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
  /* ---------- 시공간 통과 ---------- uS: 누르는 순간의 하늘 한 장 · uG: 우리은하
     m: 들어가는 렌즈의 반지름 · zo: 하늘이 다가온 정도(2의 거듭제곱) · T: 통로에서 나아간 거리 · B: 통로가 드러난 정도 · x: 나가는 구멍(가운데 x · y, 반지름) */
  const FF = HEAD + `uniform vec2 R,C,C0,bd;uniform float m,zo,T,sp,t,al,gz,gr,ga,B;uniform vec3 x;uniform sampler2D uF,uG;out vec4 o;
    ${NOISE}
    vec3 sky(vec2 d,float lod){return textureLod(uF,(C0+d*R.y)/R,lod).rgb;}
    float np(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,n),b=mod(i.x+1.,n);return mix(mix(h1(vec2(a,i.y)),h1(vec2(b,i.y)),f.x),mix(h1(vec2(a,i.y+1.)),h1(vec2(b,i.y+1.)),f.x),f.y);}
    // 하늘 전체가 다가온다: 한 겹이 커져 지나가면 그 안쪽에서 다음 겹이 이어진다. 빠를수록 시선 방향으로 길게 번진다
    vec3 rush(vec2 d){float r=length(d);vec2 q=d*(1.-min(m*m*.96/max(r*r,1e-5),1.));vec3 c=vec3(0.);float W=0.,j_=h1(gl_FragCoord.xy+fract(t))-.5;const float SP=2.3;float l=floor(zo),f=zo-l;
      for(int i=0;i<7;i++){float s=(float(i)+j_)/7.,k_=exp2(-s*sp*1.15),w=1.-.35*s;float a0=exp2(-f*SP),a1=exp2((1.-f)*SP);vec3 A=sky(q*a0*k_,sp*.8);float nx=smoothstep(.10,1.,f*1.25-r*.32);if(nx>0.&&zo>.02)A=mix(A,sky(q*a1*k_*(1.+.1*s)*.5+vec2(.21,-.13)*nx,sp*.9),nx);c+=A*w;W+=w;}
      return c/W;}
    // 휘어진 통로. 벽은 그 하늘이 길게 늘어난 것이고, 앞으로 갈수록 푸르고 뒤로 갈수록 붉다
    vec3 tube(vec2 d){float l0=length(d),k0=max(1.-l0/1.15,0.);vec2 q=d-bd*k0*k0;float r=max(length(q),.004),z=.42/r,an=atan(q.y,q.x),w_=an/6.28318+.5;
      // 시공간의 물결: 벽이 출렁이며 밀려온다
      float zz=z+T,wv=np(vec2(w_*5.,zz*.30),5.)-.5,w2=np(vec2(w_*11.,zz*.62+7.),11.)-.5;an+=wv*.62+w2*.16+.40*sin(zz*.07)+.62*sin(T*.045+.8)*log(r+.10);w_=fract(an/6.28318+.5);zz+=wv*2.2;vec2 dir=vec2(cos(an),sin(an));
      float far=exp(-z*.105),lo=clamp(.6+z*.20,0.,6.);
      vec2 c1=vec2(.5+.33*sin(zz*.047+.6),.5+.30*cos(zz*.039)),c2=vec2(.5+.34*sin(zz*.031+2.6),.5+.32*cos(zz*.052+1.));
      vec3 a=textureLod(uF,c1+dir*vec2(.15,.22),lo).rgb,b=textureLod(uF,c2+dir.yx*vec2(.21,.13),lo+.4).rgb;a*=a;b*=b;float mx=smoothstep(.34,.66,np(vec2(w_*7.,zz*.10),7.));vec3 c=mix(a,b,mx);float L=dot(c,vec3(.3,.5,.2));c=mix(vec3(L)*vec3(.84,.94,1.10),c,.54);
      // 검은 우주가 바탕이다: 빛의 강 사이로 어두운 골이 지나간다
      float dk=np(vec2(w_*9.+wv*2.,zz*.13+3.),9.)*.62+np(vec2(w_*23.,zz*.21),23.)*.38;dk=smoothstep(.36,.74,dk);c*=.10+2.1*dk*dk;
      // 가는 결: 별빛이 시선 방향으로 끝없이 늘어난 자국
      float f1=np(vec2(w_*210.+wv*5.,zz*.14),210.),f2=np(vec2(w_*640.+w2*6.,zz*.09),640.);c*=.42+1.5*f1*f1*f1+.60*f2*f2;
      vec3 S_=vec3(0.);for(int i=0;i<3;i++){float N=i==0?70.:i==1?150.:310.,fx=w_*N+wv*float(i),id=mod(floor(fx),N),fr=i==0?.045:i==1?.075:.115,hh=h1(vec2(id,float(i)*7.+1.)),ph=zz*fr+hh*37.,sg=floor(ph),fz=fract(ph),h_=h1(vec2(id+3.,sg+float(i)*5.));if(h_<.80)continue;float ln=(fract(fx)-.5+.6*(h1(vec2(id,sg+9.))-.5))/N*6.28318*r*R.y,wd=max(.62,(i==0?1.15:.75)*R.y/900.*(1.+1.2*exp(-z*.8))),e=(h_-.80)/.20;
        S_+=exp(-ln*ln/(wd*wd))*pow(fz,.7)*smoothstep(1.,.90,fz)*mix(vec3(.62,.80,1.),vec3(1.,.78,.52),step(.70,h1(vec2(id,sg))))*(.08+2.2*pow(e,5.));}
      c+=S_*(.20+.80*far)*1.1;
      // 벽을 타고 도는 렌즈의 빛 고리
      float rg=pow(1.-abs(2.*fract(zz*.043+wv*.42)-1.),26.);c+=rg*(a+b)*(.30+dk)*1.1*far+rg*vec3(.05,.08,.15)*.35*far;
      c*=mix(vec3(.60,.84,1.36),vec3(1.24,.90,.70),smoothstep(.12,1.05,r))*(.16+1.05*smoothstep(-.05,.55,r))*(.45+.85*far);
      float co=1./(1.+pow(r/.030,2.));c+=vec3(.62,.80,1.12)*(co*.85+exp(-r*12.)*.18+exp(-r*3.2)*.016)*(1.-smoothstep(.0,.10,x.z)*.94);return c;}
    void main(){vec2 fc=gl_FragCoord.xy,d=(fc-C)/R.y;float r=length(d);vec3 c=vec3(0.),gx=vec3(0.);
      // 나가는 구멍 둘레에서는 통로가 구멍을 감싸며 휜다
      if(x.z>0.){vec2 e=(fc-x.xy)/R.y;float l=length(e);if(l<x.z*.995){o=vec4(0.);return;}d+=e*(-min(x.z*x.z*.92/max(l*l,1e-5),.96));}
      float ins=m>0.?smoothstep(m*1.03+.002,m*.97-.002,r):0.;
      if(ins<1.){vec3 k=rush(d);k=k*k*1.02;{float L=dot(k,vec3(.3,.5,.2));k=max(mix(vec3(L),k,1.+.15*sp),0.);k=mix(k,k*k*2.6+k*.12,sp*.85)*(1.-.30*sp);}if(ga>.003){vec2 q=d*(1.-min(m*m*.96/max(r*r,1e-5),1.))/gz;float A=.33,ca=cos(A),sa=sin(A);q=vec2(ca*q.x+sa*q.y,(-sa*q.x+ca*q.y)/.64);float cr=cos(gr),sr=sin(gr);q=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);q.y*=.64;q=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);vec2 u=q*.5+.5;u.y=1.-u.y;if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec3 g=texture(uG,u).rgb;g=max(g-.030,0.)*1.03;g=(g*g*1.25+g*.42)*smoothstep(1.,.78,length(u*2.-1.));gx=g*ga;k+=gx*.9;}}
        c=k;}
      if(ins>0.){vec2 q=d/mix(1.,sqrt(max(1.-min(r*r/(m*m),1.)*.97,.03)),smoothstep(1.6,.25,m));vec3 k=tube(q);c=mix(c,k*B,ins);}
      // 구멍 테두리에 모인 빛
      if(m>0.&&m<1.6){float w=.0035+.012*m,g=(r-m)/w;c+=(vec3(.80,.90,1.)*exp(-g*g)*.34+vec3(1.,.80,.55)*exp(-abs(g)*.7)*.05)*smoothstep(0.,.05,m)*smoothstep(1.3,.4,m);}
      float a=1.;if(x.z>0.){float l=length(fc-x.xy)/R.y,w=.0028+.010*x.z,g=(l-x.z)/w;c+=(vec3(.80,.90,1.)*exp(-g*g)*.50+vec3(.45,.62,1.)*exp(-max(g,0.)*.30)*.10)*smoothstep(2.2,.5,x.z);a=smoothstep(x.z*.995,x.z*1.004+.0015,l);}
      c=1.-exp(-c*1.25);c=pow(c,vec3(1./2.));c+=(h1(fc+.7)-.5)*.010;c=clamp(c,0.,1.);
      if(al<1.){gx=pow(1.-exp(-gx*1.28),vec3(1./2.05));c=c*al+gx*(1.-al);o=vec4(c,max(al,max(c.r,max(c.g,c.b))));return;}o=vec4(c,1.)*a;}`; // al: 은하로 돌아올 때, 살아 있는 하늘에 자리를 내준다(우리은하는 남는다)
  /* 멀리 떠 있는 우리은하: 평소 한가운데의 작은 그림판 */
  const FG = HEAD + `uniform vec2 R,O;uniform vec3 G;uniform float gr;uniform sampler2D uG;out vec4 o;void main(){vec2 q=(gl_FragCoord.xy+O-G.xy)/G.z;float A=.33,ca=cos(A),sa=sin(A);q=vec2(ca*q.x+sa*q.y,(-sa*q.x+ca*q.y)/.64);float cr=cos(gr),sr=sin(gr);q=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);q.y*=.64;q=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);vec2 u=q*.5+.5;u.y=1.-u.y;vec3 c=vec3(0.);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec3 g=texture(uG,u).rgb;g=max(g-.030,0.)*1.03;c=(g*g*1.25+g*.42)*smoothstep(1.,.78,length(u*2.-1.));}c=1.-exp(-c*1.28);c=pow(c,vec3(1./2.05));o=vec4(c,max(c.r,max(c.g,c.b)));}`;
  // 셰이더는 맡겨 두고, 다 됐다고 할 때까지 묻지 않는다. 바로 물으면 짜는 동안 화면이 멈춘다
  const PAR = gl.getExtension('KHR_parallel_shader_compile'), nap = ms => new Promise(r => setTimeout(r, ms));
  const build = async (vs, fs) => { const p = gl.createProgram(), xs = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([ty, s]) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.linkProgram(p); if (PAR) for (let n = 0; n < 900 && !gl.getProgramParameter(p, PAR.COMPLETION_STATUS_KHR) && !gl.isContextLost(); n++) await nap(16); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(xs.map(x => gl.getShaderInfoLog(x)).join() || gl.getProgramInfoLog(p) || 'link'); return p; };
  const names = p => new Proxy({}, { get: (c, n) => n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)) });
  const [pg, prog, pf] = await Promise.all([build(VS, FG), build(VS, FS), build(VS, FF)]), UG = names(pg), U = names(prog), UF = names(pf), im = {};
  // 큰 그림은 한 번에 올리지 않고 한 화면에 한 조각씩(약 2MB) 올린다. rush: 다른 화면에서 돌아와 가려진 채 기다릴 때는 한꺼번에
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), line = []; let busy = 0, was = 0;
  const next = t => { const n = was && t - was > 28 ? 3 : 1; was = t; for (let i = 0; i < n && busy; i++) step(); if (busy) requestAnimationFrame(next); else was = 0; }; // 화면이 느린 컴퓨터에서는 한 번에 세 조각까지
  const step = () => { if (lost || gl.isContextLost()) { line.length = busy = 0; return; }
    const j = line[0], T2 = gl.TEXTURE_2D, w = j.i.width, h = j.i.height, g = j.n === 'mix' || j.n === 'asia' || j.n === 'rel' || j.n === 'ar'; gl.activeTexture(gl.TEXTURE0 + j.u);
    if (!j.t) { j.t = gl.createTexture(); gl.bindTexture(T2, j.t); gl.texStorage2D(T2, 1 + Math.floor(Math.log2(Math.max(w, h))), g ? gl.R8 : gl.RGBA8, w, h); if (an) gl.texParameterf(T2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, j.wrap], [gl.TEXTURE_WRAP_T, j.wrap]]) gl.texParameteri(T2, k, v); }
    if (j.y < h) { const n = Math.min(h - j.y, rush ? h : Math.max(64, Math.floor(5.2e5 / w))); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, j.y); gl.texSubImage2D(T2, 0, 0, j.y, w, n, g ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, j.i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); j.y += n; }
    else { gl.generateMipmap(T2); im[j.n] = 1; j.i.close?.(); line.shift(); j.ok(); }
    busy = line.length; if (busy && rush) step(); };
  const up = (n, i, u, wrap = gl.CLAMP_TO_EDGE) => new Promise(ok => { line.push({ n, i, u, wrap, ok, y: 0 }); if (!busy) { busy = 1; rush ? step() : requestAnimationFrame(next); } });
  gl.useProgram(pg); gl.uniform1i(UG.uG, 0); gl.useProgram(pf); gl.uniform1i(UF.uG, 0); gl.uniform1i(UF.uF, 1); // 1번은 통과 장면에서만 하늘 한 장으로 바꿔 쓴다
  gl.useProgram(prog); [['uD', 12], ['uM', 2], ['uK', 3], ['uL', 4], ['uA', 6], ['uS', 7], ['uB', 8], ['uC', 9], ['uR', 10], ['uP', 11], ['uQ', 13]].forEach(([n, u]) => gl.uniform1i(U[n], u));
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  await up('milky', await pic('milky'), 0);
  // 지구 그림은 은하가 뜬 뒤에 받는다. 누르기 전에 다 올라가 있도록
  const ready = Promise.all([['earth-day', 'day', 12], ['earth-mix', 'mix', 2], ['asia-night', 'asia', 6], ['earth-rel', 'rel', 10], ['asia-day', 'ad', 11], ['asia-rel', 'ar', 13]].map(([f, n, u]) => pic(f).then(i => up(n, i, u))));
  // 서울까지 내려가는 데 쓰는 그림은 은하가 다 뜨고 한가할 때 받아 둔다(누른 뒤에 받으면 다가가는 도중에 걸린다)
  let near = null, skyA = 16 / 9; const tallSky = innerWidth / innerHeight < .78; const closer = () => near || (near = Promise.all([pic('sat-kr').then(i => up('kr', i, 3)), pic('sat-mid').then(i => up('mid', i, 8)), pic('sat-cap').then(i => up('se', i, 4)), pic('sat-seoul').then(i => up('ctr', i, 9)), pic('sky-up' + (tallSky ? '-t' : '')).then(i => { skyA = i.width / i.height; return up('sky', i, 7, gl.MIRRORED_REPEAT); })]).catch(() => {}));
  /* 누르는 순간의 하늘을 한 장 뜬다. 같은 그림판을 다시 쓰므로 크기가 바뀔 때만 새로 만든다 */
  let sk = null, skw = 0, skh = 0;
  const snap = src => { if (lost) return; const w = src.width, h = src.height; gl.activeTexture(gl.TEXTURE1); if (!sk || w !== skw || h !== skh) { if (sk) gl.deleteTexture(sk); sk = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sk); gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, skw = w, skh = h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.bindTexture(gl.TEXTURE_2D, sk);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); im.sky0 = 1; } catch (e) { console.warn(e); } gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); };
  /* 별로 된 은하: 막대와 나선팔 넷. 다가가면 렌즈에 밀려 고리를 그리며 옆으로 흘러간다 */
  const GV = HEAD + `uniform vec2 R;uniform vec4 C;uniform vec3 K;uniform float t,a,P,m;out vec3 c;out float z;
    float h(float n){return fract(sin(n*91.3458)*47453.5453);}float g(float n){return(h(n)+h(n+.31)+h(n+.67)+h(n+.83)-2.)*.866;}
    void main(){float i=float(gl_VertexID)+1.;float q=h(i),r,th,y;vec3 col;float br=.35+1.9*pow(h(i+.5),6.);
      if(q<.26){r=.062*sqrt(-2.*log(1.-.995*h(i+.1)));th=h(i+.2)*6.2832;vec2 b=vec2(cos(th),sin(th))*r;b.x*=1.9;r=length(b);th=atan(b.y,b.x);y=g(i+.3)*.040*exp(-r*4.);col=mix(vec3(1.,.80,.55),vec3(1.,.93,.80),h(i+.4));}
      else{r=.07-.30*log(1.-.955*h(i+.1));float ar=floor(h(i+.2)*4.),mj=mod(ar,2.)<.5?1.:.62,sp=.15*(.75+.8*r);th=ar*1.5708+log(max(r,.10)/.10)*2.05+g(i+.6)*sp/max(r,.12)*.62;if(h(i+.7)>.58)th=h(i+.8)*6.2832;r+=g(i+.9)*.018;y=g(i+.3)*.020;float kk=h(i+.4);col=kk>.93?vec3(1.,.42,.55):mix(vec3(.60,.76,1.),vec3(1.,.90,.78),kk*kk);br*=mj*smoothstep(1.08,.70,r);}
      th+=t*.035;vec3 p=vec3(r*cos(th),r*sin(th),y);                          // 원반(z가 두께)
      float ci=.64,si=.768;p=vec3(p.x,p.y*ci-p.z*si,p.y*si+p.z*ci);float A=-.33,ca=cos(A),sa=sin(A);p.xy=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y); // 기울기와 놓인 각
      z=C.z-p.z;if(z<.002){gl_Position=vec4(9.);gl_PointSize=1.;return;}vec2 e=(p.xy-C.xy)*1.1/z;float l=length(e);e*=.5*(l+sqrt(l*l+4.*m*m))/max(l,1e-5); // 렌즈: 별빛은 구멍 바깥으로 휘어 돈다
      gl_Position=vec4((K.x/R.x+e.x*R.y/R.x)*2.-1.,(K.y/R.y+e.y)*2.-1.,0.,1.);
      float w=P*(1.05+.0036*R.y/P*br/z);gl_PointSize=clamp(w,1.2*P,9.*P);c=col*a*clamp(.24*pow(1.7/z,.95),.05,1.2)*(.5+.6*br)*smoothstep(.004,.03,z)*mix(1.,.5,smoothstep(4.*P,9.*P,w));}`;
  const GF = HEAD + 'in vec3 c;in float z;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;vec3 k=c*(exp(-d*5.)*1.15+exp(-d*1.6)*.12*(1.-d));o=vec4(k,max(k.r,max(k.g,k.b)));}';
  let gp = 0, warm = 0; const GU = {}; build(GV, GF).then(p => { for (const n of ['R', 'C', 'K', 't', 'a', 'P', 'm']) GU[n] = gl.getUniformLocation(p, n); gp = p; }).catch(e => console.warn(e));
  const cl = x => Math.max(0, Math.min(1, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;
  const dot = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2], nz = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const geoV = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  /* 카메라: 서울을 화면의 정한 자리에, 북쪽을 정한 방향으로 못 박아 둔다. e = 지구 원반 위의 자리(가장자리가 1), qc = 1/거리 */
  const SEOUL = geoV(126.985 * D, 37.545 * D), NO = nz([-SEOUL[1] * SEOUL[0], 1 - SEOUL[1] * SEOUL[1], -SEOUL[1] * SEOUL[2]]), EA = cross(NO, SEOUL);
  const onBall = (e, q) => { const r2 = e[0] * e[0] + e[1] * e[1], T = r2 * q * q / (1 - q * q), f = (1 - q * Math.sqrt(Math.max(0, 1 - r2))) / ((1 + T) * Math.sqrt(1 - q * q)), x = e[0] * f, y = e[1] * f; return [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))]; };
  let big = null, bw = 0, W = 0, H = 0, px = 0, py = 0, dpr = 1, seoul = [0, 0, 0], q = 1, seen = 0, slow = 0, sunP = null;
  const pace = k => { const n = performance.now(), d = n - seen, lo = k < 1 ? .3 : d > 260 ? .42 : .62; seen = n; if (k === 1 && q < lo) { q = lo; slow = -20; big = null; return; } // 도착한 뒤에는 선명함이 먼저다
    if (d > 1600 || document.hidden) return; slow = d > 37 ? slow + (d > 110 ? 4 : 1) : Math.max(0, slow - 1); if (slow > 7 && q > (d > 110 ? lo : Math.max(lo, .55))) { q = Math.max(lo, q * (d > 110 ? .6 : .78)); slow = 0; big = null; } };
  /* at: 은하가 놓일 자리 [x, y](화면 비율) · k: 다가간 정도(0..1) · size: 멀리 있을 때의 크기 배수 · hour: 서울의 시각(12~24) · v: 서울로 내려간 정도 · day: 클래식으로 내려가는가 · back: 은하로 돌아가는 중 */
  function draw(now, k, at, mx = 0, my = 0, size = 1, hour = 21.5, v = 0, day = 0, back = 0) {
    if (lost) return; const full = k > 0, w = innerWidth, h = innerHeight, tall = w / h < .88, low = h <= 480 || h <= 600 && w > 760, bx = Math.round(Math.min(w * .9, Math.max(150, h * .27) * size)), by = Math.round(bx * .70), tt = (still ? 0 : now) % 3600;
    if (full) pace(k); if (k > .30) closer();
    if (full !== big || w !== W || h !== H || !full && bw !== bx) { big = full; W = w; H = h; bw = bx; dpr = full ? Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3.7e6 / (w * h))) * q : Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)); canvas.width = Math.round((full ? w : bx) * dpr); canvas.height = Math.round((full ? h : by) * dpr); Object.assign(canvas.style, full ? { left: 0, top: 0, width: w + 'px', height: h + 'px' } : { left: at[0] * w - bx / 2 + 'px', top: at[1] * h - by / 2 + 'px', width: bx + 'px', height: by + 'px' }); }
    const P = dpr, gR = bx * .5; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    if (!full) { if (!warm && gp && im.rel && im.ar && im.sky) { warm = 1; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 4, 4); for (const [p_, u_] of [[prog, U], [pf, UF]]) { gl.useProgram(p_); gl.uniform2f(u_.R, w * P, h * P); if (p_ === prog) { gl.uniform4f(U.M, 0, 0, 900, 900); gl.uniform1f(U.qc, .5); gl.uniform3f(U.S, 0, 0, 1); gl.uniformMatrix3fv(U.E, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.uniform1f(U.st, 1); } else { gl.uniform2f(UF.C, 0, 0); gl.uniform1f(UF.m, .5); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.useProgram(gp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(GU.R, w * P, h * P); gl.uniform4f(GU.C, 0, 0, 1, 0); gl.uniform3f(GU.K, 0, 0, 0); gl.uniform1f(GU.a, 0); gl.uniform1f(GU.P, P); gl.drawArrays(gl.POINTS, 0, 1); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.useProgram(pg); gl.uniform2f(UG.R, w * P, h * P); gl.uniform2f(UG.O, (at[0] * w - bx / 2) * P, (h - (at[1] * h + by / 2)) * P); gl.uniform3f(UG.G, at[0] * w * P, (h - at[1] * h) * P, gR * P); gl.uniform1f(UG.gr, still ? .3 : now * .035); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return; }
    px += (mx - px) * .05; py += (my - py) * .05;
    /* 시간표(k): 0~.30 하늘이 휘며 끌려온다 → .16~.80 통로 → .56~.90 구멍이 열려 지구가 보인다 → 1 궤도에 선다 */
    const m = .012 * sm(.015, .07, k) * Math.exp(Math.log(190) * Math.pow(cl((k - .05) / .27), 1.35)), xo = k <= .55 ? 0 : .010 * Math.exp(Math.log(260) * Math.pow(cl((k - .55) / .33), 1.12)), hole = xo > 0 && xo < 2.3, a = 1 - Math.pow(1 - cl((k - .56) / .44), 2.6), e_ = sm(.66, 1, k), fv = day ? sm(0, .9, v) : sm(0, .26, v), u = day ? v : v / .56;
    const cx = mix(at[0] * w, w * .5, sm(.02, .24, k)), cy = mix(at[1] * h, h * .47, sm(.02, .24, k));
    const earthOn = im.day && im.mix && im.asia && im.rel && im.ad && im.ar;
    if (xo > 0) {
      // 지구의 크기와 자리. 구멍 한가운데의 작은 공에서 궤도 높이까지. 내려갈 때는 서울이 화면 가운데로 오며 커진다
      const rF = tall ? Math.min(w * 1.03, h * .50) : low ? h * 1.02 : h * 1.10, q0 = 1 / 1.9, qs = mix(.10, q0, e_) * (1 - fv), eS = tall ? [-.06, .50] : [-.27, .60], P0 = tall ? [w * .56, h * .352] : [w * (low ? .74 : .715), h * .515];
      const fall = day ? .68 * Math.pow(v, 1.9) : cl((u - .04) / .96), tm = q => Math.sqrt(1 - q * q), gk = q => tm(q) / (1 - q); // 가장자리 반지름 → 땅의 축척(가운데에서)
      const G0 = rF * gk(q0), Rk = rF * Math.pow(.055, 1 - a), G = v > 0 ? G0 * Math.exp(Math.log(531 * h / G0) * (fall * fall * (2.25 - 1.25 * fall))) : Rk * gk(qs), Rd = v > 0 ? G / gk(qs) : Rk;
      const es = [eS[0] * (1 - fv), eS[1] * (1 - fv)], n0 = onBall(es, qs), no = mix(62 + 5 * Math.sin(now * .031) * (still ? 0 : 1) * .4, 90, fv) * D, u0 = [Math.cos(no), Math.sin(no), 0], un = nz([0, 1, 2].map(i => u0[i] - n0[i] * dot(u0, n0))), rn = cross(un, n0);
      // 다가오는 동안 지구가 조금 돌아 서울이 제자리로 온다. 멈춘 뒤에는 카메라가 아주 천천히 흔들린다
      const sw = ((1 - e_) * -34 + (still ? 0 : Math.sin(now * .043) * .8) * (1 - fv) + px * 1.1 * (1 - fv)) * D, sl = (py * .9 * (1 - fv) + (1 - e_) * 6) * D, rot = g => { const c = Math.cos(sw), s = Math.sin(sw), x = [g[0] * c + g[2] * s, g[1], -g[0] * s + g[2] * c]; return x; };
      const col = [0, 1, 2].map(i => [0, 1, 2].map(j => SEOUL[j] * n0[i] + NO[j] * un[i] + EA[j] * rn[i]).slice()).map(rot), ax = col[0], ay = col[1], Z = col[2]; // 화면(x · y · z) → 지구(x: 경도 90, y: 북극, z: 경도 0)
      const ps = [mix(mix(w * .5, P0[0], e_) - px * 9 * e_, w * .5, fv), mix(mix(h * .47, P0[1], e_) - py * 7 * e_ + sl * 40, h * .5, fv)], ex_ = ps[0] - es[0] * Rd, ey_ = ps[1] + es[1] * Rd;
      // 해: 서울의 시각에서 나온다(봄날의 해길. 세로 화면은 해가 화면 안에 걸리도록 조금 북쪽 길). 화면에서의 자리도 같은 방향에서 나온다
      const hr = mix(mix(hour - 5.2 * (1 - sm(.60, 1, k)), day ? 12.6 : 23.6, sm(0, day ? .5 : .24, v)), day ? 12.6 : 23.6, fv), Sg = geoV((21 - hr) * 15 * D, (tall ? 6 : 0) * D), S = [dot(ax, Sg), dot(ay, Sg), dot(Z, Sg)], tq = Math.max(qs, .02) / tm(Math.max(qs, .02));
      let sx = 0, sy = 0, sv = 0; if (S[2] < -.02) { const f = 1 / -S[2] / tq; sx = S[0] * f; sy = S[1] * f; const l = Math.hypot(sx, sy); sv = sm(.985, 1.012, l) * (1 - sm(3.2, 5.2, l)) * (1 - fv); } sunP = sv > .01 ? [ex_ + sx * Rd, ey_ - sy * Rd] : null;
      const el = Math.asin(cl((dot(SEOUL, Sg) + 1) / 2) * 2 - 1) / D, dark = sm(6, -16, el); // 서울에서 본 해의 높이
      const PF = 1.80, q1 = cl((v - .47) / .49), pe = day ? 0 : q1 * q1 * q1 * (q1 * (6 * q1 - 15) + 10) + .012 * Math.sin(Math.PI * cl((v - .80) / .20)), VH = h / Math.max(G, 1e-6) * 6371, Tz = day || v <= 0 ? 0 : sm(110, 52, VH), hk = VH / 1.111;
      gl.useProgram(prog); gl.uniform2f(U.R, w * P, h * P); gl.uniform4f(U.M, ex_ * P, (h - ey_) * P, earthOn ? Rd * P : .01, earthOn ? G * P : 1); gl.uniform1f(U.qc, qs); gl.uniform3f(U.S, ...S); gl.uniformMatrix3fv(U.E, false, [...ax, ...ay, ...Z]);
      if (Tz > .003) gl.uniform3f(U.Sn, PF, 0, 0); else gl.uniform3f(U.Sn, (ex_ + sx * Rd) * P, (h - ey_ + sy * Rd) * P, sv * sm(.60, .80, k)); gl.uniform4f(U.Tl, pe * PF, hk, 26 * Math.pow(sm(.42, 1, v), 1.4), Tz); gl.uniform2f(U.Hs, skyA, sm(.62, 1, pe)); gl.uniform2f(U.St, sm(.57, .78, v), sm(.45, .67, v));
      gl.uniform4f(U.Ls, cx * P, (h - cy) * P, xo * h * P, hole ? 1 - sm(.45, 1.7, xo) : 0); gl.uniform1f(U.dy, day); gl.uniform1f(U.hs, im.sky ? 1 : 0); gl.uniform1f(U.v, v); gl.uniform1f(U.has, im.kr && im.mid && im.se && im.ctr ? 1 : 0); gl.uniform1f(U.t, tt); gl.uniform1f(U.ex, mix(.55, 1.12, dark)); gl.uniform1f(U.st, mix(.16, 1.05, dark) + .75 * sm(-34, -41, el)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const gS = geoV(126.98 * D, 37.57 * D), vS = [dot(ax, gS), dot(ay, gS), dot(Z, gS)], pf_ = qs > .001 ? tm(qs) / (1 - vS[2] * qs) : 1; seoul = [ex_ + vS[0] * pf_ * Rd, ey_ - vS[1] * pf_ * Rd, vS[2]];
    }
    if (k === 1 && sk) { gl.deleteTexture(sk); sk = null; } // 도착하면 떠 둔 하늘은 버린다(돌아갈 때 새로 뜬다)
    if (k < .56 || hole) {
      // 하늘 한 장이 없으면(지구에서 바로 시작했을 때) 통로만 그린다
      const go = cl(k / .34), zo = 2.9 * Math.pow(go, 1.7), T = 74 * sm(.03, .93, k), sp = sm(.03, .24, k), D0 = 1.1 * h / gR, dz = D0 * Math.pow(.05 / D0, Math.pow(cl(k / .30), 1.35)), pa = .72 * sm(.015, .10, k) * (1 - sm(.12, .205, k));
      gl.useProgram(pf); if (hole) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } gl.uniform2f(UF.R, w * P, h * P); gl.uniform2f(UF.C, cx * P, (h - cy) * P); gl.uniform2f(UF.C0, at[0] * w * P, (h - at[1] * h) * P); gl.uniform1f(UF.m, m); { const A = .30 * sm(.20, .36, k) * (1 - sm(.44, .57, k)); gl.uniform2f(UF.bd, A * Math.sin(k * 15 + .4), A * .72 * Math.cos(k * 12 + 1.1)); } gl.uniform1f(UF.zo, zo); gl.uniform1f(UF.T, T); gl.uniform1f(UF.sp, sp); gl.uniform1f(UF.t, tt); gl.uniform1f(UF.al, back ? sm(0, .05, k) : 1); gl.uniform1f(UF.gz, 1.1 / dz); gl.uniform1f(UF.gr, (still ? .3 : now * .035)); gl.uniform1f(UF.ga, 1 - sm(.075, .175, k)); gl.uniform1f(UF.B, sm(.05, .20, k)); gl.uniform3f(UF.x, cx * P, (h - cy) * P, xo); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (pa > .003 && gp && !hole) { gl.useProgram(gp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(GU.R, w * P, h * P); gl.uniform4f(GU.C, 0, 0, dz, 0); gl.uniform3f(GU.K, cx * P, (h - cy) * P, 0); gl.uniform1f(GU.t, tt); gl.uniform1f(GU.a, pa * (small ? 1.5 : 1)); gl.uniform1f(GU.P, P); gl.uniform1f(GU.m, m); gl.drawArrays(gl.POINTS, 0, small ? 20000 : 56000); }
      gl.disable(gl.BLEND);
    }
  }
  return { draw, ready, closer, snap, get lost() { return lost; }, get seoul() { return seoul; }, get sun() { return sunP; }, full() { q = 1; slow = -1e9; big = null; } };
};
