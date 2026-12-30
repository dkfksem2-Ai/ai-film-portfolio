window.PFEarth = async function (canvas, still, rush) {
  'use strict';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('webgl2');
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
  const DIR = 'start/assets/intro/', small = Math.min(devicePixelRatio || 1, 2) * Math.max(innerWidth, innerHeight) < 1700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096, V = '?v=1228b';
  const local = location.protocol === 'file:'; if (local && !window.EARTH_LOCAL) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + 'earth-local.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const url = n => local ? window.EARTH_LOCAL[n] : DIR + n + (small && n !== 'milky' && n !== 'moon' && n.slice(0, 6) !== 'sky-up' ? '-m' : '') + '.webp' + V;
  const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(n)); i.src = url(n); }).then(i => i.decode ? i.decode().then(() => i, () => i) : i);
  // 그림은 화면을 그리는 줄기 밖에서 푼다(createImageBitmap)
  const pic = async n => { if (window.createImageBitmap) try { const r = await fetch(url(n)); if (r.ok) return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch {} return img(n); };
  const HEAD = '#version 300 es\nprecision highp float;\n', VS = HEAD + 'layout(location=0)in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = HEAD + `uniform vec2 R,O;uniform vec3 G;uniform vec4 M;uniform vec3 S;uniform mat3 E;uniform float t,k,ga,gr,hv,ex,v,has;uniform vec4 Mo,Tl;uniform vec3 Sn;uniform vec2 Hs,St;uniform float dy,hs;uniform sampler2D uD,uM,uG,uK,uL,uO,uA,uS,uB,uC;out vec4 o;
    const float FV=1.111;
    float n2(vec2 p);float fbm(vec2 p);
    float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    // 지구 그림에서 읽기: 경도 35~260 · 위도 85~-60만 담겨 있다
    vec2 geo(vec3 n){float la=asin(clamp(n.y,-1.,1.)),lo=atan(n.x,n.z);float L=lo*57.29578;L=mod(L-35.+360.,360.)+35.;float x=(L-35.)/225.;if(x>1.)x=1.-(x-1.)/.6;return vec2(x,(85.-la*57.29578)/145.02);} // 담지 않은 반대편은 접어서 이어 준다
    float cl(vec2 u){float f=smoothstep(.055,.17,u.y);u=vec2(fract(u.x+t*.00035),u.y);return texture(uM,vec2(u.x,.5+u.y*.5)).r*f;} // 극 둘레의 구름은 그림이 늘어나 고리가 되므로 옅게
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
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
// 별: 칸마다 하나, 다가가는 만큼 밖으로 흐른다
    vec3 stars(vec2 p){vec3 c=vec3(0.);for(int i=0;i<5;i++){float f=fract(float(i)/5.+ex*.9+t*.0015),z=mix(26.,1.6,f*f),w=smoothstep(0.,.25,f)*smoothstep(1.,.80,f);vec2 q=p*z+float(i)*17.3,g=floor(q),d=fract(q)-.5;float r=h1(g+float(i)*3.1);if(r>.86){vec2 j=(vec2(h1(g+4.7),h1(g+9.2))-.5)*.46;vec2 e=d-j,ra=normalize(p+.0001);float sp=smoothstep(.12,.40,k)*smoothstep(.98,.55,k),al_=dot(e,ra),ac=dot(e,vec2(-ra.y,ra.x)),cw=R.y/z,st=1.+min(26.*sp*length(p)*(.15+f*f),cw*.10);vec2 ed=smoothstep(vec2(.5),vec2(.30),abs(d));float s=(ac*ac*(1.+sp*.9)+al_*al_/(st*st))*cw*cw,hs=h1(g+6.);c+=mix(vec3(.72,.84,1.),vec3(1.,.86,.70),h1(g+1.3))*exp(-s*(.55+1.1*h1(g+2.2)))*w*ed.x*ed.y*mix(.14+1.25*pow(hs,6.),.05+1.15*pow(hs,3.5),sp)*(1.-.35*sp);}}return c;}
    void main(){vec2 fc=gl_FragCoord.xy+O;vec2 p=(fc-.5*R)/R.y;vec3 c=vec3(0.);float al=0.;
      // 배경: 다가갈수록 성운을 덮는 깊은 밤
      if(k>0.){float b=smoothstep(.16,.56,k);al=b*.97;c=mix(vec3(0.),vec3(.0010,.0018,.0048)+vec3(.0040,.0065,.017)*exp(-dot(p-vec2(.2,.1),p-vec2(.2,.1))*1.4),b);c+=stars(p)*smoothstep(.02,.30,k)*(1.+1.6*smoothstep(.2,.42,k)*smoothstep(.85,.5,k));}
      // 우리은하
      if(ga>.003){vec2 q=(fc-G.xy)/G.z;float A=.33,ca=cos(A),sa=sin(A);q=vec2(ca*q.x+sa*q.y,(-sa*q.x+ca*q.y)/.64);float cr=cos(gr),sr=sin(gr);q=vec2(cr*q.x-sr*q.y,sr*q.x+cr*q.y);q=vec2(q.x,q.y*.64);q=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);vec2 u=q*.5+.5;u.y=1.-u.y;if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec3 g=texture(uG,u).rgb;g=max(g-.030,0.)*1.03;g=(g*g*1.25+g*.42)*smoothstep(1.,.78,length(u*2.-1.));c+=g*ga;al=max(al,0.);}}
      // 지구
      float Rd=M.z;if(Rd>.5){vec2 e=(fc-M.xy)/Rd;float r2=dot(e,e),r=sqrt(r2),px=1.5/Rd;
        if(r<1.+px){vec3 n=vec3(e/max(1.,r+.0001),sqrt(max(0.,1.-min(r2,1.))));vec3 g=E*n;vec2 u=geo(g);float nl=dot(n,S);
          vec3 day=texture(uD,u).rgb;day=pow(day,vec3(2.1));float wt=smoothstep(.004,.03,day.b-max(day.r,day.g)*1.06),cd=cl(u);{float w2=smoothstep(.0008,.0060,day.b-max(day.r,day.g)*1.02);day=mix(day,vec3(.0105,.0290,.0720)+day*vec3(.22,.30,.34),w2*.92);wt=max(wt,w2);} // 바다: 해저 지형이 비치지 않는 고른 남빛
          // 북극: 그림이 한 점으로 모이는 자리라 위에서 내려다본 좌표(g.xz)로 유빙을 그린다. 갈라진 물길 · 눈 언덕 · 옅은 구름
          if(g.y>.90){vec2 q=g.xz*9.;float pm=smoothstep(.925,.972,g.y+.030*(fbm(q*.9+2.)-.5)*2.),old=smoothstep(.982,.992,g.y),a_=max(pm*wt,old);if(a_>.001){float f1=fbm(q*2.1+5.),cr=pow(1.-abs(2.*fbm(q*1.7+f1*.6+9.)-1.),16.)+.55*pow(1.-abs(2.*fbm(q*4.3+3.)-1.),18.);vec3 ic=mix(vec3(.30,.37,.45),vec3(.60,.66,.72),smoothstep(.25,.75,f1))*(1.-.62*clamp(cr,0.,1.));day=mix(day,ic,a_);wt*=1.-a_;}cd=max(cd*(1.-old),pm*smoothstep(.50,.80,fbm(q*.62+vec2(t*.002,4.)))*.55);}
          vec3 gs=E*normalize(n+S*.012);float sh=cl(geo(gs));
          vec3 warm=mix(vec3(1.,.44,.20),vec3(1.,.97,.93),smoothstep(-.02,.17,nl));float df=smoothstep(-.06,1.,nl)*max(nl+.05,0.);
          vec3 H=normalize(S+vec3(0.,0.,1.));float sp=pow(max(dot(n,H),0.),90.)*1.2+pow(max(dot(n,H),0.),14.)*.16;
          vec3 s=day*df*3.45*(1.-sh*.45)*warm+wt*sp*warm*smoothstep(-.02,.2,nl)*(1.-cd);
          s=mix(s,vec3(.95,.97,1.)*(df*2.1+.02*smoothstep(-.2,.05,nl))*warm,clamp(cd*1.05,0.,1.)*smoothstep(-.14,.10,nl));
          float nt=1.-smoothstep(-.13,.05,nl),near=has*smoothstep(1500.,5200.,Rd);vec3 kn=vec3(0.);
          if(near>0.){float a_=(g.x*-0.6016059-g.z*0.7987930)/max(.05,g.x*0.7987930+g.z*-0.6016059),b_=g.y*0.7928750-sqrt(max(0.,1.-g.y*g.y))*0.6093843;vec2 w=vec2(a_*(1.-a_*a_/3.),b_*(1.+b_*b_/6.))*57.29578*vec2(88.27,110.95);float in_;kn=town(w,Rd,in_);near*=in_;}
          cd*=1.-smoothstep(1200.,5200.,Rd)*(1.-dy);if(nt>.001){float mr=max(0.,log2(2500./(Rd*3.14))),li=textureLod(uM,vec2(u.x,u.y*.5),mr+smoothstep(900.,4000.,Rd)*1.6).r;li=li*li*.95;float ha=0.;
            vec2 qa=vec2((mod(atan(g.x,g.z)*57.29578+360.,360.)-92.)/64.,(52.-asin(clamp(g.y,-1.,1.))*57.29578)/48.),ea=min(qa,1.-qa);float ia=smoothstep(0.,.06,min(ea.x,ea.y));
            if(ia>0.){float ma=max(0.,log2(1880./Rd)),a0=textureLod(uA,qa,ma).r,a1=textureLod(uA,qa,ma+2.6).r,a2=textureLod(uA,qa,ma+4.4).r;ha=(a1*a1*.50+a2*a2*.42)*ia;li=mix(li,a0*a0*1.35,ia);}
            float tw_=1.+.05*sin(t*1.7+u.x*900.+u.y*500.),ml=max(dot(n,normalize(vec3(.42,.30,.86))),0.);
            // 달빛에 드러난 땅과 구름, 구름을 밑에서 물들이는 도시의 빛
            vec3 nb=(vec3(.0022,.0038,.0082)+dot(day,vec3(.3,.5,.2))*vec3(.020,.026,.038))*(.35+.85*ml);nb=mix(nb,vec3(.017,.022,.035)*(.25+ml)*(.65+.7*cd),clamp(cd*1.1,0.,.92));
            li*=mix(1.,.42,smoothstep(1.6,6.,Rd/R.y)*has);s+=nt*((1.-near)*(1.-smoothstep(4.5,11.,Rd/R.y)*has)*(glow(li)*tw_*(1.-cd*.72)*2.1+vec3(1.,.56,.24)*ha*(.10+.34*cd))+nb*mix(1.,.45,smoothstep(2.,14.,Rd/R.y)*has));}
          s+=near*nt*kn;
          float fr=pow(max(1.-n.z,0.),2.6),ph=smoothstep(-.20,.45,nl);s+=mix(vec3(.95,.46,.24),vec3(.20,.48,1.),smoothstep(-.12,.10,nl))*fr*ph*.86+vec3(.05,.12,.30)*pow(max(1.-n.z,0.),4.)*.22;
          float a=1.-smoothstep(1.-px,1.+px,r);c=mix(c,s,a);al=mix(al,1.,a);}
        if(r>1.-px){vec2 d=e/r;float nl=dot(vec3(d,0.),S),ph=smoothstep(-.55,.75,nl),h=max(0.,r-1.);vec3 at=mix(vec3(1.,.46,.20),vec3(.22,.50,1.),smoothstep(-.16,.26,nl));float a=smoothstep(1.-px,1.+px,r);c+=a*(at*(exp(-h*26.)*.42*ph+exp(-h*110.)*1.0*ph)+vec3(.04,.09,.22)*exp(-h*46.)*.30);
          c+=a*vec3(.20,.34,.13)*exp(-pow((h-.0125)/.0034,2.))*.075*(1.-ph)*smoothstep(400.,700.,Rd);       // 밤하늘빛(대기광): 가는 초록 띠
          // 해 곁의 대기: 땅에 붙은 층은 붉고, 그 위로 노랑 · 파랑이 얇게 겹친다
          float dt_=acos(clamp(dot(d,normalize(S.xy)),-1.,1.)),sv=Sn.z;c+=a*sv*(vec3(1.,.38,.10)*exp(-h*300.)*exp(-dt_*3.6)*1.5+vec3(1.,.80,.50)*exp(-pow((h-.0046)/.0034,2.))*exp(-dt_*5.2)*.9+vec3(.30,.56,1.)*exp(-pow((h-.0135)/.0075,2.))*exp(-dt_*2.6)*.55);}
        // 해: 원반 + 렌즈에 번지는 빛(점확산) + 조리개에서 갈라지는 가는 빛살 + 희미한 렌즈 반사. 지구가 원반을 반쯤 가린다
        if(Sn.z>.003){vec2 q=(fc-Sn.xy)/R.y;float ds=length(q),an=atan(q.y,q.x),a=smoothstep(1.-px*2.,1.+px*2.,r),sv=Sn.z;
          vec3 g_=vec3(1.,.97,.92)*(exp(-ds*ds*7400.)*7.*a+exp(-ds*ds*1500.)*1.1*(.25+.75*a))+vec3(1.,.86,.66)*(exp(-ds*24.)*.62*(.40+.60*a)+.0050/(ds*ds*9.+.024)*(.22+.78*a))+vec3(1.,.74,.54)*exp(-ds*6.)*.028*(.3+.7*a);
          float sp=0.;for(int i=0;i<4;i++){float b_=.38+float(i)*.7854,x_=abs(q.x*cos(b_)+q.y*sin(b_)),y_=abs(-q.x*sin(b_)+q.y*cos(b_)),L_=i==0?6.2:i==2?8.5:15.;sp+=exp(-y_*(560.+x_*2600.))*exp(-x_*L_)*(i==0?.95:i==2?.70:.42);}
          float fi=0.;for(int k_=0;k_<2;k_++){float n_=k_==0?53.:131.,f_=(an/6.28318+.5)*n_,id=floor(f_),h_=h1(vec2(id,float(k_)*7.+3.)),wv=.5-abs(fract(f_)-.5);fi+=pow(clamp(wv*2.,0.,1.),5.)*step(.52,h_)*h_*exp(-ds*mix(30.,11.,h1(vec2(id,9.))))*(k_==0?.50:.34);}
          vec3 sc=mix(vec3(1.,.96,.88),vec3(1.,.66,.36),smoothstep(.02,.30,ds));g_+=sc*(sp+fi*smoothstep(.004,.03,ds))*(.40+.60*a);
          // 무지개 테는 아주 옅게
          float hr=(ds-.205)/.020;g_+=(.5+.5*cos(6.28318*(vec3(0.,.33,.67)+hr*.33)))*exp(-hr*hr)*.016;
          vec2 ax=(.5*R-Sn.xy)/R.y;for(int i=0;i<4;i++){float f=float(i),k_=i==0?.52:i==1?.86:i==2?1.36:1.92,z_=i==0?.016:i==1?.034:i==2?.011:.060;float l=length(q-ax*k_)/z_;g_+=mix(vec3(.45,.75,1.),vec3(1.,.62,.38),fract(f*.37+.2))*(1.-smoothstep(.82,1.,l))*(.35+.65*smoothstep(.2,1.,l))*.0085;}
          c+=g_*sv;}}
      // 스쳐 지나가는 달
      if(Mo.z>1.){vec2 e=(fc-Mo.xy)/Mo.z;float r2=dot(e,e);if(r2<1.02){float r=sqrt(r2),px=1.5/Mo.z;vec3 n=vec3(e/max(1.,r+.0001),sqrt(max(0.,1.-min(r2,1.))));float ro=.45+k*.5;vec3 m=vec3(cos(ro)*n.x+sin(ro)*n.z,n.y,-sin(ro)*n.x+cos(ro)*n.z);vec2 u=vec2(atan(m.x,m.z)/6.28318+.5,.5-asin(clamp(m.y,-1.,1.))/3.14159);vec2 d=vec2(.0009,0.);float lq=clamp(log2(512./Mo.z),0.,6.);
          float a0=textureLod(uO,u,lq).r,bx=textureLod(uO,u+d,lq).r-textureLod(uO,u-d,lq).r,by=textureLod(uO,u+d.yx*2.,lq).r-textureLod(uO,u-d.yx*2.,lq).r;vec3 L=normalize(vec3(-.66,.60,.20)),nb=normalize(n+vec3(-bx,by,0.)*1.1);float l=max(dot(nb,L),0.)*smoothstep(-.02,.14,dot(n,L));
          vec3 s=vec3(a0*a0*1.25)*vec3(1.,.975,.94)*l*1.75+vec3(.010,.016,.030)*a0*(1.-l);float a=1.-smoothstep(1.-px*1.5,1.+px,r);c=mix(c,s,a);al=mix(al,1.,a);}}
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
      c=1.-exp(-c*1.28);c=pow(c,vec3(1./2.05));c+=(h1(fc)-.5)*.010*step(.01,al);c=clamp(c,0.,1.);o=vec4(c,max(al,max(c.r,max(c.g,c.b))));}`;
  // 셰이더는 맡겨 두고, 다 됐다고 할 때까지 묻지 않는다. 바로 물으면 짜는 동안 화면이 멈춘다
  const PAR = gl.getExtension('KHR_parallel_shader_compile'), nap = ms => new Promise(r => setTimeout(r, ms));
  const build = async (vs, fs) => { const p = gl.createProgram(), xs = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([ty, s]) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.linkProgram(p); if (PAR) for (let n = 0; n < 900 && !gl.getProgramParameter(p, PAR.COMPLETION_STATUS_KHR) && !gl.isContextLost(); n++) await nap(16); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(xs.map(x => gl.getShaderInfoLog(x)).join() || gl.getProgramInfoLog(p) || 'link'); return p; };
  const prog = await build(VS, FS);
  const U = new Proxy({}, { get: (c, n) => n in c ? c[n] : (c[n] = gl.getUniformLocation(prog, n)) }), im = {};
  // 큰 그림은 한 번에 올리지 않고 한 화면에 한 조각씩(약 2MB) 올린다. rush: 다른 화면에서 돌아와 가려진 채 기다릴 때는 한꺼번에
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), line = []; let busy = 0, was = 0;
  const next = t => { const n = was && t - was > 28 ? 3 : 1; was = t; for (let i = 0; i < n && busy; i++) step(); if (busy) requestAnimationFrame(next); else was = 0; }; // 화면이 느린 컴퓨터에서는 한 번에 세 조각까지
  const step = () => { if (lost || gl.isContextLost()) { line.length = busy = 0; return; }
    const j = line[0], T2 = gl.TEXTURE_2D, w = j.i.width, h = j.i.height; gl.activeTexture(gl.TEXTURE0 + j.u);
    if (!j.t) { j.t = gl.createTexture(); gl.bindTexture(T2, j.t); gl.texStorage2D(T2, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h); if (an) gl.texParameterf(T2, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, j.wrap], [gl.TEXTURE_WRAP_T, j.wrap]]) gl.texParameteri(T2, k, v); }
    if (j.y < h) { const n = Math.min(h - j.y, rush ? h : Math.max(64, Math.floor(5.2e5 / w))); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, j.y); gl.texSubImage2D(T2, 0, 0, j.y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, j.i); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); j.y += n; }
    else { gl.generateMipmap(T2); im[j.n] = 1; j.i.close?.(); line.shift(); j.ok(); }
    busy = line.length; if (busy && rush) step(); };
  const up = (n, i, u, wrap = gl.CLAMP_TO_EDGE) => new Promise(ok => { line.push({ n, i, u, wrap, ok, y: 0 }); if (!busy) { busy = 1; rush ? step() : requestAnimationFrame(next); } });
  gl.useProgram(prog); gl.uniform1i(U.uG, 0); gl.uniform1i(U.uD, 1); gl.uniform1i(U.uM, 2); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(U.uK, 3); gl.uniform1i(U.uL, 4); gl.uniform1i(U.uO, 5); gl.uniform1i(U.uA, 6); gl.uniform1i(U.uS, 7); gl.uniform1i(U.uB, 8); gl.uniform1i(U.uC, 9); await up('milky', await pic('milky'), 0);
  // 지구 그림은 은하가 뜬 뒤에 받는다. 누르기 전에 다 올라가 있도록
  const ready = Promise.all([pic('moon').then(i => up('moon', i, 5)), pic('earth-day').then(i => up('day', i, 1)), pic('earth-mix').then(i => up('mix', i, 2)), pic('asia-night').then(i => up('asia', i, 6))]);
  // 서울까지 내려가는 데 쓰는 그림은 은하가 다 뜨고 한가할 때 받아 둔다(누른 뒤에 받으면 다가가는 도중에 걸린다)
  let near = null, skyA = 16 / 9; const tallSky = innerWidth / innerHeight < .78; const closer = () => near || (near = Promise.all([pic('sat-kr').then(i => up('kr', i, 3)), pic('sat-mid').then(i => up('mid', i, 8)), pic('sat-cap').then(i => up('se', i, 4)), pic('sat-seoul').then(i => up('ctr', i, 9)), pic('sky-up' + (tallSky ? '-t' : '')).then(i => { skyA = i.width / i.height; return up('sky', i, 7, gl.MIRRORED_REPEAT); })]).catch(() => {}));
  /* 별로 된 은하: 막대와 나선팔 넷. 점마다 자리가 있어서, 다가가면 그 사이로 들어간다 */
  const GV = HEAD + `uniform vec2 R;uniform vec4 C;uniform vec3 K;uniform float t,a,P;out vec3 c;out float s;out float z;
    float h(float n){return fract(sin(n*91.3458)*47453.5453);}float g(float n){return(h(n)+h(n+.31)+h(n+.67)+h(n+.83)-2.)*.866;}
    void main(){float i=float(gl_VertexID)+1.;bool pf=gl_VertexID>=int(K.z);float q=h(i),r,th,y;vec3 col;float br=.35+1.9*pow(h(i+.5),6.);
      if(q<.26&&!pf){r=.062*sqrt(-2.*log(1.-.995*h(i+.1)));th=h(i+.2)*6.2832;vec2 b=vec2(cos(th),sin(th))*r;b.x*=1.9;r=length(b);th=atan(b.y,b.x);y=g(i+.3)*.040*exp(-r*4.);col=mix(vec3(1.,.80,.55),vec3(1.,.93,.80),h(i+.4));}
      else{r=pf?.05+.90*pow(h(i+.1),1.05):.07-.30*log(1.-.955*h(i+.1));float ar=floor(h(i+.2)*4.),mj=mod(ar,2.)<.5?1.:.62,sp=(pf?.11:.15)*(.75+.8*r);th=ar*1.5708+log(max(r,.10)/.10)*2.05+g(i+.6)*sp/max(r,.12)*.62;if(h(i+.7)>.58&&!pf)th=h(i+.8)*6.2832;r+=g(i+.9)*.018;y=g(i+.3)*.020;float kk=h(i+.4);col=kk>.93?vec3(1.,.42,.55):mix(vec3(.60,.76,1.),vec3(1.,.90,.78),kk*kk);br*=mj*smoothstep(1.08,.70,r);if(pf&&r<.24)col=vec3(1.,.80,.56);}
      th+=t*.035;vec3 p=vec3(r*cos(th),r*sin(th),y);                          // 원반(z가 두께)
      float ci=.64,si=.768;p=vec3(p.x,p.y*ci-p.z*si,p.y*si+p.z*ci);float A=-.33,ca=cos(A),sa=sin(A);p.xy=vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y); // 기울기와 놓인 각
      z=C.z-p.z;if(z<.002){gl_Position=vec4(9.);gl_PointSize=1.;return;}vec2 e=(p.xy-C.xy)*1.1/z;gl_Position=vec4((K.x/R.x+e.x*R.y/R.x)*2.-1.,(K.y/R.y+e.y)*2.-1.,0.,1.);
      if(pf){float w=(.09+.13*h(i+.55))*1.1*R.y/z;gl_PointSize=min(w,900.);s=1.;c=(r<.24?col:mix(vec3(.32,.46,.95),vec3(.95,.42,.52),step(.78,h(i+.45)))*(.55+.7*h(i+.65)))*a*.085*smoothstep(.05,.40,z)*clamp(2.6/z,.45,1.)*smoothstep(1.05,.55,r);}
      else{float w=P*(1.15+.0062*R.y/P*br/z);gl_PointSize=clamp(w,1.3*P,24.*P);s=0.;c=col*a*clamp(.24*pow(1.7/z,.95),.05,1.4)*(.5+.6*br)*smoothstep(.004,.03,z)*mix(1.,.55,smoothstep(8.*P,24.*P,w))*(q<.26?clamp(z*.62-.10,.10,1.)*mix(.30,1.,smoothstep(.45,1.6,C.z)):1.);}}`;
  const GF = HEAD + 'in vec3 c;in float s;in float z;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float v=s>.5?exp(-d*3.2)*(1.-d):exp(-d*5.)*1.15+exp(-d*1.6)*.12*(1.-d);vec3 k=c*v;o=vec4(k,max(k.r,max(k.g,k.b)));}';
  // 별 그림판도 미리 짜 두고, 멀리서 은하만 돌 때 빛 없는 점 하나를 그려 첫 사용을 끝낸다
  let gp = 0, warm = 0; const GU = {}; build(GV, GF).then(p => { for (const n of ['R', 'C', 'K', 't', 'a', 'P']) GU[n] = gl.getUniformLocation(p, n); gp = p; }).catch(e => console.warn(e));
  const cl = x => Math.max(0, Math.min(1, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, D = Math.PI / 180;
  let big = null, bw = 0, W = 0, H = 0, px = 0, py = 0, hv = 0, dpr = 1, seoul = [0, 0, 0], q = 1, seen = 0, slow = 0;
  const pace = () => { const n = performance.now(), d = n - seen; seen = n; if (d > 1600 || document.hidden) return; slow = d > 37 ? slow + (d > 110 ? 4 : 1) : Math.max(0, slow - 1); if (slow > 7 && q > (d > 110 ? .3 : .55)) { q = Math.max(.3, q * (d > 110 ? .6 : .78)); slow = 0; big = null; } };
  /* at: 은하가 놓일 자리 [x, y](화면 비율) · k: 다가간 정도(0..1) · size: 멀리 있을 때의 크기 배수 · hot: 0 없음, 1 클래식, 2 콘텐츠를 가리킴 */
  function draw(now, k, at, mx = 0, my = 0, size = 1, hot = 0, v = 0, day = 0) {
    if (lost) return; const full = k > 0, w = innerWidth, h = innerHeight, tall = w / h < .88, bx = Math.round(Math.min(w * .9, Math.max(150, h * .27) * size)), by = Math.round(bx * .70);
    if (full) pace(); if (k > .30) closer();
    if (full !== big || w !== W || h !== H || !full && bw !== bx) { big = full; W = w; H = h; bw = bx; dpr = full ? Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3.7e6 / (w * h))) * q : Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)); canvas.width = Math.round((full ? w : bx) * dpr); canvas.height = Math.round((full ? h : by) * dpr); Object.assign(canvas.style, full ? { left: 0, top: 0, width: w + 'px', height: h + 'px' } : { left: at[0] * w - bx / 2 + 'px', top: at[1] * h - by / 2 + 'px', width: bx + 'px', height: by + 'px' }); }
    px += (mx - px) * .05; py += (my - py) * .05; hv += ((hot === 2 ? 1 : hot === 1 ? -1 : 0) - hv) * (still ? 1 : .06);
    const e = sm(0, 1, k), fv = day ? sm(0, .9, v) : sm(0, .26, v), P = dpr, u = day ? v : v / .56, ho = still ? Math.sign(hv) * (Math.abs(hv) > .5) : hv, sel = Math.abs(ho);
    // 은하 속으로: 그림으로 떠 있던 은하가 별로 풀리고, 나선팔의 한 점을 향해 거리가 지수로 줄어든다
    const gx = mix(at[0] * w, w * .5, sm(0, .34, k)), gy = mix(at[1] * h, h * .47, sm(0, .34, k)), gR = bx * .5, D0 = 1.1 * h / gR, Ez = Math.pow(cl(k / .50), 1.55), dz = D0 * Math.pow(.010 / D0, Ez * (1.06 - .06 * Ez)), aim = sm(.03, .34, k), ga = full ? 1 - sm(.06, .24, k) : 1, pa = full ? sm(.02, .20, k) * (1 - sm(.40, .52, k)) : 0, R_ = .56, tA = .9, gc = [R_ * Math.cos(tA) * aim, R_ * .42 * aim, dz + .43 * R_ * aim];
    // 지구: 달 뒤의 먼 점에서 오른쪽 아래에 걸린 크기까지. 내려갈 때는 서울이 화면 가운데로 오며 커진다
    const a = sm(.42, 1, k), rF = tall ? Math.min(w * .74, h * .36) : Math.min(h * .72, w * .43), fall = day ? .68 * Math.pow(v, 1.9) : cl((u - .04) / .96), rd = k < .46 ? 0 : rF * Math.pow(.0085, 1 - a) * Math.exp(Math.log(531 * h / rF) * (fall * fall * (2.25 - 1.25 * fall))) * (1 + .045 * sel * (1 - fv)), ex_ = mix(mix(w * .5, tall ? w * .66 : w * .925, sm(.44, 1, k)) - px * 10 * e, w * .5, fv), ey_ = mix(mix(h * .47, tall ? h * .395 : h * .705, sm(.44, 1, k)) - py * 8 * e, h * .5, fv);
    // 도는 각도: 도착하면 한국이 왼쪽 가까이에 온다. 콘텐츠를 가리키면 서울 쪽으로 조금 더 돌아오고, 내려가면 서울이 한가운데
    const lo = mix(mix(112, 150, a) + Math.sin(now * .05) * (still ? 0 : 1.2) - 11 * sel + px * 1.4, 126.985, fv) * D, la = mix(33 + 2.5 * sel - py * 1.2, 37.545, fv) * D, ro = mix(-.10, 0, fv);
    const cL = Math.cos(lo), sL = Math.sin(lo), cA = Math.cos(la), sA = Math.sin(la), cR = Math.cos(ro), sR = Math.sin(ro);
    // 화면(x 오른쪽 · y 위 · z 앞) → 지구(x: 경도 90, y: 북극, z: 경도 0)
    const X = [cL, 0, -sL], Y = [-sL * sA, cA, -cL * sA], Z = [sL * cA, sA, cL * cA], ax = [0, 1, 2].map(i => X[i] * cR - Y[i] * sR), ay = [0, 1, 2].map(i => X[i] * sR + Y[i] * cR);
    // 해: 다가가는 동안 한국의 낮이 저물고 불이 켜진다. 도착하면 해는 왼쪽 위 가장자리에 걸린다
    // 클래식을 가리키면 해가 솟아 서울이 낮이 되고, 콘텐츠를 가리키면 더 넘어가 서울이 깊은 밤이 된다
    const dn = Math.max(day ? 1 : 0, Math.max(0, -ho)), nn = Math.max(0, ho), sz = mix(mix(.55, -.44, sm(.50, 1, k)), .80, sm(0, 1, dn)) - .20 * nn, sd = [-.62, .785], sn = Math.sqrt(1 - sz * sz), S = [sd[0] * sn, sd[1] * sn, sz], up_ = 1.004 + 1.15 * Math.pow(sm(.02, .85, dn), 1.6), sv = sm(.05, -.18, sz - .62 * dn) * (1 - sm(.35, .95, dn)) * (1 - fv) * sm(.55, .95, k);
    // 고개를 든다: 바로 아래(0) → 수평선 위(끝). 끝에서 아주 조금 지나쳤다가 돌아온다
    const PF = 1.80, q0 = cl((v - .47) / .49), pe = day ? 0 : q0 * q0 * q0 * (q0 * (6 * q0 - 15) + 10) + .012 * Math.sin(Math.PI * cl((v - .80) / .20)) * (1 - q0 * .0), VH = h / Math.max(rd, 1e-6) * 6371, Tz = day ? 0 : 1 * sm(110, 52, VH), hk = VH / 1.111;
    // 달: 앞에서 다가와 왼쪽 아래로 스쳐 간다
    const mq = (k - .36) / .27, mz = Math.pow(1 - cl(mq), 1.35) * 5.2 + .16, mo = mq > 0 && mq < 1.02 && im.moon ? [(w * .5 - .60 * h / mz) * P, (h * .53 - .40 * h / mz) * P, .46 * h / mz * P * sm(0, .12, mq)] : [0, 0, 0];
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(prog); const ox = full ? 0 : at[0] * w - bx / 2, oy = full ? 0 : h - (at[1] * h + by / 2);
    gl.uniform2f(U.R, w * P, h * P); gl.uniform2f(U.O, ox * P, oy * P); gl.uniform3f(U.G, (gx - gc[0] * 1.1 / gc[2] * h) * P, (h - gy - gc[1] * 1.1 / gc[2] * h) * P, 1.1 * h / gc[2] * P); gl.uniform4f(U.M, ex_ * P, (h - ey_) * P, im.day && im.mix && im.asia ? rd * P : 0, 1); if (Tz > .003) gl.uniform3f(U.Sn, PF, 0, 0); else gl.uniform3f(U.Sn, (ex_ + sd[0] * up_ * rd) * P, (h - ey_ + sd[1] * up_ * rd) * P, sv); gl.uniform4f(U.Tl, pe * PF, hk, 26 * Math.pow(sm(.42, 1, v), 1.4), Tz); gl.uniform2f(U.Hs, skyA, sm(.62, 1, pe)); gl.uniform2f(U.St, sm(.57, .78, v), sm(.45, .67, v)); gl.uniform1f(U.dy, day); gl.uniform1f(U.hs, im.sky ? 1 : 0); gl.uniform4f(U.Mo, ...mo, 0); gl.uniform3f(U.S, ...S); gl.uniformMatrix3fv(U.E, false, [...ax, ...ay, ...Z]);
    gl.uniform1f(U.v, v); gl.uniform1f(U.has, im.kr && im.mid && im.se && im.ctr ? 1 : 0); gl.uniform1f(U.t, (still ? 0 : now) % 3600); gl.uniform1f(U.k, k); gl.uniform1f(U.ga, ga); gl.uniform1f(U.gr, (still ? .3 : now * .035) + k * .7); gl.uniform1f(U.hv, hv); gl.uniform1f(U.ex, e); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!full && gp && !warm) { warm = 1; gl.useProgram(gp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(GU.R, w * P, h * P); gl.uniform4f(GU.C, 0, 0, 1, 0); gl.uniform3f(GU.K, 0, 0, 1); gl.uniform1f(GU.a, 0); gl.uniform1f(GU.P, P); gl.drawArrays(gl.POINTS, 0, 1); }
    if (pa > .003 && gp) { const n = small ? 22000 : 64000, m = small ? 260 : 700; gl.useProgram(gp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(GU.R, w * P, h * P); gl.uniform4f(GU.C, ...gc, 0); gl.uniform3f(GU.K, gx * P, (h - gy) * P, n); gl.uniform1f(GU.t, still ? 0 : now % 3600); gl.uniform1f(GU.a, pa * (small ? 1.5 : 1)); gl.uniform1f(GU.P, P); gl.drawArrays(gl.POINTS, 0, n + m); }
    // 서울(37.57N 126.98E)의 화면 자리: 지구 → 화면
    const Lo = 126.98 * D, La = 37.57 * D, g = [Math.cos(La) * Math.sin(Lo), Math.sin(La), Math.cos(La) * Math.cos(Lo)], dot = (m, n) => m[0] * n[0] + m[1] * n[1] + m[2] * n[2]; seoul = [ex_ + dot(ax, g) * rd, ey_ - dot(ay, g) * rd, dot(Z, g)];
  }
  return { draw, ready, closer, get lost() { return lost; }, get seoul() { return seoul; } };
};
